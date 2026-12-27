#!/usr/bin/env bash
set -euo pipefail

: "${MIGRATION_DATABASE_URL:?Set MIGRATION_DATABASE_URL to a direct microapp_migrator connection string}"
: "${MIGRATIONS_DIR:?Set MIGRATIONS_DIR to the exact migration bundle used for this restore}"
profile="${RESTORE_GRANTS_PROFILE:-}"
case "$profile" in main|bcv|bcv-0024|bcv-0025|bcv-0026|bcv-0027|bcv-0028|bcv-0029|bcv-0030|bcv-0031|bcv-0032|bcv-0033|bcv-0034|bcv-0035|bcv-0036|bcv-0037) ;; *) echo "RESTORE_GRANTS_PROFILE must be main, bcv (0023), bcv-0024, bcv-0025, bcv-0026, or bcv-0027, or bcv-0028, bcv-0029, or bcv-0030, bcv-0031, bcv-0032, or bcv-0033, bcv-0034, bcv-0035, bcv-0036, or bcv-0037." >&2; exit 2;; esac
command -v psql >/dev/null 2>&1 || { echo "psql is required." >&2; exit 2; }
command -v awk >/dev/null 2>&1 || { echo "awk is required." >&2; exit 2; }
command -v sha256sum >/dev/null 2>&1 || { echo "sha256sum is required." >&2; exit 2; }

identity="$(psql "$MIGRATION_DATABASE_URL" -X -v ON_ERROR_STOP=1 -Atqc "SELECT current_user || ':' || session_user")"
[[ "$identity" == "microapp_migrator:microapp_migrator" ]] || {
  echo "Refusing restore grant bootstrap: connection must be a direct microapp_migrator login." >&2
  exit 2
}

shopt -s nullglob
migration_files=()
for file in "$MIGRATIONS_DIR"/[0-9][0-9][0-9][0-9]_*.sql; do
  case "$file" in *.assertions.sql|*.deferred_failure.sql) continue ;; esac
  migration_files+=("$file")
done
expected=16
[[ "$profile" == "bcv" ]] && expected=23
[[ "$profile" == "bcv-0024" ]] && expected=24
[[ "$profile" == "bcv-0025" ]] && expected=25
[[ "$profile" == "bcv-0026" ]] && expected=26
[[ "$profile" == "bcv-0027" ]] && expected=27
[[ "$profile" == "bcv-0028" ]] && expected=28
[[ "$profile" == "bcv-0029" ]] && expected=29
[[ "$profile" == "bcv-0030" ]] && expected=30
[[ "$profile" == "bcv-0031" ]] && expected=31
[[ "$profile" == "bcv-0032" ]] && expected=32
[[ "$profile" == "bcv-0033" ]] && expected=33
[[ "$profile" == "bcv-0034" ]] && expected=34
[[ "$profile" == "bcv-0035" ]] && expected=35
[[ "$profile" == "bcv-0036" ]] && expected=36
[[ "$profile" == "bcv-0037" ]] && expected=37
[[ "${#migration_files[@]}" -eq "$expected" ]] || {
  echo "Refusing ACL replay: profile $profile requires exactly $expected numbered migrations; found ${#migration_files[@]}." >&2
  exit 2
}

# The restored ledger, not the current branch name or migration count alone,
# identifies the exact schema history. Never replay ACL from a drifted bundle.
ledger_count=0
while IFS='|' read -r version filename checksum; do
  [[ -n "$version" && -n "$filename" && -n "$checksum" ]] || {
    echo "Migration ledger contains an incomplete row; refusing ACL replay." >&2
    exit 1
  }
  ledger_count=$((ledger_count + 1))
  expected_version="$(printf '%04d' "$ledger_count")"
  [[ "$version" == "$expected_version" ]] || {
    echo "Migration ledger is not contiguous at $expected_version." >&2
    exit 1
  }
  [[ "$filename" =~ ^${expected_version}_[A-Za-z0-9_-]+\.sql$ ]] || {
    echo "Migration ledger filename is not a safe numbered SQL basename." >&2
    exit 1
  }
  [[ "$checksum" =~ ^[a-f0-9]{64}$ ]] || {
    echo "Migration ledger checksum is not a lowercase SHA-256 digest." >&2
    exit 1
  }
  migration_path="$MIGRATIONS_DIR/$filename"
  [[ -s "$migration_path" ]] || {
    echo "Exact migration file from ledger is missing: $filename" >&2
    exit 1
  }
  actual_checksum="$(sha256sum "$migration_path" | awk '{print $1}')"
  [[ "$actual_checksum" == "$checksum" ]] || {
    echo "Migration checksum mismatch for $filename; refusing ACL replay." >&2
    exit 1
  }
done < <(psql "$MIGRATION_DATABASE_URL" -X -v ON_ERROR_STOP=1 -At -F '|' \
  -c "SELECT version, filename, checksum FROM public.schema_migrations ORDER BY version")

[[ "$ledger_count" -eq "$expected" ]] || {
  echo "Restored migration ledger has $ledger_count rows; expected $expected." >&2
  exit 1
}

tmp_sql="$(mktemp)"
trap 'rm -f "$tmp_sql"' EXIT
{
  echo "BEGIN;"
  # Replay only top-level ACL statements in migration order. Never rerun table,
  # index, function, trigger, or data DDL: schema_migrations already records
  # those changes as applied. Later REVOKEs therefore supersede old GRANTs.
  for file in "${migration_files[@]}"; do
    awk '
      BEGIN { capture = 0; statement = "" }
      capture {
        statement = statement "\n" $0
        if ($0 ~ /;[[:space:]]*$/) { print statement; capture = 0; statement = "" }
        next
      }
      /^[[:space:]]*(GRANT|REVOKE|ALTER DEFAULT PRIVILEGES)[[:space:]]/ {
        capture = 1
        statement = $0
        if ($0 ~ /;[[:space:]]*$/) { print statement; capture = 0; statement = "" }
        next
      }
    ' "$file" | {
      if [[ "$profile" == "bcv" || "$profile" == "bcv-0024" || "$profile" == "bcv-0025" || "$profile" == "bcv-0026" || "$profile" == "bcv-0027" || "$profile" == "bcv-0028" || "$profile" == "bcv-0029" || "$profile" == "bcv-0030" || "$profile" == "bcv-0031" || "$profile" == "bcv-0032" || "$profile" == "bcv-0033" || "$profile" == "bcv-0034" || "$profile" == "bcv-0035" || "$profile" == "bcv-0036" || "$profile" == "bcv-0037" ]]; then
        # Projection migration 0019 removes these paired-intent objects. Skip
        # only their now-inapplicable historical ACL statements.
        grep -Ev 'inventory_balance_ledger_intents|record_inventory_balance_ledger_intent|consume_inventory_balance_ledger_intent|assert_inventory_balance_ledger_intent_consumed' || true
      else
        cat
      fi
    }
  done
  echo "COMMIT;"
} > "$tmp_sql"

if ! grep -Eq '^[[:space:]]*GRANT[[:space:]]|^[[:space:]]*REVOKE[[:space:]]|^[[:space:]]*ALTER DEFAULT PRIVILEGES[[:space:]]' "$tmp_sql"; then
  echo "No ACL statements were found in the pinned migration profile." >&2
  exit 1
fi

echo "== Replay final ACL history ($profile profile, $expected migrations; no schema/data DDL)"
psql "$MIGRATION_DATABASE_URL" -X -v ON_ERROR_STOP=1 -f "$tmp_sql"
echo "PASS: ordered migration ACL history replayed without rerunning schema/data DDL."
