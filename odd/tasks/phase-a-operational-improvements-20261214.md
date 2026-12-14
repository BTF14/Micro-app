# ODD task: Fase A — mejoras operativas de catálogo, ventas y carga inicial

- Status: implementation complete; final exact-HEAD validation in progress
- Issue / PR: PR #445 — https://github.com/BTF14/Micro-app/pull/445 (Draft; sin merge)
- Owner / reviewer: BTF14 / revisión independiente pendiente
- Started: 2026-12-14
- Risk: high (ventas, resolución de productos, catálogo e aislamiento multi-tenant)

## Objective and authorization

- Desired outcome: implementar cinco mejoras exclusivamente en aplicación: auto-agregado por escaneo, exportación CSV de catálogo, presentación y filtro de errores, resolución SKU case-insensitive con rechazo de ambigüedad y lazy loading de paneles.
- Authorization boundary: rama nueva desde main posterior al merge PR #444, SHA base 598625d742e51a81ce10600b55ea6b22ca1d26c8; una PR contra main; no fusionar sin autorización explícita.
- Relevant original request: Fase A de mejoras operativas, 2026-12-14. Presupuesto USD $0.

## Scope and exclusions

Included:
- Código de aplicación en apps/api/src/catalog.ts, catalog-csv.ts, catalog-import.ts, inventory-import.ts y paneles React asociados.
- Pruebas unitarias, componentes e integración para los cinco cambios.
- Este registro ODD y evidencia de validación de CI sobre el HEAD final.

Excluded:
- No crear, editar ni ejecutar archivos de apps/api/migrations/ ni cualquier otro SQL de esquema.
- No acceder ni modificar Neon main, datos productivos, secretos, variables protegidas, wrangler.toml, Cloudflare, billing o servicios pagos.
- No cambiar contratos transaccionales BigInt, aislamiento multi-tenant, ledger, FISC-01 (no SENIAT), BCV_SYNC_ENABLED=false ni PRODUCTION: NOT READY.
- No merge, deploy ni auto-merge.

## Acceptance criteria

- [x] AC-1 — Ventas ofrece Agregar automático al escanear, activado por defecto y persistido por organización; solo eventos explícitos de cámara/Enter permiten auto-agregar una única coincidencia exacta activa con stock disponible; respuestas obsoletas se ignoran.
- [x] AC-2 — Exportación CSV autorizada con catalog.product.manage, BOM UTF-8, ocho columnas acordadas, neutralización de fórmulas, private no-store, límite explícito de 1.000 filas y sin locks exclusivos de producto.
- [x] AC-3 — Errores/advertencias preceden a la tabla y ambas importaciones permiten Todas / Solo errores; confirmación sigue bloqueada ante errores.
- [x] AC-4 — SKU duplicado en CSV y resolución en BD comparan toLocaleLowerCase(en-US); lower(sku)=ANY(...) usa claves minúsculas; ambigüedad existente produce AMBIGUOUS_SKU_CASE.
- [x] AC-5 — Los nueve paneles se cargan con React.lazy + Suspense y límite de error, conservando navegación y permisos.
- [x] AC-6 — Pruebas cubren auto-agregado, agotado, ambigüedad, toggle, CSV export/permiso/fórmulas, importaciones, SKU ambiguo y lazy loading.
- [ ] AC-7 — validate-agent-docs.py y todos los checks aplicables terminan en verde sobre el SHA exacto final.
- [x] AC-8 — PR abierta contra main, sin merge; diff no contiene migraciones, secretos, wrangler.toml ni cambios Neon.

## Risks and guardrails

| Risk | Severity | Mitigation / gate / evidence |
|---|---|---|
| Escaneo agrega producto equivocado | high | Evento explícito; igualdad exacta case-insensitive; coincidencia única; secuencia de petición; pruebas de stock y ambigüedad |
| Exportación filtra datos o ejecuta fórmulas | critical | Permiso de gestión, predicado organization_id, neutralización CSV, no-store y prueba de acceso denegado |
| Resolver SKU por primera coincidencia | high | Agrupar por clave minúscula y rechazar grupos con más de un producto |
| Lazy loading rompe navegación | medium | Suspense ligero, error boundary y prueba de navegación |
| Cambio accidental de esquema/infraestructura | critical | Prohibición de migraciones, Neon, secretos, Cloudflare y wrangler.toml; inspección del diff final |

## Tasks and evidence

| Task | Expected result | Validation / evidence | Status |
|---|---|---|---|
| Normalización SKU y guardia | Imports comparan SKU sin mayúsculas y rechazan ambigüedad | Unit/integration tests añadidos; CI exact-SHA en curso | implemented |
| Presentación CSV | Errores/advertencias antes de filas; filtro rápido | Tests de componentes añadidos; CI exact-SHA en curso | implemented |
| Exportación CSV catálogo | Endpoint acotado, autorizado y seguro | Integración PostgreSQL de permiso/BOM/fórmulas | implemented; integration passed on prior HEAD |
| Auto-agregado escaneo | Toggle persistente y solo eventos explícitos | Tests jsdom de escaneo, agotado, toggle, cart-limit y stale response | implemented |
| Lazy loading | Nueve paneles bajo demanda | Test de navegación y build web | implemented |
| Revisión de alcance y CI | Diff limpio y checks exact-SHA verdes | Compare GitHub sin archivos prohibidos; CI del nuevo HEAD en curso | in progress |

## Technical decisions

- El CSV de salida usa unit_label; el parser normaliza ese encabezado al campo interno unit para mantener compatibilidad con el importador.
- La exportación rechaza catálogos mayores a 1.000 productos (413) en lugar de truncar silenciosamente.
- La resolución case-insensitive no selecciona arbitrariamente productos si el catálogo contiene variantes históricas ambiguas.
- La carga diferida no cambia autorización ni reglas de acceso; el servidor sigue siendo la autoridad.

## Closure and handoff

- Final commit SHA: se reportará desde el HEAD final de la PR tras terminar CI.
- PR: #445 (Draft, abierta contra main).
- Checks and exact outcomes: validaciones anteriores incluyen build/typecheck, unit tests, catálogo CSV e inventario CSV; la verificación definitiva queda pendiente sobre el HEAD final.
- Acceptance criteria met / unmet: AC-1 a AC-6 implementados y probados; AC-8 verificado por diff; AC-7 pendiente del resultado exact-SHA final.
- Limitations not verified: no ejecución local; validación final corresponde a GitHub Actions sobre HEAD exacto.
- Residual risks: lazy-loading y flujos de escaneo requieren ejecución real en CI y revisión independiente.
- Next step: completar todos los checks sobre el HEAD final exacto, revisar mergeability y mantener la PR sin merge.
