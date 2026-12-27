#!/usr/bin/env bash
set -euo pipefail

# Full-schema + populated business-graph restore test. Every connection target
# is fixed to the disposable PostgreSQL 18 service in backup-restore-smoke.yml.
expected_admin_url="postgresql://microapp:microapp-test-only@localhost:5432/microapp_source"
schema_source_url="postgresql://microapp:microapp-test-only@localhost:5432/microapp_schema_source"
schema_restore_url="postgresql://microapp:microapp-test-only@localhost:5432/microapp_schema_restore"
migration_url="postgresql://microapp_migrator:migrator-test-only@localhost:5432/microapp_schema_source"
runtime_url="postgresql://microapp_runtime:runtime-test-only@localhost:5432/microapp_schema_source"
producer_url="postgresql://microapp_bcv_sync:bcv-sync-test-only@localhost:5432/microapp_schema_source"
backup_url="postgresql://microapp_backup:backup-test-only@localhost:5432/microapp_schema_source"
migration_restore_url="postgresql://microapp_migrator:migrator-test-only@localhost:5432/microapp_schema_restore"
runtime_restore_url="postgresql://microapp_runtime:runtime-test-only@localhost:5432/microapp_schema_restore"
producer_restore_url="postgresql://microapp_bcv_sync:bcv-sync-test-only@localhost:5432/microapp_schema_restore"

if [[ "${SOURCE_URL:-}" != "$expected_admin_url" ]]; then
  echo "Refusing to run: SOURCE_URL must be the fixed disposable CI admin database." >&2
  exit 2
fi
if [[ "$(psql "$SOURCE_URL" -X -v ON_ERROR_STOP=1 -Atqc 'SELECT current_database()')" != "microapp_source" ]]; then
  echo "Refusing to run: admin connection is not microapp_source." >&2
  exit 2
fi

started_at=$SECONDS
repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

echo "== Provision disposable schema source and restore databases"
psql "$SOURCE_URL" -X -v ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE microapp_migrator LOGIN PASSWORD 'migrator-test-only'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE ROLE microapp_runtime LOGIN PASSWORD 'runtime-test-only'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT;
CREATE ROLE microapp_bcv_sync LOGIN PASSWORD 'bcv-sync-test-only'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT;
CREATE ROLE microapp_backup LOGIN PASSWORD 'backup-test-only'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT;
CREATE DATABASE microapp_schema_source;
CREATE DATABASE microapp_schema_restore;
GRANT CONNECT ON DATABASE microapp_schema_source TO microapp_migrator, microapp_runtime, microapp_bcv_sync, microapp_backup;
GRANT CONNECT ON DATABASE microapp_schema_restore TO microapp_migrator, microapp_runtime, microapp_bcv_sync;
SQL

psql "$schema_source_url" -X -v ON_ERROR_STOP=1 <<'SQL'
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO microapp_migrator;
GRANT USAGE ON SCHEMA public TO microapp_runtime, microapp_bcv_sync;
SQL

echo "== Apply every numbered migration using the official migration runner"
MIGRATION_DATABASE_URL="$migration_url" bash scripts/db/migrate.sh

expected_migrations="$(find apps/api/migrations -maxdepth 1 -type f -name '[0-9][0-9][0-9][0-9]_*.sql' ! -name '*.assertions.sql' ! -name '*.deferred_failure.sql' | wc -l | awk '{print $1}')"
ledger_ok="$(psql "$schema_source_url" -X -v ON_ERROR_STOP=1 -Atqc "SELECT count(*) = $expected_migrations AND bool_and(state = 'applied') AND bool_and(length(checksum) = 64) AND bool_and(applied_at IS NOT NULL) FROM public.schema_migrations")"
if [[ "$ledger_ok" != "t" ]]; then
  echo "Migration ledger does not match the complete checked-out migration bundle." >&2
  exit 1
fi

intent_table="$(psql "$schema_source_url" -X -v ON_ERROR_STOP=1 -Atqc "SELECT to_regclass('public.inventory_balance_ledger_intents') IS NOT NULL")"
projection_function="$(psql "$schema_source_url" -X -v ON_ERROR_STOP=1 -Atqc "SELECT to_regprocedure('public.project_inventory_movement_to_balance()') IS NOT NULL")"
if [[ "$intent_table" == "$projection_function" ]]; then
  echo "Expected exactly one inventory ledger implementation (intent table or projection function)." >&2
  exit 1
fi

echo "== Seed coherent synthetic tenant, branch, shift, warehouse, counts, ledger and completed checkout"
psql "$schema_source_url" -X -v ON_ERROR_STOP=1 -f scripts/backup_restore_fixture_bcv.sql

source_ephemeral="$(psql "$schema_source_url" -X -v ON_ERROR_STOP=1 -Atq -F '|' -c 'SELECT (SELECT count(*) FROM public.auth_sessions), (SELECT count(*) FROM public.auth_rate_limits), (SELECT count(*) FROM public.auth_bootstrap_attempts)')"
[[ "$source_ephemeral" == "1|1|1" ]] || {
  echo "Synthetic ephemeral auth fixture missing from source database." >&2
  exit 1
}

# Grant only the read scope needed by pg_dump on this disposable source.
psql "$schema_source_url" -X -v ON_ERROR_STOP=1 <<'SQL'
GRANT USAGE ON SCHEMA public TO microapp_backup;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO microapp_backup;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO microapp_backup;
SQL

role_contract_ok="$(psql "$schema_source_url" -X -v ON_ERROR_STOP=1 -Atqc "
SELECT count(*) = 4 AND COALESCE(bool_and(
  rolcanlogin AND NOT rolsuper AND NOT rolcreatedb AND NOT rolcreaterole
  AND NOT rolreplication AND NOT rolbypassrls
  AND ((rolname = 'microapp_migrator' AND rolinherit)
    OR (rolname IN ('microapp_runtime','microapp_bcv_sync','microapp_backup') AND NOT rolinherit))
), false)
FROM pg_catalog.pg_roles
WHERE rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync','microapp_backup')")"
[[ "$role_contract_ok" == "t" ]] || { echo "Synthetic role attributes violate the expected least-privilege contract." >&2; exit 1; }

role_memberships="$(psql "$schema_source_url" -X -v ON_ERROR_STOP=1 -Atqc "
SELECT count(*)
FROM pg_catalog.pg_auth_members m
JOIN pg_catalog.pg_roles r ON r.oid IN (m.roleid, m.member)
WHERE r.rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync','microapp_backup')")"
[[ "$role_memberships" == "0" ]] || { echo "Synthetic migrator/runtime/producer/backup roles unexpectedly have memberships." >&2; exit 1; }

role_search_path_manifest() {
  local migrator_connection="$1"
  local runtime_connection="$2"
  local producer_connection="$3"
  for connection in "$migrator_connection" "$runtime_connection" "$producer_connection"; do
    psql "$connection" -X -v ON_ERROR_STOP=1 -Atqc       "SELECT current_user || ':' || session_user || ':' || current_setting('search_path') || ':' || array_to_string(current_schemas(true), ',')"
  done
}
source_role_search_paths="$(role_search_path_manifest "$migration_url" "$runtime_url" "$producer_url")"

echo "== Bootstrap restore target schema privileges before no-ACL restore"
psql "$schema_restore_url" -X -v ON_ERROR_STOP=1 <<'SQL'
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO microapp_migrator;
GRANT USAGE ON SCHEMA public TO microapp_runtime, microapp_bcv_sync;
SQL

echo "== Dump complete schema as the isolated read-only backup principal"
backup_identity="$(psql "$backup_url" -X -v ON_ERROR_STOP=1 -Atqc "SELECT current_user || ':' || session_user || ':' || current_database()")"
[[ "$backup_identity" == "microapp_backup:microapp_backup:microapp_schema_source" ]] || {
  echo "Backup dump did not use the expected direct microapp_backup LOGIN." >&2
  exit 1
}
backup_privileges_ok="$(psql "$schema_source_url" -X -v ON_ERROR_STOP=1 -Atqc "
SELECT rolcanlogin AND NOT rolsuper AND NOT rolcreatedb AND NOT rolcreaterole
  AND NOT rolreplication AND NOT rolbypassrls AND NOT rolinherit
  AND has_database_privilege('microapp_backup', current_database(), 'CONNECT')
  AND NOT has_database_privilege('microapp_backup', current_database(), 'CREATE')
  AND has_schema_privilege('microapp_backup', 'public', 'USAGE')
  AND NOT has_schema_privilege('microapp_backup', 'public', 'CREATE')
  AND NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind IN ('r','p')
      AND NOT has_table_privilege('microapp_backup',c.oid,'SELECT'))
  AND NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind IN ('r','p')
      AND (has_table_privilege('microapp_backup',c.oid,'INSERT')
        OR has_table_privilege('microapp_backup',c.oid,'UPDATE')
        OR has_table_privilege('microapp_backup',c.oid,'DELETE')
        OR has_table_privilege('microapp_backup',c.oid,'TRUNCATE')
        OR has_table_privilege('microapp_backup',c.oid,'REFERENCES')
        OR has_table_privilege('microapp_backup',c.oid,'TRIGGER')
        OR has_table_privilege('microapp_backup',c.oid,'MAINTAIN')))
  AND NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind IN ('r','p')
      AND EXISTS (SELECT 1 FROM pg_catalog.pg_attribute a WHERE a.attrelid=c.oid AND a.attnum>0 AND NOT a.attisdropped
        AND (has_column_privilege('microapp_backup',c.oid,a.attname,'INSERT')
          OR has_column_privilege('microapp_backup',c.oid,a.attname,'UPDATE')
          OR has_column_privilege('microapp_backup',c.oid,a.attname,'REFERENCES'))))
  AND NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind='S'
      AND (has_sequence_privilege('microapp_backup',c.oid,'USAGE')
        OR has_sequence_privilege('microapp_backup',c.oid,'UPDATE')))
  AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_database WHERE datdba=(SELECT oid FROM pg_catalog.pg_roles WHERE rolname='microapp_backup'))
  AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_namespace WHERE nspname='public' AND nspowner=(SELECT oid FROM pg_catalog.pg_roles WHERE rolname='microapp_backup'))
  AND NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relowner=(SELECT oid FROM pg_catalog.pg_roles WHERE rolname='microapp_backup'))
  AND NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind IN ('r','p') AND (c.relrowsecurity OR c.relforcerowsecurity))
  AND NOT pg_catalog.pg_has_role('microapp_backup','microapp_migrator','MEMBER')
  AND NOT pg_catalog.pg_has_role('microapp_backup','microapp_runtime','MEMBER')
  AND NOT pg_catalog.pg_has_role('microapp_backup','microapp_bcv_sync','MEMBER')
FROM pg_catalog.pg_roles WHERE rolname='microapp_backup'")"
[[ "$backup_privileges_ok" == "t" ]] || {
  echo "Synthetic microapp_backup role violates the read-only least-privilege contract." >&2
  exit 1
}
pg_dump "$backup_url" --format=custom \
  --exclude-table-data=public.auth_sessions \
  --exclude-table-data=public.auth_rate_limits \
  --exclude-table-data=public.auth_bootstrap_attempts \
  --file="$tmpdir/schema.dump"
test -s "$tmpdir/schema.dump"

# The temporary dump grants are revoked before source/restore ACL manifests are
# compared. The test-only principal never retains access beyond pg_dump.
psql "$schema_source_url" -X -v ON_ERROR_STOP=1 <<'SQL'
REVOKE SELECT ON ALL TABLES IN SCHEMA public FROM microapp_backup;
REVOKE SELECT ON ALL SEQUENCES IN SCHEMA public FROM microapp_backup;
REVOKE USAGE ON SCHEMA public FROM microapp_backup;
SQL
psql "$SOURCE_URL" -X -v ON_ERROR_STOP=1 -c 'REVOKE CONNECT ON DATABASE microapp_schema_source FROM microapp_backup' >/dev/null

echo "== Encrypt, checksum, decrypt and restore into a second disposable database"
age-keygen -o "$tmpdir/age-key.txt" >/dev/null 2>"$tmpdir/age-keygen.log"
public_key="$(awk '/^# public key:/ {print $4}' "$tmpdir/age-key.txt")"
[[ "$public_key" =~ ^age1[[:alnum:]]+$ ]] || { echo "Temporary age public key invalid." >&2; exit 1; }
age -r "$public_key" -o "$tmpdir/schema.dump.age" "$tmpdir/schema.dump"
(cd "$tmpdir" && sha256sum schema.dump.age > schema.dump.age.sha256 && sha256sum --check schema.dump.age.sha256)

# Optional evidence export for the DR drill wrapper. Keep the encrypted archive
# and its sidecar out of the repository; export only its SHA-256 metadata.
if [[ -n "${DR_DRILL_REPORT_DIR:-}" ]]; then
  mkdir -p "$DR_DRILL_REPORT_DIR"
  cp "$tmpdir/schema.dump.age.sha256" "$DR_DRILL_REPORT_DIR/backup-artifact.sha256"
  sha256sum "$tmpdir/schema.dump.age" | awk '{print $1}' > "$DR_DRILL_REPORT_DIR/backup-artifact.sha256.value"
fi
age -d -i "$tmpdir/age-key.txt" -o "$tmpdir/schema.restored.dump" "$tmpdir/schema.dump.age"
# Exercise the same least-privilege remote-archive restore runner against a second
# disposable database. The first restore below remains the detailed manifest oracle.
psql "$SOURCE_URL" -X -v ON_ERROR_STOP=1 -c 'CREATE DATABASE microapp_remote_restore' >/dev/null
BACKUP_DUMP="$tmpdir/schema.restored.dump" \
RESTORE_ADMIN_URL="postgresql://microapp:microapp-test-only@127.0.0.1:5432/microapp_remote_restore" \
RESTORE_MIGRATOR_URL="postgresql://microapp_migrator:migrator-test-only@127.0.0.1:5432/microapp_remote_restore" \
RESTORE_RUNTIME_URL="postgresql://microapp_runtime:runtime-test-only@127.0.0.1:5432/microapp_remote_restore" \
RESTORE_PRODUCER_URL="postgresql://microapp_bcv_sync:bcv-sync-test-only@127.0.0.1:5432/microapp_remote_restore" \
RESTORE_DATABASE_NAME="microapp_remote_restore" \
MIGRATIONS_DIR="$repo_root/apps/api/migrations" \
  bash scripts/db/restore_remote_backup_ephemeral.sh

pg_restore --exit-on-error --single-transaction --no-owner --no-privileges --dbname="$migration_restore_url" "$tmpdir/schema.restored.dump"

MIGRATION_DATABASE_URL="$migration_restore_url" MIGRATIONS_DIR="$repo_root/apps/api/migrations" RESTORE_GRANTS_PROFILE=bcv-0037 \
  bash scripts/db/reapply_restore_role_grants.sh
psql "$migration_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0025_inventory_receipts.assertions.sql
psql "$migration_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0026_fx_contingency_management.assertions.sql
psql "$migration_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0027_bcv_nonbusiness_day_effective_date.assertions.sql
psql "$migration_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0028_carril_b1_quantity_mode_and_sale_snapshots.assertions.sql
psql "$migration_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0029_catalog_import_batches.assertions.sql
psql "$migration_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0030_fx_expiration_transition_fix.assertions.sql
psql "$migration_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0031_bcv_preserve_confirmed_daily_rate.assertions.sql
psql "$migration_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0032_owner_org_rename_invitations_force_shift_cleanup.assertions.sql
psql "$migration_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0033_platform_admins_and_tenant_provisioning.assertions.sql
psql "$schema_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0034_security_hardening_tenant_bcv_shifts.assertions.sql
psql "$schema_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0035_bcv_sync_applicability_preflight.assertions.sql
psql "$schema_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0036_catalog_search_and_sort_indexes.assertions.sql
psql "$schema_restore_url" -X -v ON_ERROR_STOP=1 -f apps/api/migrations/0037_sales_completed_at_indexes.assertions.sql

manifest() {
  psql "$1" -X -v ON_ERROR_STOP=1 -Atq <<'SQL'
-- pg_get_constraintdef() qualifies built-ins according to search_path.
-- Pin it identically for source and restored principals to keep the manifest canonical.
SET search_path = pg_catalog, public;
SELECT 'tables|' || COALESCE(string_agg(table_name, ',' ORDER BY table_name), '')
  FROM information_schema.tables
 WHERE table_schema = 'public' AND table_type = 'BASE TABLE';

SELECT 'columns|' || COALESCE(string_agg(
     c.relname || ':' || a.attname || ':'
     || pg_catalog.format_type(a.atttypid, a.atttypmod) || ':'
     || a.attnotnull::text || ':' || a.attidentity::text || ':' || a.attgenerated::text || ':'
     || COALESCE(coll_ns.nspname || '.' || coll.collname, '') || ':'
     || COALESCE(pg_catalog.md5(pg_catalog.pg_get_expr(ad.adbin, ad.adrelid)), ''),
     ';' ORDER BY c.relname, a.attnum
   ), '')
   FROM pg_catalog.pg_attribute a
   JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
   JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
   LEFT JOIN pg_catalog.pg_attrdef ad ON ad.adrelid = a.attrelid AND ad.adnum = a.attnum
   LEFT JOIN pg_catalog.pg_collation coll ON coll.oid = a.attcollation AND a.attcollation <> 0
   LEFT JOIN pg_catalog.pg_namespace coll_ns ON coll_ns.oid = coll.collnamespace
  WHERE n.nspname = 'public' AND c.relkind IN ('r','p','v','m','f')
    AND a.attnum > 0 AND NOT a.attisdropped;

 SELECT 'relation_definitions|' || COALESCE(string_agg(
     c.relname || ':' || c.relkind::text || ':' || c.relpersistence::text || ':'
     || c.relispartition::text || ':' || c.relreplident::text || ':'
     || COALESCE(array_to_string(c.reloptions, ','), '') || ':'
     || CASE WHEN c.relkind IN ('v','m')
          THEN pg_catalog.md5(pg_catalog.pg_get_viewdef(c.oid, true)) ELSE '' END,
     ';' ORDER BY c.relname
   ), '')
   FROM pg_catalog.pg_class c
   JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind IN ('r','p','v','m','f');

 SELECT 'partition_tree|' || COALESCE(string_agg(
     parent.relname || ':' || child.relname || ':'
     || COALESCE(pg_catalog.pg_get_expr(child.relpartbound, child.oid), ''),
     ';' ORDER BY parent.relname, child.relname
   ), '')
   FROM pg_catalog.pg_inherits inh
   JOIN pg_catalog.pg_class parent ON parent.oid = inh.inhparent
   JOIN pg_catalog.pg_class child ON child.oid = inh.inhrelid
   JOIN pg_catalog.pg_namespace n ON n.oid = parent.relnamespace
  WHERE n.nspname = 'public';
 SELECT 'types|' || COALESCE(string_agg(
     t.typname || ':' || t.typtype::text || ':'
     || CASE WHEN t.typtype = 'd'
          THEN pg_catalog.format_type(t.typbasetype, t.typtypmod) ELSE '' END
     || ':' || t.typnotnull::text || ':' || COALESCE(t.typdefault, ''),
     ';' ORDER BY t.typname
   ), '')
   FROM pg_catalog.pg_type t
   JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public' AND t.typtype IN ('d','e','r','m') AND t.typisdefined;
 SELECT 'enum_labels|' || COALESCE(string_agg(
     t.typname || ':' || e.enumlabel || ':' || e.enumsortorder::text,
     ';' ORDER BY t.typname, e.enumsortorder
   ), '')
   FROM pg_catalog.pg_enum e
   JOIN pg_catalog.pg_type t ON t.oid = e.enumtypid
   JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
  WHERE n.nspname = 'public';
 SELECT 'event_triggers|' || COALESCE(string_agg(
     e.evtname || ':' || e.evtevent::text || ':' || e.evtenabled::text || ':'
     || COALESCE(array_to_string(e.evttags, ','), '') || ':'
     || pg_catalog.md5(pg_catalog.pg_get_functiondef(e.evtfoid)),
     ';' ORDER BY e.evtname
   ), '')
   FROM pg_catalog.pg_event_trigger e;
SELECT 'required_core_objects|' || count(*)::text
  FROM (VALUES
    ('organizations'), ('app_users'), ('organization_members'),
    ('auth_allowlist'), ('auth_bootstrap'), ('suppliers'), ('products'),
    ('exchange_rates'), ('sales'), ('sale_items'), ('payments'),
    ('inventory_movements'), ('audit_logs'), ('branches'),
    ('branch_memberships'), ('registers'), ('register_shifts'),
    ('warehouses'), ('inventory_counts'), ('inventory_count_lines'),
    ('inventory_balances'), ('warehouse_inventory_movements'), ('inventory_receipts'), ('inventory_receipt_lines'), ('bcv_sync_state'),
    ('fx_user_pin_credentials'), ('fx_contingency_delegations'), ('fx_contingency_authorizations'),
    ('fx_contingency_events'), ('bcv_sync_success_observations'), ('platform_admins'), ('platform_audit_logs'),
    ('schema_migrations')
  ) AS required(table_name)
 WHERE pg_catalog.to_regclass('public.' || required.table_name) IS NOT NULL;
SELECT 'constraints|' || COALESCE(string_agg(
     c.relname || ':' || con.conname || ':' || pg_catalog.md5(pg_catalog.pg_get_constraintdef(con.oid))
     || ':' || con.convalidated::text || ':' || con.condeferrable::text
     || ':' || con.condeferred::text || ':' || con.connoinherit::text,
     ';' ORDER BY c.relname, con.conname
   ), '')
  FROM pg_catalog.pg_constraint con
  JOIN pg_catalog.pg_class c ON c.oid = con.conrelid
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
 WHERE n.nspname = 'public';

SELECT 'indexes|' || COALESCE(string_agg(
     tbl.relname || ':' || idx.relname || ':' || pg_catalog.md5(pg_catalog.pg_get_indexdef(idx.oid))
     || ':' || ix.indisvalid::text || ':' || ix.indisready::text || ':' || ix.indislive::text
     || ':' || ix.indisunique::text || ':' || ix.indisprimary::text || ':' || ix.indisexclusion::text
     || ':' || ix.indisreplident::text || ':' || ix.indnullsnotdistinct::text,
     ';' ORDER BY tbl.relname, idx.relname
   ), '')
   FROM pg_catalog.pg_index ix
   JOIN pg_catalog.pg_class idx ON idx.oid = ix.indexrelid
   JOIN pg_catalog.pg_class tbl ON tbl.oid = ix.indrelid
   JOIN pg_catalog.pg_namespace n ON n.oid = tbl.relnamespace
  WHERE n.nspname = 'public';

SELECT 'triggers|' || COALESCE(string_agg(c.relname || ':' || t.tgname || ':' || t.tgenabled::text || ':' || pg_catalog.md5(pg_catalog.pg_get_triggerdef(t.oid)), ';' ORDER BY c.relname, t.tgname), '')
  FROM pg_catalog.pg_trigger t
  JOIN pg_catalog.pg_class c ON c.oid = t.tgrelid
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
 WHERE n.nspname = 'public' AND NOT t.tgisinternal;

SELECT 'sequences|' || COALESCE(string_agg(c.relname || ':' || pg_catalog.format_type(s.seqtypid, NULL) || ':' || s.seqstart::text || ':' || s.seqincrement::text || ':' || s.seqmin::text || ':' || s.seqmax::text || ':' || s.seqcache::text || ':' || s.seqcycle::text, ';' ORDER BY c.relname), '')
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  JOIN pg_catalog.pg_sequence s ON s.seqrelid = c.oid
 WHERE n.nspname = 'public';
SELECT 'sequence_state|' || COALESCE(string_agg(sequencename || ':' || COALESCE(last_value::text, 'NULL'), ';' ORDER BY sequencename), '')
  FROM pg_catalog.pg_sequences
 WHERE schemaname = 'public';
SELECT 'extensions|' || COALESCE(string_agg(e.extname || ':' || e.extversion || ':' || n.nspname, ';' ORDER BY e.extname), '')
  FROM pg_catalog.pg_extension e
  JOIN pg_catalog.pg_namespace n ON n.oid = e.extnamespace;
SELECT 'functions|' || COALESCE(string_agg(p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || '):' || pg_catalog.md5(pg_catalog.pg_get_functiondef(p.oid)), ';' ORDER BY p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid)), '')
  FROM pg_catalog.pg_proc p
  JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
 WHERE n.nspname = 'public' AND p.prokind IN ('f', 'p');
SELECT 'migration_ledger|' || COALESCE(string_agg(version || ':' || filename || ':' || checksum || ':' || state || ':' || extract(epoch FROM applied_at)::text, ';' ORDER BY version), '')
  FROM public.schema_migrations;
SELECT 'intent_table|' || (pg_catalog.to_regclass('public.inventory_balance_ledger_intents') IS NOT NULL)::text;
SELECT 'projection_function|' || (pg_catalog.to_regprocedure('public.project_inventory_movement_to_balance()') IS NOT NULL)::text;
SELECT 'bcv_sync_state_table|' || (pg_catalog.to_regclass('public.bcv_sync_state') IS NOT NULL)::text;

-- Ownership, ACLs, RLS and policies must survive the actual restore.
SELECT 'relation_owners|' || COALESCE(string_agg(c.relname || ':' || pg_catalog.pg_get_userbyid(c.relowner), ';' ORDER BY c.relname), '')
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
 WHERE n.nspname = 'public' AND c.relkind IN ('r','p','v','m','S','f');

SELECT 'function_owners|' || COALESCE(string_agg(p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || '):' || pg_catalog.pg_get_userbyid(p.proowner), ';' ORDER BY p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid)), '')
  FROM pg_catalog.pg_proc p
  JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
 WHERE n.nspname = 'public' AND p.prokind IN ('f','p');
SELECT 'schema_owner_acl|' || COALESCE(string_agg(n.nspname || ':' || pg_catalog.pg_get_userbyid(n.nspowner) || ':' || COALESCE(n.nspacl::text, ''), ';' ORDER BY n.nspname), '')
  FROM pg_catalog.pg_namespace n WHERE n.nspname = 'public';
SELECT 'relation_acl|' || COALESCE(string_agg(
    c.relname || ':' || CASE WHEN a.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(a.grantee) END
    || ':' || pg_catalog.pg_get_userbyid(a.grantor) || ':' || a.privilege_type || ':' || a.is_grantable::text,
    ';' ORDER BY c.relname, a.grantee, a.grantor, a.privilege_type
  ), '')
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  CROSS JOIN LATERAL pg_catalog.aclexplode(
    COALESCE(c.relacl, pg_catalog.acldefault(CASE WHEN c.relkind = 'S' THEN 'S'::"char" ELSE 'r'::"char" END, c.relowner))
  ) AS a
 WHERE n.nspname = 'public' AND c.relkind IN ('r','p','v','m','S','f')

   AND a.grantee <> c.relowner;
SELECT 'column_acl|' || COALESCE(string_agg(
    c.relname || ':' || a.attname || ':'
    || CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(acl.grantee) END
    || ':' || pg_catalog.pg_get_userbyid(acl.grantor) || ':' || acl.privilege_type || ':' || acl.is_grantable::text,
    ';' ORDER BY c.relname, a.attnum, acl.grantee, acl.grantor, acl.privilege_type
  ), '')
  FROM pg_catalog.pg_attribute a
  JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  CROSS JOIN LATERAL pg_catalog.aclexplode(a.attacl) acl
 WHERE n.nspname = 'public' AND a.attnum > 0 AND NOT a.attisdropped

   AND acl.grantee <> c.relowner;
SELECT 'function_acl|' || COALESCE(string_agg(
    p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || '):'
    || CASE WHEN a.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(a.grantee) END
    || ':' || pg_catalog.pg_get_userbyid(a.grantor) || ':' || a.privilege_type || ':' || a.is_grantable::text,
    ';' ORDER BY p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid), a.grantee, a.grantor, a.privilege_type
  ), '')
  FROM pg_catalog.pg_proc p
  JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
  CROSS JOIN LATERAL pg_catalog.aclexplode(COALESCE(p.proacl, pg_catalog.acldefault('f'::"char", p.proowner))) AS a
 WHERE n.nspname = 'public' AND p.prokind IN ('f','p')
   AND a.grantee <> p.proowner;
SELECT 'default_acl|' || COALESCE(string_agg(
    pg_catalog.pg_get_userbyid(d.defaclrole) || ':' || COALESCE(n.nspname, '*') || ':' || d.defaclobjtype::text || ':' || COALESCE(d.defaclacl::text, ''),
    ';' ORDER BY d.defaclrole, d.defaclnamespace, d.defaclobjtype
  ), '')
  FROM pg_catalog.pg_default_acl d
  LEFT JOIN pg_catalog.pg_namespace n ON n.oid = d.defaclnamespace;
SELECT 'rls|' || COALESCE(string_agg(c.relname || ':' || c.relrowsecurity::text || ':' || c.relforcerowsecurity::text, ';' ORDER BY c.relname), '')
  FROM pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
 WHERE n.nspname = 'public' AND c.relkind IN ('r','p');

SELECT 'policies|' || COALESCE(string_agg(
    schemaname || ':' || tablename || ':' || policyname || ':' || permissive || ':'
    || array_to_string(roles, ',') || ':' || cmd || ':' || COALESCE(qual, '') || ':' || COALESCE(with_check, ''),
    ';' ORDER BY schemaname, tablename, policyname
  ), '')
  FROM pg_catalog.pg_policies WHERE schemaname = 'public';

SELECT 'role_contract|' || COALESCE(string_agg(
    rolname || ':' || rolcanlogin::text || ':' || rolsuper::text || ':' || rolcreatedb::text
    || ':' || rolcreaterole::text || ':' || rolreplication::text || ':' || rolbypassrls::text
    || ':' || rolinherit::text || ':' || COALESCE(array_to_string(rolconfig, ','), ''),
    ';' ORDER BY rolname
  ), '')
  FROM pg_catalog.pg_roles
 WHERE rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync');
SELECT 'role_memberships|' || COALESCE(string_agg(
    pg_catalog.pg_get_userbyid(m.roleid) || ':' || pg_catalog.pg_get_userbyid(m.member)
    || ':' || m.admin_option::text || ':' || m.inherit_option::text || ':' || m.set_option::text,
    ';' ORDER BY m.roleid, m.member
  ), '')
  FROM pg_catalog.pg_auth_members m
  JOIN pg_catalog.pg_roles r ON r.oid IN (m.roleid, m.member)
 WHERE r.rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync');
SELECT 'effective_table_privileges|' || COALESCE(string_agg(
    r.rolname || ':' || c.relname || ':' || p.privilege || ':'
    || pg_catalog.has_table_privilege(r.rolname, c.oid, p.privilege)::text,
    ';' ORDER BY r.rolname, c.relname, p.privilege
  ), '')
  FROM pg_catalog.pg_roles r
  CROSS JOIN pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  CROSS JOIN (VALUES ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER'),('MAINTAIN')) AS p(privilege)
 WHERE r.rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync')
   AND n.nspname = 'public' AND c.relkind IN ('r','p','v','m','f');

SELECT 'effective_column_privileges|' || COALESCE(string_agg(
    r.rolname || ':' || c.relname || ':' || a.attname || ':' || p.privilege || ':'
    || pg_catalog.has_column_privilege(r.rolname, c.oid, a.attname::text, p.privilege)::text,
    ';' ORDER BY r.rolname, c.relname, a.attnum, p.privilege
  ), '')
  FROM pg_catalog.pg_roles r
  CROSS JOIN pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  JOIN pg_catalog.pg_attribute a ON a.attrelid = c.oid
  CROSS JOIN (VALUES ('SELECT'),('INSERT'),('UPDATE'),('REFERENCES')) AS p(privilege)
 WHERE r.rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync')
   AND n.nspname = 'public' AND c.relname IN ('bcv_sync_state','exchange_rates')
   AND a.attnum > 0 AND NOT a.attisdropped;
SELECT 'effective_sequence_privileges|' || COALESCE(string_agg(
    r.rolname || ':' || c.relname || ':' || p.privilege || ':'
    || pg_catalog.has_sequence_privilege(r.rolname, c.oid, p.privilege)::text,
    ';' ORDER BY r.rolname, c.relname, p.privilege
  ), '')
  FROM pg_catalog.pg_roles r
  CROSS JOIN pg_catalog.pg_class c
  JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
  CROSS JOIN (VALUES ('USAGE'),('SELECT'),('UPDATE')) AS p(privilege)
 WHERE r.rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync')
   AND n.nspname = 'public' AND c.relkind = 'S';
SELECT 'effective_function_privileges|' || COALESCE(string_agg(
    r.rolname || ':' || p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || '):'
    || pg_catalog.has_function_privilege(r.rolname, p.oid, 'EXECUTE')::text,
    ';' ORDER BY r.rolname, p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid)
  ), '')
  FROM pg_catalog.pg_roles r
  CROSS JOIN pg_catalog.pg_proc p
  JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
 WHERE r.rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync')
   AND n.nspname = 'public' AND p.prokind IN ('f','p');
SELECT 'effective_schema_privileges|' || COALESCE(string_agg(
    r.rolname || ':' || n.nspname || ':' || p.privilege || ':'
    || pg_catalog.has_schema_privilege(r.rolname, n.oid, p.privilege)::text,
    ';' ORDER BY r.rolname, n.nspname, p.privilege
  ), '')
  FROM pg_catalog.pg_roles r
  CROSS JOIN pg_catalog.pg_namespace n
  CROSS JOIN (VALUES ('USAGE'),('CREATE')) AS p(privilege)
 WHERE r.rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync')
   AND n.nspname = 'public';
SELECT 'database_acl|' || pg_catalog.pg_get_userbyid(d.datdba) || ':' || COALESCE(d.datacl::text, '')
  FROM pg_catalog.pg_database d WHERE d.datname = pg_catalog.current_database();

-- Synthetic business graph: counts, ledger movements, balance, checkout and audit.
SELECT 'fixture_organizations|' || count(*)::text
  FROM public.organizations
 WHERE id IN ('11111111-1111-4111-8111-111111111111','14141414-1414-4414-8414-141414141414');
SELECT 'fixture_organization_members|' || count(*)::text
  FROM public.organization_members
 WHERE (organization_id = '11111111-1111-4111-8111-111111111111' AND user_id = '22222222-2222-4222-8222-222222222222' AND role = 'owner')
    OR (organization_id = '14141414-1414-4414-8414-141414141414' AND user_id = '15151515-1515-4515-8515-151515151515' AND role = 'owner');
SELECT 'fixture_auth_allowlist|' || count(*)::text
  FROM public.auth_allowlist
 WHERE email IN ('backup-restore@example.invalid','backup-restore-tenant-b@example.invalid');
SELECT 'fixture_branch_memberships|' || count(*)::text
  FROM public.branch_memberships bm
  JOIN public.organization_members om
    ON om.organization_id=bm.organization_id AND om.user_id=bm.user_id
  JOIN public.branches b
    ON b.organization_id=bm.organization_id AND b.id=bm.branch_id
 WHERE bm.is_active
   AND ((bm.organization_id='11111111-1111-4111-8111-111111111111' AND bm.branch_id='33333333-3333-4333-8333-333333333333' AND bm.user_id='22222222-2222-4222-8222-222222222222')
     OR (bm.organization_id='14141414-1414-4414-8414-141414141414' AND bm.branch_id='16161616-1616-4616-8616-161616161616' AND bm.user_id='15151515-1515-4515-8515-151515151515'));
SELECT 'fixture_supplier_products|' || count(*)::text
  FROM public.products p
  JOIN public.suppliers s ON s.organization_id=p.organization_id AND s.id=p.supplier_id
 WHERE p.id IN ('77777777-7777-4777-8777-777777777777','18181818-1818-4818-8818-181818181818');
SELECT 'fixture_products_legacy_stock|' || COALESCE(string_agg(id::text || ':' || stock_quantity::text, ';' ORDER BY id), '')
  FROM public.products
 WHERE id IN ('77777777-7777-4777-8777-777777777777','18181818-1818-4818-8818-181818181818');
SELECT 'fixture_tenant_b_graph|' || count(*)::text
  FROM public.organizations o
  JOIN public.branches b ON b.organization_id=o.id
  JOIN public.branch_memberships bm ON bm.organization_id=o.id AND bm.branch_id=b.id
  JOIN public.warehouses w ON w.organization_id=o.id AND w.branch_id=b.id
  JOIN public.products p ON p.organization_id=o.id
  JOIN public.inventory_balances ib ON ib.organization_id=o.id AND ib.warehouse_id=w.id AND ib.product_id=p.id
 WHERE o.id='14141414-1414-4414-8414-141414141414'
   AND b.id='16161616-1616-4616-8616-161616161616'
   AND bm.user_id='15151515-1515-4515-8515-151515151515'
   AND w.id='19191919-1919-4919-8919-191919191919'
   AND p.id='18181818-1818-4818-8818-181818181818'
   AND ib.on_hand_quantity=8.000 AND ib.balance_version=2;
SELECT 'fixture_cross_tenant_links|' || count(*)::text
  FROM public.inventory_balances ib
  JOIN public.warehouses w ON w.id=ib.warehouse_id
  JOIN public.products p ON p.id=ib.product_id
 WHERE ib.organization_id <> w.organization_id
    OR ib.organization_id <> p.organization_id
    OR ib.branch_id <> w.branch_id;
SELECT 'fixture_register_shift|' || count(*)::text
  FROM public.register_shifts
 WHERE id = '55555555-5555-4555-8555-555555555555' AND closed_at IS NOT NULL AND closing_cash_usd = 30.0000 AND closing_cash_ves = 0.00 AND closed_by_user_id = cashier_user_id;
SELECT 'fixture_counts|' || count(*)::text
  FROM public.inventory_counts
 WHERE id IN ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','cccccccc-cccc-4ccc-8ccc-cccccccccccc','20202020-2020-4020-8020-202020202020')
   AND status = 'confirmed';
SELECT 'fixture_count_lines|' || count(*)::text
  FROM public.inventory_count_lines
 WHERE count_id IN ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','cccccccc-cccc-4ccc-8ccc-cccccccccccc','20202020-2020-4020-8020-202020202020');
SELECT 'fixture_balances|' || COALESCE(string_agg(
    organization_id::text || ':' || on_hand_quantity::text || ':' || reserved_quantity::text || ':' || balance_version::text,
    ';' ORDER BY organization_id, warehouse_id, product_id
  ), '')
  FROM public.inventory_balances
 WHERE (organization_id = '11111111-1111-4111-8111-111111111111' AND warehouse_id = '99999999-9999-4999-8999-999999999999' AND product_id = '77777777-7777-4777-8777-777777777777')
    OR (organization_id = '14141414-1414-4414-8414-141414141414' AND warehouse_id = '19191919-1919-4919-8919-191919191919' AND product_id = '18181818-1818-4818-8818-181818181818');
SELECT 'fixture_movements|' || COALESCE(string_agg(
    organization_id::text || ':' || movement_type || ':' || quantity_delta::text || ':' || COALESCE(reference_type, '') || ':' || COALESCE(reference_id::text, ''),
    ';' ORDER BY created_at, id
  ), '')
  FROM public.warehouse_inventory_movements
 WHERE (organization_id = '11111111-1111-4111-8111-111111111111' AND product_id = '77777777-7777-4777-8777-777777777777')
    OR (organization_id = '14141414-1414-4414-8414-141414141414' AND product_id = '18181818-1818-4818-8818-181818181818');
SELECT 'fixture_ledger_projection|' || (
     pg_catalog.to_regclass('public.inventory_balance_ledger_intents') IS NULL
     AND pg_catalog.to_regprocedure('public.project_inventory_movement_to_balance()') IS NOT NULL
   )::text;
SELECT 'fixture_completed_sale|' || count(*)::text
  FROM public.sales
 WHERE id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'
   AND status = 'completed' AND settlement_currency = 'USD'
   AND branch_id = '33333333-3333-4333-8333-333333333333'
   AND register_shift_id = '55555555-5555-4555-8555-555555555555'
   AND warehouse_id = '99999999-9999-4999-8999-999999999999'
   AND total_usd = 10.0000 AND total_ves_snapshot = 2501.23;
SELECT 'fixture_sale_items|' || count(*)::text
  FROM public.sale_items
 WHERE sale_id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'
   AND product_id = '77777777-7777-4777-8777-777777777777'
   AND quantity = 2.000 AND unit_snapshot = 'unidad' AND quantity_mode_snapshot = 'integer'
   AND line_total_usd = 10.0000 AND line_total_ves = 2501.23;
SELECT 'fixture_payments|' || count(*)::text
  FROM public.payments
 WHERE sale_id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'
   AND currency = 'USD' AND amount = 10.0000 AND usd_equivalent_snapshot = 10.0000;
SELECT 'fixture_audit|' || count(*)::text
  FROM public.audit_logs
 WHERE organization_id = '11111111-1111-4111-8111-111111111111'
   AND actor_user_id = '22222222-2222-4222-8222-222222222222'
   AND action = 'sale.completed' AND entity_id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
SELECT 'fixture_cross_table_relationships|' || count(*)::text
  FROM public.sales s
  JOIN public.branches b
    ON b.organization_id = s.organization_id AND b.id = s.branch_id
  JOIN public.register_shifts rs
    ON rs.organization_id = s.organization_id AND rs.branch_id = s.branch_id AND rs.id = s.register_shift_id
  JOIN public.warehouses w
    ON w.organization_id = s.organization_id AND w.branch_id = s.branch_id AND w.id = s.warehouse_id
  JOIN public.sale_items si
    ON si.organization_id = s.organization_id AND si.sale_id = s.id
  JOIN public.products p
    ON p.organization_id = si.organization_id AND p.id = si.product_id
  JOIN public.payments pay
    ON pay.organization_id = s.organization_id AND pay.sale_id = s.id
  JOIN public.warehouse_inventory_movements m
    ON m.organization_id = s.organization_id AND m.branch_id = s.branch_id
   AND m.warehouse_id = s.warehouse_id AND m.product_id = si.product_id
   AND m.movement_type = 'sale' AND m.reference_id = s.id
  JOIN public.audit_logs a
    ON a.organization_id = s.organization_id AND a.actor_user_id = s.created_by
   AND a.action = 'sale.completed' AND a.entity_id = s.id::text
  JOIN public.exchange_rates er
    ON er.id=s.exchange_rate_id AND er.rate=s.exchange_rate_snapshot
   AND er.source='BCV_OFFICIAL_HTML_V1' AND er.validation_status='valid'
   AND er.effective_date=(now() AT TIME ZONE 'America/Caracas')::date
  JOIN public.bcv_sync_state sync
    ON sync.singleton=true AND sync.last_outcome IN ('inserted','unchanged')
   AND sync.last_success_at IS NOT NULL
   AND sync.last_effective_date=(now() AT TIME ZONE 'America/Caracas')::date
 WHERE s.id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
SQL
}

source_manifest="$(manifest "$schema_source_url")"
restored_manifest="$(manifest "$schema_restore_url")"

if [[ -n "${DR_DRILL_REPORT_DIR:-}" ]]; then
  printf '%s\\n' "$source_manifest" | sha256sum | awk '{print $1}' > "$DR_DRILL_REPORT_DIR/source-manifest.sha256"
  printf '%s\\n' "$restored_manifest" | sha256sum | awk '{print $1}' > "$DR_DRILL_REPORT_DIR/restored-manifest.sha256"
fi
if [[ "$source_manifest" != "$restored_manifest" ]]; then
  echo "Restored schema/data manifest differs from source:" >&2
  diff -u <(printf '%s\n' "$source_manifest") <(printf '%s\n' "$restored_manifest") || true
  exit 1
fi

restored_role_search_paths="$(role_search_path_manifest "$migration_restore_url" "$runtime_restore_url" "$producer_restore_url")"
if [[ "$source_role_search_paths" != "$restored_role_search_paths" ]]; then
  echo "Effective role search_path differs after restore." >&2
  diff -u <(printf '%s\n' "$source_role_search_paths") <(printf '%s\n' "$restored_role_search_paths") || true
  exit 1
fi


fixture_assertions() {
  psql "$1" -X -v ON_ERROR_STOP=1 -Atqc "
SELECT
  (SELECT count(*) = 2 FROM public.organizations WHERE id IN ('11111111-1111-4111-8111-111111111111','14141414-1414-4414-8414-141414141414'))
  AND (SELECT count(*) = 2 FROM public.organization_members WHERE (organization_id='11111111-1111-4111-8111-111111111111' AND user_id='22222222-2222-4222-8222-222222222222' AND role='owner') OR (organization_id='14141414-1414-4414-8414-141414141414' AND user_id='15151515-1515-4515-8515-151515151515' AND role='owner'))
  AND (SELECT count(*) = 2 FROM public.auth_allowlist WHERE email IN ('backup-restore@example.invalid','backup-restore-tenant-b@example.invalid'))
  AND (SELECT count(*) = 2 FROM public.branch_memberships bm JOIN public.organization_members om ON om.organization_id=bm.organization_id AND om.user_id=bm.user_id JOIN public.branches b ON b.organization_id=bm.organization_id AND b.id=bm.branch_id WHERE bm.is_active AND ((bm.organization_id='11111111-1111-4111-8111-111111111111' AND bm.branch_id='33333333-3333-4333-8333-333333333333' AND bm.user_id='22222222-2222-4222-8222-222222222222') OR (bm.organization_id='14141414-1414-4414-8414-141414141414' AND bm.branch_id='16161616-1616-4616-8616-161616161616' AND bm.user_id='15151515-1515-4515-8515-151515151515')))
  AND (SELECT count(*) = 2 FROM public.products p JOIN public.suppliers s ON s.organization_id=p.organization_id AND s.id=p.supplier_id WHERE p.id IN ('77777777-7777-4777-8777-777777777777','18181818-1818-4818-8818-181818181818'))
  AND (SELECT count(*) = 2 FROM public.products WHERE id IN ('77777777-7777-4777-8777-777777777777','18181818-1818-4818-8818-181818181818') AND stock_quantity=0.000)
  AND (SELECT count(*) = 2 FROM public.warehouses WHERE id IN ('99999999-9999-4999-8999-999999999999','19191919-1919-4919-8919-191919191919'))
  AND (SELECT count(*) = 1 FROM public.register_shifts WHERE id = '55555555-5555-4555-8555-555555555555' AND closed_at IS NOT NULL AND closing_cash_usd = 30.0000 AND closing_cash_ves = 0.00 AND closed_by_user_id = cashier_user_id AND closed_by_user_id = '22222222-2222-4222-8222-222222222222')
  AND (SELECT count(*) = 3 FROM public.inventory_counts WHERE id IN ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','cccccccc-cccc-4ccc-8ccc-cccccccccccc','20202020-2020-4020-8020-202020202020') AND status='confirmed')
  AND (SELECT count(*) = 3 FROM public.inventory_count_lines WHERE count_id IN ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','cccccccc-cccc-4ccc-8ccc-cccccccccccc','20202020-2020-4020-8020-202020202020'))
  AND (SELECT count(*) = 1 FROM public.inventory_balances WHERE organization_id='11111111-1111-4111-8111-111111111111' AND warehouse_id='99999999-9999-4999-8999-999999999999' AND product_id='77777777-7777-4777-8777-777777777777' AND on_hand_quantity=9.000 AND balance_version=3)
  AND (SELECT count(*) = 1 FROM public.inventory_balances WHERE organization_id='14141414-1414-4414-8414-141414141414' AND warehouse_id='19191919-1919-4919-8919-191919191919' AND product_id='18181818-1818-4818-8818-181818181818' AND on_hand_quantity=8.000 AND balance_version=2)
  AND (SELECT count(*) = 5 FROM public.warehouse_inventory_movements WHERE organization_id IN ('11111111-1111-4111-8111-111111111111','14141414-1414-4414-8414-141414141414') AND product_id IN ('77777777-7777-4777-8777-777777777777','18181818-1818-4818-8818-181818181818'))
  AND (SELECT pg_catalog.to_regclass('public.inventory_balance_ledger_intents') IS NULL
          AND pg_catalog.to_regprocedure('public.project_inventory_movement_to_balance()') IS NOT NULL)
  AND (SELECT count(*) = 1 FROM public.organizations o JOIN public.branches b ON b.organization_id=o.id JOIN public.branch_memberships bm ON bm.organization_id=o.id AND bm.branch_id=b.id JOIN public.warehouses w ON w.organization_id=o.id AND w.branch_id=b.id JOIN public.products p ON p.organization_id=o.id JOIN public.inventory_balances ib ON ib.organization_id=o.id AND ib.warehouse_id=w.id AND ib.product_id=p.id WHERE o.id='14141414-1414-4414-8414-141414141414' AND b.id='16161616-1616-4616-8616-161616161616' AND bm.user_id='15151515-1515-4515-8515-151515151515' AND w.id='19191919-1919-4919-8919-191919191919' AND p.id='18181818-1818-4818-8818-181818181818' AND ib.on_hand_quantity=8.000 AND ib.balance_version=2)
  AND (SELECT count(*) = 0 FROM public.inventory_balances ib JOIN public.warehouses w ON w.id=ib.warehouse_id JOIN public.products p ON p.id=ib.product_id WHERE ib.organization_id<>w.organization_id OR ib.organization_id<>p.organization_id OR ib.branch_id<>w.branch_id)
  AND (SELECT count(*) = 1 FROM public.auth_bootstrap WHERE id=true AND consumed_at IS NOT NULL AND created_organization_id='11111111-1111-4111-8111-111111111111')
  AND (SELECT count(*) = 1 FROM public.exchange_rates
        WHERE id='88888888-8888-4888-8888-888888888888'
          AND source='BCV_OFFICIAL_HTML_V1' AND validation_status='valid'
          AND effective_date=(now() AT TIME ZONE 'America/Caracas')::date)
   AND (SELECT count(*) = 1 FROM public.bcv_sync_state
        WHERE singleton=true AND last_outcome='inserted'
          AND last_success_at IS NOT NULL
          AND last_effective_date=(now() AT TIME ZONE 'America/Caracas')::date)
  AND (SELECT count(*) = 1 FROM public.sales WHERE id='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee' AND status='completed' AND settlement_currency='USD' AND branch_id='33333333-3333-4333-8333-333333333333' AND register_shift_id='55555555-5555-4555-8555-555555555555' AND warehouse_id='99999999-9999-4999-8999-999999999999' AND total_usd=10.0000 AND total_ves_snapshot=2501.23)
  AND (SELECT count(*) = 1 FROM public.sale_items WHERE sale_id='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee' AND product_id='77777777-7777-4777-8777-777777777777' AND quantity=2.000 AND line_total_usd=10.0000 AND line_total_ves=2501.23)
  AND (SELECT count(*) = 1 FROM public.payments WHERE sale_id='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee' AND currency='USD' AND amount=10.0000 AND usd_equivalent_snapshot=10.0000 AND allocation_position=1)
  AND (SELECT count(*) = 1 FROM public.audit_logs WHERE action='sale.completed' AND entity_id='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee')
  AND (SELECT count(*) = 1
    FROM public.sales s
    JOIN public.branches b ON b.organization_id=s.organization_id AND b.id=s.branch_id
    JOIN public.register_shifts rs ON rs.organization_id=s.organization_id AND rs.branch_id=s.branch_id AND rs.id=s.register_shift_id
    JOIN public.warehouses w ON w.organization_id=s.organization_id AND w.branch_id=s.branch_id AND w.id=s.warehouse_id
    JOIN public.sale_items si ON si.organization_id=s.organization_id AND si.sale_id=s.id
    JOIN public.products p ON p.organization_id=si.organization_id AND p.id=si.product_id
    JOIN public.payments pay ON pay.organization_id=s.organization_id AND pay.sale_id=s.id
    JOIN public.warehouse_inventory_movements m ON m.organization_id=s.organization_id AND m.branch_id=s.branch_id AND m.warehouse_id=s.warehouse_id AND m.product_id=si.product_id AND m.movement_type='sale' AND m.reference_id=s.id
    JOIN public.audit_logs a ON a.organization_id=s.organization_id AND a.actor_user_id=s.created_by AND a.action='sale.completed' AND a.entity_id=s.id::text
    JOIN public.exchange_rates er ON er.id=s.exchange_rate_id AND er.rate=s.exchange_rate_snapshot
    WHERE s.id='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee')
  AND (SELECT count(*) = 1 FROM public.inventory_count_lines
       WHERE count_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' AND counted_quantity=10.000)
  AND (SELECT count(*) = 1 FROM public.inventory_count_lines
       WHERE count_id='cccccccc-cccc-4ccc-8ccc-cccccccccccc'
         AND counted_quantity=11.000 AND expected_on_hand_quantity=10.000
         AND expected_balance_version=1)
  AND (SELECT count(*) = 0
       FROM public.inventory_balances b
       WHERE b.organization_id IN ('11111111-1111-4111-8111-111111111111','14141414-1414-4414-8414-141414141414')
         AND b.on_hand_quantity <> COALESCE((
           SELECT sum(m.quantity_delta)
           FROM public.warehouse_inventory_movements m
           WHERE m.organization_id=b.organization_id AND m.branch_id=b.branch_id
             AND m.warehouse_id=b.warehouse_id AND m.product_id=b.product_id
         ), 0))
  AND (SELECT count(*) = 0
       FROM public.warehouse_inventory_movements m
       LEFT JOIN public.inventory_balances b
         ON b.organization_id=m.organization_id AND b.branch_id=m.branch_id
        AND b.warehouse_id=m.warehouse_id AND b.product_id=m.product_id
       WHERE m.organization_id IN ('11111111-1111-4111-8111-111111111111','14141414-1414-4414-8414-141414141414')
         AND b.product_id IS NULL)
  AND (SELECT count(*) = 1 FROM public.sales s
       WHERE s.id='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'
         AND s.total_usd=(SELECT sum(si.line_total_usd) FROM public.sale_items si WHERE si.sale_id=s.id)
         AND s.total_usd=(SELECT sum(pay.usd_equivalent_snapshot) FROM public.payments pay WHERE pay.sale_id=s.id))
  AND (SELECT count(*) = 1 FROM public.inventory_receipts
       WHERE organization_id='14141414-1414-4414-8414-141414141414'
         AND branch_id='16161616-1616-4616-8616-161616161616'
         AND warehouse_id='19191919-1919-4919-8919-191919191919'
         AND reason='Synthetic restore receipt 0025'
         AND idempotency_key='synthetic-restore-receipt-0025'
         AND request_hash=repeat('f',64)
         AND created_by='15151515-1515-4515-8515-151515151515')
  AND (SELECT count(*) = 1 FROM public.inventory_receipt_lines
       WHERE organization_id='14141414-1414-4414-8414-141414141414'
         AND receipt_id=(SELECT id FROM public.inventory_receipts WHERE idempotency_key='synthetic-restore-receipt-0025')
         AND product_id='18181818-1818-4818-8818-181818181818'
         AND quantity=3.000 AND unit_cost_usd=2.0000)
  AND (SELECT count(*) = 1 FROM public.warehouse_inventory_movements
       WHERE organization_id='14141414-1414-4414-8414-141414141414'
         AND movement_type='purchase_receipt' AND quantity_delta=3.000
         AND reference_type='inventory_receipt'
         AND reference_id=(SELECT id FROM public.inventory_receipts WHERE idempotency_key='synthetic-restore-receipt-0025')
         AND product_id='18181818-1818-4818-8818-181818181818')
  AND (SELECT count(*) = 1 FROM public.fx_user_pin_credentials
       WHERE organization_id='11111111-1111-4111-8111-111111111111'
         AND user_id='22222222-2222-4222-8222-222222222222'
         AND kdf_version='pbkdf2-sha256-v1' AND iterations=100000
         AND salt=decode(repeat('5a',16),'hex')
         AND pin_hash=decode(repeat('a5',32),'hex'))
  AND (SELECT count(*) = 1 FROM public.fx_contingency_delegations
       WHERE id='24242424-2424-4424-8424-242424242424'
         AND organization_id='11111111-1111-4111-8111-111111111111'
         AND branch_id='33333333-3333-4333-8333-333333333333'
         AND user_id='22222222-2222-4222-8222-222222222222'
         AND granted_by_user_id='22222222-2222-4222-8222-222222222222'
         AND status='revoked' AND revoked_at IS NOT NULL)
  AND (SELECT count(*) = 1 FROM public.fx_contingency_authorizations
       WHERE id='25252525-2525-4525-8525-252525252525'
         AND organization_id='11111111-1111-4111-8111-111111111111'
         AND branch_id='33333333-3333-4333-8333-333333333333'
         AND rate=250.12345600 AND reference_rate_value=250.12345600
         AND reference_exchange_rate_id='88888888-8888-4888-8888-888888888888'
         AND deviation_bps=0 AND authorized_by_role='owner'
         AND status='revoked' AND revoked_at IS NOT NULL)
  AND (SELECT count(*) = 1 FROM public.fx_contingency_events
       WHERE organization_id='11111111-1111-4111-8111-111111111111'
         AND branch_id='33333333-3333-4333-8333-333333333333'
         AND authorization_id='25252525-2525-4525-8525-252525252525'
         AND event_type='revoked' AND actor_user_id='22222222-2222-4222-8222-222222222222'
         AND actor_role='owner' AND details->>'commercial_enabled'='false')
  AND (SELECT count(*) = 1 FROM public.bcv_sync_success_observations
       WHERE attempt_id='88888888-8888-4888-8888-888888888887'
         AND last_outcome='inserted'
         AND last_effective_date=(now() AT TIME ZONE 'America/Caracas')::date
         AND exchange_rate_id='88888888-8888-4888-8888-888888888888'
         AND rate_snapshot=250.123456 AND validation_status='valid')
  AND (SELECT count(*) = 0 FROM public.fx_contingency_authorizations WHERE status='active')
  AND (SELECT count(*) = 0 FROM public.sales WHERE fx_source='manual_contingency')
"
}
source_fixture_ok="$(fixture_assertions "$schema_source_url")"
restored_fixture_ok="$(fixture_assertions "$schema_restore_url")"
if [[ "$source_fixture_ok" != "t" || "$restored_fixture_ok" != "t" ]]; then
  for target in "$schema_source_url" "$schema_restore_url"; do
    echo "== Diagnostic populated 0025-0030 fixture assertions for $target"
    psql "$target" -X -v ON_ERROR_STOP=1 -Atqc "
      SELECT 'receipt|' || (SELECT count(*) FROM public.inventory_receipts WHERE idempotency_key='synthetic-restore-receipt-0025')
        || '|receipt_lines|' || (SELECT count(*) FROM public.inventory_receipt_lines WHERE receipt_id=(SELECT id FROM public.inventory_receipts WHERE idempotency_key='synthetic-restore-receipt-0025'))
        || '|receipt_movement|' || (SELECT count(*) FROM public.warehouse_inventory_movements WHERE movement_type='purchase_receipt' AND reference_type='inventory_receipt')
        || '|tenant_b_balance|' || COALESCE((SELECT on_hand_quantity::text || ':' || balance_version::text FROM public.inventory_balances WHERE organization_id='14141414-1414-4414-8414-141414141414' AND warehouse_id='19191919-1919-4919-8919-191919191919' AND product_id='18181818-1818-4818-8818-181818181818'),'missing')
        || '|pin|' || (SELECT count(*) FROM public.fx_user_pin_credentials WHERE user_id='22222222-2222-4222-8222-222222222222')
        || '|delegation|' || (SELECT count(*) FROM public.fx_contingency_delegations WHERE id='24242424-2424-4424-8424-242424242424')
        || '|authorization|' || (SELECT count(*) FROM public.fx_contingency_authorizations WHERE id='25252525-2525-4525-8525-252525252525')
        || '|event|' || (SELECT count(*) FROM public.fx_contingency_events WHERE authorization_id='25252525-2525-4525-8525-252525252525')
        || '|observation|' || (SELECT count(*) FROM public.bcv_sync_success_observations WHERE attempt_id='88888888-8888-4888-8888-888888888887')
        || '|active_authorizations|' || (SELECT count(*) FROM public.fx_contingency_authorizations WHERE status='active')
        || '|manual_sales|' || (SELECT count(*) FROM public.sales WHERE fx_source='manual_contingency');
    "
  done
fi
if [[ "$source_fixture_ok" != "t" || "$restored_fixture_ok" != "t" ]]; then
  echo "Synthetic business graph assertions failed before or after restore." >&2
  exit 1
fi


required_tables="$(psql "$schema_restore_url" -X -v ON_ERROR_STOP=1 -Atqc "SELECT count(*) FROM (VALUES ('organizations'),('app_users'),('organization_members'),('auth_allowlist'),('auth_bootstrap'),('suppliers'),('products'),('exchange_rates'),('sales'),('sale_items'),('payments'),('inventory_movements'),('audit_logs'),('branches'),('branch_memberships'),('registers'),('register_shifts'),('warehouses'),('inventory_counts'),('inventory_count_lines'),('inventory_balances'),('warehouse_inventory_movements'),('inventory_receipts'),('inventory_receipt_lines'),('bcv_sync_state'),('fx_user_pin_credentials'),('fx_contingency_delegations'),('fx_contingency_authorizations'),('fx_contingency_events'),('bcv_sync_success_observations'),('platform_admins'),('platform_audit_logs'),('organization_invitations'),('catalog_import_batches'),('auth_sessions'),('auth_rate_limits'),('auth_bootstrap_attempts'),('schema_migrations')) AS required(table_name) WHERE pg_catalog.to_regclass('public.' || required.table_name) IS NOT NULL")"
[[ "$required_tables" == "38" ]] || { echo "Expected 34 stable application tables, 3 empty ephemeral auth tables and schema_migrations (38 required objects), got $required_tables." >&2; exit 1; }

ephemeral="$(psql "$schema_restore_url" -X -v ON_ERROR_STOP=1 -Atqc "SELECT (pg_catalog.to_regclass('public.auth_sessions') IS NOT NULL AND pg_catalog.to_regclass('public.auth_rate_limits') IS NOT NULL AND pg_catalog.to_regclass('public.auth_bootstrap_attempts') IS NOT NULL AND (SELECT count(*) = 0 FROM public.auth_sessions) AND (SELECT count(*) = 0 FROM public.auth_rate_limits) AND (SELECT count(*) = 0 FROM public.auth_bootstrap_attempts))")"
[[ "$ephemeral" == "t" ]] || { echo "Ephemeral auth table schema missing or ephemeral rows were restored." >&2; exit 1; }

restored_ledger_ok="$(psql "$schema_restore_url" -X -v ON_ERROR_STOP=1 -Atqc "SELECT count(*) = $expected_migrations AND bool_and(state = 'applied') AND bool_and(length(checksum) = 64) AND bool_and(applied_at IS NOT NULL) FROM public.schema_migrations")"
[[ "$restored_ledger_ok" == "t" ]] || { echo "Restored migration ledger is incomplete." >&2; exit 1; }

echo "PASS: all $expected_migrations numbered migrations applied through scripts/db/migrate.sh."
echo "PASS: encrypted restore preserved schema, ownership, ACLs, RLS/policies, role contract and effective search_path."
echo "PASS: populated PR #287 BCV/checkout and projection-ledger graph and cross-table relationships survived restore."
echo "PASS: populated 0025 inventory receipts/lines/purchase movements survived restore with quantity, cost and ledger projection assertions."
echo "PASS: populated 0026 PIN/contingency and 0027 dual-date BCV and 0028 quantity-mode/snapshot and 0029 catalog-import batch and 0030 FX-expiration transition and 0031 confirmed BCV rate preservation and 0032 owner/team/forced-shift/session-cleanup and 0033 platform-admin/tenant-provisioning and 0034 security-hardening and 0035 BCV-applicability contracts survived restore; no active authorization or manual-contingency sale exists."
echo "PASS: auth_sessions, auth_rate_limits and auth_bootstrap_attempts preserved their schema while all synthetic source rows were excluded from restore."
echo "Schema/data round-trip elapsed seconds: $((SECONDS - started_at))."
