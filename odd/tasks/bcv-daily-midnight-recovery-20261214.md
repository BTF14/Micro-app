# ODD task: daily BCV midnight recovery schedule

- Status: implementation prepared; PR validation pending
- Issue / PR: pending
- Owner / reviewer: repository owner / independent review pending
- Started: 2026-12-14
- Risk: high (BCV freshness and recovery reliability)

## Objective and authorization

- Desired outcome: add two daily invocations to `.github/workflows/bcv-sync.yml` at 04:07 UTC (00:07 VET) and 04:41 UTC (00:41 VET), including weekends and public holidays, to retry recovery from midnight after a previous missed or failed sync.
- Baseline: `main` SHA `a93fa60e993c3dfb69a5e46da0efb3646378b811`.
- Authorization boundary: one new feature branch and PR against `main`; do not merge until owner approval after all exact-HEAD checks pass.
- No fixed holiday calendar is introduced.

## Scope and exclusions

Included:
- Add exactly `07 4 * * *` and `41 4 * * *` to the workflow schedule.
- Preserve the three existing cron entries, manual dispatch, strict TLS validation, environment and all workflow steps.
- Record the current schedule as an addendum to the existing BCV producer ODD history.

Excluded:
- Neon `main`, database writes, SQL/migrations, secrets, Cloudflare settings, `wrangler.toml`, `BCV_SYNC_ENABLED=false`, business logic, backup workflows, billing and paid services.
- Changes to the existing cron expressions or workflow dispatch behavior.
- Fixed holiday calendars or changes to the BCV source/selection rules.

## Acceptance criteria

- [ ] AC-1 — the only added schedule entries are `07 4 * * *` and `41 4 * * *`.
- [ ] AC-2 — existing `17 11 * * *`, `23 22 * * MON-FRI`, and `23 23 * * MON-FRI` remain byte-for-byte unchanged.
- [ ] AC-3 — `workflow_dispatch`, `force_sync`, main-only guard, `production-bcv-sync`, concurrency, pinned Sectigo OV R36 certificate checks and strict Node TLS remain unchanged.
- [ ] AC-4 — no fixed holiday calendar, Neon/main write, migration, secret, `wrangler.toml`, Cloudflare configuration, BCV business logic or backup workflow change.
- [ ] AC-5 — ODD history is retained and the current schedule addendum documents both UTC and VET times.
- [ ] AC-6 — all required checks pass on the exact final PR HEAD; diff and changed-file list are reviewed before owner merge approval.

## Risks and guardrails

| Risk | Severity | Mitigation / gate / evidence |
|---|---|---|
| Cron timezone confusion | High | GitHub cron is UTC; 04:07 and 04:41 UTC map to 00:07 and 00:41 VET (UTC-4). |
| Weekend/holiday gaps | High | New expressions use `* * *`, not weekday filters; no calendar dependency. |
| Accidental change to strict TLS or environment | Critical | Preserve all workflow content outside the two schedule lines; inspect exact diff. |
| Duplicate invocations | Medium | Existing workflow concurrency remains `cancel-in-progress: false`; existing producer idempotency/preflight remains unchanged. |
| Production side effects outside scope | Critical | GitHub source-only branch/PR; do not access or mutate Neon, secrets, Cloudflare settings or billing. |

## Tasks and evidence

| Task | Expected result | Validation / evidence | Status |
|---|---|---|---|
| Verify base | `main` is exact requested SHA | GitHub `refs/heads/main` read returned `a93fa60e993c3dfb69a5e46da0efb3646378b811` | completed |
| Inspect workflow and documentation | identify exact schedule and preserve history | `.github/workflows/bcv-sync.yml` and prior BCV ODD record inspected | completed |
| Add daily schedule and ODD addendum | exactly two new UTC cron expressions; historical record retained | PR diff pending | in progress |
| Validate and open PR | only intended files, PR against main | exact HEAD and CI outcomes pending | pending |

## Closure and handoff

- Feature branch: `fix/bcv-daily-midnight-recovery-20261214`
- Final HEAD: pending
- PR: pending; must remain unmerged until owner approval
- Checks: pending exact-HEAD GitHub Actions results
- Neon/main, secrets, Cloudflare, `wrangler.toml`, `BCV_SYNC_ENABLED=false`, migrations and billing: outside scope and untouched
- Next step: inspect final diff, open PR, and wait for all required checks to complete successfully.
