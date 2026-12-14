# ODD task: Catalog search and sort indexes — migration 0036

- Status: in progress
- Issue / PR: [PR #448](https://github.com/BTF14/Micro-app/pull/448) — Draft
- Owner / reviewer: repository owner; independent review required before merge
- Started: 2026-12-14
- Risk: high

## Objective and authorization

- Desired outcome: add PostgreSQL 18 indexes supporting tenant-scoped catalog/inventory name and recent keyset ordering, case-insensitive SKU lookup, and exact barcode lookup without changing HTTP contracts or frontend behavior.
- Authorization boundary: implement and validate in a Draft PR based exactly on `fceba785d109ca9c7510a551ead35b96b0b57e91`. No merge, no Neon `main` DDL/DML, no production changes.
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

- [ ] AC-1 — Migration 0036 has exactly one BEGIN/COMMIT pair, runs only as direct `microapp_migrator`, creates the three requested indexes, and drops the old name-only index only after confirming no test/assertion/script dependency.
- [ ] AC-2 — Assertions prove index definitions, relation, validity/readiness, table ownership, extension and privilege boundaries.
- [ ] AC-3 — CI and migration-check apply and assert 0036 on disposable PostgreSQL 18; injected failure proves atomic rollback.
- [ ] AC-4 — Catalog and inventory integration tests seed at least 1,000 tenant products plus foreign-tenant products, ANALYZE with admin, prove complete cursor pagination and exact case-insensitive SKU/barcode lookup.
- [ ] AC-5 — EXPLAIN JSON plans use the intended products indexes and contain no Sort node for name/recent ordering and exact SKU/barcode lookups, without disabling sequential scans.
- [ ] AC-6 — Existing SQL builders and public contracts remain unchanged; no files under `apps/web/` are modified.
- [ ] AC-7 — Draft PR is created from the exact base SHA; all applicable checks finish on the final HEAD; no merge occurs.

## Risks and guardrails

| Risk | Severity | Mitigation / gate / evidence |
|---|---|---|
| Index DDL lock/write amplification | High | Three focused btree indexes; remove redundant legacy name index after dependency search; test only on disposable PostgreSQL 18. |
| Planner may choose a sequential scan on small fixtures | Medium | Seed at least 1,000 tenant rows, ANALYZE, use realistic LIMIT queries, never disable sequential scans; assert plans on PostgreSQL 18. |
| Tenant leakage in pagination/search | High | Include foreign-tenant products and assert route results remain scoped to the target organization. |
| Migration transaction or ownership mismatch | High | Direct migrator preflight, exact transaction markers, injected failure rollback and catalog assertions. |
| Production data/configuration impact | Critical | No Neon `main`, secrets, Cloudflare, RLS, role, or deployment operations. PR remains Draft pending independent review. |

## Tasks and evidence

| Task | Expected result | Validation / evidence | Status |
|---|---|---|---|
| Verify base and inspect repository instructions/schema/query builders/workflows | Exact base and compatible implementation points established | Live GitHub main ref, AGENTS.md, Constitution, ODD workflow, source and CI inspection | Done |
| Search legacy index name dependencies | Determine whether old index can be removed | GitHub repository code search: no test/assertion/script references; historical baseline snapshot and architecture prose only | Done |
| Implement migration and assertions | Transactional, least-privilege-safe index migration | Migration-check and CI PostgreSQL 18 assertions | Pending |
| Add CI and integration coverage | Atomic rollback, exact cursor/search behavior and plan proofs | CI and migration-check on final HEAD; synthetic tenant fixtures and EXPLAIN assertions | In progress |
| Extend migration-sequence contract | Managed-owner role test expects all 36 migrations and executes 0036 assertions | First run exposed the old hard-coded 35 count; fixed in `scripts/tests/test_managed_role_membership.sh`; BCV restore fixture range comment updated | Done |
| Extend synthetic restore profiles | Restore and ACL replay accept the complete 0001–0036 BCV ledger | `restore_remote_backup_ephemeral.sh`, `reapply_restore_role_grants.sh`, restore-profile tests and BCV restore harness now recognize `bcv-0036` and execute 0036 assertions | Done |
| Review diff and open Draft PR | Exact-base, no frontend/production changes | PR #448 open and Draft; base SHA and branch ancestry verified | Done |

## Technical decisions

- Use ordinary tenant-leading btree indexes; no extension is required.
- Use `(organization_id, lower(sku))`, `(organization_id, lower(name), id)`, and `(organization_id, created_at DESC, id DESC)` to match current predicates/orderings.
- Remove `products_org_name_lower_idx`: repository search found no test, assertion, or script dependency; the remaining hits are the historical schema baseline and explanatory documentation, neither of which is an executable dependency. The new name index preserves the existing prefix while adding deterministic `id` ordering.
- Keep `catalog.ts` and `inventory-read.ts` SQL builders unchanged; indexes are an additive physical optimization.

## Closure and handoff

- Final commit SHA: pending
- PR: https://github.com/BTF14/Micro-app/pull/448 (open, Draft; no merge)
- Checks and exact outcomes: rerunning on the final HEAD after updating the managed-owner count and synthetic restore profile to 0036; record exact conclusions before closure
- Acceptance criteria met / unmet: pending
- Limitations not verified: local execution is not assumed; PostgreSQL 18 CI is the execution evidence.
- Residual risks: planner choices and migration lock duration must be reviewed from the disposable CI results before merge.
- Next step: wait for all applicable checks on the final HEAD, inspect their exact results and update this closure without merging.
