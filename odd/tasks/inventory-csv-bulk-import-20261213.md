# ODD task: branch-scoped inventory CSV bulk import

- Status: in progress
- Issue / PR: new PR against `main` (not yet opened)
- Owner / reviewer: BTF14 / independent review pending
- Started: 2026-12-13
- Risk: critical (inventory integrity, tenant/branch isolation, runtime authorization, money and stock ledger)

## Objective and authorization

- Desired outcome: add a two-step CSV preview/apply flow in Inventory to atomically record up to 500 product lines as either an inventory receipt or a physical count in one selected branch and warehouse.
- Authorization boundary: implementation is authorized only on a new feature branch based on `ff71bedb44a6467dd401172684e4dfcfd0a417d4`; open a PR against `main`, never merge it.
- Relevant original request: implement `POST .../inventory/imports/preview` and `POST .../inventory/imports/apply`, strict CSV validation and canonical hash, receipt function delegation, physical count ledger transaction, role/branch isolation, frontend two-step import, PostgreSQL and frontend tests, and ODD documentation.
- Budget: USD $0.

## Scope and exclusions

Included:
- `apps/api/src/inventory-import.ts` and route registration in `apps/api/src/index.ts`.
- `apps/api/src/inventory-import.test.ts`, `apps/api/src/inventory-import.integration.test.ts` (or equivalent focused test files).
- `apps/web/src/InventoryCsvImportPanel.tsx`, integration in `apps/web/src/InventoryPanel.tsx`, focused frontend tests, and inventory import styles in `apps/web/src/catalog.css`.
- This ODD task record and only the additional documentation explicitly required by the repository's `validate-odd-docs` gate.

Excluded / prohibited:
- No edits or new files under `apps/api/migrations/` or any other migrations directory.
- No Neon `main` access or writes, no production data changes, no Cloudflare changes, no secrets/variables changes, no `wrangler.toml` changes, no BCV or backup workflow edits, no billing or paid services.
- No merge, production deployment, or manual deployment.
- No unrelated source, policy, or historical-document rewrites.

## Acceptance criteria

- [ ] AC-1 — strict UTF-8 CSV parser: maximum 256 KiB, 500 data rows, auto/comma/semicolon delimiter, exact permitted headers, duplicate/unknown headers and duplicate SKU rejected, decimal normalization exact with BigInt.
- [ ] AC-2 — preview is read-only, validates organization products and active state in one SKU query, verifies active warehouse in branch, returns per-row existing/current/entered/delta or estimated balance and errors, and warns when a physical count is below reserved quantity.
- [ ] AC-3 — canonical SHA-256 includes organization, branch, warehouse, mode, reason and normalized rows; apply rejects mismatch with 409 and requires a stable Idempotency-Key.
- [ ] AC-4 — receipt apply delegates to `public.create_inventory_receipt` with sorted product IDs and preserves its idempotency, locks and PostgreSQL error mapping.
- [ ] AC-5 — physical apply performs one atomic transaction under runtime role with warehouse → idempotency document → balance locks, confirmed replay/hash conflict handling, reserved-stock revalidation, count lines, confirmed status, non-zero adjustment movements and audit; failures leave no draft or partial ledger state.
- [ ] AC-6 — branch-scoped role authorization uses `inventory.receive` for receipt and `inventory.adjust` for physical; cashier is denied and inventory role is allowed only for assigned branches/warehouses.
- [ ] AC-7 — Inventory exposes Importar CSV only to `canManageInventory`; preview and apply use a stable idempotency key for the preview; success refreshes balances and recent receipts.
- [ ] AC-8 — unit, PostgreSQL integration and frontend tests cover the requested role, tenant/branch/warehouse, quantity mode, reservation, hash, replay and rollback cases.
- [ ] AC-9 — exact final PR HEAD has all applicable required CI checks reported; no checks are inferred from earlier SHAs.
- [ ] AC-10 — PR is open against `main`, not merged, and all protected paths/resources remain untouched.

## Risks and guardrails

| Risk | Severity | Mitigation / gate / evidence |
|---|---|---|
| Partial stock mutation across 500 lines | critical | one database transaction; PostgreSQL rollback integration test |
| Receipt function lock/idempotency contract drift | critical | delegate to existing `create_inventory_receipt`; preserve sorted lines and SQLSTATE mapping |
| Physical count leaves a draft or bypasses stale/reserved checks | critical | reproduce established warehouse → document → balance lock order; create and confirm in same transaction; test rollback/replay |
| Cross-tenant or cross-branch stock access | critical | one organization-scoped SKU lookup, warehouse branch predicate, `authorizeBranchOperation`, runtime-login integration tests |
| Integer product fractional quantity | high | parse and compare exact scaled BigInt values; test integer and fractional modes |
| Preview/apply payload drift or replay | high | canonical hash includes complete scope/reason/mode/normalized lines; require expected_hash and Idempotency-Key |
| Production/infra side effects | critical | GitHub-only source branch/PR; prohibit migrations, Neon main, Cloudflare, secrets, wrangler, BCV/backups workflows and billing |

## Tasks and evidence

| Task | Expected result | Validation / evidence | Status |
|---|---|---|---|
| Verify baseline | exact main SHA and requested code contracts inspected | main SHA `ff71bedb44a6467dd401172684e4dfcfd0a417d4`; branch created from that SHA; receipt/count/lock/auth/rate-limit/index and requested UI files inspected | completed |
| Inspect database contracts and repository gates | know existing SQL function, schema constraints, test patterns and ODD validator requirements | read-only inspection of migrations 0006/0025 and existing PostgreSQL integration suites; finish targeted inspection before source changes | in progress |
| Implement parser and API | secure preview/apply with exact decimal/hash/authorization semantics | parser/unit tests and PostgreSQL runtime-login integration tests | pending |
| Implement frontend | two-step Inventory CSV import, gated by canManageInventory | panel tests and InventoryPanel integration tests | pending |
| Update ODD docs | preserve history and satisfy repository validator | run repository ODD documentation validation in CI | pending |
| Review diff and open PR | only intended paths changed, PR against main, no merge | exact base/head SHA, changed file list, required CI/check-run results | pending |

## Technical decisions

- Reuse safe CSV decoding/record parsing patterns from `catalog-csv.ts`, but do not broaden or alter catalog-import behavior.
- Use exact decimal strings and scaled `BigInt`; never use floating-point arithmetic for stock or cost.
- Preview must not acquire exclusive inventory locks or write records.
- Receipt mode must call the existing SECURITY DEFINER function; do not reproduce its SQL behavior in application code.
- Physical mode must create and confirm the count document inside the same transaction; never call the existing two-request draft-then-confirm flow.
- Keep SQL schema unchanged; if an existing runtime privilege or schema contract makes the requested atomic physical operation impossible, stop and report the blocker rather than adding a migration or widening production permissions.
- Do not assume GitHub Actions green until observed on the final exact HEAD.

## Closure and handoff

- Final commit SHA: pending
- PR: pending
- Checks and exact outcomes: pending
- Acceptance criteria met / unmet: pending
- Limitations not verified: PostgreSQL integration results and final CI pending
- Residual risks: pending implementation and independent review
- Next step: finish read-only schema/test/ODD gate inspection, then implement and validate in the feature branch; do not merge.
