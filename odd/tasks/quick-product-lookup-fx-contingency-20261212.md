# ODD task: QuickProductLookup branch FX contingency fallback

- Status: in progress
- Issue / PR: pending PR creation
- Owner / reviewer: BTF14 / repository-required review
- Started: 2026-12-12
- Risk: high

## Objective and authorization

- Desired outcome: allow Consultar precio to show a VES estimate using the active, branch-scoped manual contingency rate only while BCV is not current; allow inventory-role users to read only the minimal branch contingency summary.
- Authorization boundary: owner explicitly approved Gestión cambiaria for internal commercial FISC-01 on 2026-12-12 and confirmed production FX_CONTINGENCY_ENABLED=true plus both encrypted PIN secrets active on Cloudflare micro-app-api. This does not authorize public/third-party use or SENIAT invoicing.
- Relevant original request: implement branch FX fallback in apps/web/src/QuickProductLookup.tsx; read-only inventory access to GET .../fx-contingency; tests and update the four current production-control documents.

## Scope and exclusions

Included:
- apps/api/src/fx-contingency.ts and its PostgreSQL integration test.
- apps/web/src/QuickProductLookup.tsx and its Vitest test.
- docs/CURRENT_STATE.md, docs/PRODUCTION_READINESS.md, docs/PRODUCTION_SIGN_OFF_CHECKLIST.md, docs/HANDOFF_NEXT_CHAT.md.

Excluded:
- apps/api/wrangler.toml, SQL migrations, Neon main, Cloudflare settings/secrets, BCV/backups workflows, billing, README, SENIAT invoicing, public/third-party commercial use.
- No change to write authorization, admin delegation, PIN checks, BCV -> FX lock order, or bcv_restored recovery transition.

## Acceptance criteria

- [ ] AC-1 — inventory role reads only id/rate/expires_at/commercial_enabled for its assigned branch and receives 403 for unassigned branches and all authorization mutations.
- [ ] AC-2 — QuickProductLookup queries branch FX only when a branch is selected and exchangeRateStatus is not current.
- [ ] AC-3 — valid commercial-enabled, unexpired contingency rate is used only when BCV is not current; the UI clearly labels the manual non-BCV rate and expiry.
- [ ] AC-4 — BCV current always wins; expired/disabled/missing contingency keeps USD and stock display without VES conversion.
- [ ] AC-5 — API/Web tests and all required PR checks succeed on the exact final HEAD.
- [ ] AC-6 — current production-control docs reflect owner-approved internal FISC-01 scope, USD $0, BCV Worker flag false, SENIAT/public use blocked, and preserve historical snapshots.

## Risks and guardrails

| Risk | Severity | Mitigation / gate / evidence |
|---|---|---|
| Cross-branch leakage of a manual rate | high | resolveBranchContext for inventory; associate fetched UI state with the selected branch; integration test denies unassigned branch |
| Manual rate mistaken for official BCV | high | visible non-official warning and expiry; BCV current takes priority |
| Accidental write privilege expansion | high | inventory read path only; mutation endpoints continue to resolve owner/admin actor; explicit 403 tests |
| Production config/data mutation | critical | no wrangler.toml, secrets, Cloudflare config, Neon main, migration or workflow changes |

## Tasks and evidence

| Task | Expected result | Validation / evidence | Status |
|---|---|---|---|
| Inspect baseline and policy | exact main and relevant contracts known | main SHA 5005b8ee751412586f3c82db5f6f1d1ea09aff17; AGENTS, Constitution, PR policy, ODD workflow, frontend standard and stack skill read | completed |
| Implement API read projection | inventory read only, same branch authorization as cashier | source change and PostgreSQL integration test | in progress |
| Implement lookup fallback | branch-scoped active manual fallback with BCV priority | source change and Vitest cases | in progress |
| Update control docs | current authorization cut without deleting history | four current document heads updated | completed |
| Open PR and validate | ready-for-review PR with exact-HEAD required checks green | pending | pending |

## Technical decisions

- Keep the existing minimal SELECT projection shared by cashier and inventory; do not expose reason, reference_* fields or elevated_confirmation_at.
- For cashier and inventory GET access, use resolveBranchContext(..., false); only owner/admin retain authorizeBranch and admin delegation behavior.
- Track branch identity with fetched UI FX state to prevent displaying a previous branch's authorization after switching branches.
- Do not fetch contingency when exchangeRateStatus is current; use official exchangeRate unconditionally in that state.
- Expiry is checked against the browser clock at render and a timeout forces a rerender at expiry.

## Closure and handoff

- Final commit SHA: pending
- PR: pending
- Checks and exact outcomes: pending
- Acceptance criteria met / unmet: pending
- Limitations not verified: production smoke test after merge not yet performed
- Residual risks: owner-reported production flag/secrets were not changed or independently re-read during this code-only task
- Next step: complete tests/review, open PR, verify all required checks on exact HEAD.
