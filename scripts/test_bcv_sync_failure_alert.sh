#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "$0")/.." && pwd)"
helper="$repo_root/scripts/bcv_sync_failure_alert.sh"
test -x "$helper"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/bin"

cat >"$tmp/bin/gh" <<'MOCK'
#!/usr/bin/env bash
set -euo pipefail
printf '%s\n' "$*" >>"$GH_MOCK_LOG"
case "$1 $2" in
  "label create") exit 0 ;;
  "issue list") printf '%s' "${GH_MOCK_EXISTING_ISSUE:-}" ;;
  "issue create"|"issue comment")
    while (($#)); do
      if [[ "$1" == "--body" ]]; then printf '%s' "$2" >"$GH_MOCK_BODY"; break; fi
      shift
    done
    exit 0
    ;;
  *) echo "unexpected gh invocation" >&2; exit 90 ;;
esac
MOCK
chmod +x "$tmp/bin/gh"

export PATH="$tmp/bin:$PATH"
export GH_TOKEN="synthetic-token-not-used"
export GITHUB_REPOSITORY="BTF14/Micro-app"
export GITHUB_RUN_ID="987654321"
export GITHUB_SERVER_URL="https://github.com"
export GH_MOCK_LOG="$tmp/gh.log"
export GH_MOCK_BODY="$tmp/body.md"

# Success is a no-op and performs no GitHub API calls.
: >"$GH_MOCK_LOG"
BCV_SYNC_JOB_STATUS=success bash "$helper"
test ! -s "$GH_MOCK_LOG"

# Failure without an open issue creates one.
: >"$GH_MOCK_LOG"
unset GH_MOCK_EXISTING_ISSUE || true
BCV_SYNC_JOB_STATUS=failure bash "$helper"
grep -q '^label create P1: BCV Sync Failure .*--force' "$GH_MOCK_LOG"
grep -q '^issue list ' "$GH_MOCK_LOG"
grep -q '^issue create ' "$GH_MOCK_LOG"
! grep -q '^issue comment ' "$GH_MOCK_LOG"
grep -q '987654321' "$GH_MOCK_BODY"
grep -q 'America/Caracas' "$GH_MOCK_BODY"
grep -q 'https://github.com/BTF14/Micro-app/actions/runs/987654321' "$GH_MOCK_BODY"
grep -q 'download/TLS/HTML validation, database operation, or applicability postcondition' "$GH_MOCK_BODY"
! grep -Eq 'postgres(ql)?://|DATABASE_URL|GH_TOKEN|secret-value' "$GH_MOCK_BODY"

# Failure with an existing issue adds a comment instead of creating a duplicate.
: >"$GH_MOCK_LOG"
export GH_MOCK_EXISTING_ISSUE="123"
BCV_SYNC_JOB_STATUS=failure bash "$helper"
grep -q '^issue comment 123 ' "$GH_MOCK_LOG"
! grep -q '^issue create ' "$GH_MOCK_LOG"
grep -q '987654321' "$GH_MOCK_BODY"

# Invalid repository context is rejected before any gh call.
: >"$GH_MOCK_LOG"
export GITHUB_REPOSITORY="BTF14/Micro-app/extra"
if BCV_SYNC_JOB_STATUS=failure bash "$helper" >/dev/null 2>&1; then
  echo "Expected invalid GitHub context to be rejected." >&2
  exit 1
fi
test ! -s "$GH_MOCK_LOG"

# Workflow wiring and least-privilege permission contract.
workflow="$repo_root/.github/workflows/bcv-sync.yml"
grep -Fq '  contents: read' "$workflow"
grep -Fq '      issues: write' "$workflow"
grep -Fq '        if: failure()' "$workflow"
grep -Fq '        continue-on-error: true' "$workflow"
grep -Fq '          GH_TOKEN: ${{ github.token }}' "$workflow"
grep -Fq '          BCV_SYNC_JOB_STATUS: ${{ job.status }}' "$workflow"
grep -Fq '        run: bash scripts/bcv_sync_failure_alert.sh' "$workflow"

echo "PASS: success no-op, issue creation, existing-issue comment, and invalid-context rejection."
