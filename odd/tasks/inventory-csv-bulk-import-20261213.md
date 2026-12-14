# ODD task: branch-scoped inventory CSV bulk import

- Status: completed — PR #443 merged
- Issue / PR: [PR #443](https://github.com/BTF14/Micro-app/pull/443) — MERGED
- Owner / reviewer: BTF14 / merge and exact-HEAD CI verified
- Started: 2026-12-13
- Risk: critical (inventory integrity, tenant/branch isolation, runtime authorization, money and stock ledger)

## Objective and authorization

- Desired outcome: add a two-step CSV preview/apply flow in Inventory to atomically record up to 500 product lines as either an inventory receipt or a physical count in one selected branch and warehouse.
- Initial authorization boundary (historical): implementation on a feature branch based on `ff71bedb44a6467dd401172684e4dfcfd0a417d4`; open a PR against `main`. The initial no-merge gate was superseded by the later merge reflected in the closure below.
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
- Initial exclusions: no production deployment or manual deployment. The feature PR was subsequently merged; no manual deployment is claimed.
- No unrelated source, policy, or historical-document rewrites.

## Acceptance criteria

- [x] AC-1 — strict UTF-8 CSV parser: maximum 256 KiB, 500 data rows, auto/comma/semicolon delimiter, exact permitted headers, duplicate/unknown headers and duplicate SKU rejected, decimal normalization exact with BigInt.
- [x] AC-2 — preview is read-only, validates organization products and active state in one SKU query, verifies active warehouse in branch, returns per-row existing/current/entered/delta or estimated balance and errors, and warns when a physical count is below reserved quantity.
- [x] AC-3 — canonical SHA-256 includes organization, branch, warehouse, mode, reason and normalized rows; apply rejects mismatch with 409 and requires a stable Idempotency-Key.
- [x] AC-4 — receipt apply delegates to `public.create_inventory_receipt` with sorted product IDs and preserves its idempotency, locks and PostgreSQL error mapping.
- [x] AC-5 — physical apply performs one atomic transaction under runtime role with warehouse → idempotency document → balance locks, confirmed replay/hash conflict handling, reserved-stock revalidation, count lines, confirmed status, non-zero adjustment movements and audit; failures leave no draft or partial ledger state.
- [x] AC-6 — branch-scoped role authorization uses `inventory.receive` for receipt and `inventory.adjust` for physical; cashier is denied and inventory role is allowed only for assigned branches/warehouses.
- [x] AC-7 — Inventory exposes Importar CSV only to `canManageInventory`; preview and apply use a stable idempotency key for the preview; success refreshes balances and recent receipts.
- [x] AC-8 — unit, PostgreSQL integration and frontend tests cover the requested role, tenant/branch/warehouse, quantity mode, reservation, hash, replay and rollback cases.
- [x] AC-9 — exact final PR HEAD has all applicable required CI checks reported; no checks are inferred from earlier SHAs.
- [x] AC-10 — PR merged into `main` after exact-HEAD checks; protected paths/resources remained untouched.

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
| Verify baseline | exact main SHA and requested code contracts inspected | live `main` SHA `ff71bedb44a6467dd401172684e4dfcfd0a417d4`; feature branch created from that SHA; requested receipt/count/lock/auth/rate-limit/index and UI files inspected | completed |
| Inspect database contracts and repository gates | know existing SQL function, schema constraints, test patterns and ODD validator requirements | read-only inspection of migrations 0006/0019/0025, `create_inventory_receipt` signature/body/grant, count lifecycle, lock helpers, authorization and ODD validator | completed |
| Implement parser and API | secure preview/apply with exact decimal/hash/authorization semantics | `apps/api/src/inventory-import.ts`; registered in `index.ts`; unit + PostgreSQL integration suites added; CI exact HEAD `8c3f74db273fc813d45493f7c1e58b3fc309ef0f`: 19/19 check-runs SUCCESS | completed |
| Implement frontend | two-step Inventory CSV import, gated by canManageInventory | `InventoryCsvImportPanel.tsx`, `InventoryPanel.tsx`, `catalog.css`; component and panel tests added | implemented; verified after merge |
| Update ODD docs | preserve history and satisfy repository validator | this task record added; PR will trigger `tools/validate-agent-docs.py` and its unittest suite | recorded; validated after merge |
| Review diff and open PR | only intended paths changed, PR against main, no merge | PR #443 merged; final HEAD `8c3f74db273fc813d45493f7c1e58b3fc309ef0f`, 19/19 check-runs SUCCESS | completed |

## Technical decisions

- Reuse safe CSV decoding/record parsing patterns from `catalog-csv.ts`, but do not broaden or alter catalog-import behavior.
- Use exact decimal strings and scaled `BigInt`; never use floating-point arithmetic for stock or cost.
- Preview must not acquire exclusive inventory locks or write records.
- Receipt mode must call the existing SECURITY DEFINER function; do not reproduce its SQL behavior in application code.
- Physical mode must create and confirm the count document inside the same transaction; never call the existing two-request draft-then-confirm flow.
- Keep SQL schema unchanged; if an existing runtime privilege or schema contract makes the requested atomic physical operation impossible, stop and report the blocker rather than adding a migration or widening production permissions.
- Do not assume GitHub Actions green until observed on the final exact HEAD.


## Snapshot histórico de implementación — 2026-12-13 (supersedido por el cierre verificado)

- Backend source: `apps/api/src/inventory-import.ts`; route registration: `apps/api/src/index.ts`.
- Frontend: `apps/web/src/InventoryCsvImportPanel.tsx`; gated integration: `apps/web/src/InventoryPanel.tsx`; styles appended to `apps/web/src/catalog.css`.
- Tests: `apps/api/src/inventory-import.test.ts`, `apps/api/src/inventory-import.integration.test.ts`, `apps/web/src/InventoryCsvImportPanel.test.tsx`, and added visibility/opening coverage in `apps/web/src/InventoryPanel.test.tsx`.
- CI: added a PostgreSQL integration step using `DATABASE_URL="$RUNTIME_DATABASE_URL"` and `DATABASE_URL_ADMIN="$ADMIN_DATABASE_URL"`; it runs against the disposable CI database, not Neon main.
- Runtime principal naming: the existing migration grants `public.create_inventory_receipt` to `microapp_runtime`; the PostgreSQL integration step uses the repository's `RUNTIME_DATABASE_URL` login. No new database role or grant is requested.
- Physical apply follows tenant/branch authorization → warehouse mutex → product share-read → idempotency document claim → balance-lock helper → reserved-stock revalidation → count lines → confirmed state → non-zero ledger movements → audit, in one transaction. Below-reserved stock throws an abort sentinel so the transaction rolls back the newly claimed document.
- Preview uses read-only authorization and non-locking reads; no `FOR UPDATE`, `FOR SHARE`, or warehouse/balance lock helper is called on preview.
- No migration file, Neon resource, Cloudflare resource, secret, `wrangler.toml`, BCV workflow, or backup workflow was modified. CI workflow change is limited to registering the new disposable PostgreSQL integration test.
- At this pre-merge snapshot, final tests had not yet been claimed; superseded by the merged PR #443 evidence: 19/19 check-runs SUCCESS.


## Closure and handoff — completed

- PR: [#443](https://github.com/BTF14/Micro-app/pull/443) — MERGED into `main`.
- Final PR HEAD audited: `8c3f74db273fc813d45493f7c1e58b3fc309ef0f`.
- Merge commit: `a93fa60e993c3dfb69a5e46da0efb3646378b811`.
- Exact-HEAD check-runs: **19/19 completed / success**.
- Included in `main` `667845a192b1f6485fde533624c77d9c5f3317bd`; ODD task closed.
- This documentation reconciliation did not change Neon main, secrets, Cloudflare settings, billing or runtime code.
- Operational follow-up: routine BCV/backup monitoring and restore rehearsal where applicable; see [CURRENT_STATE.md](../../docs/CURRENT_STATE.md).
