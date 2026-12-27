#!/usr/bin/env bash
set -euo pipefail

: "${BACKUP_DUMP:?Set BACKUP_DUMP to the decrypted custom-format archive}"
: "${RESTORE_ADMIN_URL:?Set RESTORE_ADMIN_URL to the disposable PostgreSQL admin connection}"
: "${RESTORE_MIGRATOR_URL:?Set RESTORE_MIGRATOR_URL to the direct microapp_migrator connection}"
: "${RESTORE_RUNTIME_URL:?Set RESTORE_RUNTIME_URL to the direct microapp_runtime connection}"
: "${RESTORE_PRODUCER_URL:?Set RESTORE_PRODUCER_URL to the direct microapp_bcv_sync connection}"
: "${RESTORE_DATABASE_NAME:?Set RESTORE_DATABASE_NAME to the disposable target database name}"
: "${MIGRATIONS_DIR:?Set MIGRATIONS_DIR to the checked-out migration bundle}"
assert_loopback_connection_url() {
  local connection="$1"
  local expected_user="$2"
  local pattern="^postgresql://${expected_user}:[A-Za-z0-9._%+-]+@127\.0\.0\.1:5432/${RESTORE_DATABASE_NAME}$"
  [[ "$connection" =~ $pattern ]] || {
    echo "Refusing restore: $expected_user connection URL must use the fixed loopback PostgreSQL endpoint 127.0.0.1:5432 without query overrides." >&2
    exit 2
  }
}

[[ "$RESTORE_DATABASE_NAME" == "microapp_restore" || "$RESTORE_DATABASE_NAME" == "microapp_remote_restore" ]] || {
  echo "Refusing restore: target database name is not an approved disposable restore database." >&2
  exit 2
}
assert_loopback_connection_url "$RESTORE_ADMIN_URL" microapp
assert_loopback_connection_url "$RESTORE_MIGRATOR_URL" microapp_migrator
assert_loopback_connection_url "$RESTORE_RUNTIME_URL" microapp_runtime
assert_loopback_connection_url "$RESTORE_PRODUCER_URL" microapp_bcv_sync

command -v psql >/dev/null 2>&1 || { echo "psql is required." >&2; exit 2; }
command -v pg_restore >/dev/null 2>&1 || { echo "pg_restore is required." >&2; exit 2; }
command -v git >/dev/null 2>&1 || { echo "git is required." >&2; exit 2; }
command -v tar >/dev/null 2>&1 || { echo "tar is required." >&2; exit 2; }

[[ -s "$BACKUP_DUMP" ]] || { echo "Backup archive is missing or empty." >&2; exit 2; }
pg_restore --list "$BACKUP_DUMP" >/dev/null

admin_identity="$(psql "$RESTORE_ADMIN_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT current_user || ':' || session_user || ':' || (SELECT rolsuper FROM pg_catalog.pg_roles WHERE rolname=current_user)")"
[[ "$admin_identity" == "microapp:microapp:true" ]] || {
  echo "Refusing role bootstrap: only the disposable microapp PostgreSQL service administrator is accepted." >&2
  exit 2
}
target_db="$(psql "$RESTORE_ADMIN_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT current_database()")"
[[ "$target_db" == "$RESTORE_DATABASE_NAME" ]] || { echo "Refusing restore outside the declared disposable target database." >&2; exit 2; }

admin_target="$(psql "$RESTORE_ADMIN_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT COALESCE(inet_server_addr()::text, '') || '|' || COALESCE(inet_server_port()::text, '') || '|' || current_database()")"
IFS='|' read -r admin_server_addr admin_server_port admin_server_db <<< "$admin_target"
[[ -n "$admin_server_addr" && "$admin_server_port" == "5432" && "$admin_server_db" == "$RESTORE_DATABASE_NAME" ]] || {
  echo "Refusing restore: administrator connection did not resolve to a PostgreSQL 5432 session on the declared disposable database." >&2
  exit 2
}

echo "== Provision isolated application roles in disposable PostgreSQL"
psql "$RESTORE_ADMIN_URL" -X -v ON_ERROR_STOP=1 -v restore_database="$RESTORE_DATABASE_NAME" <<'SQL'
DO $bootstrap_roles$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='microapp_migrator') THEN
    CREATE ROLE microapp_migrator LOGIN PASSWORD 'migrator-restore-test-only'
      NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='microapp_runtime') THEN
    CREATE ROLE microapp_runtime LOGIN PASSWORD 'runtime-restore-test-only'
      NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='microapp_bcv_sync') THEN
    CREATE ROLE microapp_bcv_sync LOGIN PASSWORD 'bcv-sync-restore-test-only'
      NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT;
  END IF;
END
$bootstrap_roles$;
GRANT CONNECT ON DATABASE :"restore_database" TO microapp_migrator, microapp_runtime, microapp_bcv_sync;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO microapp_migrator;
GRANT USAGE ON SCHEMA public TO microapp_runtime, microapp_bcv_sync;
SQL

assert_local_login_target() {
  local connection="$1"
  local expected_login="$2"
  local identity target

  identity="$(psql "$connection" -X -v ON_ERROR_STOP=1 -Atqc "SELECT current_user || ':' || session_user")"
  [[ "$identity" == "$expected_login:$expected_login" ]] || {
    echo "Restore connection is not a direct $expected_login LOGIN." >&2
    exit 2
  }
  target="$(psql "$connection" -X -v ON_ERROR_STOP=1 -Atqc "SELECT COALESCE(inet_server_addr()::text, '') || '|' || COALESCE(inet_server_port()::text, '') || '|' || current_database()")"
  [[ "$target" == "$admin_target" ]] || {
    echo "Refusing restore: $expected_login connection does not reach the same disposable loopback database." >&2
    exit 2
  }
}

assert_local_login_target "$RESTORE_MIGRATOR_URL" microapp_migrator
assert_local_login_target "$RESTORE_RUNTIME_URL" microapp_runtime
assert_local_login_target "$RESTORE_PRODUCER_URL" microapp_bcv_sync

echo "== Restore encrypted-backup payload as microapp_migrator with owner/ACL replay disabled"
pg_restore --exit-on-error --single-transaction --no-owner --no-privileges \
  --dbname="$RESTORE_MIGRATOR_URL" "$BACKUP_DUMP"

ledger_profile="$(psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -Atqc "
SELECT CASE
  WHEN count(*) = 16 AND min(version) = '0001' AND max(version) = '0016'
       AND count(DISTINCT version) = 16 AND bool_and(state = 'applied') THEN 'main'
  WHEN count(*) = 24 AND min(version) = '0001' AND max(version) = '0024'
       AND count(DISTINCT version) = 23 AND bool_and(state = 'applied') THEN 'bcv'
  WHEN count(*) = 24 AND min(version) = '0001' AND max(version) = '0024'
       AND count(DISTINCT version) = 24 AND bool_and(state = 'applied') THEN 'bcv-0024'
  WHEN count(*) = 25 AND min(version) = '0001' AND max(version) = '0025'
       AND count(DISTINCT version) = 25 AND bool_and(state = 'applied') THEN 'bcv-0025'
  WHEN count(*) = 26 AND min(version) = '0001' AND max(version) = '0026'
       AND count(DISTINCT version) = 26 AND bool_and(state = 'applied') THEN 'bcv-0026'
  WHEN count(*) = 27 AND min(version) = '0001' AND max(version) = '0027'
       AND count(DISTINCT version) = 27 AND bool_and(state = 'applied') THEN 'bcv-0027'
  WHEN count(*) = 28 AND min(version) = '0001' AND max(version) = '0028'
       AND count(DISTINCT version) = 28 AND bool_and(state = 'applied') THEN 'bcv-0028'
  WHEN count(*) = 29 AND min(version) = '0001' AND max(version) = '0029'
       AND count(DISTINCT version) = 29 AND bool_and(state = 'applied') THEN 'bcv-0029'
  WHEN count(*) = 30 AND min(version) = '0001' AND max(version) = '0030'
       AND count(DISTINCT version) = 30 AND bool_and(state = 'applied') THEN 'bcv-0030'
  WHEN count(*) = 31 AND min(version) = '0001' AND max(version) = '0031'
       AND count(DISTINCT version) = 31 AND bool_and(state = 'applied') THEN 'bcv-0031'
  WHEN count(*) = 33 AND min(version) = '0001' AND max(version) = '0033'
       AND count(DISTINCT version) = 33 AND bool_and(state = 'applied') THEN 'bcv-0033'
  WHEN count(*) = 34 AND min(version) = '0001' AND max(version) = '0034'
       AND count(DISTINCT version) = 34 AND bool_and(state = 'applied') THEN 'bcv-0034'
  WHEN count(*) = 35 AND min(version) = '0001' AND max(version) = '0035'
       AND count(DISTINCT version) = 35 AND bool_and(state = 'applied') THEN 'bcv-0035'
  WHEN count(*) = 36 AND min(version) = '0001' AND max(version) = '0036'
       AND count(DISTINCT version) = 36 AND bool_and(state = 'applied') THEN 'bcv-0036'
  WHEN count(*) = 37 AND min(version) = '0001' AND max(version) = '0037'
       AND count(DISTINCT version) = 37 AND bool_and(state = 'applied') THEN 'bcv-0037'
  WHEN count(*) = 32 AND min(version) = '0001' AND max(version) = '0032'
       AND count(DISTINCT version) = 32 AND bool_and(state = 'applied') THEN 'bcv-0032'
  ELSE 'unsupported'
END
FROM public.schema_migrations")"
case "$ledger_profile" in
  main) expected=16 ;;
  bcv) expected=23 ;;
  bcv-0024) expected=24 ;;
  bcv-0025) expected=25 ;;
  bcv-0026) expected=26 ;;
  bcv-0027) expected=27 ;;
  bcv-0028) expected=28 ;;
  bcv-0029) expected=29 ;;
  bcv-0030) expected=30 ;;
  bcv-0031) expected=31 ;;
  bcv-0032) expected=32 ;;
  bcv-0033) expected=33 ;;
  bcv-0034) expected=34 ;;
  bcv-0035) expected=35 ;;
  bcv-0036) expected=36 ;;
  bcv-0037) expected=37 ;;
  *) echo "Backup migration ledger is not a complete supported 16-, 23-, 24-, 25-, 26-, 27- or 28-, 29- or 30-, 31-, 32- or 33- or 34-, 35-, 36- or 37-migration profile; refusing ACL reconstruction." >&2; exit 1 ;;
esac

tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

# Main/paired-intent backups must use the immutable migration bundle from the
# exact main baseline; BCV projection backups use the current checked-out migration
# bundle. The helper below independently verifies every file checksum against
# the restored schema_migrations ledger before extracting any ACL statement.
if [[ "$ledger_profile" == "main" ]]; then
  main_profile_ref="${MAIN_PROFILE_REF:-c5373564413ba086690552c6b7deeab08d7b4a89}"
  if ! git cat-file -e "${main_profile_ref}^{commit}" 2>/dev/null; then
    git fetch --no-tags origin "$main_profile_ref" --depth=1
  fi
  mkdir -p "$tmpdir/main-profile"
  git archive "$main_profile_ref" apps/api/migrations | tar -x -C "$tmpdir/main-profile"
  source_migrations_dir="$tmpdir/main-profile/apps/api/migrations"
else
  source_migrations_dir="$MIGRATIONS_DIR"
fi

mapfile -t available_migrations < <(find "$source_migrations_dir" -maxdepth 1 -type f -name '[0-9][0-9][0-9][0-9]_*.sql' ! -name '*.assertions.sql' ! -name '*.deferred_failure.sql' | sort)
if (( ${#available_migrations[@]} < expected )) || { [[ "$ledger_profile" == "main" ]] && (( ${#available_migrations[@]} != expected )); }; then
  echo "Pinned migration bundle does not contain the required $expected migrations for profile $ledger_profile." >&2
  exit 1
fi

profile_dir="$tmpdir/migrations"
mkdir -p "$profile_dir"
for ((i=0; i<expected; i++)); do
  file="${available_migrations[$i]}"
  expected_prefix="$(printf '%04d_' "$((i+1))")"
  [[ "$(basename "$file")" == "$expected_prefix"* ]] || {
    echo "Migration bundle is not contiguous at version $((i+1)); refusing ACL replay." >&2
    exit 1
  }
  cp "$file" "$profile_dir/"
done

echo "== Reconstruct the final ACL history from the backup's own migration profile ($ledger_profile)"
MIGRATION_DATABASE_URL="$RESTORE_MIGRATOR_URL" \
MIGRATIONS_DIR="$profile_dir" \
RESTORE_GRANTS_PROFILE="$ledger_profile" \
  bash scripts/db/reapply_restore_role_grants.sh

echo "== Run profile-specific effective ACL assertions against restored roles"
if [[ "$ledger_profile" == "main" ]]; then
  psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f scripts/db/restore_role_assertions_main.sql
else
  psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0022_bcv_dedicated_producer_role.assertions.sql"
  psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0023_register_shift_runtime_operations.assertions.sql"
  if [[ "$ledger_profile" == "bcv-0024" || "$ledger_profile" == "bcv-0025" || "$ledger_profile" == "bcv-0026" || "$ledger_profile" == "bcv-0027" || "$ledger_profile" == "bcv-0028" || "$ledger_profile" == "bcv-0029" || "$ledger_profile" == "bcv-0030" || "$ledger_profile" == "bcv-0031" || "$ledger_profile" == "bcv-0032" || "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0024_organization_structure_admin_operations.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0025" || "$ledger_profile" == "bcv-0026" || "$ledger_profile" == "bcv-0027" || "$ledger_profile" == "bcv-0028" || "$ledger_profile" == "bcv-0029" || "$ledger_profile" == "bcv-0030" || "$ledger_profile" == "bcv-0031" || "$ledger_profile" == "bcv-0032" || "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0025_inventory_receipts.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0026" || "$ledger_profile" == "bcv-0027" || "$ledger_profile" == "bcv-0028" || "$ledger_profile" == "bcv-0029" || "$ledger_profile" == "bcv-0030" || "$ledger_profile" == "bcv-0031" || "$ledger_profile" == "bcv-0032" || "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0026_fx_contingency_management.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0027" || "$ledger_profile" == "bcv-0028" || "$ledger_profile" == "bcv-0029" || "$ledger_profile" == "bcv-0030" || "$ledger_profile" == "bcv-0031" || "$ledger_profile" == "bcv-0032" || "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0027_bcv_nonbusiness_day_effective_date.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0028" || "$ledger_profile" == "bcv-0029" || "$ledger_profile" == "bcv-0030" || "$ledger_profile" == "bcv-0031" || "$ledger_profile" == "bcv-0032" || "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0028_carril_b1_quantity_mode_and_sale_snapshots.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0029" || "$ledger_profile" == "bcv-0030" || "$ledger_profile" == "bcv-0031" || "$ledger_profile" == "bcv-0032" || "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0029_catalog_import_batches.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0030" || "$ledger_profile" == "bcv-0031" || "$ledger_profile" == "bcv-0032" || "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0030_fx_expiration_transition_fix.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0031" || "$ledger_profile" == "bcv-0032" || "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0031_bcv_preserve_confirmed_daily_rate.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0032" || "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0032_owner_org_rename_invitations_force_shift_cleanup.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0033" || "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0033_platform_admins_and_tenant_provisioning.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0034" || "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_ADMIN_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0034_security_hardening_tenant_bcv_shifts.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0035" || "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_ADMIN_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0035_bcv_sync_applicability_preflight.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0036" || "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_ADMIN_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0036_catalog_search_and_sort_indexes.assertions.sql"
  fi
  if [[ "$ledger_profile" == "bcv-0037" ]]; then
    psql "$RESTORE_ADMIN_URL" -X -v ON_ERROR_STOP=1 -f "$source_migrations_dir/0037_sales_completed_at_indexes.assertions.sql"
  fi
fi

echo "== Validate restored application identity, ownership, least privilege and ephemeral auth state"
role_contract="$(psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -Atqc "
SELECT count(*) = 3 AND bool_and(
  rolcanlogin AND NOT rolsuper AND NOT rolcreatedb AND NOT rolcreaterole
  AND NOT rolreplication AND NOT rolbypassrls
  AND ((rolname='microapp_migrator' AND rolinherit)
    OR (rolname IN ('microapp_runtime','microapp_bcv_sync') AND NOT rolinherit))
)
FROM pg_catalog.pg_roles
WHERE rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync')")"
[[ "$role_contract" == "t" ]] || { echo "Restored role contract is invalid." >&2; exit 1; }

membership_count="$(psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -Atqc "
SELECT count(*) FROM pg_catalog.pg_auth_members m
JOIN pg_catalog.pg_roles r ON r.oid IN (m.roleid,m.member)
WHERE r.rolname IN ('microapp_migrator','microapp_runtime','microapp_bcv_sync')")"
[[ "$membership_count" == "0" ]] || { echo "Unexpected application-role membership found." >&2; exit 1; }

owner_contract="$(psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -Atqc "
SELECT
  NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c
    JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind IN ('r','p','v','m','S','f')
      AND pg_catalog.pg_get_userbyid(c.relowner) <> 'microapp_migrator'
  )
  AND NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_proc p
    JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.prokind IN ('f','p')
      AND pg_catalog.pg_get_userbyid(p.proowner) <> 'microapp_migrator'
  )")"
[[ "$owner_contract" == "t" ]] || { echo "Not all restored public application objects are owned by microapp_migrator." >&2; exit 1; }

auth_contract="$(psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -Atqc "
SELECT
  to_regclass('public.auth_sessions') IS NOT NULL
  AND to_regclass('public.auth_rate_limits') IS NOT NULL
  AND to_regclass('public.auth_bootstrap_attempts') IS NOT NULL
  AND (SELECT count(*)=0 FROM public.auth_sessions)
  AND (SELECT count(*)=0 FROM public.auth_rate_limits)
  AND (SELECT count(*)=0 FROM public.auth_bootstrap_attempts)
  AND to_regclass('public.schema_migrations') IS NOT NULL")"
[[ "$auth_contract" == "t" ]] || { echo "Ephemeral auth schema/empty-data contract or migration ledger is invalid." >&2; exit 1; }

runtime_identity="$(psql "$RESTORE_RUNTIME_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT current_user || ':' || session_user")"
[[ "$runtime_identity" == "microapp_runtime:microapp_runtime" ]] || { echo "Runtime LOGIN verification failed." >&2; exit 1; }
runtime_read_probe="$(psql "$RESTORE_RUNTIME_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT count(*) >= 0 FROM public.organizations")"
[[ "$runtime_read_probe" == "t" ]] || { echo "Runtime role cannot perform its required organization read." >&2; exit 1; }
runtime_acl_probe="$(psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT pg_catalog.has_table_privilege('microapp_runtime','public.organizations','SELECT') AND NOT pg_catalog.has_schema_privilege('microapp_runtime','public','CREATE')")"
[[ "$runtime_acl_probe" == "t" ]] || { echo "Runtime SELECT/schema least-privilege contract is invalid." >&2; exit 1; }
producer_identity="$(psql "$RESTORE_PRODUCER_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT current_user || ':' || session_user")"
[[ "$producer_identity" == "microapp_bcv_sync:microapp_bcv_sync" ]] || { echo "BCV producer LOGIN verification failed." >&2; exit 1; }

if [[ "$ledger_profile" != "main" ]]; then
  # Exercise the dedicated producer's actual BCV-only INSERT and valid->stale
  # UPDATE contract inside a transaction that is always rolled back. Select an
  # unused effective date and a rate matching the latest valid baseline.
  sync_state_rows="$(psql "$RESTORE_PRODUCER_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT count(*) FROM public.bcv_sync_state WHERE singleton=true")"
  [[ "$sync_state_rows" == "1" ]] || { echo "BCV producer cannot read the expected singleton sync-state row." >&2; exit 1; }
  psql "$RESTORE_PRODUCER_URL" -X -v ON_ERROR_STOP=1 <<'SQL'
BEGIN;
UPDATE public.bcv_sync_state
   SET attempt_id=gen_random_uuid(), last_attempt_at=clock_timestamp(),
       last_outcome='running', updated_at=clock_timestamp()
 WHERE singleton=true;
WITH caracas_today AS (
  SELECT (clock_timestamp() AT TIME ZONE 'America/Caracas')::date AS day
), candidate AS (
  SELECT days.day::date AS effective_date
    FROM caracas_today
    CROSS JOIN LATERAL generate_series(caracas_today.day - 7, caracas_today.day + 5, interval '1 day') AS days(day)
   WHERE NOT EXISTS (
     SELECT 1 FROM public.exchange_rates r
      WHERE r.source='BCV_OFFICIAL_HTML_V1' AND r.effective_date=days.day::date
   )
   ORDER BY days.day DESC
   LIMIT 1
)
INSERT INTO public.exchange_rates
  (base_currency,quote_currency,rate,source,effective_date,fetched_at,validation_status)
SELECT 'USD','VES',COALESCE(public.get_recent_bcv_rate_baseline(candidate.effective_date),1),
       'BCV_OFFICIAL_HTML_V1',candidate.effective_date,clock_timestamp(),'valid'
  FROM candidate
RETURNING id AS restore_smoke_rate_id \gset
UPDATE public.exchange_rates
   SET validation_status='stale'
 WHERE id=:'restore_smoke_rate_id';
ROLLBACK;
SQL
  
else
  echo "Main paired-intent profile predates the dedicated BCV producer contract; LOGIN existence only."
fi

public_tables="$(psql "$RESTORE_MIGRATOR_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'")"
(( public_tables > 0 )) || { echo "No public application tables were restored." >&2; exit 1; }

echo "PASS: remote archive restored as microapp_migrator using the $ledger_profile ($expected migration) ACL profile."
echo "PASS: application roles, object ownership, empty ephemeral auth tables and migration ledger validated."
echo "PASS: runtime and BCV producer LOGIN identities connect independently; public table count=$public_tables."
