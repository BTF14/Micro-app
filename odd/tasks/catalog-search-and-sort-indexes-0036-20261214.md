# ODD task: Catalog search and sort indexes — migration 0036

- Status: completed — PR #448 merged
- Issue / PR: [PR #448](https://github.com/BTF14/Micro-app/pull/448) — MERGED
- Owner / reviewer: repository owner / merge and exact-HEAD CI verified
- Started: 2026-12-14
- Risk: high

## Objective and authorization

- Desired outcome: add PostgreSQL 18 indexes supporting tenant-scoped catalog/inventory name and recent keyset ordering, case-insensitive SKU lookup, and exact barcode lookup without changing HTTP contracts or frontend behavior.
- Initial authorization boundary (historical): Draft PR based exactly on `fceba785d109ca9c7510a551ead35b96b0b57e91`; no Neon `main` DDL/DML or production changes. The no-merge gate was superseded by the merged PR recorded below.
- Relevant original request: Fase B — Índices SQL de búsqueda y ordenamiento en catálogo/inventario; migration 0036, assertions, CI rollback/application checks, PostgreSQL 18 integration tests and ODD evidence.

## Scope and exclusions

Included:
- Transactional `apps/api/migrations/0036_catalog_search_and_sort_indexes.sql` with direct migrator preflight and three tenant-leading indexes.
- Migration assertions for index catalog state, table ownership, extension inventory and unchanged least-privilege role/database/schema boundaries.
- CI, migration-check and synthetic restore-profile integration for migration 0036, including injected-failure atomic rollback.
- PostgreSQL 18 integration coverage with at least 1,000 synthetic tenant products, foreign-tenant fixtures, cursor completeness, exact SKU/barcode search and planner assertions.
- This ODD task record.

Excluded:
- HTTP/API contract changes and frontend files.
- Neon `main`, remote migrations, real data, secrets, Cloudflare configuration, RLS/auth/role/grant changes, extensions, and concurrent index creation.
- Any production-readiness or BCV/FX/FISC-01 state changes.

## Acceptance criteria

- [x] AC-1 — Migration 0036 has exactly one BEGIN/COMMIT pair, runs only as direct `microapp_migrator`, creates the three requested indexes, and drops the old name-only index only after confirming no test/assertion/script dependency.
- [x] AC-2 — Assertions prove index definitions, relation, validity/readiness, table ownership, extension and privilege boundaries.
- [x] AC-3 — CI and migration-check apply and assert 0036 on disposable PostgreSQL 18; injected failure proves atomic rollback.
- [x] AC-4 — Catalog and inventory integration tests seed at least 1,000 tenant products plus foreign-tenant products, ANALYZE with admin, prove complete cursor pagination and exact case-insensitive SKU/barcode lookup.
- [x] AC-5 — EXPLAIN JSON plans use the intended products indexes and contain no Sort node for name/recent ordering and exact SKU/barcode lookups, without disabling sequential scans.
- [x] AC-6 — Existing SQL builders and public contracts remain unchanged; no files under `apps/web/` are modified.
- [x] AC-7 — PR creada desde el base SHA exacto; checks aplicables SUCCESS en el HEAD final; PR integrada mediante merge.

## Risks and guardrails

| Risk | Severity | Mitigation / gate / evidence |
|---|---|---|
| Index DDL lock/write amplification | High | Three focused btree indexes; remove redundant legacy name index after dependency search; test only on disposable PostgreSQL 18. |
| Planner may choose a sequential scan on small fixtures | Medium | Seed at least 1,000 tenant rows, ANALYZE, use realistic LIMIT queries, never disable sequential scans; assert plans on PostgreSQL 18. |
| Tenant leakage in pagination/search | High | Include foreign-tenant products and assert route results remain scoped to the target organization. |
| Migration transaction or ownership mismatch | High | Direct migrator preflight, exact transaction markers, injected failure rollback and catalog assertions. |
| Production data/configuration impact | Critical | No Neon `main`, secrets, Cloudflare, RLS, role, or deployment operations. Initial Draft gate; final PR #448 merge and 22/22 exact-HEAD checks are recorded below. |

## Tasks and evidence

| Task | Expected result | Validation / evidence | Status |
|---|---|---|---|
| Verify base and inspect repository instructions/schema/query builders/workflows | Exact base and compatible implementation points established | Live GitHub main ref, AGENTS.md, Constitution, ODD workflow, source and CI inspection | Done |
| Search legacy index name dependencies | Determine whether old index can be removed | GitHub repository code search: no test/assertion/script references; historical baseline snapshot and architecture prose only | Done |
| Implement migration and assertions | Transactional, least-privilege-safe index migration | Migration-check and CI PostgreSQL 18 assertions | Done |
| Add CI and integration coverage | Atomic rollback, exact cursor/search behavior and plan proofs | CI and migration-check on final HEAD; synthetic tenant fixtures and EXPLAIN assertions | completed |
| Extend migration-sequence contract | Managed-owner role test expects all 36 migrations and executes 0036 assertions | First run exposed the old hard-coded 35 count; fixed in `scripts/tests/test_managed_role_membership.sh`; BCV restore fixture range comment updated | Done |
| Extend synthetic restore profiles | Restore and ACL replay accept the complete 0001–0036 BCV ledger | `restore_remote_backup_ephemeral.sh`, `reapply_restore_role_grants.sh`, restore-profile tests and BCV restore harness now recognize `bcv-0036` and execute 0036 assertions | Done |
| Review diff and open Draft PR | Exact-base, no frontend/production changes | PR #448 merged; base SHA and branch ancestry verified | Done |

## Technical decisions

- Use ordinary tenant-leading btree indexes; no extension is required.
- Use `(organization_id, lower(sku))`, `(organization_id, lower(name), id)`, and `(organization_id, created_at DESC, id DESC)` to match current predicates/orderings.
- Remove `products_org_name_lower_idx`: repository search found no test, assertion, or script dependency; the remaining hits are the historical schema baseline and explanatory documentation, neither of which is an executable dependency. The new name index preserves the existing prefix while adding deterministic `id` ordering.
- Keep `catalog.ts` and `inventory-read.ts` SQL builders unchanged; indexes are an additive physical optimization.


## Closure and handoff — completed

- PR: [#448](https://github.com/BTF14/Micro-app/pull/448) — MERGED into `main`.
- Final PR HEAD audited: `757d5488596dc01d6516abca452cbf26277c9fe2`.
- Merge commit: `667845a192b1f6485fde533624c77d9c5f3317bd`.
- Exact-HEAD check-runs: **22/22 completed / success**.
- Included in `main` `667845a192b1f6485fde533624c77d9c5f3317bd`; ODD task closed.
- This documentation reconciliation did not change Neon main, secrets, Cloudflare settings, billing or runtime code.
- Operational follow-up: routine BCV/backup monitoring and restore rehearsal where applicable; see [CURRENT_STATE.md](../../docs/CURRENT_STATE.md).
