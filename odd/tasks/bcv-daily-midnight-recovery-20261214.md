# ODD task: daily BCV midnight recovery schedule

- Status: completed — PR #444 merged
- Issue / PR: [PR #444](https://github.com/BTF14/Micro-app/pull/444) — MERGED
- Owner / reviewer: repository owner / merge and exact-HEAD CI verified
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

- [x] AC-1 — the only added schedule entries are `07 4 * * *` and `41 4 * * *`.
- [x] AC-2 — existing `17 11 * * *`, `23 22 * * MON-FRI`, and `23 23 * * MON-FRI` remain byte-for-byte unchanged.
- [x] AC-3 — `workflow_dispatch`, `force_sync`, main-only guard, `production-bcv-sync`, concurrency, pinned Sectigo OV R36 certificate checks and strict Node TLS remain unchanged.
- [x] AC-4 — no fixed holiday calendar, Neon/main write, migration, secret, `wrangler.toml`, Cloudflare configuration, BCV business logic or backup workflow change.
- [x] AC-5 — ODD history is retained and the current schedule addendum documents both UTC and VET times.
- [x] AC-6 — all required checks pass on the exact final PR HEAD; diff and changed-file list are reviewed before owner merge approval.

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
| Add daily schedule and ODD addendum | exactly two new UTC cron expressions; historical record retained | PR #444 exact diff inspected | completed |
| Validate and open PR | only intended files, PR against main | final PR HEAD `30bdb961d0455fc26c5ae9c29500c52615eb133b`: 16/16 check-runs SUCCESS | completed |


## Closure and handoff — completed

- PR: [#444](https://github.com/BTF14/Micro-app/pull/444) — MERGED into `main`.
- Final PR HEAD audited: `30bdb961d0455fc26c5ae9c29500c52615eb133b`.
- Merge commit: `598625d742e51a81ce10600b55ea6b22ca1d26c8`.
- Exact-HEAD check-runs: **16/16 completed / success**.
- Included in `main` `667845a192b1f6485fde533624c77d9c5f3317bd`; ODD task closed.
- This documentation reconciliation did not change Neon main, secrets, Cloudflare settings, billing or runtime code.
- Operational follow-up: routine BCV/backup monitoring and restore rehearsal where applicable; see [CURRENT_STATE.md](../../docs/CURRENT_STATE.md).
