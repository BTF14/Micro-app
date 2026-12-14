# ODD task: pulido UI/UX de catálogo y consulta de precios

- Status: completed — PR #447 merged
- Issue / PR: [PR #447](https://github.com/BTF14/Micro-app/pull/447) — MERGED
- Branch: `fix/ui-ux-polish-20261214`
- Base: `main` at `fab94ec2efc8ff245ec862bdee958ecba058e67d`
- Budget: USD $0
- Scope: `apps/web/src/` and this ODD task only
- Initial merge gate: Draft / no merge until owner approval; live GitHub now confirms PR #447 merged.

## Objective

Mejorar la presentación de las acciones CSV, recuperar el estado de módulos al cambiar de vista u organización y evitar el foco automático que abre el teclado virtual en dispositivos táctiles.

## Included

- Estilos secundarios coherentes para `.catalog-export-batches` y `.catalog-import-row-filter`, con estado activo, hover y foco visible.
- Reinicio de `ModuleErrorBoundary` mediante una clave dependiente de la vista y la organización activa.
- Protección de los cuatro focos programáticos de `QuickProductLookup` en dispositivos con puntero grueso; el comportamiento de escritorio y escáner USB permanece igual.
- Pruebas para el no-autofocus táctil y recuperación del boundary al cambiar de vista.

## Explicit exclusions

- No changes to `apps/api/`, SQL, migrations, Neon `main`, secrets, `wrangler.toml`, Cloudflare configuration or billing.
- No changes to `BCV_SYNC_ENABLED=false`, BigInt money contracts, or backend/API contracts.
- Initial restriction was superseded by the subsequent merge; see verified closure below.

## Acceptance criteria

- [x] CSS polish added only in `apps/web/src/catalog.css`.
- [x] Error boundary remounts when view or organization changes.
- [x] Touch devices do not receive automatic search-input focus after warehouse loading or scanning.
- [x] Desktop/USB-scanner focus behavior remains unchanged.
- [x] Regression tests added for coarse-pointer focus and boundary recovery.
- [x] `typecheck`, `lint`, unit tests, ODD validation and all applicable CI checks pass on the exact final HEAD.
- [x] Final diff confirms the permitted path allowlist and no prohibited files.

## Validation evidence

- `main` was verified at the exact base SHA above before branch creation.
- Branch created directly from that SHA.
- Historical pre-merge check status; final PR HEAD `162ec2e863083de61301d624a002e10012c60f89` has 16/16 check-runs SUCCESS.
- No local test execution is claimed.


## Closure and handoff — completed

- PR: [#447](https://github.com/BTF14/Micro-app/pull/447) — MERGED into `main`.
- Final PR HEAD audited: `162ec2e863083de61301d624a002e10012c60f89`.
- Merge commit: `fceba785d109ca9c7510a551ead35b96b0b57e91`.
- Exact-HEAD check-runs: **16/16 completed / success**.
- Included in `main` `667845a192b1f6485fde533624c77d9c5f3317bd`; ODD task closed.
- This documentation reconciliation did not change Neon main, secrets, Cloudflare settings, billing or runtime code.
- Operational follow-up: routine BCV/backup monitoring and restore rehearsal where applicable; see [CURRENT_STATE.md](../../docs/CURRENT_STATE.md).
