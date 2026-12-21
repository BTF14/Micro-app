# Handoff vigente — 2026-12-21 — main integrado hasta snapshot canónico y seis PRs reconciliadas

## Punto de partida verificado
- Repositorio `BTF14/Micro-app`; `main` = `f31013899c46832e8784d76db5fc221f7e638bf5`.
- Check-runs exact-SHA: **15/15 completed/success**. Workflow runs sobre este SHA: **9/9 completed/success**.
- Se integraron #452, #453, #454, #456, #455 y #457. HEADs, merge SHAs y check-runs exactos constan en [CURRENT_STATE.md](CURRENT_STATE.md).
- Única PR abierta: #450 Dependabot devDeps; HEAD `6f2160d3a129c6fba3bb84d1b7b8e0d6b32ac5ad`, base `1c4bcd5f68e1f83afe836e6afacddb3479f29137`.

## Estado comercial y límites invariables
- `PRODUCTION: READY` exclusivamente para operación comercial interna FISC-01. FISC-01 es comprobante de control interno, no factura fiscal SENIAT; SENIAT/terceros permanecen BLOCKED / NOT READY.
- Issue #53 CLOSED (`completed`); AC-6 aprobado solo para alcance interno FISC-01.
- Se conservan exactamente los valores documentados al 2026-12-14: `FX_CONTINGENCY_ENABLED="true"` según confirmación propietaria; `BCV_SYNC_ENABLED="false"` en Worker `micro-app-bcv-sync`.
- Presupuesto USD $0. No cambiar secretos, Cloudflare, Neon main, billing ni despliegues manuales sin autorización específica.

## Integraciones desde el corte 2026-12-14
- #452: invitaciones API y selección de sucursal/turno en reportes.
- #453 y #457: token de snapshot firmado HMAC-SHA256 en base64url canónico para preview/apply de conteos físicos CSV; errores 409 `HASH_MISMATCH` y `COUNT_STALE`.
- #454: validaciones de precios positivos, checkout, inventario y FX; comparación constante de token bootstrap.
- #456: fechas dinámicas en pruebas de integración BCV.
- #455: cierre del predicado SQL keyset para búsqueda reciente.
- Neon permanece en 0036: 36 applied / 0 pending; no hubo migraciones posteriores.

## Workflows observados
- BCV #96 schedule y backup #67 schedule: SUCCESS sobre `1cb79f3d`, 2026-12-20.
- Restore efímero #9: SUCCESS sobre `1c4bcd5f`, 2026-12-14. No confundir con simulacro total ni RTO medido.
- Neon migrations #25: SUCCESS sobre `667845a1`, 36 applied / 0 pending.

## Próximas acciones en orden
1. Revisar #450, actualizar su base si corresponde mediante PR segura y volver a validar dependencias/checks; no auto-merge.
2. Vigilar BCV, backups y ACK de alertas en main `f31013899c46832e8784d76db5fc221f7e638bf5`.
3. Ejecutar un restore efímero y smoke API/UI; medir y documentar RTO aproximado sin tocar Neon main.
4. Clasificar backlog menor y preparar backlog v1.2 en ramas/PR separadas, manteniendo presupuesto $0.

## Restricciones operativas
No tocar Neon main, Cloudflare manual, secretos, billing ni workflows sin autorización. No ampliar FISC-01, no habilitar SENIAT/terceros ni alterar flags/gates. No declarar RPO/RTO integralmente medidos. Esta reconciliación solo modifica documentación.
---

## Snapshot histórico supersedido — handoff 2026-12-01 — producción interna FISC-01

Este handoff se conserva como antecedente. El punto de partida vigente es el addendum BCV del 2026-12-12.

## Corte vigente — 2026-12-01 — main `bcb562e6f1605ee280b5ce1fc6823cac82b2ddfb`

**Estado:** **`PRODUCTION: READY` exclusivamente para operación comercial interna bajo el comprobante `FISC-01`**. No es factura fiscal ni autorización de facturación SENIAT. El propietario cerró **Issue #53** como `completed` y aprobó explícitamente GO el 2026-12-01. Presupuesto total: **USD $0**.

**Evidencia integrada:** PR #402/#403 (Reportes y exportaciones CSV); PR #429 (PWA instalable, cache solo del shell estático, `/api/*` y `/auth/*` Network-Only, impresión de FISC-01 y footer limpio); invitaciones seguras `PendingInvitations` y controles de platform admin (#427); vista condicional **Plataforma** (10 vistas cuando accede platform admin; 9 para los demás perfiles); migraciones `0001–0034` aplicadas en Neon `main`, `neon-main-migrations.yml` Run #21 (**34 applied / 0 pending**, assertions `0019–0034`); Vite `^8.3.8` y `ws@8.23.1`.

**Operación verificada:** Android WebAPK instalada y probada; Google OAuth same-origin con Brave Shields; escáner móvil; E2E CI; tasa BCV oficial en estado `current` en vivo; `bcv-sync.yml` Runs #26–#31 SUCCESS. Backups fail-closed `backup.yml` #42–#46 SUCCESS y restore aislado `backup-real-restore.yml` #7 SUCCESS (3451 ms sobre PostgreSQL 18 efímero; no equivale a simulacro de caída total). El propietario confirmó recepción en tiempo real de correos de fallo de GitHub Actions y alertas de seguridad del repositorio.

**Gates que permanecen congelados:** `AC-6 OPEN`; `FX_CONTINGENCY_ENABLED=false` (contingencia manual deshabilitada y bloqueada hasta revisión legal/contable); `BCV_SYNC_ENABLED=false` en Cloudflare Worker `micro-app-bcv-sync` (la sincronización oficial corre exclusivamente en `.github/workflows/bcv-sync.yml`). FISC-01 sigue siendo control interno, no factura fiscal SENIAT. Capacidades fuera de alcance o bloqueadas por AC-6 no quedan habilitadas por este GO. Mantener presupuesto **$0**.

---

## Continuidad y próximos pasos
- Fuente de estado: [CURRENT_STATE.md](CURRENT_STATE.md); evidencia funcional: [PRODUCTION_READINESS.md](PRODUCTION_READINESS.md).
- Monitoreo rutinario sin cambios de infraestructura ni gasto: BCV Actions, tasa current, backups/restore, CI y recepción de alertas.
- Rotación opcional de credenciales a Environment secrets solo en PR/operación separada autorizada.
- Capacidades v1.2 se priorizan por separado: devoluciones/reversos, transferencias/proveedores, accesibilidad formal y fixture raw BCV/calendario SUDEBAN.
- Invariantes: AC-6 OPEN; FX_CONTINGENCY_ENABLED=false; BCV_SYNC_ENABLED=false en Worker Cloudflare; FISC-01 no fiscal SENIAT; presupuesto $0. No activar contingencia ni facturación SENIAT sin revisión legal/contable.

## Snapshot histórico supersedido — handoff post-PR #417 — 2026-11-25
El contenido inferior se conserva para trazabilidad y no representa instrucciones vigentes.

---
---



Fuente única del estado operativo y del SHA vivo: **[docs/CURRENT_STATE.md](CURRENT_STATE.md)**. Consultarlo primero y verificar el HEAD actual de `main`, PRs y checks en GitHub antes de actuar. El README describe la visión pública/arquitectura; no duplicar aquí sus tablas ni el registro histórico de [STATE_JOURNAL.md](STATE_JOURNAL.md).

- Base auditada: `main` = `e7186ae3d86873c577ce4fc8f922c364e3298919`; PR #417 MERGED; cero PRs funcionales abiertas en el corte.
- Próximo y único frente: **Pre-prod Audit → `ve-fx-compliance-review` → AC-6 / AC-7 → Issue #53**.
- No cambiar los gates: AC-6 OPEN; Issue #53 OPEN/P0; `BCV_SYNC_ENABLED=false`; `FX_CONTINGENCY_ENABLED=false`; `PRODUCTION: NOT READY`; presupuesto `$0`.
- Toda tarea de producto nueva requiere autorización y rama/PR separada; no inferir autorización de producción, Neon, secretos, billing o deploy a partir de CI verde.

---

# Handoff vigente — Micro-PR 6 Paquete Final Visual y Manual — 2026-11-22

## Punto de partida y estado
- Repositorio `BTF14/Micro-app`; base exacta `main` = `012653ed9b8d72967580aa5a6dde0ef914ff656d`.
- PR #403 (4B) MERGED en main mediante `97b092ea8089207352ed6b30254464ed53d08592`; PR #405 (Micro-PR 5) MERGED en main mediante `012653ed9b8d72967580aa5a6dde0ef914ff656d`.
- PR #404 está cerrada sin merge y debe ignorarse por completo.
- **PR #406:** `https://github.com/BTF14/Micro-app/pull/406`; rama `feat/final-visual-manual-micro-pr-6-20261122`; OPEN / Draft contra `main`, sin merge ni auto-merge. Mantener todos los gates congelados e intactos.
- Entregables: `apps/web/public/favicon.svg`; `apps/web/e2e/visual-tour.spec.ts`; ajuste limitado al job `browser-tests` de `.github/workflows/playwright-e2e.yml`; `docs/USER_MANUAL.md`; ODD en `odd/tasks/`; actualización superior de CURRENT_STATE/HANDOFF/PROJECT_PLAN sin borrar historial.
- Tour: nueve vistas × dos viewports (390×844 y 1280×800), 18 PNG en `apps/web/test-results/visual-tour/`, artifact `visual-tour-screenshots-<run_id>` por siete días.
- Cero cambios en `apps/api/**`, SQL/migraciones, `package.json`, `pnpm-lock.yaml` y dependencias. CSP intacta. USD 0, sin secretos/datos reales/servicios pagos.
- No hay checkout local/terminal: no afirmar ejecución local de tests, build, typecheck, Playwright ni `tools/validate-agent-docs.py`.

## Gates congelados
AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; USD 0.

## Siguiente paso único tras el merge
Cierre independiente: **Pre-prod Audit → ve-fx-compliance-review → AC-6 → Issue #53**. Mantener gates intactos hasta evidencia y aprobación independiente.

---

# Handoff vigente — Micro-PR 5 Scanner móvil / Vuelto / Criterio de evidencia — 2026-11-21

## Punto de partida
- Repositorio BTF14/Micro-app; base exacta main = 97b092ea8089207352ed6b30254464ed53d08592.
- Rama feat/mobile-scanner-cash-change-evidence-criterion-20261121; [PR #405 OPEN / Draft](https://github.com/BTF14/Micro-app/pull/405); sin merge ni auto-merge.
- Cambios UI: escáner reutilizado en ProductForm, InventoryPanel y CatalogPanel; QuickProductLookup existente intacto; vuelto opcional client-only con decimal bigint; copy de turnos reconciliado; skill evidence-criterion.
- Exclusiones: apps/api/**, SQL/migraciones, package.json, dependencias, .github/workflows/**, favicon.svg, Tour Visual y docs/USER_MANUAL.md.
- Sin checkout local: no declarar Vitest/build/typecheck/Playwright/validador local.
- Gates: AC-6 OPEN; FX_CONTINGENCY_ENABLED=false; BCV_SYNC_ENABLED=false; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; USD 0.

## Siguiente paso único
Paquete final: favicon.svg + Tour Visual E2E de las 9 vistas (390×844 y 1280×800) + docs/USER_MANUAL.md. Solo después: Pre-prod Audit → ve-fx-compliance-review → AC-6 → Issue #53.

---

# Handoff vigente — Micro-PR 4B Cierres/Reportes/CSV UI — 2026-11-21

## Punto de partida
- Repositorio `BTF14/Micro-app`; base exacta `main` = `37cab712cb2ced5c08cbf9f762a7e05c935fe422`.
- PR #402 / 4A está MERGED en esa base.
- Rama 4B: [PR #403 OPEN / Draft](https://github.com/BTF14/Micro-app/pull/403), `feat/reports-shift-closure-4b-ui-20261121`. Exactamente 14 archivos.
- Sin checkout local: no afirmar verify, Vitest, build, typecheck, Playwright ni validador documental ejecutados localmente.
- Sin cambios API, SQL/migraciones, packages, workflows, dependencias o package.json. No merge/auto-merge.

## Próximos pasos en orden
1. Expansión final del escáner móvil a Productos → Nuevo/Editar producto, Inventario y buscador de Catálogo.
2. Pulido final: favicon.svg + Tour Visual E2E de las 9 vistas en 390×844 y 1280×800 + docs/USER_MANUAL.md.
3. Pre-prod Audit → ve-fx-compliance-review → AC-6 → Issue #53.

## Gates invariables
AC-6 OPEN; FX_CONTINGENCY_ENABLED=false; BCV_SYNC_ENABLED=false; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; presupuesto USD 0.

---

# Handoff vigente — Micro-PR 4A Cierres/Reportes/CSV backend — 2026-11-21

## Punto de partida
- Repositorio `BTF14/Micro-app`; base exacta `main` = `10d24105c49f7d5c240ef298c353b782f0cca255` (post-PR #401).
- PR #401 quedó integrada en el merge commit de la base; encabezados históricos que la llamaban Draft están supersedidos.
- Rama de trabajo: `feat/reports-shift-closure-4a-20261121`; **PR #402 OPEN / Draft** (https://github.com/BTF14/Micro-app/pull/402), implementación backend de turnos/cierre/reportes/CSV y permiso de valoración Owner-only. Sin merge ni auto-merge.
- La PR 4A debe quedar OPEN / Draft, sin merge ni auto-merge; validar todos los check-runs/workflows en el SHA final exacto.
- Sin checkout local: no afirmar ejecución local de tests, build, typecheck, PostgreSQL 18 ni `python3 tools/validate-agent-docs.py`.

## Alcance y gates
- Once archivos autorizados; cero migraciones/SQL, `apps/web/**`, `packages/**`, workflows, dependencias o `package.json`.
- AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; presupuesto USD 0.
- No Neon main, secretos, producción, DNS, Cloudflare ni deploy.
- `register_shifts` es una sesión que puede cruzar medianoche; cortes calendario Caracas son separados y semiabiertos.

## Orden siguiente
1. Cerrar CI exact-SHA y revisión de Micro-PR 4A.
2. **Micro-PR 4B:** UI `ReportsPanel`, resumen de cierre en `RegisterShiftsPanel`, leyenda FISC-01 en `SalesPanel` y E2E Playwright.
3. Tour Visual E2E + `favicon.svg` + `docs/USER_MANUAL.md`.
4. Gates finales independientes; CI verde no cierra AC-6 ni Issue #53.

---

# Handoff vigente — Micro-PR 3B Escáner móvil — 2026-11-21

## Punto de partida
- Repositorio `BTF14/Micro-app`; `main` exacto `9ffe177f077ecb7bc40f47f03b5269658eb66cc4`.
- PR #398 (CSV 7D) MERGED: `04a6c325f87d0a854ffccc0a962704c7cf11b878`.
- PR #399 (Micro-PR 3A) MERGED: `841145efb7da16e61e742bf331eda5ad04adb3b6`; SDD/ODD/helpers puros.
- PR #400 (hotfix BCV) MERGED: `9ffe177f077ecb7bc40f47f03b5269658eb66cc4`; captura de tasa futura y recuperación vespertina/fin de semana. No tratar su cuerpo Draft histórico como estado actual.
- Micro-PR 3B: rama `feat/mobile-barcode-scanner-3b-20261121`; visor, headers, QuickProductLookup (Consultar precio + Ventas), jsdom y E2E real PostgreSQL 18 en 390×844. PR Draft sin merge/auto-merge.
- Once archivos autorizados. Sin backend, SQL, migraciones, workflows, dependencias, Neon, secretos ni deploy. Frames/video locales; solo código reconocido llega a la búsqueda existente.

## Gates y siguiente orden
- AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; USD 0.
- Siguiente: PR 4 — Cierres/Reportes/Exportación CSV; Tour Visual E2E de nueve vistas en 390×844 y 1280×800; Pre-prod Audit; `ve-fx-compliance-review`; AC-6; Issue #53.
- Verificar todos los check-runs/workflows sobre el SHA final exacto. Sin terminal local no afirmar tests/build/typecheck/Playwright/validador documental. No pedir datos ya documentados ni capturas/reconexiones sin necesidad demostrable.

---

# Handoff vigente — PR 7D Importador CSV — 2026-11-20

## Estado y continuidad
- Repositorio `BTF14/Micro-app`; base exacta verificada `f1aeea6d71cfe674ba2c7e879fe3cf0653f6c28a`.
- 7A PR #393 MERGED (`e0801e29e093a17bcc9e4c7116e8081a8d12c41b`); 7B PR #396 (`03d872bdba0c70bb1cf52cba75e5193d662d48c1`), Neon main reportado 0029; 7C PR #397 MERGED (`f1aeea6d71cfe674ba2c7e879fe3cf0653f6c28a`).
- 7D PR #398 OPEN / Draft, rama `feat/csv-importer-7d-ui-e2e-closure-20261120`. Verificar HEAD vivo y todos los checks exact-SHA; no merge/auto-merge.
- UI: archivo CSV, validación 256 KiB y UTF-8 estricto, resumen/detalle por fila, apply con clave idempotente reutilizable en reintentos y refresco de catálogo. Tests jsdom y E2E real PostgreSQL 18 añadidos; ejecución CI pendiente.
- **Paso 7 solo se cierra tras integrar 7D**. Siguiente: **PR 3 — Scanner móvil / Carril B2**. PR 4 — Cierres/Reportes/Exportación sigue después.
- **Tour Visual E2E ($0)** permanece después de CSV 7D + PR 3 + PR 4 y antes de Pre-prod Audit; nueve secciones, 390×844 y 1280×800, screenshots temporales y revisión visual.

## Gates y disciplina
- AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; USD 0.
- No Neon, secretos, DNS, Cloudflare, deploy ni datos reales. Sin terminal no declarar tests/build/typecheck locales ni `validate-agent-docs.py`.
- Verificar 100 % de check-runs y workflows reales en el SHA final exacto; CI verde no sustituye revisión humana ni habilita producción.
- No solicitar datos ya documentados ni terminal/capturas/reconexiones salvo necesidad demostrable.

---

# Handoff vigente — post-PR #394 / siguiente Paso 7B + Tour Visual E2E — 2026-11-20

## Punto de partida verificado

- Repositorio: `BTF14/Micro-app`.
- `main` exacto: `e87385141943195e1d884f31233f84a87eae8dac` (merge de PR #394; GitHub compara `main` y este SHA como idénticos).
- PR #392 MERGED: `019997f797c0e7357f05a11d3d8043899f8d5244` — cierre Paso 6 / Micro-PR 6B, cobertura `GET /sales/:saleId` y docs.
- PR #393 MERGED: `e0801e29e093a17bcc9e4c7116e8081a8d12c41b` — Paso 7 / Micro-PR 7A, SDD CSV, ODD `odd/tasks/catalog-csv-importer.md`, parser puro `catalog-csv.ts` y 31 unit tests.
- PR #394 MERGED: `e87385141943195e1d884f31233f84a87eae8dac` — panel UI FX/BCV 0027, lenguaje comercial, estado/fecha/tasa y checkbox.
- Neon main en migración 0028 según reporte del propietario. No consultar ni escribir Neon.
- Gates invariables: AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; presupuesto objetivo USD 0.

## Orden obligatorio de continuidad

1. **Paso 7 — Importador CSV (en curso).**
   - **7A completada:** PR #393 MERGED. Parser CSV puro y seguro, SDD reconciliado, ODD task registrada y 31 unit tests.
   - **7B — SIGUIENTE:** migración aditiva `0029` para `catalog_import_batches`, con assertions PostgreSQL y scripts/workflows de migración y backup/restore. No reescribir migraciones históricas ni ejecutar migraciones remotas en Neon main.
   - **7C:** endpoints API `preview`/`apply`; pruebas PostgreSQL 18 efímeras, concurrencia e idempotencia.
   - **7D:** UI en `CatalogPanel.tsx`, Playwright E2E y cierre ODD.
2. **PR 3 — Scanner móvil / Carril B2:** pendiente después del importador CSV.
3. **PR 4 — Cierres / Reportes / Exportación:** pendiente después de estabilizar los flujos anteriores.
4. **Tour Visual E2E — auditoría UI/UX preproducción, costo $0.**
   - Ejecutarlo **solo después de completar todas las pantallas** de CSV 7D, PR 3 Scanner y PR 4 Reportes/Cierres; hacerlo **antes** de Pre-prod Audit, `ve-fx-compliance-review` e Issue #53.
   - Reutilizar `.github/workflows/playwright-e2e.yml` existente; no añadir servicios pagos ni credenciales reales.
   - Añadir spec dedicada bajo `apps/web/e2e/`, ejecutada en Chromium con PostgreSQL 18 efímero + API Hono + build real de Vite.
   - Recorrer las nueve secciones visibles: **Resumen, Productos/CSV, Inventario, Consultar precio, Caja y turnos, Ventas, Estructura, Gestión cambiaria y Reportes**.
   - Ejecutar la matriz de viewport móvil **390×844** y desktop **1280×800** para cada pantalla/sección.
   - Añadir aserciones anti-regresión de copy que prohíban mostrar al cliente `AC-6`, `Issue #`, `fx.contingency.`, `undefined` o `NaN`; comprobar ausencia de overflow horizontal en móvil y accesibilidad de controles (nombre/label, rol, foco y operación por teclado).
   - Guardar screenshot `fullPage: true` por pantalla/viewport como Artifact temporal de GitHub Actions, con `retention-days: 7`, para inspección visual humana/IA antes de declarar listo el producto.
5. **Pre-prod Audit + `ve-fx-compliance-review` + AC-6 + cierre de Issue #53.** Son gates posteriores al Tour; no se cierran por CI verde ni por esta tarea documental.

## Reglas de ejecución para el siguiente chat

- Leer primero `AGENTS.md`, `WORK_CHECKPOINT.md`, `docs/CONSTITUTION.md`, `docs/CURRENT_STATE.md`, `docs/HANDOFF_NEXT_CHAT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md` y `docs/SECURITY_ROADMAP.md`.
- Revalidar el HEAD vivo de `main` en GitHub antes de crear una rama; no asumir que el SHA aquí citado sigue siendo actual en un chat futuro.
- Trabajar en una PR acotada por paso, Draft y sin merge/auto-merge salvo autorización explícita posterior. No reutilizar CI de otro SHA.
- Si no hay checkout/terminal, usar integración GitHub; no afirmar tests locales. Esperar y reportar el 100 % de check-runs y workflows reales sobre el SHA final exacto.
- No volver a pedir datos ya documentados ni solicitar terminal, CLI, capturas o reconexiones si no son imprescindibles. No acceder ni escribir Neon main; no usar credenciales/datos reales.
- Mantener intactos AC-6, flags, Issue #53, freeze v1.1 y estado PRODUCTION: NOT READY.

---

# Handoff vigente — Cierre Paso 6 Hardening B1 + 0027 — 2026-11-20

## Punto de partida verificado

- main = c2fa2fe453af0c3dbb7dd95e8b79a59eed828234, posterior a PR #390 (0028), PR #391 (6A), PR #385 y PR #386; 0 PRs antiguas pendientes.
- PR #390 y PR #391 están MERGED. Paso 5 / Carril B1 0028 está cerrado y Neon main fue migrado a 0028 por el propietario.
- El propietario verificó HTTP 200 en /health y /api/exchange-rates/latest; esta ejecución no accedió a Neon ni a infraestructura privada.
- Paso 6 — Hardening B1 + 0027: CERRADO entre PR #391 (6A, MERGED) y esta PR #392 (6B, OPEN / Draft), desbloqueando el Paso 7. La PR #392 permanece Draft, sin merge ni auto-merge, hasta completar CI exact-SHA y revisión humana.
- Siguiente paso habilitado: Paso 7 — PR 2: Importador CSV.

## Alcance de la PR #392

- Una única PR Draft desde la base exacta indicada, con seis archivos autorizados.
- Cobertura PostgreSQL 18 del GET de detalle de venta: snapshots inmutables después de modificar catálogo, metadatos BCV/recibo, ausencia de costes, aislamiento de otro cashier, bloqueo inventory, y rechazos cross-tenant / otra sucursal / draft.
- ODD hardening-b1-0027.md, cierre del registro de Carril B1 y bloques vigentes al inicio de CURRENT_STATE, HANDOFF_NEXT_CHAT y PROJECT_PLAN.
- Sin cambios de código productivo, frontend, migraciones, Neon, secretos, DNS, Cloudflare, ni configuración/gates.

## Evidencia y limitaciones

- Base GitHub exacta: c2fa2fe453af0c3dbb7dd95e8b79a59eed828234.
- PR #391 merged commit: 94f27defa1a4b4faca4c0fc0adefd199c31180d4.
- PR #392: OPEN / Draft; validar su HEAD exacto y esperar el 100 % de workflows y check-runs reales.
- No hay checkout local ni PostgreSQL local en esta ejecución. No afirmar ejecución local de validadores, tests, typecheck o build.
- No reutilizar checks de la base, PR #390 ni PR #391 como evidencia de PR #392.
- Gates: AC-6 OPEN; FX_CONTINGENCY_ENABLED=false; Issue #53 OPEN/P0; freeze v1.1; BCV_SYNC_ENABLED=false; PRODUCTION: NOT READY; presupuesto objetivo USD 0.

---

# Handoff vigente — PR #390 / Paso 5 Carril B1 — 2026-11-20

## Punto de partida verificado

- Repositorio BTF14/Micro-app; main = `5b9bbec69b7fcd006dcbfa9dd4a9a7bd1ac80061`, post-merge PR #388/#389.
- PR #388 y #389 están MERGED.
- PR #390: https://github.com/BTF14/Micro-app/pull/390; rama `feat/carril-b1-quantity-mode-snapshots-20261120`; OPEN / Draft. Sin merge ni auto-merge.
- PR #385/#386 siguen OPEN, fuera de alcance y no modificadas.
- Estado Neon main aportado por el propietario: 0027. No se accedió ni escribió Neon en esta ejecución.

## Trabajo versionado en PR #390

- ODD task `odd/tasks/carril-b1-quantity-mode-snapshots.md`.
- Migración aditiva 0028 + assertions; migraciones 0001–0027 intactas.
- `quantity_mode` con backfill conservador y check de mínimo de stock.
- `sale_items.unit_snapshot` y `quantity_mode_snapshot`, backfill, NOT NULL, checks y trigger SECURITY DEFINER de validación al insertar.
- Guard de cambio fractional→integer para saldos y conteos fraccionarios pendientes; guard de cantidades enteras en `inventory_count_lines` y `inventory_receipt_lines`.
- Grant runtime limitado a UPDATE de `products.quantity_mode`; no se amplían permisos generales.
- API de catálogo/inventario/checkout/recepciones/conteos y GET de detalle de venta con snapshots, sin costes.
- Frontend ProductForm/CatalogPanel/InventoryPanel/QuickProductLookup/SalesPanel.
- Modelo de referencia Python, tests de mutantes y harness SQL TEMP; tests PostgreSQL 18 de rutas comerciales.
- Skill y perfil inventory-accounting-review reconciliados para revisar 0028 bajo ODD explícita.

## Evidencia y limitaciones

- No hay checkout local ni PostgreSQL local en este entorno. No afirmar ejecución local de `python3 tools/validate-agent-docs.py`, `python3 -m unittest discover -s tools/tests -v`, tests/typecheck/build o harness PostgreSQL.
- Consultar GitHub Actions del HEAD exacto actual de PR #390. Esperar el 100 % de check-runs/workflow runs y revisar logs/jobs fallidos o pendientes; no reutilizar checks de commits anteriores.
- Completar pasadas secuenciales independientes backend-data-review, security-review e inventory-accounting-review. No hay subagentes ejecutados en esta sesión; registrar revisión secuencial y sus límites.
- Validar que migration assertions y tests de integración corran en PostgreSQL 18 efímero. No usar Neon main.
- La PR permanece Draft y sin merge/auto-merge hasta cierre de todos los gates.

## Límites invariables

No tocar PR #385/#386, Issue #53, Neon, datos reales, migraciones 0001–0027, secretos, Cloudflare ni Worker. Mantener AC-6 OPEN, FX_CONTINGENCY_ENABLED=false, Issue #53 OPEN/P0, freeze v1.1, BCV_SYNC_ENABLED=false y PRODUCTION: NOT READY. Presupuesto USD 0.

## Siguiente acción

Revisar diff completo de PR #390; ejecutar/inspeccionar validadores, tests y builds mediante GitHub Actions sobre el HEAD exacto final; corregir fallos en la misma rama; cerrar hallazgos de las tres pasadas independientes; actualizar este handoff con el SHA final y los resultados exactos. Mantener OPEN / Draft.

---

# Handoff vigente — Nivel 1 cerrado; Paso 3B (0027) desbloqueado — 2026-11-18

- **Base auditada:** main = 25dbf6e40a99e011c951ab55338de6d4b98332ad (post-merge PR #381).
- **PR documental:** [#382](https://github.com/BTF14/Micro-app/pull/382), rama chore/level1-gate-evidence-20261118, OPEN / Draft; no merge ni auto-merge.
- **Estado de Nivel 1:** CERRADO / RECONCILIADO para desbloquear Paso 3B (0027), según docs/SECURITY_ROADMAP.md y las evidencias enlazadas.
- **Protección main:** protected=true, seis checks obligatorios confirmados. El endpoint detallado devolvió 403 Resource not accessible by integration por permisos del token; no es ausencia de protección.
- **Backup/restore:** backup cifrado [#44342447079](https://github.com/BTF14/Micro-app/actions/runs/44342447079) SUCCESS. Restore real cifrado hoy [#44366607906](https://github.com/BTF14/Micro-app/actions/runs/44366607906) SUCCESS en PostgreSQL 18 efímero, perfil 0025/25 migraciones/29 tablas; 1.996ms ventana técnica, freshness proxy 7.706s. Smoke [ #44371526287](https://github.com/BTF14/Micro-app/actions/runs/44371526287) SUCCESS en HEAD bf12806016aefbe539e06b00ed2804e49ba2e449, perfil 0026/26 migraciones/34 objetos; datos sintéticos poblados 0025/0026 con manifiestos idénticos; round-trip 5s y DR 5.098s.
- **Alertas:** canary [#44366308621](https://github.com/BTF14/Micro-app/actions/runs/44366308621) fallo controlado deliberado; el propietario confirma correo recibido con captura y ACK explícito.
- **CORS/bundle:** bundle [#44367872780](https://github.com/BTF14/Micro-app/actions/runs/44367872780) SUCCESS; CORS [#44367813536](https://github.com/BTF14/Micro-app/actions/runs/44367813536) intento #2 SUCCESS; permitido https://micro-app-63i.pages.dev, atacante sin ACAO.
- **Coste:** propietario confirma GitHub/Cloudflare/Neon Free ($0), sin tarjeta, R2 ni billing activo. La IA no inspeccionó paneles privados de billing/consumo vía API.
- **GHSA:** GHSA-fc5q-39xc-vjpf HIGH en picomatch@4.0.7, tooling dev/build únicamente; pnpm audit informa <0.0.0 (sin parche disponible). No entra en runtime Worker ni bundle Pages; monitorear daily-dependency-watch.yml, no bloquea 0027, remediar al existir versión compatible.
- **Restore real 0026:** Neon main permanece intencionalmente en 0025 por AGENTS.md. Restore real post-0026 solo después de autorización explícita para migrar 0026+0027 a Neon.
- **Invariantes:** AC-6 ABIERTO; FX_CONTINGENCY_ENABLED apagado/no configurado; freeze v1.1; Issue #53 OPEN/P0; RPO/RTO operativos completos sin certificar; PRODUCTION NOT READY.
- **AGENTS.md:** auditado y sin modificación. Paso 3B desbloqueado; esta PR solo reconcilia y fortalece fixture de pruebas. No se cambió apps/**, SQL/migraciones, Neon, secretos, Cloudflare manual, datos reales, billing o despliegues.

## Siguiente paso autorizado
Iniciar Paso 3B para implementar la migración aditiva 0027 en una rama nueva desde el main exacto y seguir ADR-20261117, sin modificar Neon main hasta autorización explícita. Mantener todos los gates globales de producción y no tocar Issue #53 ni AC-6.

## Límites preservados
PR #382 sigue Draft y sin merge/auto-merge. No cambiar AC-6, freeze v1.1, Issue #53, Neon main, secretos, Cloudflare manual, datos reales, billing ni despliegues.

---

---


# Handoff vigente — Paso 1 docs/tooling y spec BCV 0027 pendiente (2026-11-17)

## Punto exacto de partida
- main = `89a478c0315fa9d3b51062858198d357b0738084` (merge PR #379). PR #377 MERGED en `25e37dc5dcfb18349a6b7f384d109e493a581c3d`; PR #379 (`fix/sales-panel-test-deterministic-clock`) MERGED en `89a478c0315fa9d3b51062858198d357b0738084`. PR #379 es un fix de tests en un solo archivo. AC-7 cerrado para PR1; AC-6 abierto; contingencia manual apagada/no configurada.
- Freeze v1.1 activo; Issue #53 OPEN/P0; PRODUCTION NOT READY.
- Rama de este bloque: `docs/reconcile-state-and-skill-registry`, creada originalmente desde `25e37dc5dcfb18349a6b7f384d109e493a581c3d` y actualizada con `main` `89a478c0315fa9d3b51062858198d357b0738084`. PR #378 OPEN/Draft; consultar GitHub para HEAD final y checks exactos; no heredar checks de SHA previo.
- Alcance de Paso 1: solo documentos/registro/ADR. No app code, SQL/migraciones, workflows, infraestructura, Neon, Cloudflare manual, secretos, datos reales, billing ni deploy.

## Decisión de producto BCV aprobada — preparar 0027, no implementar aún
1. Si hay tasa BCV oficial valid con effective_date = today Caracas, usarla exclusivamente (viernes conserva su tasa aunque se prepublique lunes).
2. Si no existe tasa de hoy y es sábado/domingo Caracas: usar la menor fecha efectiva futura > today y <= today + 5 días, solo con sync sano (last_error_code IS NULL, last_outcome IN ('inserted','unchanged')).
3. Si no existe tasa de hoy y es lunes–viernes: usar la menor fecha futura en esa ventana solo si un sync BCV exitoso ocurrió ese mismo día Caracas (last_success_at >= inicio del día Caracas, last_error_code IS NULL). Si no, 409 BCV_RATE_NOT_CURRENT.
4. Nunca usar tasa anterior ni saltarse la ventana. No calendario SUDEBAN anual manual; la fecha valor publicada por BCV es la autoridad para identificar el siguiente día hábil.
5. Snapshot inmutable separa fecha real de operación y fecha efectiva BCV. La spec debe adaptar selector, latest/panel, recuperación 0026 y triggers mediante migración aditiva, preservando 0022/0026.
6. Especificación debe resolver cobertura de last_effective_date, semantics de unchanged, fallos posteriores, locks/carreras, y guards SQL para escritura directa. No cambiar 0022/0026.

## QA anti-puntos ciegos
- Carril A (0 SQL): helpers decimales puros, sin float para dinero/cantidad/tasa, pruebas de escala, precisión, límites, redondeo y parsing.
- Antes de B1 crear inventory-accounting-review: invariantes independientes (Kardex↔balances, líneas↔totales↔pagos↔cierre), pruebas extremas $0 y mutación selectiva de dinero/stock/tenant-sucursal; los tests deben matar mutantes críticos.
- Crear ve-fx-compliance-review al abordar AC-6; revisar fuentes primarias, vigencia de SNAT/2026/00093 (abril 2027) y límites profesionales. No simular dictamen humano.

## Orden de ejecución
Paso 1 Docs/Tooling → Carril A (0 SQL) + spec 0027 → cierre/reconciliación Nivel 1 + implementación/validación 0027 antes de B1 (0028+) → inventory-accounting-review → B1 → Hardening → CSV → PR3 Scanner/B2 → PR4 cierres/reportes → AC-6 + ve-fx-compliance-review + pre-prod.

## Siguientes acciones reproducibles
1. Confirmar que esta PR Draft tiene todos los checks requeridos en su HEAD exacto y revisar diff completo.
2. No fusionar automáticamente; esperar revisión/decisión del propietario.
3. Tras integrar Paso 1, elaborar la especificación formal 0027 (sin migrar ni tocar producción).
4. Mantener AC-6, Issue #53 y freeze v1.1 abiertos hasta evidencia y autorizaciones correspondientes.

# Handoff vigente — PR 1 Contingencia Manual BCV — AC-7 cerrado (2026-11-17)

## Punto exacto de partida
- `main` / base de PR #377 = `04d3679189edaab17221f1e8cd425cc68fa53155`.
- PR #377: https://github.com/BTF14/Micro-app/pull/377 — OPEN / Draft deliberado; no merge ni auto-merge.
- Rama: `feat/fx-contingency-pr1-20261117`; hardening de código en SHA `08bb9353fad340cc26ada74b82d34dc0f789bffd`; consultar GitHub para el HEAD documental vivo.
- PR 1 incluye migración 0026 + assertions, PIN/KDF Workers, rate limits por usuario/IP, delegaciones/autorizaciones, eventos append-only, observaciones BCV inmutables, checkout manual/BCV, rutas Hono, UI mínima, ACK de cajero y recibo con referencia de autorización.
- Hardening AC-7 final: runtime no tiene SELECT directo sobre `fx_user_pin_credentials`; lectura del verificador solo por `lock_fx_user_pin_credential()` SECURITY DEFINER; setter estrecho; IP con validación estricta compartida; sin doble evento de auditoría PIN.

## Verificación y gates
- **21/21 check-runs SUCCESS** sobre el SHA de código `08bb9353fad340cc26ada74b82d34dc0f789bffd`, sin pendientes ni fallidos. El cierre documental posterior debe verificarse también en su HEAD exacto; no se heredan checks entre SHAs. CI [#44190827905](https://github.com/BTF14/Micro-app/actions/runs/44190827905); migration runner [#44190827919](https://github.com/BTF14/Micro-app/actions/runs/44190827919); migration validation [#44190827775](https://github.com/BTF14/Micro-app/actions/runs/44190827775); Playwright E2E [#44190827978](https://github.com/BTF14/Micro-app/actions/runs/44190827978); backup/restore [#44190827917](https://github.com/BTF14/Micro-app/actions/runs/44190827917).
- **AC-7 CERRADO** para PR 1: revisión independiente completada en el HEAD previo; las tres correcciones finales solicitadas se aplicaron y pasaron revalidación integral exact-SHA. Evidencia en `odd/tasks/fx-contingency-management.md`.
- **AC-6 ABIERTO:** no habilitar comercialmente hasta recibir validación escrita del asesor contable/legal sobre el comprobante. `FX_CONTINGENCY_ENABLED` permanece ausente/false; no añadir secretos ni configurar producción.
- Mantener PR #377 Draft hasta que el propietario dé autorización final para salir de Draft y fusionar. La instrucción actual prohíbe merge automático y no autoriza despliegue manual, cambios en Neon, Cloudflare, secretos o datos reales.
- Issue #53 sigue OPEN/P0; `PRODUCTION: NOT READY`. No mezclar Carril A, Carril B1 ni Hardening ajeno.

## Próximo paso
Esperar la autorización final del propietario para sacar PR #377 de Draft y ejecutar el merge. AC-6 seguirá bloqueando la habilitación comercial incluso después del merge.

---

> **SNAPSHOT HISTÓRICO SUPERSEDIDO:** los handoffs inferiores describen estados anteriores a PR #377. Prevalece este encabezado y el estado vivo del PR.

---

# Handoff vigente — continuidad posterior a PR #375 (2026-11-17)

## Punto exacto de partida
- `main` = `d6760bf3da0e0c080c2f4ead3d518ce4e30bc589`; PR #374/#375 MERGED.
- Productor BCV temporal: `.github/workflows/bcv-sync.yml`, Node 24.22.2, TLS estricto y CA Sectigo DV R36 pineada. Worker `micro-app-bcv-sync` conserva triggers pero está pausado (`BCV_SYNC_ENABLED=false`).
- Primera ejecución Node #1: SUCCESS, `outcome=inserted`; observación del propietario 23:17:15Z: `effectiveDate=2026-11-17`, `status=scheduled`. La transición a `current`, la siguiente corrida automática y estabilidad posterior siguen pendientes.
- Roadmap v1.1 confirmado: PR1 Contingencia Manual BCV → PR2 Importador CSV → PR3 Escáner móvil → PR4 Cierre/reportes/exportación CSV. AC-6 legal/contable + AC-7 seguridad deben cerrarse antes de implementar PR1.
- Freeze comercial activo; Issue #53 OPEN/P0; PRODUCTION NOT READY.

## Próximas acciones read-only
1. Verificar transición a `current` desde 00:00 VET del 2026-11-17.
2. Observar la próxima ejecución automática schedule de `.github/workflows/bcv-sync.yml`, separando cron invocation, outcome y persistencia.
3. Verificar inactividad inocua continuada del Worker pausado, sin cambiar Cloudflare.
4. Mantener AC-6/AC-7, Issue #53 y GO/NO-GO abiertos hasta evidencia y aprobación.

---

> **SNAPSHOT HISTÓRICO SUPERSEDIDO — 2026-11-17.** Prevalece este handoff; los handoffs inferiores conservan la historia previa, incluidas referencias a Worker activo, primera tasa pendiente, Neon WebSocket pendiente y PR #287 pendiente.

---

# Handoff vigente — Fase 1 BCV cerrada / Fase 2 preparada (2026-11-16)

## Punto exacto de partida
- `main` = `98e249778a52e9306a193e838edea4503e0343e6` (merge PR #374).
- PR #374 MERGED; implementación HEAD `c38a77b9aef4a390f45417cb660c5e8cf44b448c`.
- Check-runs exact-merge-SHA: 16/16 completed / success; GitHub API total 16 (no 15).
- Run productivo: [BCV Node TLS sync #1](https://github.com/BTF14/Micro-app/actions/runs/43977544849), run #1, `workflow_dispatch`, `force_sync=false`, success. Log: `BCV_NODE_SYNC_COMPLETED`, outcome `inserted`; TLS pin validado; Node 24.22.2 y `@neondatabase/serverless`.
- El propietario reportó API history 200 / `BCV_OFFICIAL_HTML_V1` / `effectiveDate: 2026-11-17` / `status: scheduled`, y panel inserted. Latest 503 antes de medianoche VET es esperado. La evidencia API/panel es owner-supplied; no inferir que la consulta se realizó desde GitHub.
- ODD Fase 1 cerrado, AC-1..AC-11 verificados. No reabrir el trabajo ya completado.

## Próximos pasos
1. **2026-11-17 desde 00:00 VET:** comprobar que la tasa con effectiveDate 2026-11-17 pasa de `scheduled` a `current` y que `/latest` responde con tasa vigente.
2. Observar la siguiente ejecución automática de `.github/workflows/bcv-sync.yml` en `main`; distinguir cron invocation, resultado y persistencia. No lanzar `force_sync=true` sin necesidad y autorización.
3. Confirmar que `micro-app-bcv-sync` continúa inocuo/deshabilitado (`BCV_SYNC_ENABLED=false`) y que no genera escrituras duplicadas.
4. Iniciar Fase 2: cerrar AC-6 (legal/contable) y AC-7 (seguridad independiente) para Contingencia Manual BCV, **Prioridad #1**, según `docs/decisions/ADR-20261114-v11-product-scope-and-roadmap.md`. No implementar hasta cerrar ambos gates.
5. Mantener Issue #53 OPEN/P0, PRODUCTION NOT READY y freeze comercial. No hacer merge automático ni declarar GO.

## Límites de la siguiente sesión
- Esta tarea fue documental; no tocar `apps/**`, `.github/**`, SQL/migraciones, Neon, Cloudflare, Secrets, datos reales o billing.
- No publicar identificadores de cuenta/proyecto/branch, connection strings, secretos ni datos personales.
- Los 16 check-runs de merge SHA #374 están completos; la PR documental nueva requiere sus propios checks sobre su HEAD exacto.

---

# Handoff — Fase 1 BCV Node TLS — 2026-11-16

## Punto de partida y alcance
- PR #374: https://github.com/BTF14/Micro-app/pull/374 (OPEN, no auto-merge); rama `fix/bcv-github-actions-node-tls-20261116`.
- Base verificada de main: `e375e2d4bffb2f6cb083c0d37f0d47a4c87bab0f`.
- Rama autorizada: `fix/bcv-github-actions-node-tls-20261116`. PR única, sin auto-merge.
- Se permite implementar y abrir PR; no se permite modificar migraciones 0021/0022, Neon main, Secrets, datos reales ni hacer despliegues manuales.
- Worker `micro-app-bcv-sync` queda pausado mediante `BCV_SYNC_ENABLED=false`, conservando triggers. Verificar Workers Builds post-merge antes de considerar pausado el Worker.

## Contrato técnico
- Runner `.github/workflows/bcv-sync.yml`: cron `17 11 * * MON-FRI`, dispatch con `force_sync`, Node 24.22.2, permisos contents:read, concurrency sin cancelación, ejecución productiva solo en refs/heads/main, timeout 5 minutos.
- Certificado Sectigo DV R36 validado por fingerprint `8C54C334B66BA4E426772AF4A3F9136C19A1AEC729FDB28C535C07A5A4EF22E0`, subject/issuer, CA/EKU y vigencia. `NODE_EXTRA_CA_CERTS` solo en el paso Node runner; TLS estricto.
- Preflight identidad current_user/session_user = microapp_bcv_sync; solo lee columnas permitidas por 0022. Source real `BCV_OFFICIAL_HTML_V1`.
- Si estado inserted/unchanged + tasa válida de hoy + no force, omite sin tocar bcv_sync_state. Si failed/running/NULL o fila inválida/ausente, ejecuta sync. No reintento vespertino.
- CI PostgreSQL 18 usa pg inyectado. Primera ejecución real workflow_dispatch prueba Neon Client/WebSocket y requiere secreto GitHub existente/verificado por el propietario.

## Gates post-PR
1. Revisar diff completo y todos los checks exactos del HEAD final; no merge automático.
2. Tras merge, comprobar Workers Builds y que el Worker haya desplegado BCV_SYNC_ENABLED=false.
3. El propietario verifica/crea DATABASE_URL_BCV_SYNC en GitHub Actions Secrets sin compartir su valor y lanza workflow_dispatch en main con force_sync=false (o true solo si requiere confirmación explícita).
4. Verificar outcome, fecha efectiva y fila real persistida en Neon main. Esta acción queda del lado del propietario; no se ejecuta desde esta PR.
5. Iniciar Fase 2 inmediatamente tras primera tasa real: AC-6 legal/contable + AC-7 seguridad y Contingencia Manual BCV Prioridad #1.

**PRODUCTION: NOT READY. Issue #53 OPEN/P0. Freeze comercial permanece.**

---


## Punto de partida verificado

- `main` = `d8ec2808a22d696a291c3454679381e5364e225a`; rama documental aislada creada desde ese SHA exacto.
- No reabrir verificaciones ya documentadas ni pedir capturas/Build IDs/terminal/CLI/reconexiones. La siguiente acción requiere observación read-only y registro textual de evidencia sin revelar secretos.
- Alcance: docs/SDD/ADR/ODD/tablero, cierre PR #193 y comentario Issue #53. No modificar código, workflows, SQL/migraciones, infraestructura, secretos, datos reales, billing ni deploys.

## Próxima acción exacta — lunes 2026-11-16

1. **Después de 11:05 UTC (07:05 VET):** inspección read-only del primer Cron BCV real: run/invocation, estado, outcome, effective date, tasa válida persistida y `bcv_sync_state`. Connectivity test #19 Node/OpenSSL no sustituye workerd.
2. **22:00 UTC (18:00 VET):** observar segundo ciclo y confirmar estabilidad posterior, persistencia y ausencia de estado atascado/regresiones.
3. No cambiar Neon, re-ejecutar jobs de producción, modificar Cron ni secrets. Diferenciar fallo de origen, parser, TLS, runtime y persistencia.
4. Freeze v1.1 sigue vigente hasta persistencia real y estabilidad. Fallo el lunes eleva contingencia manual a prioridad #1 inmediata, pero no habilita por sí solo una PR de código.
5. Mantener PRODUCTION: NOT READY e Issue #53 OPEN/P0 hasta todos los gates y aceptación explícita.

## Decisiones confirmadas — no volver a preguntar

- RTO plataforma <=4 h best-effort, independiente del horario de cada tenant; restore aislado #5 1.753 ms + cutover estimado 15–30 min, no simulacro de caída total.
- RPO actual ~24 h aceptado; segunda corrida diaria gratuita posterior a 06:00 VET (~11:00/12:00 UTC) solo post-estabilización.
- Contingencia: Owner o Admin con delegación explícita `fx.contingency.authorize` limitada a sucursales asignadas; PIN individual >=8 dígitos, KDF fuerte, rate limit cuenta/IP, desviación con confirmación reforzada, auditoría inmutable server-side; vigencia <=24 h, renovación explícita auditable con PIN y retorno automático a BCV.
- AC-5 resuelto; AC-6 legal/contable y AC-7 seguridad pendientes.
- Roadmap si BCV funciona: PR1 CSV, PR2 contingencia, PR3 escáner, PR4 cierre/reportes. Turnos son sesiones `opened_at → closed_at`; reportes por turno/rango fecha-hora y calendario 00:00–24:00; futuro `business_day_cutoff_hour` por organización.

---

## Turno 52 — Estado actual y siguiente control BCV (2026-11-15 UTC)

### Base y evidencia exacta
- Base de esta rama documental: `main` SHA `f4461ea689c7283c19788724e51385537f23d217`.
- Sobre ese SHA: 16/16 check-runs SUCCESS y 11/11 workflows SUCCESS; incluye Cloudflare Pages, Workers Builds `micro-app-api` y `micro-app-bcv-sync`.
- La captura read-only de 2026-11-15 muestra en producción ambos Cron del Worker aislado, lunes-viernes: `0 11 * * MON-FRI` (11:00 UTC / 07:00 VET; próximo 2026-11-16 11:00 UTC) y `0 22 * * MON-FRI` (22:00 UTC / 18:00 VET; próximo 2026-11-16 22:00 UTC). Variables/gates visibles: APP_ENV production, BCV_SYNC_ENABLED true, DATABASE_URL_BCV_SYNC configurado sin revelar valor y Observability Logs activos.
- GET `/api/api/exchange-rates/latest` devolvió 503 el domingo 2026-11-15; es previo a la primera ventana hábil, no prueba de fallo de Cron ni persistencia.
- Confirmado por el propietario y no volver a pedir: smoke OAuth same-origin /api con Brave Shields activado, sesión persistente en móvil/escritorio, lectura Neon main y logout 401; retiro de URI legacy workers.dev; presupuesto $0 / Workers Free sin método de pago; email GitHub Workflows verificado; panel + logs gratuitos para BCV; RPO diario ~24 h aceptado; FISC-01 interno.

### Siguiente control obligatorio — solo lectura
1. Ejecutar la observación el lunes 2026-11-16 después de 11:05 UTC (07:05 VET).
2. Revisar logs/outcome (`inserted`, `unchanged`, `failed`), fecha efectiva y persistencia de la tasa BCV en Neon main, sin escribir.
3. Si no hubo resultado válido en la ventana de 11:00 UTC, observar la ventana de 22:00 UTC / 18:00 VET.
4. Confirmar estabilidad posterior, sin estados atascados ni pérdida de frescura.
5. No cambiar Neon, Cloudflare, secrets, código ni datos reales. No hacer deploy manual.

### Gates que permanecen abiertos
- Primera tasa real persistida y estabilidad BCV posterior; no levantar freeze v1.1 antes de ambas.
- Medición/aceptación de RTO solo si se ejecuta restauración formal.
- Devoluciones/reversos P1; accesibilidad completa con lector de pantalla y revisión final GO/NO-GO.
- Revisión legal/fiscal solo si cambia FISC-01 interno a facturación fiscal.
- Issue #53 permanece OPEN/P0. Mantener **PRODUCTION: NOT READY**.

## Turno 51 — Continuidad BCV Cron matutino integrado (2026-11-15 UTC)

### Estado verificado
- `main` = `6a7a5d8ecd3ff6dfc4bb462e6ff389ad05e062ac`, merge SHA de PR #370.
- PR #370 MERGED por Squash and Merge: https://github.com/BTF14/Micro-app/pull/370.
- PR #193 permanece OPEN/intacta, HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`; no modificar.
- Issue #53 permanece OPEN/P0; no cerrar.
- Mantener `PRODUCTION: NOT READY` y freeze/roadmap v1.1.

### Resultado BCV Cron
- Worker aislado `micro-app-bcv-sync`: `0 11 * * MON-FRI` (07:00 VET) y `0 22 * * MON-FRI` (18:00 VET). No se agregó 23:00 UTC.
- Handler usa allowlist exacta, conserva `APP_ENV === "production"`, `BCV_SYNC_ENABLED === "true"`, requiere `DATABASE_URL_BCV_SYNC` y no hace fallback a `DATABASE_URL`.
- El watchdog runtime `17 * * * *` no cambió.
- Tests unitarios cubren ambos horarios, gates fail-closed, credencial dedicada y negativos `0 11 * * 1-5` / `0 22 * * 1-5`. Integración PostgreSQL existente invoca 22:00 y cubre el mismo handler; no necesita cambios.
- Pre-merge PR HEAD `56bb61906a7db941286370ef7e9b08998a9f3cca`: 10/10 workflows SUCCESS, CI 52 pasos SUCCESS, Unit tests + PostgreSQL BCV integration SUCCESS, Playwright full-stack PostgreSQL 18 + Chromium auth SUCCESS y gates de migración/seguridad/ODD/dependencies SUCCESS.
- Post-merge main SHA `6a7a5d8ecd3ff6dfc4bb462e6ff389ad05e062ac`: 9/9 workflows SUCCESS; Cloudflare Pages + Workers Builds `micro-app-api` + Workers Builds `micro-app-bcv-sync` SUCCESS.
- Task ODD `odd/tasks/bcv-morning-cron-window.md` cerrada mediante PR documental #371.

### Próximo control operativo (no equivale a CI)
1. Observar la primera invocación real del Cron matutino el lunes 2026-11-16 a las 11:00 UTC (07:00 VET).
2. Verificar read-only el resultado y que la tasa oficial quedó persistida en Neon main; distinguir `inserted` / `unchanged` / `failed`.
3. Seguir estabilidad posterior; no mutar Neon main ni cambiar secretos/configuración manual Cloudflare.
4. No levantar el freeze v1.1 ni cambiar `PRODUCTION: NOT READY` hasta superar los gates externos documentados.

---

## Turno 50 — Continuidad: ADR v1.1 y PR documental #369 (2026-11-14 UTC)

### Estado que debes verificar primero
- PR #369: https://github.com/BTF14/Micro-app/pull/369, rama docs/adr-v11-roadmap-owner-confirmations-20261114, base main. El HEAD inicial al abrir fue 3831981721fb874c96442b747e32dba57b9585a3; consulta siempre el HEAD vivo porque los commits de continuidad pueden moverlo.
- Base main observada al comenzar: fac1e87d4cd9569b92cfc5fbaa41706f99b72430.
- PR #193 sigue OPEN e intacta, HEAD ac57ab4f3415f82279b8a49c0befe09f8e3aec68. No modificarla.
- Issue #53 sigue OPEN/P0. No cerrarla.
- Producción permanece PRODUCTION: NOT READY.

### Decisión v1.1 y freeze
- ADR accepted: docs/decisions/ADR-20261114-v11-product-scope-and-roadmap.md.
- Uso confirmado: PC + teléfono para inventario, verificador rápido USD/Bs. BCV y control interno de caja/ventas. Terminal bancario físico Android independiente, sin Bluetooth/Wi-Fi/browser; conciliación card + payments.reference. FISC-01 es comprobante interno, no factura fiscal SENIAT.
- Freeze de nuevas funciones comerciales hasta observar la primera tasa BCV real persistida en Neon main el lunes 2026-11-16 22:00 UTC (18:00 VET) y estabilidad posterior.
- Roadmap: PR1 importador CSV catálogo; PR2 escáner móvil BarcodeDetector/getUserMedia con fallback manual; PR3 resumen cierre caja, reportes y CSV con snapshots históricos, NUMERIC exacto, permisos Owner-only para valoración y neutralización de CSV Formula Injection.

### Confirmaciones que no debes volver a pedir
- Presupuesto $0, Workers Free y sin método de pago en Cloudflare.
- Correo de GitHub Workflows verificado por el propietario; panel BCV y logs gratuitos; no alertas pagas de Cloudflare.
- RPO diario aproximado de 24 horas aceptado. Solo queda pendiente medir/aceptar RTO si se ejecuta una restauración formal.
- FISC-01 es interno. Asesoría legal/fiscal solo será gate específico si en el futuro se habilita facturación fiscal.

### Trabajo documental de PR #369
- Correcciones: docs/COMPLIANCE_REQUIREMENTS.md, docs/DATABASE_SCHEMA.md, §4 de docs/CONSTITUTION.md y cabecera de docs/SAAS_ARCHITECTURE_DECISIONS.md.
- Continuidad: docs/CURRENT_STATE.md, docs/STATE_JOURNAL.md, este handoff y la task ODD.
- Solo docs/** y odd/**. No tocar código, scripts, workflows, migraciones, Neon, secretos, datos reales, Cloudflare, billing, DNS ni despliegues manuales.

### Siguiente acción
1. Verificar diff completo y lista exacta de archivos de PR #369; confirmar que PR #193 e Issue #53 siguen intactas.
2. Exigir validate-odd-docs y todos los checks requeridos SUCCESS en el HEAD final exacto; no reutilizar checks de SHAs anteriores.
3. Si mergeable, branch protection y checks cumplen AGENTS.md, hacer Squash and Merge de PR #369.
4. Verificar el SHA resultante de main y todos los checks post-merge sobre ese SHA exacto. Mantener PRODUCTION: NOT READY y no levantar el freeze hasta la evidencia BCV/estabilidad.

## Turno 49 — PR #367 integrada; cierre P1 confirmado (2026-11-14 UTC)

**Merge de implementación a `main`:** `46a24f3d617bc07f4cf47931b0bece4cccfb5440`.

### Cierre PR #367
- PR #367 quedó MERGED mediante Squash and Merge a las 23:23:30 UTC.
- HEAD final auditado antes del merge: `e467c636506158b8f3be4361033e1e40473eccdd`; 17/17 check-runs SUCCESS y 13/13 workflow runs SUCCESS.
- CI `verify`: 52/52 pasos SUCCESS. Playwright: autenticación Chromium SUCCESS y suite real full-stack móvil 1/1 test SUCCESS (9.6 segundos).
- Post-merge sobre el SHA exacto `46a24f3d617bc07f4cf47931b0bece4cccfb5440`: **14/14 check-runs SUCCESS y 9/9 workflow runs SUCCESS**. Incluye Pages/Workers, CI, full-stack E2E, migraciones, seguridad, ODD y análisis estático.
- El merge y sus builds/preview automáticos no implicaron cambios manuales de configuración ni despliegues manuales.
- El test de stock insuficiente comprobó rechazo API 409, alerta accesible y balance/ledger idénticos antes/después. La suite móvil comprobó 390×844, ausencia de overflow bloqueante, navegación Tab/Enter y foco. La prueba estática de logs pasó CI tras revisar diez llamadas productivas en tres archivos.
- La revisión automatizada de Codex no pudo completarse en el SHA inicial por límite de uso; no dejó hilos inline. El diff completo final se revisó manualmente; la PR no tenía reviews formales ni threads abiertos.
- PR #193 sigue OPEN e intacta, HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`. Issue #53 sigue OPEN/P0.

### Estado de producción
- **PRODUCTION: NOT READY**.
- Permanecen abiertos los gates externos: primera tasa BCV real persistida en Neon `main` en ventana `MON-FRI 22:00 UTC`; entrega externa de alertas; aceptación humana RPO/RTO; revisión legal/fiscal; cierre formal de Issue #53.
- No se modificó Neon `main`, secretos, datos reales ni configuración manual de proveedores. No se cerró PR #193 ni Issue #53.

### Continuidad
- La tarea P1 queda COMPLETED en código, CI, merge y post-merge.
- El SHA `46a24f3d617bc07f4cf47931b0bece4cccfb5440` es el merge de código. Este cierre documental puede avanzar `main` con un commit solo de documentación; consultar siempre el SHA vivo antes de continuar.

### Instrucciones para la siguiente sesión
- Leer primero `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/ODD_WORKFLOW.md` y las cabeceras de este handoff y `docs/CURRENT_STATE.md`.
- Verificar en vivo `main`, PR #367, PR #193 e Issue #53. PR #367 está MERGED; no duplicar PR #361, #363, #364, #365 ni #366.
- La implementación P1 quedó integrada en merge SHA `46a24f3d617bc07f4cf47931b0bece4cccfb5440`. En su HEAD final `e467c636506158b8f3be4361033e1e40473eccdd`: 17/17 checks y 13/13 workflows SUCCESS; post-merge `46a24f3d617bc07f4cf47931b0bece4cccfb5440`: 14/14 checks y 9/9 workflows SUCCESS.
- La tarea `odd/tasks/p1-mobile-a11y-stock-and-log-safety.md` está COMPLETED. No reabrir ni duplicar el alcance sin un fallo nuevo demostrado.
- Mantener **PRODUCTION: NOT READY** hasta verificar los gates externos documentados en `docs/PRODUCTION_READINESS.md`.
- No modificar ni cerrar PR #193. No cerrar Issue #53.
- No tocar Neon `main`, secretos, datos reales, configuración manual de proveedores ni despliegues manuales. No volver a pedir información ya documentada.

## Turno 45 — PR #364 integrada y verificación post-merge (2026-11-14 UTC)

**Main verificado:** `40d39fb6437f85672e65de01ea33d54ccee14aee`.

### PR #364 — cierre de implementación y CI

- PR #364 (`feat(bcv): detect stale running sync attempts`) quedó cerrada y fusionada por Squash and Merge.
- HEAD final de PR: `11b666b7d1963d573bce86248cb446de6d9f2cb2`; merge SHA / `main`: `40d39fb6437f85672e65de01ea33d54ccee14aee`.
- Pre-merge exact-HEAD: 16/16 check-runs SUCCESS y 13/13 workflow runs SUCCESS; CI `verify` 52/52 pasos SUCCESS.
- Post-merge exact-main: 14/14 check-runs SUCCESS y 10/10 workflow runs SUCCESS; CI `verify` 52/52 pasos SUCCESS. Builds de Pages y API SUCCESS; no se ejecutó despliegue manual.
- La integración PostgreSQL 18 nueva se ejecutó con el login real `microapp_runtime`: SELECT permitido; INSERT/UPDATE/DELETE y privilegios de escritura por columna sobre `last_outcome` denegados. Se verificaron estados `running` reciente y estancado, `inserted`, `unchanged`, `failed`, respuesta `attention`, logs y aislamiento del cleanup.
- Reviews formales: 0; review threads: 0. Se completó revisión manual del diff; no se afirma aprobación formal independiente.

### Resultado técnico

- Umbral único 300 segundos y Cron watchdog read-only `17 * * * *`.
- Endpoint de estado agrega `isStaleRunning` y `staleRunningThresholdSeconds`; el estado stale responde `health: "attention"` y `Cache-Control: no-store`.
- Panel admin comunica que el intento lleva al menos cinco minutos atascado y que checkout sigue bloqueado por seguridad.
- No se mutó `public.bcv_sync_state` ni `last_outcome`, ni roles, grants, schema o migraciones. No se accedió a Neon `main`, secretos o datos reales.

### Continuidad y gates abiertos

- PR #193 permanece OPEN e intacta; HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`. Issue #53 permanece OPEN/P0; `PRODUCTION: NOT READY`.
- PR #361 integró Cron BCV `0 22 * * MON-FRI` y validación TLS estricta.
- PR #363 integró rate limiting runtime probado en PostgreSQL 18 efímero para OAuth, checkout y 11 endpoints de escritura; AC-1..AC-7 cerrados documentalmente.
- Sigue pendiente verificar la primera tasa BCV real persistida en Neon `main` tras una ventana programada válida `MON-FRI 22:00 UTC`, y el enrutamiento externo de alertas. CI/build no demuestran ejecución programada ni persistencia de producción.
- No tocar Neon `main`, secretos, datos reales, configuración manual, billing ni despliegues manuales. No cerrar Issue #53 ni modificar PR #193.

## Turno 44 — watchdog BCV PR #364, CI exact-SHA y cierre de PR #363 (2026-11-14 UTC)

**Base de integración:** `main` en `b7dccd6eb6a1fd7971c403c4c833013bf0bd44fc`. PR #364 apunta a esa base y su HEAD final validado es `ac272e8cff06029c03a13f72307b41c80a132603` (5 commits ahead / 0 behind; 13 archivos). El ODD se creó antes de los cambios de código.

### PR #364 — implementación y evidencia exact-SHA

- Umbral único `BCV_STALE_RUNNING_THRESHOLD_SECONDS = 300`; solo se clasifica stale cuando `last_outcome = 'running'` y `attempt_age_seconds >= 300`.
- Cron horario `17 * * * *`: usa `env.DATABASE_URL`, SELECT sobre `public.bcv_sync_state` singleton y evento sanitizado `BCV_SYNC_STALE_RUNNING`. No muta `last_outcome`; el productor conserva la propiedad de escritura conforme a migración 0022.
- Watchdog y `cleanupExpiredAuthRecords` tienen try/catch independientes; los fallos de cada subtrabajo no impiden ejecutar el otro.
- Endpoint agrega `isStaleRunning` y `staleRunningThresholdSeconds`; un estado estancado devuelve `health: "attention"` y conserva `Cache-Control: no-store`.
- UI administrativa advierte que la sincronización lleva al menos cinco minutos atascada y que checkout continúa bloqueado por seguridad. El umbral mostrado proviene del campo API.
- **CI exacto del HEAD `ac272e8cff06029c03a13f72307b41c80a132603`: 16/16 check-runs SUCCESS y 13/13 workflow runs SUCCESS.** El job CI `verify` terminó 52/52 pasos SUCCESS; incluye el test PostgreSQL 18 nuevo de estado/watchdog con login real `microapp_runtime`, asserts de privilegio read-only, casos reciente/estancado/terminales, y aislamiento de cleanup.
- Reviews formales: 0. Review threads: 0. Se hizo revisión manual del diff completo; no se afirma aprobación formal independiente.

### PR #363 — cierre documental exacto

- HEAD de PR: `4a1bc3280ac974932353e9e337d0799f161d4ffa`; merge SHA: `b7dccd6eb6a1fd7971c403c4c833013bf0bd44fc`.
- PR-head: 18/18 check-runs y 10/10 workflow runs SUCCESS; CI `verify` 51/51 pasos SUCCESS.
- Post-merge main: 13/13 check-runs y 9/9 push workflow runs SUCCESS.
- AC-1..AC-7 están cerrados con evidencia en `odd/tasks/runtime-write-rate-limiting.md`; 0 reviews formales y 0 review threads, explícitamente documentados.

### Estado global y pendientes de producción

- PR #193 permanece OPEN e intacta; HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`. Issue #53 permanece OPEN/P0; `PRODUCTION: NOT READY`.
- PR #361 integró Cron BCV `0 22 * * MON-FRI` y validación TLS estricta.
- PR #363 integró rate limiting runtime probado en PostgreSQL 18 efímero para OAuth, checkout y 11 endpoints de escritura.
- La primera tasa BCV real persistida en Neon `main` después de una ventana programada válida `MON-FRI 22:00 UTC` sigue pendiente. También está pendiente verificar el enrutamiento externo de alertas en Cloudflare.
- Sin Neon `main`, secretos, datos reales, cambios de roles/grants, configuración manual ni despliegues manuales.

## Turno 43 — PR #361 integrada y verificación post-merge BCV (2026-11-14 UTC)

**Corte GitHub verificado:** `main` = `1a19e2da05dd9d25af957a2289bcd1082d8f2ca0`.

### PR #361 — merge y CI exactos

- PR #361 (`fix/bcv-weekday-cron-and-ci-tls-20261114`) se fusionó por **Squash and Merge** después de revalidar en vivo el HEAD exacto `179c0baba768fdf244697bb96785e6548d16649f`, base `a0907a92e98647779d50d683efa8156eba21f529`, `mergeable=true`, `mergeable_state=clean`, 17/17 check-runs SUCCESS y 14/14 workflow runs SUCCESS. No había reviews formales ni review threads.
- **Merge SHA / main:** `1a19e2da05dd9d25af957a2289bcd1082d8f2ca0`. GitHub confirma PR #361 cerrada y `merged=true`; la referencia `main` apunta al mismo SHA.
- **Post-merge exact-SHA:** 14/14 check-runs SUCCESS y 10/10 workflow runs SUCCESS; sin checks pendientes ni fallidos.
- **Cloudflare automático tras merge:** `Workers Builds: BCV_WORKER_REDACTADO`, `Workers Builds: API_WORKER_REDACTADO` y `Cloudflare Pages` completaron SUCCESS en el merge SHA. El check de `BCV_WORKER_REDACTADO` apareció y terminó SUCCESS; por tanto el build/deploy integrado se ejecutó automáticamente, sin despliegue manual del propietario ni del agente. Esto es evidencia del proveedor de build/deploy, no una prueba de ejecución programada ni de persistencia de datos.
- Los workflows post-merge incluyeron CI, PostgreSQL/migration validation, Playwright E2E, Semgrep, Security, secret-history scan, ODD/docs y conectividad BCV strict TLS; todos SUCCESS en el SHA indicado.

### Cambio integrado

- Cron BCV alineado a lunes–viernes 22:00 UTC: `0 22 * * MON-FRI`, en configuración, handler y pruebas. Se conserva una regresión negativa para la expresión numérica anterior `1-5`.
- Certificado público intermedio Sectigo DV R36 fijado por SHA-256 `8C54C334B66BA4E426772AF4A3F9136C19A1AEC729FDB28C535C07A5A4EF22E0`; validación fail-closed en CI.
- `NODE_EXTRA_CA_CERTS` se limita al proceso Node del test manual de conectividad. No se desactiva TLS ni se modifica el trust store/configuración TLS del runtime de Cloudflare Workers.
- La conectividad BCV strict TLS ya había pasado en los dos eventos de la PR; el workflow post-merge también terminó SUCCESS.

### Límites y gates todavía abiertos

- **No declarar cerrada la persistencia BCV real:** no se verificó la primera ejecución programada posterior al merge ni la fila real de `exchange_rates` y `bcv_sync_state` en Neon `main`. La próxima ejecución elegible es un día laborable a las 22:00 UTC. Neon `main` no fue consultado ni modificado en este bloque.
- Los checks de build/deploy no demuestran por sí solos que el Cron haya ejecutado ni que la tasa se haya persistido.
- PR #193 se verificó OPEN, no fusionada, HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`; no se modificó.
- Issue #53 se verificó OPEN con etiquetas `security` y `P0`; **`PRODUCTION: NOT READY`**. Este merge no reevalúa ni cierra los demás gates globales de producción.
- No se tocaron Neon, secretos, configuración manual de Cloudflare/Google Cloud, datos reales, PR #193 ni Issue #53. No se hizo despliegue manual.

---

## Turno 42 — cierre de higiene y verificaciones live (2026-11-14 UTC)

**Corte GitHub verificado:** `main` = `f9b23392629b89dda229353c5f02f731f964bc5a`.

### Tanda Dependabot #314 → #315 → #316

- **VERIFICADO — PR #314:** cerrada y fusionada por squash; merge SHA `47be3aa8c88ab7aad8e68f284181317a84af97ba`.
- **VERIFICADO — PR #315:** cerrada y fusionada por squash; merge SHA `f9b23392629b89dda229353c5f02f731f964bc5a`.
- **VERIFICADO — PR #316:** rebase completado sobre el `main` actual. PR abierta, no fusionada, base `f9b23392629b89dda229353c5f02f731f964bc5a`, HEAD `f728c03e0b5745e4806809dc188e5f0593ff09e4`, `mergeable=true`, `mergeable_state=clean`.
- **VERIFICADO — PR #316, SHA exacto:** 15/15 check-runs completados SUCCESS y 12/12 workflow runs completados SUCCESS.
- **VERIFICADO — dependencias de PR #316:** `vite ^8.3.8`, `@vitejs/plugin-react ^6.3.0`, `jsdom ^31.0.0`; el lockfile resuelve plugin-react 6.3.0 con Vite 8.3.8. El peer range de plugin-react 6.3.0 exige Vite ^8.0.0.
- **PENDIENTE:** decisión de merge de PR #316. No fusionar desde este bloque documental.
- **VERIFICADO — PR #193:** permanece OPEN, no fusionada, HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`, base registrada `705d3db3220894c7d3baca8dc7e7a6b623dfbb94`; main actual está 140 commits por delante de esa base. No tiene reviews formales ni comentarios inline en la consulta. **PENDIENTE:** decisión del propietario. No editar, sincronizar, cerrar ni fusionar PR #193 en este bloque.
- **VERIFICADO:** Issue #53 permanece OPEN/P0. `PRODUCTION: NOT READY`.

### Verificaciones automatizadas públicas

- **VERIFICADO — bundle público Pages:** [frontend-bundle-verification.yml Run #5](https://github.com/BTF14/Micro-app/actions/runs/43621514925), SHA `b469e05ec9d687f8f4fc98c3bdbf945ce7982370`, SUCCESS. Respuesta HTTP/2 200; `VITE_API_BASE_URL` resuelto a `/api` same-origin; cero referencias a hosts `workers.dev` en los assets publicados.
- **VERIFICADO — CORS real del Worker:** [cors-verification.yml Run #7](https://github.com/BTF14/Micro-app/actions/runs/43621909847), mismo SHA, SUCCESS. El origen de producción Pages autorizado recibe CORS con credenciales; un origen no autorizado queda bloqueado (fail-closed).
- **VERIFICADO — conectividad BCV desde CI:** [bcv-source-connectivity.yml Run #2](https://github.com/BTF14/Micro-app/actions/runs/43622117742), mismo SHA, FAILURE en el paso de verificación HTTPS/parser. Error observado: `UNABLE_TO_VERIFY_LEAF_SIGNATURE`.
- **CONFIRMADO POR EL PROPIETARIO — diagnóstico TLS:** el servidor BCV entrega una cadena incompleta; omite el intermedio Sectigo R36 mientras la raíz R46 está en el almacén del sistema. El parser `parseBcvOfficialRate` acepta el HTML actual una vez completada correctamente la cadena. No relajar TLS ni desactivar la validación de certificados.

### Smoke autenticado y configuración live

- **CONFIRMADO POR EL PROPIETARIO — Brave Shields ACTIVADO:** smoke autenticado completado en móvil y escritorio sobre el sitio Pages de producción. Google OAuth usa el proxy same-origin `/api`; la sesión persiste al navegar por módulos reales conectados a Neon `main` (migraciones 0001–0025); el POS falla cerrado sin turno abierto; el logout es seguro y la sesión posterior responde 401.
- **CONFIRMADO POR EL PROPIETARIO — OAuth:** se retiró la URI redirect legacy del proveedor OAuth; queda únicamente la callback same-origin de Pages. No registrar Client IDs ni identificadores de proyecto.
- **CONFIRMADO POR EL PROPIETARIO — Worker BCV aislado:** configuración de producción, sincronización habilitada, secreto de conexión presente (valor no leído ni expuesto) y Observability Logs activos.
- **CONFIRMADO POR EL PROPIETARIO:** Neon `main` todavía no registra intentos BCV; PR #355 se integró el 2026-11-14 y aún no se ha observado la primera ejecución programada válida.
- **VERIFICADO EN CÓDIGO:** el Cron configurado es `0 22 * * 1-5` en `apps/api/wrangler.bcv.toml`, y la misma cadena se compara en `apps/api/src/index.ts` y tests. Cloudflare define 1=Sunday y 7=Saturday; por tanto `1-5` representa Sunday–Thursday. Para Monday–Friday debe usarse `MON-FRI` (o `2-6`). Referencia: [Cloudflare Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/).

### Pendientes BCV — no ejecutar en este bloque documental

1. **PENDIENTE — Cron:** PR técnico dedicado que cambie `1-5` a `MON-FRI` de forma sincronizada en `apps/api/wrangler.bcv.toml`, `apps/api/src/index.ts`, `apps/api/src/index.scheduled.test.ts` y `apps/api/src/exchange-rates.integration.test.ts`.
2. **PENDIENTE — TLS CI:** incorporar/validar la cadena intermedia faltante de forma segura. No desactivar TLS, ignorar errores de certificado ni usar `NODE_TLS_REJECT_UNAUTHORIZED=0`.
3. **PENDIENTE — persistencia real:** confirmar la primera tasa BCV real persistida en Neon `main` y su fila correspondiente en `bcv_sync_state`, después de una ejecución programada válida de lunes a viernes.

### No repetición para futuras sesiones

Ninguna IA debe volver a solicitar al propietario repetir la verificación pública del bundle de Pages, la prueba CORS real del Worker, el smoke autenticado con Brave Shields ACTIVADO ni la comprobación/retirada de la URI redirect legacy de OAuth. Reabrir estos puntos solo si un cambio futuro modifica explícitamente el proxy `/api`, CORS, cookies/OAuth o CSP. No pedir capturas ni nuevas pruebas para evidencia ya registrada.

### Restricciones y límites

- Este bloque es exclusivamente documental: no modifica código, migraciones SQL, Neon, secretos, Cloudflare, Google Cloud ni datos reales; no realiza despliegues.
- Issue #53 permanece OPEN/P0 y `PRODUCTION: NOT READY`. El smoke OAuth/sesión queda cerrado como sub-gate; la primera tasa BCV real persistida en Neon `main` continúa pendiente, junto con E2E comercial sin mocks, rate limiting runtime, RPO/RTO medidos y aceptados, revisión legal/fiscal/contable, alertas/watchdog y verificación de coste total USD 0.
- No inferir readiness de producción a partir de checks verdes de #316, previews ni smoke autenticado.

---

## Instrucción de continuidad para la siguiente sesión

Primero releer este bloque, verificar GitHub en vivo y mantener separados los pendientes de #316, #193 y BCV. No volver a pedir evidencia ya aportada. No ejecutar cambios en Neon, Cloudflare, Google Cloud ni secretos dentro de una tarea documental.

## Turno 41 — Paso 2: higiene senior y readiness reconciliada (2026-11-14 UTC)

- Base de trabajo: `b469e05ec9d687f8f4fc98c3bdbf945ce7982370`; rama documental `docs/reconcile-production-readiness-20261114`. No se cambió main.
- Triage read-only: #314 HEAD `c19282f5227eaf05ee38c8672666f0731ffd5a0d`, 14/14 check-runs SUCCESS y 10/10 workflow runs SUCCESS exact-HEAD; su `.node-version` es 24.22.2 y `apps/web/package.json` fija Vitest 5.1.0 + jsdom 31.0.0. La rama está 48 commits detrás de la base solicitada; requiere actualización y revalidación exact-SHA antes de merge.
- #315 HEAD `e45eb4e16306d14a55a034fca26983ab9a4fb94`; Vite 8.3.7, Vitest 5.1.0 y Node 24.22.2 constan en sus archivos; GitHub muestra 15/15 check-runs SUCCESS exact-HEAD. La consulta de status contexts y del wrapper de workflow runs PR-triggered no devolvió entradas, pero eso no invalida los 15 check-runs observados. Está 19 commits detrás y requiere actualización/revalidación exact-SHA.
- #316 HEAD `d31ebd8f6d52c890e15779e85f517c8475a59898`; 14 check-runs exact-HEAD con 3 FAILURE: Cloudflare Pages, verify/CI y Chromium authentication smoke; los otros 11 SUCCESS. El log confirma incompatibilidad plugin-react 6.2.1 con Vite 7.3.7 (`vite/internal` no exportado; incidencia de ese corte histórico, ya superada: el Vite vigente es `^8.3.8`). Mantener sin merge; después de integrar #315, solicitar `@dependabot rebase` y revalidar.
- #193 continúa OPEN sin reviews ni threads; su rama tiene 5 commits propios, 137 detrás de la base y 12/12 check-runs SUCCESS en su SHA antiguo.
- Orden recomendado de Dependabot: #314 primero; después actualizar/rebasar #315 sobre el main resultante y verificar que el lockfile conserve jsdom 31 antes de fusionar; solo tras integrar Vite 8 solicitar `@dependabot rebase` en #316 y validar el nuevo HEAD. Su único archivo es el borrador de alcance Fase B. Transferencias inter-sucursal quedan como Fase C: despacho, tránsito, recepción, discrepancias registradas y resolución humana auditada; no crear ajustes automáticos. Se recomienda extraer a issue/documento de backlog antes de autorizar el cierre. No se cerró.
- **PR documental #359:** abierta, no fusionada; HEAD exacto `61339fe7d94f711b3c295dc3dc9d1df84789dbbc`, base `b469e05ec9d687f8f4fc98c3bdbf945ce7982370`, 1 commit/7 archivos, `mergeable=true`; 13/13 check-runs SUCCESS exact-HEAD, sin check-run pendiente ni fallo. `generate-progress`, `validate-odd-docs`, `verify`, `postgres-migration`, `migration-runner`, Chromium, Cloudflare Pages y Workers Builds SUCCESS. Diez workflows `pull_request`: ocho SUCCESS y dos registros (Secret history scan y Database migration validation) permanecen `pending` sin jobs asignados; los contextos exact-HEAD correspondientes aparecen SUCCESS en la colección de checks. Los dos workflows `push` terminaron SUCCESS. El workflow Python ejecutó dos veces, SHA-256 de los tres artefactos coincidentes; `validate-agent-docs.py` validó 8 artefactos requeridos, 6 secciones contractuales, enlaces locales y 11 perfiles; 3 tests de regresión OK. Porcentajes: implementación 55.6% (10/18), readiness 52.4% (11/21). No merge.
- Checklist de implementación reconciliado contra main: catálogo (sin categorías), inventario/ledger/recepciones/conteos, caja/turnos, POS/checkout y BCV aislado; límites explícitos de moneda única por venta, recibo en pantalla y ausencia de impresión/historial.
- Gates P0 siguen abiertos; Issue #53 OPEN/P0 y PRODUCTION NOT READY.
- No merge, cierre de PR, deploy manual, cambios Neon/Cloudflare/secretos ni lectura/escritura de datos reales.

---

## Turno 40 — Reconciliación pos-Bloque 3 y actualización de README/documentación (2026-11-14 UTC)

- **Main verificado:** `8c329cb314a75689b3b84538a7489ef174fe5b48`, merge squash de PR #357 (Bloque 3: Ventas POS y navegación vertical móvil). En el SHA exacto, GitHub devuelve **14/14 registros de check-runs SUCCESS**, correspondientes a **12/12 nombres de contexto únicos SUCCESS**. Los workflows de push tienen **10/10 ejecuciones SUCCESS**, correspondientes a **8/8 workflows distintos SUCCESS**: CI, Playwright E2E, Database migration validation, PostgreSQL migration runner validation, Semgrep SAST, Security scan, Secret history scan y Project progress dashboard. Entre los check-runs constan Cloudflare Pages, Workers Builds `API_WORKER_REDACTADO` y `BCV_WORKER_REDACTADO`, `verify`, `migration-runner`, `postgres-migration`, Chromium authentication smoke, análisis estático, Trivy y escaneo de historia de secretos. El job `verify` terminó con sus **48/48 pasos SUCCESS**. No se reutilizaron checks de SHAs anteriores.
- **Cadena integrada desde Turno 39 (`f635c01aacbe148030b3fd1d7e46851ae318f951`):** lifecycle autenticado de cajero (#347); aislamiento de credencial BCV Cron (#349); administración `owner-only` de sucursales/almacenes/cajas (#350, migración `0024`); workflow protegido de migraciones Neon `main` (#351 y corrección #353); recepciones/ajustes de inventario (#352, migración `0025`); búsqueda rápida y UX de inventario/turnos (#354); activación aislada del Worker BCV sync (#355); consulta rápida de precio/existencia de mostrador (#356); y POS de ventas (#357). Los PR indicados constan cerrados y merged en GitHub.
- **Neon main:** workflow [`neon-main-migrations.yml`](../.github/workflows/neon-main-migrations.yml), run [#43591333198](https://github.com/BTF14/Micro-app/actions/runs/43591333198), operación migrate sobre el commit `c4e02c82aa790e1d32e909b806536dadcf3eb973`, terminó `SUCCESS`. El resumen operativo registrado reporta `pending = 0` después de aplicar hasta `0025` y ejecutar assertions rollback-safe `0019..0025`.
- **Producción sin cambio de estado:** Issue #53 sigue `OPEN/P0`; **`PRODUCTION: NOT READY`**. Siguen pendientes smoke autenticado en staging con Brave Shields activado, RPO/RTO operativos medidos y aceptados, verificación end-to-end de entrega/ACK de alertas, validación legal/fiscal/contable y verificación del coste recurrente total `$0`.
- **Corte documental:** `docs/PRODUCTION_READINESS.md` y `docs/progress/progress.json` conservan un corte anterior. No se actualizan en esta reconciliación; requieren revisión ítem por ítem en un PR dedicado.
- **Alcance de esta actualización:** documentación únicamente. No se modifican código, migraciones SQL, workflows, secretos, Cloudflare manual, Neon ni datos reales; no se realiza merge ni deploy manual.

---

## Turno 39 — PR #339 integrada y verificación post-merge same-origin (2026-11-13 UTC)

- PR #339 `feat/pages-same-origin-api-20261113` fusionada por squash en main. Merge SHA: `f635c01aacbe148030b3fd1d7e46851ae318f951`. HEAD reconciliado exacto previo al merge: `7e9f05b4e8783fb1707b7b78b6429bf58089e885`.
- PR #339 exact-HEAD CI: 16/16 check-runs SUCCESS, incluyendo Cloudflare Pages, Workers Builds: API_WORKER_REDACTADO, Chromium authentication smoke, verify/CI, Semgrep, Trivy, dependency review, validate-odd-docs, PostgreSQL/migration runner y secret-history scan. Los checks de SHA anteriores no se reutilizaron.
- Checks post-merge sobre el merge SHA: 12/12 SUCCESS; Cloudflare Pages y Workers Builds: API_WORKER_REDACTADO completados SUCCESS, además de CI/verify, Chromium smoke, PostgreSQL/migration, Semgrep, Trivy, secret scan, ODD validation y dependency review.
- El propietario confirmó que Google OAuth Client tiene la callback nueva `https://HOST_PAGES_REDACTADO/api/auth/google/callback` y que Cloudflare Pages Production tiene Service Binding `API` → `API_WORKER_REDACTADO`; la variable heredada `VITE_API_BASE_URL` fue eliminada. La URI antigua de workers.dev se mantiene durante la transición.
- Verificación pública read-only: `https://HOST_PAGES_REDACTADO/api/health` devolvió el cuerpo JSON `{"status":"ok","service":"API_WORKER_REDACTADO","stage":"catalog-inventory-read"}`. El extractor público no expuso el status HTTP numérico, por lo que no se afirma de forma independiente el código 200. La homepage publicada ya enlaza Google login a `/api/auth/google` (same-origin); la extracción HTML no expuso los `script src`/bundles.
- El workflow `.github/workflows/frontend-bundle-verification.yml` dispone de `workflow_dispatch` y schedule, pero la conexión GitHub de esta sesión no ofrece acción de dispatch. La verificación automatizada del bundle publicado (literal `/api`, ausencia de cualquier `*.workers.dev`) queda pendiente. El intento de browser automation no inició por saldo TinyFish negativo; no se recargó ni se incurrió en gasto.
- No se hizo login real ni prueba con Brave Shields ACTIVADO. El propietario debe probar `https://HOST_PAGES_REDACTADO` con Shields activado; conservar la URI OAuth antigua hasta confirmar callback y sesión reales.
- Issue #53 permanece OPEN/P0; pasos 1 y 2 completos, pasos 3 y 4 pendientes; **PRODUCTION: NOT READY**. No cerrar el issue ni declarar production readiness.
- Los checks post-merge no equivalen a RPO/RTO medidos ni al smoke autenticado final de staging. El cuerpo de health confirma el proxy same-origin, pero no certifica por sí solo el flujo de login.

---

## Turno 37 — cierre de Gates A/B y ejecución de Fase 3B (2026-11-13 UTC)

- **Neon main:** proyecto `ID_PROYECTO_NEON_REDACTADO`, branch default `main` (`br-summer-math-b7297a60`), database `neondb`, PostgreSQL 18.7.
- **Principal de backup efectivo:** auditoría ejecutada directamente como `microapp_backup`; `current_user = session_user = microapp_backup`. El bloque de assertions de `scripts/audit_database_roles.sql` terminó sin excepción/FAIL. El rol conserva solo atributos no administrativos y grants de lectura aprobados; la única membresía entrante observada es la del database owner `neondb_owner`, con ADMIN=true, INHERIT=false y SET=false. No tiene membresías salientes.
- **Resultados SELECT-only del script:** `information_schema.table_privileges` devolvió 27 filas, todas `SELECT` y `is_grantable=NO`; `routine_privileges` devolvió 0 filas; las dos secuencias públicas conceden solo `SELECT`; `pg_auth_members` devolvió una sola arista entrante desde `neondb_owner` (grantor `cloud_admin`, ADMIN=true), sin aristas salientes. Las 29 relaciones públicas (27 tablas + 2 secuencias) pertenecen a `microapp_migrator`. Los default ACLs de `microapp_migrator` y `neondb_owner` conceden a `microapp_backup` solo SELECT no grantable en tablas/secuencias futuras; no se encontró un grant default de backup a `cloud_admin`.
- **Retirada del principal heredado:** `backup_readonly` tenía CREATEROLE/CREATEDB/REPLICATION/BYPASSRLS y membresía en `neon_superuser`. Preflight confirmó cero objetos propios, cero sesiones y cero locks. Se revocaron sus ACL explícitas en database/schema/16 relaciones públicas y su default ACL de `neondb_owner`; los grants de tablas se revocaron como owner `microapp_migrator`. Neon eliminó el rol y sus membresías. Verificación posterior: rol ausente, cero ACLs explícitas y cero dependencias de objetos.
- **Integridad main:** 23 filas de migración, última `0023` (`0023_register_shift_runtime_operations.sql`); 27 tablas públicas y 2 secuencias públicas, todas las 29 relaciones propiedad de `microapp_migrator`. No se cambió ningún dato de negocio ni se inspeccionó ningún secreto.
- **Gate B — backup natural:** workflow `backup.yml` Run #24 / [43447849855](https://github.com/BTF14/Micro-app/actions/runs/43447849855), evento `schedule`, SHA `0c90aa38`, SUCCESS. Diagnóstico: `identity_ok=t`, `role_safe=t`, `has_membership=f`, `table_writes=f`, `sequence_writes=f`, `create_privilege=f`.
- **Gate A — restore real cifrado:** [backup-real-restore.yml Run #3](https://github.com/BTF14/Micro-app/actions/runs/43485484181), SHA main `71e92b24ca48ef6f6ff1dc3cea18a51f193b579b`, SUCCESS (43 s de workflow). Artefacto `backup-2026-11-13T18-41-49Z.dump.age`; checksum SHA-256 verificado, AGE descifrado, `pg_restore --list` correcto, helper recibió `BACKUP_DUMP`, perfil BCV con 23 migraciones/27 tablas, assertions 0022/0023 correctas, logins runtime/BCV sync verificados y cleanup completo. Los 43 s son duración total del workflow, **no** RTO operacional medido.
- **Snapshot temporal:** `pre-phase3-main-snapshot-20261112` (`br-nameless-poetry-b7au2w0s`) eliminado tras confirmar que era hijo sin descendientes de main y que main/backups recientes estaban sanos. El snapshot tenía un esquema anterior (15 tablas, sin `schema_migrations`); no se confundió con el estado actual.
- **Límite sobre “11/11 filas”:** la nota de Fase 3A contiene esa cifra como confirmación previa del propietario, pero no identifica tabla, consulta o assertion que la defina. No se presenta como una comprobación independiente nueva. La verificación reproducible de este turno es el audit PASS, 23 migraciones y 27 tablas.
- **Estado:** pasos 1 y 2 de Issue #53 documentados como completados con evidencia; pasos 3 (smoke autenticado staging) y 4 (cierre formal/aceptaciones) siguen pendientes. Issue #53 permanece OPEN/P0; **PRODUCTION: NOT READY**. RPO/RTO operativos, alert acknowledgement, smoke staging, aceptación legal/fiscal/contable y coste recurrente total USD 0 todavía no están demostrados.
- **PR #339:** permanece OPEN y sin merge hasta confirmación del propietario de los dos cambios manuales Google Cloud Console + Cloudflare Pages. La reconciliación de su base/documentación se revisará después del merge de esta PR.

---


## 2026-11-13 — PR #339 final validation checkpoint

- Final hardening HEAD: `c14b50c022758abc3744154445eef96f5ef554df`; base `main` `0c90aa382633452daeab81e3937112fa1c0ae0ae`; ahead 42 / behind 0.
- Exact-HEAD GitHub Actions: **10/10 SUCCESS** — CI #3105, Playwright E2E #2954, DB migration validation #3882, PostgreSQL migration runner #1679, Trivy #7265, Semgrep #2953, secret history #6430, dependency review #2054, ODD validation #1264, progress dashboard #2524.
- CI on prior SHA `25d146f...` exposed one faulty test fixture: a getter threw when the test attempted to read a missing binding. The test now models an actually absent binding (empty env) and the corrected exact-HEAD suite passes. This was a test-fixture defect, not an application regression.
- Build/typecheck, Pages preview isolation, unit tests, PostgreSQL integration suite, and Playwright E2E all passed on exact final HEAD.
- Local pnpm/Vitest/Playwright were not run in this environment because no local checkout/toolchain is available; don't report them as local pass.
- PR remains OPEN, not merged. No Cloudflare/Google/Neon/secrets/deploy/backup/restore changes. Brave Shields live verification remains pending post-deploy.

## 2026-11-13 — Ajustes técnicos finales PR #339 (host/runtime, streaming y client IP)

- La revisión adicional se incorporó en la PR #339 existente; no se creó una segunda rama ni PR.
- Proxy Pages: exige HTTPS + hostname exacto `HOST_PAGES_REDACTADO`; si `CF_PAGES_BRANCH` existe y no es `main`, responde 503 antes de leer `env.API`; si está ausente, el hostname exacto más el Service Binding `API` exclusivo de Production permite producción; binding ausente responde 503.
- Previews: cualquier hostname hash/preview/alternativo falla antes de consultar el binding. No configurar `API` en Preview.
- Respuestas OAuth: `redirect: manual`, cuerpos request/response como streams, status/Location/Cache-Control/headers de seguridad y cada `Set-Cookie` individual conservados; solo las tres cookies PKCE reciben el Path same-origin.
- IP: se preserva Origin; el proxy captura el `CF-Connecting-IP` provisto por Cloudflare edge, lo reestablece explícitamente al upstream y elimina `X-Forwarded-For` no confiable. Cloudflare documenta que CF-Connecting-IP solo se envía en tráfico edge→origin y contiene la IP del cliente: https://developers.cloudflare.com/fundamentals/reference/http-headers/.
- Pruebas nuevas: branch variable ausente en producción, branch variable ausente sin binding, procedencia del IP edge y eliminación de XFF. CI debe ejecutarse de nuevo en el HEAD resultante.
- Las pruebas locales no se declaran ejecutadas: este entorno de trabajo no tiene checkout local verificable. Se espera CI GitHub en el SHA exacto.
- PR sigue OPEN/no merge; no cambios en Neon, secrets, Cloudflare dashboard, Google Console, despliegues o backup/restore.

## 2026-11-13 — PR #339: same-origin API via Pages Functions

- Base `main`: `0c90aa382633452daeab81e3937112fa1c0ae0ae`; branch `feat/pages-same-origin-api-20261113`; PR [#339](https://github.com/BTF14/Micro-app/pull/339) is OPEN, not merged.
- Scope: root Pages Function `/functions/api/[[path]].ts`; proxy to Worker through Service Binding `API`; first-party Lax session; OAuth PKCE Path rewriting; frontend `/api`, CSP and E2E; ODD/ADR.
- No Neon, GitHub Secrets, Cloudflare Dashboard, Google Cloud Console, deployment, DNS, billing, backup or restore workflow changes.
- Do not merge. Preserve natural 07:00 UTC backup observation and `backup-real-restore.yml` restore gate.
- Exact manual activation after the owner lifts the backup gate and before merge: add Google OAuth redirect URI `https://HOST_PAGES_REDACTADO/api/auth/google/callback` while retaining old URI; Cloudflare Pages project → Settings → Bindings → Add → Service binding, Production only, Variable name `API`, Service `API_WORKER_REDACTADO`; no Preview binding; redeploy as Cloudflare requires.
- Runtime guard requires exact HTTPS hostname `HOST_PAGES_REDACTADO`; if `CF_PAGES_BRANCH` is exposed in runtime it must equal `main`. It is documented as build-system variable, so runtime availability is not assumed.
- CI on PR HEAD is running/awaited; local toolchain was not executable because this environment could not resolve github.com to clone the checkout. Do not claim local tests passed. Incident remains unresolved until full live Google OAuth/session/logout is verified with Brave Shields ON.
- Latest branch HEAD must be re-read from GitHub before any further action; PR must remain OPEN.


## Turno 32 — PR #337: contrato de membresías PostgreSQL 16+ / Neon

- Base: `main` SHA `908a01fd891a83bfd8c2d605a37ba91fa62e3db0`.
- Rama: `fix/neon-compatible-bcv-and-runtime-role-membership-20261112`; PR #337 autorizada exclusivamente para corregir la arista entrante de propietario directo en `microapp_bcv_sync` y `microapp_runtime`.
- Hallazgo Turno 31: la migración 0022 detuvo con P0001 porque `pg_auth_members` contenía `roleid=microapp_bcv_sync`, `member=neondb_owner`, grantor `cloud_admin`, ADMIN OPTION=true. Neon branch temporal se eliminó; main no recibió SQL.
- Archivos de alcance: 0022 preflight, 0022 assertions, restore runtime assertions, migration-runner workflow, harness PostgreSQL 18, task ODD, ADR, CURRENT_STATE, STATE_JOURNAL y este handoff.
- Contrato: membresías salientes prohibidas; entrantes solo desde `pg_database.datdba` con ADMIN OPTION=true / INHERIT=false / SET=false; owner no-superuser sin USAGE/SET efectivo. Grants funcionales permanecen sin cambios.
- Harness: PostgreSQL 18 en job independiente y dos bases del mismo cluster. Perfil BCV: adopt-baseline + 0001–0023 + 0022 assertions, con pruebas negativas del producer. Perfil main: adopt-baseline + 0001–0016 + restore_role_assertions_main, con pruebas negativas del runtime. Separación necesaria porque el script restore_role_assertions_main valida los grants del perfil main y no es intercambiable con el perfil BCV.
- No Neon, secrets, Cloudflare, despliegue manual, PRs #193/#314/#315/#316 ni Issue #53.
- **Estado:** PR #337 abierta (HEAD `a8e726e811e5b44b1561982be3b064059f505722`); checks exact-HEAD en ejecución; merge pendiente. Antes de merge: comprobar búsqueda SHA literal 0022, diff completo, branch protection, review threads/reviews, conflictos y todos los check-runs exact-SHA. Después del merge: verificar nuevo main y checks post-merge; restablecer Code Freeze; solicitar ventana nueva para Fase 2 definitiva Neon.
- Issue #53 OPEN/P0; **PRODUCTION: NOT READY**; USD 0.

---

## Turno 26 — corrección del resumen de diagnóstico de backup (2026-11-12 UTC)

- Rama quirúrgica: `fix/backup-diagnostic-backtick-escaping-20261112`, creada desde main `066aaa1ee9599e6c34d264929dafb7a0734cca71`.
- Se escapan los backticks Markdown y se preserva la expansión de las seis variables Bash en el Step Summary; evita que Bash intente ejecutar `backup_readonly`, `t` o `f` como comandos.
- Alcance: solo `.github/workflows/backup.yml` y reconciliación de estos cuatro documentos. No se modifica el SQL, el secreto, los roles ni la base Neon.
- El diagnóstico del workflow sigue siendo parcial y `continue-on-error: true`: sus seis booleanos no sustituyen `scripts/audit_database_roles.sql`, no cubren ownership/default ACLs/rutinas completos y no certifican por sí solos least privilege ni readiness.
- `workflow_dispatch` ejecuta el workflow de backup completo: además de conectar a Neon para `pg_dump`, cifra y escribe el artefacto en el repositorio privado de backups. No es una auditoría aislada ni una operación sin escrituras externas. Solo ejecutar tras revisar explícitamente ese efecto.
- En esta nota no se afirma que PR #334 exista, que CI haya pasado, que haya merge ni que se haya ejecutado un nuevo dispatch. Issue #53 OPEN/P0; **PRODUCTION: NOT READY**; USD 0; no Neon DDL/DML.

## Addendum — Turno 22: blindaje local de Claude Code (2026-11-12 UTC)

- PR #332 squash-merged; nuevo main: `87e6ed69c683f66281dd816ec9041a80d232ab13`.
- PR #332 checks: 11/11 workflow runs SUCCESS en exact HEAD `a8e726e811e5b44b1561982be3b064059f505722` (CI, Chromium E2E, PostgreSQL migration runner, database migration validation, backup restore smoke, ODD docs, Semgrep, security, secret-history, dependency review y dashboard). La comprobación independiente confirmó 11 workflows completos; no se confunden con el total de check-runs indicado en la directiva.
- Rama `security/claude-ignore-hardening-20261112`: `.gitignore` excluye `.claude/` y `.claude.json`. Es prevención; no demuestra que credenciales o historiales hayan estado trackeados.
- Se conserva `CLAUDE.md` raíz como archivo versionado; no queda excluido por el patrón `.claude/`.
- Censo previo a PR #333: #193, #314, #315, #316; #332 MERGED, #331 CLOSED. Revalidar tras abrir y fusionar #333.
- Issue #53 OPEN/P0; **PRODUCTION: NOT READY**. Checklist de operador sigue siendo condición obligatoria; RTO sintético 3.953 s no acredita recuperación real.
- Sin Neon DDL/DML, secretos, datos reales, despliegues, Cloudflare/DNS ni billing. Presupuesto USD 0.

---

## Handoff vigente — post-merge PR #330 y reconciliación de SHA (2026-11-12 UTC)

- GitHub main actual: `3a955763f5d259fbedbf4d714a048b04b9a69a8a`; commit squash de PR #330.
- PR #330: MERGED; incorporó la auditoría documental, la armonización de Neon y `docs/PRODUCTION_SIGN_OFF_CHECKLIST.md`.
- Base pre-merge #330: `01a1b178e041128cfc1a98ab4955132368387523`; 11/11 check-runs SUCCESS documentados para esa base. No trasladar ese conteo al merge SHA. La consulta disponible no confirma checks post-merge en `3a955763f5d259fbedbf4d714a048b04b9a69a8a`.
- PR #331 fue abierta por duplicación durante la detección del merge concurrente y cerrada sin merge; no forma parte del censo abierto.
- Censo abierto: #193 OPEN/Ready (preservar intacta), #314 jsdom major, #315 Vite major, #316 plugin-react major. Total 4.
- Gobernanza integrada: `CLAUDE.md` importa `AGENTS.md`; Constitución autoridad normativa; 11 perfiles `.github/agents/*.agent.md` son descripciones, no runtime confirmado.
- Issue #53 OPEN/P0; **PRODUCTION: NOT READY**. RTO sintético 3.953 s no equivale a RTO real ni RPO operativo.
- Próximo paso operativo: seguir `docs/PRODUCTION_SIGN_OFF_CHECKLIST.md`; operador verifica Neon read-only, backup natural .age/.sha256 y restore aislado, smoke autenticado staging y subgates humanos/coste. No cerrar #53 sin evidencia y aceptación.
- Restricciones: USD 0; no Neon DDL/DML, secretos, datos reales, deploy manual, Cloudflare/DNS ni billing.

---

## Snapshot histórico — Turno 20 post-merge (superseded by auditoría Turno 21; 2026-11-12 UTC)

- Main verificado tras PR #326: `c061a888e882b96a9691d8a77c3ed9c03d59122d`. PR #326 squash-merged; base `0ff826673f779c53ec2dd16bbd083d8fd6f2d2e0`.
- PR #326: https://github.com/BTF14/Micro-app/pull/326. HEAD exacto `92401163501846b704626878961a22980c150224`; **19/19 check-runs + 15/15 workflow runs SUCCESS**, sin reviews ni threads. Merge SHA / main `c061a888e882b96a9691d8a77c3ed9c03d59122d`.
- CI post-merge exact-SHA en main `c061a888e882b96a9691d8a77c3ed9c03d59122d`: **13/13 check-runs SUCCESS y 11/11 workflow runs SUCCESS**, incluidos CI, PostgreSQL migration/runner, Playwright, Semgrep, Trivy, secret-history, ODD docs, Pages y Workers.
- Tarea ODD integrada: `odd/tasks/security-dr-drill-and-smoke.md`. Rama de implementación `security/issue-53-dr-drill-and-smoke-20261112`.
- DR run: https://github.com/BTF14/Micro-app/actions/runs/43248087845. PostgreSQL 18, 23 migraciones, fixture de dos tenants, catálogo/ventas/pagos, ledger/balances, shift de caja cerrado, relaciones y auth ephemeral tables vacías. RTO sintético **3.953 s** (<900 s). Dump SHA-256 `7dc22baa65d8fab9122135e4794c23540ea926c2f8b0506bfad63ea50fdf6a97`; source/restore manifest SHA-256 `eefbe43d3ee45151d3fea53b1363641c49f557264ce351eb616a3b77f54cdb58`. Informe: https://github.com/BTF14/Micro-app/actions/runs/43247681064/artifacts/13957401778.
- RPO sintético fixture lag 0 s; **no demuestra cadencia/disponibilidad del backup ni mide RPO operativo**. RTO 3.953 s es solo CI sintético, no recuperación real.
- Smoke/auth: `apps/api/src/smoke-readiness.test.ts`; auth integration Google OAuth cashier login con provider mock, invalid identity, expired/revoked session; register-shift integration cashier/cross-branch. Password login remains disabled. Chromium E2E SUCCESS.
- Primera ejecución del fixture falló correctamente porque el trigger de checkout exige shift abierto al commit; se corrigió el fixture para cerrar el shift después del commit de venta. La ejecución final exact-HEAD pasó; el intento fallido no cuenta como evidencia de éxito.
- Issue #53 sigue OPEN/P0; **PRODUCTION: NOT READY**. Pendientes: verificación operador de identidad/grants en Neon; backup natural y restore de artefacto real; RPO operativo y DR real; entrega/ack de alerta; smoke autenticado staging/preprod; revisión legal/fiscal/contable.
- Mantener USD 0. No Neon main, datos reales, secretos, DDL/DML remoto, backup dispatch manual, deploy manual, DNS ni billing.
- PRs abiertas que preservar: #314–#316 Dependabot major y #193 Fase B intacta.
- Siguiente paso: avanzar únicamente los gates operator-run de Issue #53 con evidencia real autorizada. No repetir el DR sintético salvo cambios relevantes de código; no cerrar #53 ni declarar producción lista.

---

## Handoff vigente — Turno 19 post-merge (2026-11-12 UTC)

- Main actual: `9238f73462c9b2685465e33ed7081a1ff37757a8`; PR #324 squash-merged. PR #323 fue integrada previamente en `22d71ef03cce2e629137dbc2f83c48ee2c99e640`.
- PR #323 discrepancia resuelta: el SHA citado en la directiva (`66ef3c1...`) no existía. GitHub devolvió HEAD real `ddaf52a0ab8035be82440e138e4cf3fb2d8f30ce`, 14/14 checks SUCCESS, mergeable clean; squash SHA `22d71ef03cce2e629137dbc2f83c48ee2c99e640`.
- PR #324: https://github.com/BTF14/Micro-app/pull/324. Rama `security/issue-53-backup-alerting-20261112`. HEAD exacto `eade8fb44f4da3eaf9807c491e3725bec88d14d4`: 19/19 check-runs y 12/12 workflow runs SUCCESS; sin reviews ni threads pendientes; squash merge SHA `9238f73462c9b2685465e33ed7081a1ff37757a8`.
- Implementación: `odd/tasks/security-backup-alerting.md`, `scripts/backup_failure_alert.sh`, `scripts/test_backup_failure_alert.sh`, cambios en `.github/workflows/backup.yml` y `.github/workflows/backup-workflow-contract.yml`. Token nativo efímero `github.token`, permisos `contents: read` + `issues: write`; alerta failure-only y `continue-on-error`; crea o comenta issue con label `P0: Backup Failure`, Run ID, timestamp America/Caracas, texto genérico y URL del run.
- Pruebas mocked CLI y assertions estáticas pasaron en local y en el workflow contract. No se indujo fallo real, no se ejecutó el backup programado y no se probó entrega/acknowledgement humano.
- Issue #53 sigue OPEN/P0; **PRODUCTION: NOT READY**. Pendientes: identidad efectiva/grants reales de backup en Neon; backup natural reciente y disponibilidad remota; DR drill real y RPO/RTO medidos; alert delivery real; smoke autenticado en staging/preproducción; revisión legal/fiscal/contable.
- Mantener USD 0. No Neon main, secrets, datos reales, DDL/DML remoto, backup dispatch manual, deploy manual, DNS ni billing.
- PRs abiertas que preservar: #314–#316 Dependabot major aisladas y #193 intacta.
- Próximo paso: verificar CI post-merge sobre main `9238f73462c9b2685465e33ed7081a1ff37757a8`; no reutilizar los 19/19 checks pre-merge como evidencia post-merge.

---

## Handoff vigente — Turno 18 post-merge (2026-11-12 UTC)

- Main actual: `a44fe44bd72b1e72cc461c4edb92b2b9c1f20724`; PR #322 squash-merged. Base anterior: `27c10a5230a095778d692fba1439e0da63a99625`.
- PR #322 pre-merge HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 16/16 workflow runs y 20/20 check-runs SUCCESS. Incluye 3 perfiles PostgreSQL 18 restore, remote checksum/tamper fixture, backup workflow contract tests, root CI, Playwright, Semgrep, Trivy, dependency review, migration runner, Pages y Workers checks.
- Archivos integrados: `docs/DISASTER_RECOVERY_RUNBOOK.md`, `odd/tasks/security-remote-backup-and-dr.md`, `scripts/verify_backup_git_remote.sh`, `scripts/tests/test_backup_git_remote.sh`, cambios a `.github/workflows/backup.yml`, `.github/workflows/backup-restore-smoke.yml` y `scripts/test_backup_git_askpass.sh`.
- Workflow backup mantiene como destino el repo privado `BTF14/micro-app-backups`; el flujo verifica SHA-256 local antes de transferir y vuelve a verificar bytes recuperados de `origin/main` después del push. Clone/push/fetch tienen reintentos acotados y los logs crudos de transporte se suprimen.
- R2/S3 solo queda documentado como opción condicional. No se creó bucket/token ni se configuró billing. El nivel gratuito R2 no es un tope duro de coste.
- El runbook usa PostgreSQL 18 limpio, libpq service file/pgpass, `age` streaming y `pg_restore`; valida cero filas en auth efímero y relaciones ventas/pagos/inventario. No usar Neon main ni restaurar sobre una base existente.
- CI sintético no equivale a restauración real ni certifica RPO/RTO. Issue #53 OPEN/P0; falta identidad/grants reales del backup, backup remoto reciente, DR drill real, RPO/RTO medidos, alertas y coste total $0. **PRODUCTION: NOT READY**.
- No Neon, secrets, datos reales, DDL/DML remoto, backup dispatch manual, deploy manual, DNS ni billing. USD 0.
- CI post-merge verificado en main SHA `a44fe44bd72b1e72cc461c4edb92b2b9c1f20724`: 11/11 workflow runs y 13/13 check-runs SUCCESS, incluidos Pages/Workers.
- PRs abiertas ajenas al turno: #314, #315, #316 (Dependabot major, mantener aisladas) y #193 (preservar intacta).

---

## Snapshot histórico — Handoff Turno 14 (superseded by Turno 16)

**main:** `a0d6d801128b3e3aa6543796436abf348c645e8f` (PR #317 y #313 MERGED). **Rama activa:** `security/issue-53-neon-role-matrix-20261112`. **PR #318:** OPEN / Draft. La rama parte del main previo a #313 y está 1 commit detrás; no hay conflicto reportado, pero debe reconciliarse antes del merge. Último HEAD validado `f80da3d20162a2beb9dd22e9166a924aff4b51f0`: 16/18 checks SUCCESS, 2 pendientes; la actualización documental requiere nuevo CI exact-SHA.

### Trabajo persistido
- `odd/tasks/security-issue-53-neon-role-matrix.md`
- `docs/decisions/ADR-20261112-neon-backup-principal.md` (proposed)
- `scripts/audit_database_roles.sql` (read-only, fail-closed, inspecciona current_user/session_user, atributos, memberships, ownership, grants y RLS)
- `scripts/provision_neon_backup_role.sql` (operator-run, sin contraseña versionada; NO ejecutar automáticamente)
- `scripts/tests/test_backup_role_privileges.sh` (invoca la auditoría como el LOGIN sintético y prueba atributos prohibidos)

### Evidencia y bloqueos
- PR #317: MERGED; 14/14 checks SUCCESS exact-SHA `870a35ac4a0190b80f31c0cf0590a759195f60dc`; merge/main `bd9af0cc5b92858fd5063b3d8d102dbc327469ac`.
- PR #313: MERGED por squash; merge SHA `a0d6d801128b3e3aa6543796436abf348c645e8f`; 14/14 SUCCESS en HEAD `a8e726e811e5b44b1561982be3b064059f505722`.
- La evidencia histórica en SECURITY_ROADMAP indica que `backup_readonly` tenía CREATEROLE/CREATEDB/REPLICATION/BYPASSRLS, membresías privilegiadas y DML. No se ha probado que sea la identidad efectiva de `DATABASE_URL_BACKUP_RO`.
- Tensión de secuencias: pg_dump completo requiere SELECT para preservar valores; USAGE/UPDATE deben permanecer denegados. ADR explica por qué “cero privilegios” literal no es compatible con el dump completo probado.
- CI del nuevo HEAD aún no está disponible; no afirmar tests pasados hasta ejecutar CI.

### Próximos pasos
1. Revisar el diff completo, corregir SQL si hace falta y validar shell/SQL en PostgreSQL 18 desechable.
2. Confirmar que el restore smoke ejecuta `scripts/test_backup_role_privileges.sh` (el runner `scripts/test_backup_restore.sh` lo invoca) y que CI cubre el cambio.
3. Abrir PR #318 y comprobar todos los checks exact-HEAD.
4. Mantener PR #313 sin merge hasta sincronizar y revalidar; majors #314–#316 en espera; #193 intacta.
5. Solo tras autorización específica, ejecutar la auditoría de forma read-only con la conexión real; nunca mostrar ni leer el secreto desde herramientas. No ejecutar provisioning en Neon main.

**PRODUCTION: NOT READY.** Issue #53 OPEN/P0. Presupuesto USD 0. Neon main sin escrituras/DDL; sin secretos, datos reales ni despliegues manuales.

---

## Handoff vigente — Turno 13 / siguiente etapa: readiness de producción

**main:** `dbeb21d97a5c738043f61629d3f0e3d25a4ea772` (PR #312 squash-merged). PR #312 quedó MERGED con HEAD exact-SHA `bf5919e3ec80523a0d9d2c40602c3e5749fde05e`, 14/14 check-runs SUCCESS; merge SHA `dbeb21d97a5c738043f61629d3f0e3d25a4ea772`.

### Estado de PRs
- #317 OPEN / Ready: checkpoint documental de Turno 13; validar checks exact-SHA antes del merge.
- #312 MERGED: rescate documental de ADRs/SDDs de autorización administrativa, PIN, calendario bancario y contingencia FX.
- #193 OPEN / Ready: propuesta conceptual Fase B; mantener intacta, sin implementar ni sincronizar automáticamente.
- #313, #314, #315 y #316 OPEN: actualizaciones Dependabot separadas; no asumir compatibilidad por título. Revisar cada diff, matriz de dependencias, changelog, CI exact-SHA y riesgos de Vite/jsdom/plugin antes de integrar.
- **Checkpoint Turno 13:** PR #317 (el número #313 ya estaba asignado a Dependabot). Rama `docs/turno-12-backlog-zero-production-gate-20261112`; revisar CI exact-SHA y mergeability después de abrirse.

### Siguiente misión — Issue #53 / producción
Issue #53 sigue OPEN/P0. Mantener **PRODUCTION: NOT READY**. Preparar una auditoría de prerrequisitos, solo lectura, para:
1. Identidad efectiva del principal runtime, migrator y backup; no leer ni exponer secretos.
2. Grants/ownership/membership mínimos y verificables, sin mutar Neon `main`.
3. Configuración efectiva de `DATABASE_URL_BACKUP_RO` y demostración de que el backup remoto excluye filas efímeras de auth sin perder DDL.
4. Restauración del artefacto remoto en PostgreSQL desechable, verificación de integridad y medición de RPO/RTO; no usar Neon main como laboratorio.
5. Aislamiento cross-tenant/cross-branch, sesiones, autorización y smoke tests autenticados.
6. Alertas, observabilidad, procedimiento de recuperación y coste total USD 0.
7. Revisión legal/fiscal/contable y aceptación explícita del propietario antes de cualquier liberación.

### Límites permanentes
No DDL/escrituras remotas en Neon `main`; no secretos, credenciales ni datos reales; no despliegue manual, DNS, billing ni activación de servicios de pago. La autorización permanente cubre únicamente merges que superen íntegramente los gates y el despliegue automático inherente. No cerrar Issue #53 ni declarar producción lista por CI verde.

---

## Checkpoint Turno 11 — merges #310/#303 y triage de backlog (2026-11-12 UTC)

**Main:** `6343761b601d3a3e7373ab00fb9b580b3ae09e0c`.

### Integraciones confirmadas
- **PR #310 MERGED** por squash: `13ce618d6c5e14a16d79a6be4ca9b6be8587d588`. HEAD exacto validado antes del merge: `917b5d97725bceba16b6e4b242274c9b3c03cf95`; 14/14 check-runs y 10/10 workflows SUCCESS.
- **PR #303 MERGED** por squash: `6343761b601d3a3e7373ab00fb9b580b3ae09e0c`. HEAD exacto: `8535f1daa6b3616fc5ff77ef82f195b01a1f91b6`; 19/19 check-runs y 11/11 workflows SUCCESS, incluidos los tres perfiles de restore PostgreSQL 18. Tras #310, GitHub recalculó mergeability a true y aceptó el merge con expected_head_sha exacto.
- #303 integra el runner BCV 0001–0023, principal sintético `microapp_backup`, revocación inmediata de grants temporales y `--exclude-table-data` para conservar DDL y excluir filas efímeras. Esto es evidencia sintética, no certificación de Neon ni del secreto productivo.

### PR #296 — triage pendiente
- OPEN / Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`.
- Compare contra main `6343761b601d3a3e7373ab00fb9b580b3ae09e0c`: **64 ahead / 12 behind**, divergente; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`.
- Diff: 11 archivos, todos documentales. Los cambios únicos incluyen `ADR-20261109-admin-authorization-pin-recovery.md`, `BANKING_CALENDAR_VERSIONING.md`, `FX_CONTINGENCY_MANAGEMENT.md`, ADR FX y `odd/tasks/fx-contingency-management.md`.
- Los documentos generales `CURRENT_STATE`, `HANDOFF_NEXT_CHAT`, `STATE_JOURNAL`, `WORK_CHECKPOINT`, `PROJECT_PLAN` y `SECURITY_ROADMAP` contienen snapshots de noviembre 9; no deben prevalecer sobre el estado posterior en main. Mantener #296 Draft. Reconciliar estos seis documentos desde main y preservar los artefactos únicos. No se ha hecho rebase/force-push ni se ha alterado la rama.

### PR #193 — conservar intacta
- OPEN / Ready; HEAD `a8e726e811e5b44b1561982be3b064059f505722`.
- Compare contra main `6343761b601d3a3e7373ab00fb9b580b3ae09e0c`: **5 ahead / 85 behind**, único archivo propio `docs/sdd/PHASE_B_BRANCH_INVENTORY_SCOPE.md` (543 líneas). No sincronizar ni modificar en este turno.

### Backlog vivo
- #296 — OPEN / Draft — triage documental pendiente.
- #193 — OPEN / Ready — conservar intacta.

**Issue #53:** OPEN / P0. **PRODUCTION: NOT READY.** Las pruebas sintéticas de esquema completo están integradas; siguen pendientes la identidad efectiva del principal de backup en runtime/Neon, privilegios reales, restauración del artefacto remoto, RPO/RTO, alertas y evidencia de coste $0.
**Presupuesto:** USD 0. Sin Neon main, DDL/escrituras remotas, secretos, datos reales, roles/grants remotos, backup remoto, Cron, Cloudflare manual, DNS, billing ni despliegues manuales.

---

# Handoff vigente — Turno 10 / PR #303

**Fecha:** 2026-11-11 UTC. **main:** `d2761437fa624e8eed70023ded0fd7533569e96e`. Este bloque sustituye snapshots históricos posteriores a #299; contrastar siempre con GitHub vivo.

## Estado de integración
- #309 MERGED → main `d2761437fa624e8eed70023ded0fd7533569e96e`.
- #308 MERGED → `90b0bdd9c856e92c05141b19b48ac5d1bd7f2eec`.
- #307 MERGED → `98998cf4c13a7d13a1941b776911cc8f2df1b2db`.
- #299 MERGED → `7d79621926dd256542e43dc08ec20539ad91cf03`.
- #300 CLOSED/ABSORBED: cambio de autorización ya integrado en main; no volver a fusionar la rama divergente.
- #298 CLOSED/SUPERSEDED por #306/#307/#308; conservar rama histórica.

## PR #303 — siguiente foco
- Estado OPEN, Ready for review; rama `security/backup-restore-schema-coverage-20261110`.
- HEAD `a8e726e811e5b44b1561982be3b064059f505722`; base `d2761437fa624e8eed70023ded0fd7533569e96e`; compare 83 ahead / 0 behind; diff efectivo: 3 archivos.
- Exact HEAD CI: 19/19 check-runs SUCCESS y 11/11 pull_request workflows SUCCESS. Los tres perfiles de restore SUCCESS. Review COMMENT `5867016714` anclado al HEAD actual; no formal APPROVE.
- Script activo `scripts/test_backup_restore_schema_bcv.sh` usa `backup_restore_fixture_bcv.sql` y el migration runner para 0001–0023. El perfil paired-intent 0001–0016 queda aislado en su job histórico.
- `microapp_backup` es LOGIN sintético sin atributos elevados/memberships/ownership ni DML/DDL/sequence writes. CONNECT/USAGE/SELECT se conceden temporalmente para pg_dump y se revocan al terminar. PostgreSQL exige SELECT para ACCESS SHARE locks incluso en tablas excluidas; las tres tablas auth mantienen DDL, pero `--exclude-table-data` excluye sus filas y el restore valida cero filas.
- No se ha demostrado identidad efectiva de `DATABASE_URL_BACKUP_RO`, ni se ha restaurado artefacto remoto real. No cerrar #53 ni declarar producción lista.
- **Acción siguiente:** solicitar/esperar revisión formal independiente/code-owner y comprobar branch protection. No mergear por CI solamente.

## Censo vivo de PR abiertas
1. #303 — Ready; backup restore sintético; sincronizada con main d276 y CI exact-SHA completo.
2. #296 — Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base antigua `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`.
3. #193 — Ready; HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base antigua `705d3db3220894c7d3baca8dc7e7a6b623dfbb94`.
**Total: 3 PR de backlog abiertas** (#303, #296, #193); #310 es el checkpoint docs-only abierto. #309 ya está MERGED. Revalidar en GitHub antes de actuar.

**Issue #53 OPEN/P0. PRODUCTION: NOT READY. Presupuesto USD 0.** No Neon main, secretos, datos reales, roles/grants remotos, backup remoto, Cron, Cloudflare manual, DNS, billing ni despliegues manuales.

# Handoff vigente — continuar con PR #303

**Checkpoint vivo — 2026-11-11 UTC**
**main:** `7d79621926dd256542e43dc08ec20539ad91cf03` (squash merge de PR #299).
**PR #307:** MERGED; squash commit `98998cf4c13a7d13a1941b776911cc8f2df1b2db`.
**PR #299:** MERGED; validated HEAD `a8e726e811e5b44b1561982be3b064059f505722`; squash commit `7d79621926dd256542e43dc08ec20539ad91cf03`. Antes del merge: 16/16 check-runs SUCCESS y 12/12 workflow runs SUCCESS, todos en el HEAD exacto; el smoke de backup pasó en los tres perfiles PostgreSQL 18 (BCV 0001–0023, paired-intent 0001–0016 y legacy backup contract). Review COMMENT `5866699291` (no formal code-owner APPROVE). La rama se sincronizó sin force-push; diff neto 1 archivo.
**PR abiertas:** 6 en total: cinco PR de backlog (#303, #300, #298, #296, #193) más esta PR documental #308. Censo de backlog: #303 Draft; #300 Draft; #298 Draft; #296 Draft; #193 Ready for review. #308 es docs-only, Ready; validar su HEAD/checks exactos antes de merge.
**PR #303:** HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 77 ahead / 7 behind de main. No sincronizar a ciegas: el script usa `--exclude-table` (elimina DDL, no solo filas), hace dump con conexión admin en vez de `microapp_backup`, y su fixture/documentación todavía presupone 0001–0016 mientras main contiene 0001–0023. Debe adaptarse antes de promover.
**Post-merge CI de main:** reconsulta completada; 12/12 check-runs SUCCESS y 10/10 workflow runs SUCCESS en el SHA `7d79621926dd256542e43dc08ec20539ad91cf03`. Sin fallos ni pendientes en esa consulta.
**Issue #53:** OPEN/P0. **Producción: NOT READY.** No se ha verificado la identidad efectiva del backup en runtime/Neon, backup remoto ni recuperación real.
**Límites respetados:** cero acceso/escritura a Neon main, secretos, datos reales, roles/grants remotos, despliegue manual, Cloudflare manual, DNS o billing. Presupuesto $0.

## Instrucción inmediata

1. Releer AGENTS.md, docs/CONSTITUTION.md, docs/ODD_WORKFLOW.md, docs/AI_COLLABORATION_AND_PR_POLICY.md y odd/tasks/ai-continuity-and-evidence-contract.md.
2. Revalidar main y PR #303 en GitHub; la base histórica de la PR está obsoleta y la comparación actual es 77 ahead / 7 behind.
3. Revisar todo el script/fixture/workflow. No usar `--exclude-table` para las tablas auth: preservar DDL con `--exclude-table-data`; crear filas sintéticas en source y verificar 0 filas tras restore con las tablas y columnas presentes.
4. Usar el rol sintético `microapp_backup` para pg_dump, con `SELECT` mínimo y sin privilegios de escritura/DDL; demostrar el contrato por pruebas negativas. No confundir esto con el principal efectivo de Neon.
5. Actualizar fixture y manifests a migraciones 0001–0023 integradas, ejecutar el migration runner oficial y probar los perfiles pertinentes en PostgreSQL 18 desechable. No fusionar hasta diff completo, exact-SHA CI, revisión y branch protection.
6. Mantener Issue #53 OPEN/P0 y producción NOT READY. No tocar Neon, secretos, datos reales, backup remoto, Cron, Cloudflare manual, DNS ni billing.

# Hito de checkout/BCV — 2026-11-11 UTC

**Línea base viva de main:** `425186301473a5acb9b4133c18247bc6fff58e56` (squash merge de PR #287).
**PR #287:** MERGED; HEAD validado `c44c6d9b7f3d0d09c80c4873e09c55ab6ce709b9`; commit de merge `425186301473a5acb9b4133c18247bc6fff58e56`.
**Evidencia previa al merge, exact-SHA:** 17/17 check-runs SUCCESS y 11/11 workflow runs pull_request SUCCESS; mergeable=true. Se registró review COMMENT #5866603820 (no se presentó como aprobación de code owner). PR pasó de Draft a Ready for review y GitHub aceptó el squash merge con expected_head_sha exacto.
**Protección de rama:** el conector recibió 403 al leer `/branches/main/protection`; no se afirma inspección administrativa independiente. El endpoint de merge de GitHub aceptó la operación y reportó `merged=true`. No se atribuye al 403 un fallo ni una excepción de protección.

## Hito comercial integrado

- PR #287 integra checkout/ventas, freshness BCV y ledger comercial sobre main `06e50defb2b684684262f79cf2318dcf6d32e9b1`.
- La secuencia de migraciones versionadas en la rama integrada llega de 0001 a 0023; incluye 0017 (fin de semana/fecha efectiva), 0018 (allocation de pagos) y 0021 (freshness/trigger), además de las migraciones 0022–0023.
- Se preservó el contrato de producto de la ADR: no hay bypass USD-only; la exigencia BCV aplica a todas las ventas.
- La revisión COMMENT cubrió idempotencia por organización/clave, dinero escalado con `@micro-app/money`, asignación VES proporcional con residuo determinista, bloqueo `lock_bcv_sync_state()`, validación BCV y separación de permisos para sucursales de inventario/caja. Esta nota no equivale a aprobación formal de code owner ni a prueba productiva.
- Cron BCV continúa desactivado por defecto; no se activó ni desplegó.

## Estado vivo de PRs (consulta GitHub posterior al merge)

| PR | Estado | HEAD |
|---|---|---|
| #303 — full-schema encrypted backup restore smoke | OPEN / Draft | `d527ae79cd566945cd9bdb3e1475d53b31d3923a` |
| #300 — manual price override permission | OPEN / Draft | `97fa79e643d5e7b32ebf86958bd0ba9211e1fc95` |
| #299 — isolated PostgreSQL restore duration / RTO | OPEN / Draft | `c82b0a10f85b59e1f81ac0ca2d439b6286558751` |
| #298 — prior documentation reconciliation | OPEN / Draft | `ce398214c55ba5f3d4d6caeaf683dbfea041b6a7` |
| #296 — BCV security/admin/calendar docs | OPEN / Draft | `62dde66355a937a4f6fa4efb8d9cfdf856d7ac0f` |
| #193 — branch inventory Phase B | OPEN / Ready for review | `ac57ab4f3415f82279b8a49c0befe09f8e3aec68` |

#287 está cerrada como MERGED. #304, #305 y #306 siguen MERGED; #302 CLOSED/superseded; #255 y #269 CLOSED sin merge; #233 CLOSED/superseded. No se alteraron #193 ni las otras PR abiertas.

## Issue P0 #53 / readiness

Issue #53 permanece OPEN/P0. El contrato sintético de mínimo privilegio, preservación de DDL y exclusión de filas efímeras está integrado. Continúan pendientes la identidad efectiva de `DATABASE_URL_BACKUP_RO` en Neon, aislamiento tenant/sesiones demostrado y evidencia operativa de restore/RPO/RTO. **Producción: NOT READY.** También permanecen gates de smoke tests autenticados en entorno productivo y revisión legal/fiscal/contable. No se accedió ni modificó Neon, secretos, roles/grants remotos, datos reales, Cron, Cloudflare manual, DNS o billing.

## Siguiente frente recomendado

Priorizar resiliencia de backup en entorno efímero y coste $0:
1. #299: auditar medición de duración/RTO de restore PostgreSQL aislado, validez de la métrica, límites y ausencia de recursos facturables.
2. #303: auditar restore smoke de esquema completo 0001–0023, cifrado, integridad y exclusión de datos efímeros de auth aprobada en #305.
No promover ninguna sin reconciliar base, revisar diff completo y validar exact-SHA CI. Mantener #53 P0 y producción NOT READY.

---

# Reconciliación de seguridad de backups — 2026-11-11 UTC

**Línea base de esta reconciliación:** `main` en `a3966a95a97486da18fae568a9c87bac8f2772e6`, posterior a los merges secuenciales de PR #304 y #305. Este encabezado es la fuente temporal más reciente; los snapshots históricos que siguen debajo se conservan como historial y no describen el estado vivo actual.

## Merges confirmados

- **PR #304 — merged por squash.** HEAD exact-SHA validado: `b20ade030c9dc29f7689afc3ce6c1a096fe7f0ab`; 12/12 workflow runs y 14/14 check-runs SUCCESS. Merge commit en `main`: `e428a25824d48d1a6391f564c05d0287abf7d329`. Incluye hardening de diagnóstico de principal, comprobación estricta de membresía sobre `pg_auth_members.member`, helper temporal `GIT_ASKPASS`, pruebas de contrato HTTP 401 y reintentos APT.
- **PR #302 — CLOSED / superseded, no merged.** Se publicó el comentario de absorción en el hilo de PR antes del cierre. La rama histórica se conserva.
- **PR #305 — merged por squash.** Tras sincronizar con el nuevo main, el HEAD exact-SHA fue `d1e008a3df1e99f64c4efce20306a798351f6a43`; 16/16 workflow runs y 18/18 check-runs SUCCESS. Merge commit final en `main`: `a3966a95a97486da18fae568a9c87bac8f2772e6`. La combinación conserva íntegramente las mejoras de #304 y añade `--exclude-table-data=public.auth_sessions`, `public.auth_rate_limits` y `public.auth_bootstrap_attempts`, además de pruebas sintéticas PostgreSQL 18 y restauración con DDL preservado.

## Estado vivo de PRs consultado tras los merges

| PR | Estado observado | HEAD |
|---|---|---|
| #303 — backup restore smoke de esquema completo | OPEN / Draft | `d527ae79cd566945cd9bdb3e1475d53b31d3923a` |
| #300 — permiso de override manual de precio | OPEN / Draft | `97fa79e643d5e7b32ebf86958bd0ba9211e1fc95` |
| #299 — medir duración de restore PostgreSQL aislado | OPEN / Draft | `c82b0a10f85b59e1f81ac0ca2d439b6286558751` |
| #298 — reconciliación documental previa | OPEN / Draft | `ce398214c55ba5f3d4d6caeaf683dbfea041b6a7` |
| #296 — documentación de seguridad BCV y controles admin/calendario | OPEN / Draft | `62dde66355a937a4f6fa4efb8d9cfdf856d7ac0f` |
| #287 — BCV + checkout integration rehearsal | OPEN / Draft | `fe73180dc9f2039c2a025b8d3b7700230080e19d` |
| #193 — inventario por sucursal Fase B | OPEN / Ready for review | `ac57ab4f3415f82279b8a49c0befe09f8e3aec68` |

No reducir esta lista a #303 y #287: GitHub reportó además #300, #299, #298, #296 y #193 abiertas. No alterar #193. PRs #255 y #269 permanecen CLOSED sin merge; #233 permanece cerrada como superseded. #302 está cerrada como absorbida; #304 y #305 están MERGED.

## Issue P0 #53 y readiness

- Issue #53 permanece **OPEN / P0**.
- Completado: contrato sintético de privilegios mínimos, denegación de escritura/DDL en el rol sintético, prueba de dump/restauración, preservación del DDL de tablas auth y exclusión de sus filas efímeras.
- Sigue abierto: identidad efectiva y privilegios reales del secreto `DATABASE_URL_BACKUP_RO` en Neon; cobertura demostrada de aislamiento tenant/sesiones; evidencia de restore operativo y RPO/RTO. El diagnóstico agregado al workflow es no sensible y no bloqueante: un resultado no conforme no bloquea el backup ni certifica el principal.
- No se inspeccionaron secretos ni se conectó o modificó Neon. No se ejecutó un backup productivo ni restore con datos reales.
- **Producción: NOT READY.** Los checks sintéticos verdes no cierran la identidad real, aislamiento ni recuperación productiva.

## Siguiente frente — PR #287

Continuar la revisión técnica de #287 en HEAD `a8e726e811e5b44b1561982be3b064059f505722`, manteniéndola Draft:

1. Resolver el gate P1 de freshness: `findApplicableCheckoutRate` debe considerar `bcv_sync_state.last_success_at` y fallar cerrado cuando la sincronización relevante no tenga éxito reciente, con ventana definida por decisión explícita y pruebas PostgreSQL para fallos, concurrencia y datos obsoletos.
2. Formalizar política USD-only: determinar si se permite checkout en USD sin conversión a VES cuando BCV no está disponible, y qué ocurre con ventas VES, recibos, totales, pagos parciales y auditoría. No inventar una política de negocio ni habilitar contingencia manual por inferencia.
3. No mergear #287 sin revalidar su base/HEAD, exact-SHA CI, revisión formal requerida y gates comerciales/legales.

## Límites operativos mantenidos

No Neon main, secretos, datos reales, cambios de roles/grants, backup operativo, despliegue manual, activación de Cron, Cloudflare manual, DNS ni billing. Branch-protection API devolvió 403 al conector durante la auditoría; GitHub aceptó los dos merges, pero esta reconciliación no atribuye una lectura independiente de la configuración administrativa de protección.


---

## Snapshot histórico de PR #287 — previo a Turno 6

> Snapshot histórico anterior a la reconciliación de Turno 6; los SHA y estados aquí descritos no sustituyen la consulta viva actual. SHA de aquella captura: `e5f956271f723bfa00da2ab527c35ac422cf6d2d`. No reutilizar checks de otros SHA.

## GitHub / PR #287

- PR #287: OPEN / Draft / mergeable=true / mergeable_state=clean. HEAD `a8e726e811e5b44b1561982be3b064059f505722`; branch `integration/bcv-checkout-rehearsal-20261109`.
- Exact-HEAD CI: **16/16 check-runs SUCCESS**, **11/11 workflow runs pull_request SUCCESS** y **2/2 workflow runs push SUCCESS**.
- CI principal: 43/43 pasos SUCCESS.
- PostgreSQL migration validation: 86/86 pasos SUCCESS, incluidos los tests de membresías y el contrato least-privilege del principal de backup.
- PostgreSQL migration runner: 21/21 pasos SUCCESS.
- Backup restore smoke: main paired-intent (migrations 0001–0016) 11/11 pasos SUCCESS; BCV projection (0001–0023) 10/10 pasos SUCCESS.
- También SUCCESS en exact HEAD: Secret history scan, ODD docs, dashboard, dependency review, Semgrep, Security y Playwright.
- Reviews formales: 0. Review threads: 0. No aprobación independiente; mantener Draft y no fusionar.
- Comparación con main `c5373564413ba086690552c6b7deeab08d7b4a89`: 527 ahead / 1 behind; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. Divergencia exclusiva de main es documental; no hacer sync/rebase automático.
- PR: 123 archivos, 19,394 adiciones y 307 eliminaciones. Requiere revisión independiente completa antes de promover a Ready.

## Hallazgo P0 Neon main — solo lectura

- Proyecto `micro-app-db` (`ID_PROYECTO_NEON_REDACTADO`), branch primary/default `main` (`br-summer-math-b7297a60`), DB `neondb`.
- Rol LOGIN `backup_readonly`: `rolcreaterole=true`, `rolcreatedb=true`, `rolreplication=true`, `rolbypassrls=true`, INHERIT true, SUPERUSER false.
- Membresía directa `backup_readonly -> neon_superuser`; membresía efectiva `pg_write_all_data` y `pg_read_all_data`; INSERT/UPDATE/DELETE efectivos en `public.products`. El rol llamado backup_readonly no es read-only.
- Las 15 tablas base públicas y 2 secuencias observadas pertenecen a `neondb_owner`. No RLS en las 15 tablas. Default ACL de `neondb_owner`: SELECT para futuras tablas, ningún default ACL para secuencias; secuencias existentes dan SELECT+UPDATE a `backup_readonly`.
- `microapp_runtime` y `microapp_migrator` no aparecen en el catálogo de roles consultado en Neon main.
- **No se leyó ningún secreto ni connection string.** La identidad efectiva de `DATABASE_URL_BACKUP_RO` y la del Worker `DATABASE_URL` siguen sin verificar. No afirmar que el backup use `backup_readonly` ni que el Worker use `neondb_owner`.
- No se modificaron roles, membresías, grants, passwords, secrets, datos reales, Cron, DNS, billing ni producción. Todas las consultas Neon fueron SELECT sobre catálogos y predicados de privilegio.

## Contrato candidato de backup least-privilege — CI desechable

- En PostgreSQL 18 efímero se crea LOGIN sin SUPERUSER/CREATEDB/CREATEROLE/REPLICATION/BYPASSRLS, NOINHERIT y sin membresías; owner sintético NOLOGIN.
- Se comprueban grants explícitos para objetos existentes y default ACL SELECT-only para futuras tablas y secuencias.
- Se comprueba pg_dump y pg_restore --list con el login backup.
- Se rechazan INSERT/UPDATE/DELETE/TRUNCATE, sequence USAGE/UPDATE (incluidos nextval/setval), CREATE de database/schema, CREATE ROLE y SET ROLE.
- Exact HEAD e2e CI validó el test: step `Test least-privilege backup principal can pg_dump without write access` SUCCESS dentro de PostgreSQL migration validation (86/86 pasos).
- Esto valida una propuesta de permisos y compatibilidad pg_dump en CI; no provisiona ni cambia Neon y no identifica el principal del secreto.

## Estado operativo y decisiones

- Issue #53 permanece OPEN/P0; comentario de evidencia inicial `6802571142`, actualización exact-HEAD `a8e726e811e5b44b1561982be3b064059f505722`.
- Producción **NOT READY**. No integrar PR #287 solo por checks verdes. Mantener Draft.
- Próximo trabajo: revisión independiente de los 123 archivos y del checkout/BCV/roles; preparar plan de reemplazo del principal backup con continuidad, prueba dump/restore y rollback. Cualquier cambio en Neon main o secreto requiere autorización específica y un plan revisado.
- Después de integración autorizada, observar únicamente el siguiente backup natural de main y su diagnóstico seguro de `current_user` / `session_user` y booleanos de privilegio; no ejecutar workflow_dispatch para fabricar evidencia.
- Gates pendientes: identidad efectiva del Worker y backup; provisioning real de roles y grants; CORS efectivo; alertas externas; RPO/RTO medidos; coste total USD 0; aceptación funcional/comercial de jornada POS/checkout y revisión formal.
- MVP objetivo 2026-12-01; GO/NO-GO 2026-11-30.

---

# Handoff — 11 de noviembre de 2026 — HEAD documental 4b2aec7

> Prevalece sobre snapshots históricos. Revalidar el HEAD vivo antes de continuar.

# Reconciliación viva — 2026-11-11 — HEAD documental 4b2aec7 exact-HEAD CI

> Prevalece sobre snapshots históricos inferiores. El código más reciente se modificó en `9101ab502d5c52c86a8b8d01a3a79487dd07e5e8`; el HEAD actual `4b2aec73a26a52e4f5270ade6149752160084cf3` añade solo documentación y tiene validación propia.

- PR #287 OPEN/Draft; branch `integration/bcv-checkout-rehearsal-20261109`; HEAD `a8e726e811e5b44b1561982be3b064059f505722`.
- Exact HEAD actual: **16/16 check-runs SUCCESS**, 11/11 workflows pull_request SUCCESS, 2/2 workflows push SUCCESS. CI principal 43/43 steps; migration runner 21/21; restore smoke main 0001–0016 (11/11) y BCV 0001–0023 (10/10).
- PR metadata: `mergeable=true`, `mergeable_state=clean`; sigue Draft. Reviews formales 0; review threads 0. No merge.
- PR: 123 archivos, 19,233 adiciones, 307 eliminaciones. Main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`; rama 524 ahead / 1 behind. Único commit exclusivo de main: adición documental a `docs/BACKLOG_RECOVERY_LEDGER.md`; no sync/rebase.
- Backup: se corrigió el comentario del principal para no afirmar least privilege; se implementó retry APT acotado/estricto en workflow programado, test aislado del helper y curl retry/timeouts para PGDG. No hubo workflow_dispatch ni backup manual. El último backup natural documentado falló por DNS antes de conectar; la corrección no demuestra un backup real exitoso.
- Restore runner comenta correctamente 23 migraciones BCV (0001–0023) y 16 main (0001–0016); ambos perfiles sintéticos pasaron.
- Neon main SELECT-only: `backup_readonly` tiene CREATEROLE/CREATEDB/REPLICATION/BYPASSRLS, membership directa `neon_superuser`, efectiva `pg_write_all_data`, e INSERT/UPDATE/DELETE sobre products. Default ACL de `neondb_owner`: SELECT para futuras tablas, ninguno para secuencias; secuencias existentes otorgan SELECT+UPDATE. No RLS en 15 tablas públicas.
- No se leyó `DATABASE_URL_BACKUP_RO`, Worker `DATABASE_URL` ni secretos; identidad efectiva desconocida. No hubo cambios Neon, roles, grants, passwords, secrets, datos reales, Cron, DNS, billing o producción.
- Contrato candidato PostgreSQL 18 desechable valida grants explícitos y default SELECT para tablas/secuencias futuras, pg_dump/pg_restore-list y denegación de escrituras/escalada/membresías. Es evidencia sintética, no producción.
- Issue #53 OPEN/P0; producción NOT READY. Mantener Draft; revisión independiente de los 123 archivos. Gates Worker identity, CORS efectivo, alertas externas, RPO/RTO, coste USD 0 y aceptación funcional/comercial checkout/UI pendientes.
- MVP 2026-12-01; GO/NO-GO 2026-11-30.

---

# Handoff — 11 de noviembre de 2026 — estado reconciliado HEAD 9101ab5

> Prevalece sobre snapshots históricos. Verificar siempre HEAD/CI actuales antes de continuar.

# Reconciliación viva — 2026-11-11 14:39 EDT — resiliencia del backup y exact-HEAD CI

> Prevalece sobre snapshots históricos inferiores. No reutilizar checks de SHAs anteriores.

## GitHub / PR #287

- HEAD: `9101ab502d5c52c86a8b8d01a3a79487dd07e5e8`; PR OPEN/Draft; branch `integration/bcv-checkout-rehearsal-20261109`.
- Exact HEAD: **18/18 check-runs SUCCESS**; 11/11 workflows `pull_request` SUCCESS y 3/3 workflows `push` SUCCESS (incluye backup restore smoke en push). CI principal: 43/43 steps SUCCESS; PostgreSQL migration runner: 21/21; restore smoke: main 0001–0016 (11/11) y BCV 0001–0023 (10/10).
- GitHub PR metadata: `mergeable=true`, `mergeable_state=clean`; Draft permanece. Reviews formales: 0; review threads: 0.
- PR: 123 archivos, 19,233 adiciones, 307 eliminaciones. Comparación con main `c5373564413ba086690552c6b7deeab08d7b4a89`: 524 ahead / 1 behind; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. El único commit exclusivo de main añade el registro de cierres superseded en `docs/BACKLOG_RECOVERY_LEDGER.md`; no se sincronizó/rebasó.
- No merge ni deploy. La magnitud de 123 archivos exige revisión independiente del diff; Draft se mantiene.

## Backup / P0

- Neon main fue consultado solo mediante SELECT de catálogos. El rol `backup_readonly` tiene CREATEROLE/CREATEDB/REPLICATION/BYPASSRLS, membership directa en `neon_superuser`, efectiva en `pg_write_all_data`, y INSERT/UPDATE/DELETE sobre `public.products`. 15 tablas y 2 secuencias pertenecen a `neondb_owner`; tablas sin RLS; default ACL de tablas futuras = SELECT; no existe default ACL de secuencias futuras; secuencias actuales otorgan SELECT+UPDATE al rol observado.
- Nunca se leyó `DATABASE_URL_BACKUP_RO` ni `DATABASE_URL` del Worker. La identidad efectiva de ambos sigue desconocida; no atribuir el rol observado a ningún secreto.
- Contrato candidato PostgreSQL 18 desechable: commit `cb81ecdf6bb5fe2c0d7806f6d744925300c8ba7a`; verifica grants explícitos y default SELECT para futuras tablas/secuencias, no escrituras/sequence USAGE-UPDATE/escalada/membresías y pg_dump/pg_restore-list. Exact-HEAD posterior SUCCESS.
- Workflow `.github/workflows/backup.yml`: comentario corregido para no afirmar que el principal configurado es read-only; ahora excluye solo filas efímeras y preserva tablas/constraints/indexes/triggers.
- Resiliencia APT: commit `7155e3684aaef49e0879a46c54c60f4850a0fc37` aplica `scripts/ci/apt-retry.sh` al backup programado, prueba helper sin red, usa refresh estricto y curl con reintentos/timeouts para PGDG. Un backup natural previo falló por DNS antes de conectar; esta corrección no equivale a un backup real exitoso. No hubo workflow_dispatch.
- Corrección documental de perfil BCV: el restore runner usa 23 migraciones (no 22); commit `9101ab502d5c52c86a8b8d01a3a79487dd07e5e8`; restore smoke exact-HEAD main y BCV SUCCESS.

## Límites / siguientes pasos

1. Issue #53 sigue OPEN/P0; producción NOT READY. No tocar Neon, roles, grants, passwords, secrets, datos reales, Cron, DNS, billing ni producción.
2. Mantener #287 Draft y solicitar revisión independiente; CI verde no equivale a aprobación.
3. Verificar principal backup únicamente en un backup natural de main después de una integración de release aprobada; no disparar manualmente.
4. Diseñar cualquier cambio remoto con plan probado de backup/restore, ownership/default ACL, continuidad y rollback, y autorización específica.
5. Identidad Worker, CORS efectivo, alertas externas, RPO/RTO, coste total USD 0 y validación funcional/comercial de checkout/UI continúan pendientes.
6. MVP 2026-12-01; GO/NO-GO 2026-11-30.

---

# Handoff actualizado — 11 de noviembre de 2026 — PR #287 / backup principal

> Este bloque prevalece sobre snapshots históricos. Revalidar siempre el HEAD exacto.

# Reconciliación viva — 2026-11-11 14:20 EDT — default ACL de backup validado en CI

> Este bloque prevalece sobre snapshots históricos inferiores. No reutilizar SHAs ni resultados CI de commits anteriores.

- Repo `BTF14/Micro-app`; PR #287 OPEN/Draft; branch `integration/bcv-checkout-rehearsal-20261109`; HEAD `a8e726e811e5b44b1561982be3b064059f505722`.
- HEAD exacto: 16/16 check-runs SUCCESS; 11/11 workflows pull_request SUCCESS; 2/2 workflows push SUCCESS. Restore smoke main (0001–0016) y BCV (0001–0023) SUCCESS; migration validation, migration runner, CI, Playwright, Semgrep, Security, secret-history, dependency review, ODD y dashboard SUCCESS.
- GitHub indica `mergeable=true`, `mergeable_state=blocked`; PR continúa Draft. Reviews formales 0; review threads 0. No merge.
- Main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. Rama 518 ahead / 1 behind; el único commit de main ausente agrega el registro de cierres superseded a `docs/BACKLOG_RECOVERY_LEDGER.md`. No sync/rebase automático.
- PR: 123 archivos, 19,109 adiciones y 297 eliminaciones. Es una integración amplia; requiere revisión independiente completa y permanece Draft.
- Neon main, SELECT-only: `backup_readonly` tiene CREATEROLE, CREATEDB, REPLICATION y BYPASSRLS; membership directa `neon_superuser`, membership efectiva `pg_write_all_data`, INSERT/UPDATE/DELETE sobre `public.products`. 15 tablas de aplicación y dos secuencias pertenecen a `neondb_owner`; ninguna tabla tiene RLS. Default ACL público de `neondb_owner`: SELECT para futuras tablas, ningún default ACL para secuencias; las dos secuencias actuales tienen SELECT+UPDATE para el rol observado.
- No se leyó `DATABASE_URL_BACKUP_RO`, Worker `DATABASE_URL` ni secretos. La identidad efectiva de ambos sigue desconocida; no atribuir el rol observado a un secreto sin diagnóstico natural. No se modificaron Neon, roles, grants, passwords, secrets, datos reales, Cron, DNS, billing ni producción.
- Commit `cb81ecdf6bb5fe2c0d7806f6d744925300c8ba7a` amplió el contrato candidato en PostgreSQL 18 desechable: permisos explícitos y default SELECT para futuras tablas/secuencias; denegación de escrituras, sequence USAGE/UPDATE, CREATE DATABASE/ROLE, SET ROLE y membresías; `pg_dump` y `pg_restore --list`. Exact-HEAD CI SUCCESS. No es prueba del secreto real ni de grants remotos.
- El comentario de `.github/workflows/backup.yml` se debe interpretar con cuidado: el principal configurado no tiene identidad ni mínimo privilegio certificados; el workflow excluye filas efímeras de auth, no las estructuras.
- Issue #53 OPEN/P0; producción NOT READY. Mantener #287 Draft. Próximo: revisión independiente de los 123 archivos; no merge/deploy; diseñar continuidad/rollback antes de cualquier DDL/grant/password/secret en Neon. Verificar identidad de backup solo en un backup natural de main tras una integración de release aprobada.
- MVP 2026-12-01; GO/NO-GO 2026-11-30. Worker identity, CORS, alertas externas, RPO/RTO, coste total USD 0 y validación funcional/comercial checkout/UI siguen pendientes.

---

# Handoff P0 — 11 de noviembre de 2026 — principal de backup privilegiado

> Este hallazgo prevalece sobre notas históricas que describan `backup_readonly` como una identidad de solo lectura.

- Neon project `micro-app-db` / `ID_PROYECTO_NEON_REDACTADO`; primary/default branch `main` / `br-summer-math-b7297a60`; DB `neondb`.
- SELECT-only sobre catálogos confirmó que `backup_readonly` tiene CREATEROLE, CREATEDB, REPLICATION y BYPASSRLS; es miembro directo de `neon_superuser` y miembro efectivo de `pg_write_all_data`; tiene INSERT/UPDATE/DELETE en `public.products`.
- Por tanto, **el rol llamado backup_readonly no es read-only**. Si el secreto `DATABASE_URL_BACKUP_RO` utiliza ese usuario, el principal es excesivamente privilegiado.
- No se leyó el secreto y no se conoce su usuario efectivo. No inferirlo por el nombre. La prueba definitiva requiere el diagnóstico de seis booleanos en un backup natural de main tras integrar el workflow; no ejecutar dispatch manual.
- No se cambió Neon, ningún rol/grant/password/secret, datos reales ni workflow de producción. No aplicar remedios remotos sin autorización específica y plan revisado de continuidad.
- Issue #53 OPEN/P0; comentario de evidencia `6802571142`; producción NOT READY.
- PR #287 sigue OPEN/Draft; código SHA validado `f0d9f9ad6ad995dc837a4e6cef6564fc9947676d`, 11/11 PR + 2/2 push + 16/16 check-runs SUCCESS. Mantener Draft.
- Siguiente: diseñar least-privilege principal y grants mínimos para pg_dump en una rama desechable; validar backup/restore; solicitar autorización específica antes de cualquier cambio real. El secreto no debe pegarse ni revelarse.

---

# Handoff — 2026-11-11 — permisos Cashier y P0

> Este bloque prevalece sobre snapshots históricos. Verificar HEAD/checks vivos antes de continuar.

- Repo `BTF14/Micro-app`; rama `integration/bcv-checkout-rehearsal-20261109`.
- PR #287 OPEN/Draft, mergeable clean; HEAD de código validado `f0d9f9ad6ad995dc837a4e6cef6564fc9947676d`.
- main `c5373564413ba086690552c6b7deeab08d7b4a89`; 512 ahead / 1 behind; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`.
- 11/11 workflows PR SUCCESS, 2/2 push SUCCESS, 16/16 check-runs SUCCESS. Reviews formales 0; review threads 0.
- P1 implementado: historial de movimientos usa `inventory.read` y Cashier lee solo sucursales asignadas, sin costos. Warehouses/counts permanecen denegados. Prueba PostgreSQL cubre éxito, cost redaction, branch 403 y tenant 401. Commit `f0d9f9a`; ODD `odd/tasks/cashier-inventory-movement-read.md`.
- Rate limiting OAuth y authorization helper tienen callsites actuales; comentario de issue #53 `6802473182` corrige contexto histórico. Issue sigue OPEN/P0.
- P0: identidad real de backup/Worker, grants/ownership/memberships remotos, CORS efectivo, alertas externas, RPO/RTO y coste $0 siguen sin probar. No usar workflow_dispatch ni tocar secretos/Neon.
- Producción NOT READY. No merge/deploy/Neon writes/datos reales/cambios remotos.
- Próximo: mantener Draft; continuar P0 de identidad/operación; luego UI caja/checkout.
- `docs/WORK_CHECKPOINT.md` es el checkpoint canónico; root `WORK_CHECKPOINT.md` no existe.

---

# Handoff operativo — 11 de noviembre de 2026 — CI y P0

> Este bloque prevalece sobre todos los snapshots inferiores. Verificar el estado vivo antes de continuar; no reutilizar checks de un SHA anterior.

## Fuente de verdad

- Repo: `BTF14/Micro-app`.
- Rama: `integration/bcv-checkout-rehearsal-20261109`.
- PR #287: OPEN / Draft / mergeable=true.
- main: `c5373564413ba086690552c6b7deeab08d7b4a89`.
- Último HEAD de código validado: `5ef21974725b91649705ed1bf6e9ae3019ca8e85`.
- Comparación contra main: 509 ahead / 1 behind; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`.
- CI exacto: 11/11 workflows PR SUCCESS, 3/3 workflows push SUCCESS, 18/18 check-runs SUCCESS; combined legacy statuses 0.
- Reviews formales: 0. Threads: 0. Issue #53 OPEN/P0.
- El archivo raíz `WORK_CHECKPOINT.md` no existe; el canónico es `docs/WORK_CHECKPOINT.md` según AGENTS.md.

## Trabajo concreto completado

Commit `5ef21974725b91649705ed1bf6e9ae3019ca8e85` agrega retries APT acotados y estrictos para evitar que un DNS temporal de Ubuntu impida instalar PostgreSQL client/age antes de las pruebas. Helper: `scripts/ci/apt-retry.sh`; prueba: `.github/scripts/test-apt-retry.sh`. Cambios aplicados a CI, migration-runner y backup-restore-smoke.

Resultados exact-HEAD:
- CI `43065209868`: SUCCESS, incluidas unit tests, typecheck/build y las integraciones PostgreSQL.
- Database migration validation `43065209826`: SUCCESS; regresión de membresías backup en ambas direcciones.
- PostgreSQL migration runner `43065209778`: SUCCESS.
- Backup restore smoke `43065209708`: SUCCESS para main 0001–0016 y BCV 0001–0023.
- Playwright `43065209886`: SUCCESS.
- Security `43065209724`, Semgrep `43065209696`, Secret history `43065209885`, Dependency Review `43065210237`, ODD docs `43065209813`, dashboard `43065209825`: SUCCESS.
- Push scans/backup: `43065198737`, `43065198895`, `43065198707`: SUCCESS.

Los 3 fallos del HEAD anterior `9bdb6aff...` se localizaron antes de tests, en apt/DNS. No eran defectos de aplicación demostrados y no se reutilizaron resultados de pruebas skipped.

## P0 que permanece abierto

Issue #53 sigue OPEN/P0. El diagnóstico de `DATABASE_URL_BACKUP_RO`:
- Está implementado solo en la rama #287.
- Es read-only, no imprime DSN/usuario/credenciales/datos y no bloquea el backup.
- Comprueba identidad, atributos de rol, membresías, escrituras en tablas/columnas, secuencias y CREATE.
- La prueba sintética verifica ambas orientaciones de `pg_auth_members`.
- **No demuestra todavía la identidad real del secreto ni los privilegios efectivos en el entorno productivo.** Requiere una ejecución programada natural después de que el workflow llegue a main; no hacer dispatch manual ni modificar Neon/secretos/roles para acelerar.

Producción sigue NOT READY. No merge de #287 mientras permanezca Draft y gates sin cerrar. No Neon writes, datos reales, cambios de secretos/roles/grants, Cron, DNS, billing ni deploy manual.

## Próxima secuencia

1. Revalidar el HEAD vivo de PR #287 y sus checks exactos.
2. Mantener #287 Draft; no rebase ni force-push por rutina.
3. Continuar Seguridad Nivel 1: identidad efectiva de backup/Worker, grants/ownership, auth/sesiones, aislamiento tenant/branch y cobertura de permisos.
4. No abrir nuevos frentes funcionales hasta resolver los bloqueadores críticos.
5. Después de seguridad, avanzar jornada UI de caja/checkout y E2E; el contrato de pagos (parciales, cambio, recibos, anulaciones y devoluciones) sigue pendiente de aprobación.

No pedir otra vez Build IDs, capturas, terminal, CLI, TinyFish o reconexiones cuando GitHub/documentos ya contienen la evidencia. Si falta algo imprescindible, pedirlo una sola vez y aceptar texto.

---

# Reconciliación viva — 11 de noviembre de 2026

> **Este bloque prevalece sobre todos los snapshots históricos inferiores.** Antes de actuar, volver a consultar el HEAD y los checks exactos de GitHub. No reutilizar validaciones de SHA anteriores.

## Fuente de verdad y ramas

- Rama de continuidad: `integration/bcv-checkout-rehearsal-20261109`.
- HEAD de código validado: `94f3e3afd561f517301175751a8b7feaf640b2b9`.
- `main`: `c5373564413ba086690552c6b7deeab08d7b4a89`.
- Comparación rama #287 vs main: **377 ahead / 1 behind**, merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. El único commit que main tiene y la rama no es `c537356`, modificación documental de 15 líneas en `docs/BACKLOG_RECOVERY_LEDGER.md`; no hay código nuevo de main que exija sincronización inmediata.
- PR #287: OPEN / Draft / mergeable=true. Sin reviews formales ni review threads. No merge por CI verde.
- En el HEAD exacto #287: **11/11 workflows pull_request SUCCESS, 3/3 workflows push SUCCESS y 18/18 check-runs SUCCESS**. Combined status contexts: 0. Los resultados de push y PR se distinguen; todos corresponden al SHA exacto.
- PR #303: OPEN / Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 77 ahead / 0 behind main; 11/11 workflows y 17/17 check-runs SUCCESS. Sin reviews formales ni threads.
- Issue #53 permanece OPEN / P0. Producción NOT READY.

### Evidencia exact-HEAD de #287

Workflows PR:
- CI `43002919106`
- Database migration validation `43002918982`
- PostgreSQL migration runner `43002919093`
- Backup restore smoke `43002919167`
- Playwright E2E `43002919089`
- Dependency review `43002919139`
- ODD docs `43002919333`
- Semgrep `43002919213`
- Security scan `43002919126`
- Secret history `43002919317`
- Project dashboard `43002919399`

Workflows push: Security scan `43002910471`, Secret history scan `43002910292`, Backup restore smoke `43002910346`. El push backup smoke pasó ambos perfiles y las dos pruebas nuevas de guard.

### Compatibilidad #287 / #303

#287 ya contiene el fixture principal de #303 con el mismo blob SHA `9fe78ef137fb24ce00b567a960a7c091ec036537`. La versión de #287 de `scripts/test_backup_restore_schema.sh` fija el perfil histórico main 0001–0016 al baseline `c537356`, incorpora el perfil BCV 0001–0022 y usa el runner de roles de aplicación. El workflow de #287 ejecuta dos jobs separados (main y BCV); #303 contiene una versión main-only anterior del mismo flujo.

**Decisión:** no fusionar #303 independientemente ni descartar su trabajo. Mantenerla OPEN/Draft como procedencia y conservar la implementación dual y ampliada en #287. Fusionar ambas versiones por separado crearía solapamiento en workflow, script y documentación.

## Correcciones de seguridad implementadas en #287

1. `scripts/db/restore_remote_backup_ephemeral.sh` ahora exige URLs PostgreSQL canónicas con host `127.0.0.1`, puerto 5432, base desechable permitida, sin query overrides. Comprueba identidad directa de los cuatro logins y que todos llegan al mismo servidor/puerto/base antes de restaurar.
2. `scripts/db/test_restore_remote_backup_target_guard.sh` comprueba que URLs externas y query overrides se rechazan antes de cualquier conexión a PostgreSQL.
3. `scripts/db/verify_backup_artifact.sh` valida nombre UTC canónico, archivo/sidecar regulares no simbólicos, sidecar de una línea, digest SHA-256 y nombre exacto. Su test cubre nombre inválido, digest incorrecto, filename distinto, líneas extra y bytes alterados.
4. `.github/workflows/backup-real-restore.yml` pasa el nombre a shell mediante variable de entorno; no interpola directamente el output no confiable en código shell.
5. El diagnóstico de seis booleanos del principal backup suprime stderr de psql para evitar que errores de conexión filtren host/usuario. Sigue siendo diagnóstico no bloqueante: un fallo o booleano inesperado mantiene abierto el gate P0.

En el run de prueba intermedio del SHA `1112791bfd0d6972a2d9c1b27307d0569cd35852`, la primera versión del guard asumía que `inet_server_addr()` sería `127.0.0.1`. CI demostró que el servicio PostgreSQL de Actions informa su IP interna de contenedor. Se corrigió: la URL se valida antes de conectar y la identidad real del servidor se compara entre las conexiones. La prueba no tocó ningún destino externo ni producción.

En el HEAD final `94f3e3afd561f517301175751a8b7feaf640b2b9`, el run `43002910346` (push) y el run `43002919167` (PR) terminaron SUCCESS. El perfil main 0001–0016, el perfil BCV 0001–0022, la regresión legacy, el rechazo de URLs externas y la validación de artefactos pasaron.

## Backup real: gate y compatibilidad de artefactos

- El `.github/workflows/backup.yml` de main **todavía no contiene** el diagnóstico de seis booleanos; solo está en la rama #287.
- El backup de main aún usa `--exclude-table` para las tres tablas efímeras de auth (excluye también su esquema). La versión de #287 usa `--exclude-table-data`, conservando el esquema vacío.
- El runner remoto nuevo exige que `auth_sessions`, `auth_rate_limits` y `auth_bootstrap_attempts` existan y estén vacías. Por tanto, **no usar un artefacto generado por el workflow antiguo** para probar el runner nuevo: no cumple ese contrato.
- Último backup schedule de main observado: run `42842855127`, 2026-11-10, SUCCESS, SHA main `c537356`. En la consulta del 2026-11-11 no había un run schedule posterior visible. Ese run es anterior al diagnóstico y a la exclusión solo de datos; no demuestra principal efectivo ni es el artefacto correcto para el nuevo restore runner.
- Próxima evidencia válida: solo después de que el workflow actualizado llegue de forma segura a main, observar un backup schedule natural y usar su artefacto para un ensayo aislado aprobado. No ejecutar workflow_dispatch para producir evidencia.

## Gates P0 que siguen abiertos

1. Identidad efectiva de `DATABASE_URL_BACKUP_RO` y least privilege real: pendiente del primer schedule natural después de integrar el diagnóstico.
2. Integridad/descifrado/restauración de un artefacto remoto real nuevo en entorno aislado. No se accedió al repositorio privado de backups ni a la llave age real.
3. Aprovisionamiento seguro provider-specific de roles/ACL y verificación remota de permisos.
4. Simulacro completo de recuperación de aplicación, no solo restore de PostgreSQL.
5. Entrega efectiva de alertas; el resumen de Actions no equivale a alerta externa.
6. RPO/RTO con timestamps reales desde incidente hasta servicio recuperado; no hay SLO aprobado ni medición.
7. Confirmación verificable de coste total USD 0.

No cerrar ni degradar issue #53. No declarar producción lista.

## Restricciones que siguen vigentes

No Neon main ni datos reales; no secretos/llaves age; no roles/grants remotos; no DNS ni Cloudflare sensible; no despliegues manuales; no Cron; no billing; no force-push; no merge de PR Draft; no cierres de issues para ocultar pendientes.

## Próxima secuencia

1. Mantener #287 Draft y terminar revisión formal de seguridad/integración; #303 queda como procedencia, no merge separado.
2. No usar backups anteriores al cambio de exclusión de auth; esperar artefacto nuevo generado naturalmente después de integrar el workflow actualizado.
3. Cerrar los gates operativos P0 sin repetir investigaciones ACL/roles ya documentadas.
4. Evitar que los gates auxiliares consuman el plazo: retomar la aceptación end-to-end del MVP POS (auth, tenant/branch, catálogo, inventario, kardex, conteos, transferencias, checkout, BCV USD/VES, caja, reportes y auditoría) antes del 2026-12-01.

---
# Actualización de continuidad — 9 de noviembre de 2026

> Esta actualización prevalece sobre snapshots históricos que indiquen otro HEAD o describan como pendientes capacidades ya implementadas. Verificar siempre el SHA vivo en GitHub antes de nuevas acciones.

## PR #287 — integración BCV + checkout

- Estado: OPEN / Draft; base `main`; HEAD de código actual `3c32b6d46a807a88962de81443af84c4d4fef3e1`; GitHub informa `mergeable=true`. No hay reviews formales ni review threads abiertos.
- CI del HEAD exacto: **15/15 check-runs SUCCESS y 11/11 workflow runs SUCCESS**. Los 11 workflows de PR incluyen CI, Playwright E2E, validación de migraciones, PostgreSQL migration runner, backup/restore, Semgrep, Security scan, secret-history, dependency review, ODD docs y dashboard. Los builds Cloudflare de la rama son previews, no promoción a producción.
- No merge, no deploy productivo, no Neon main writes, no migraciones remotas, no activación Cron, no cambios de secretos/DNS/billing ni datos reales.

## BCV: estado real de implementación

- Checkout **sí consume** `bcv_sync_state`: lee `last_success_at`, exige `last_outcome` = `inserted` o `unchanged`, exige `last_effective_date >= hoy Caracas`, y además una tasa `valid` con fecha efectiva exactamente igual a hoy. Usa `FOR SHARE` dentro de la transacción; no hay fallback a tasa vieja ni TTL arbitrario.
- La migración 0021 añade defensa SQL mediante trigger diferido para validar el estado al completar una venta, también frente a escrituras directas del rol runtime.
- La carrera de intentos supersedidos está corregida con `attempt_id` y bloqueo/validación atómica antes de persistir. La prueba PostgreSQL cubre dos respuestas diferentes para la misma fecha y verifica que el intento antiguo no invalide la tasa del nuevo.
- Existe endpoint `GET /api/orgs/:organizationId/bcv/sync-state`, solo lectura y tenant-scoped, permiso `bcv.sync_state.read` exclusivo de owner/admin. Cashier e inventory no tienen acceso. Respuesta `no-store`, errores sanitizados.
- El dashboard muestra un panel BCV solo a owner/admin, con último intento/éxito, outcome, fecha efectiva, edad del intento, error code sanitizado, actualización manual y refresco automático cada cinco minutos. No permite editar tasa ni ejecutar sincronizaciones.
- Wrangler ya declara Workers Observability/Logs: redacción de query strings, `invocation_logs=false`, logs estructurados explícitos con sampling 1. El Cron registra `BCV_SYNC_STARTED`, `BCV_SYNC_COMPLETED` y `BCV_SYNC_FAILED`; el error solo expone código sanitizado.
- No se ha creado Monitor, destino de correo ni watchdog; no se ha probado entrega de alertas. Inspeccionar dataset/campos reales y consumo de cuenta antes de configurar monitor.

## Gates aún abiertos — producción NOT READY

1. CI exact-HEAD del siguiente commit documental/código debe volver a validarse; no reutilizar los resultados de este SHA.
2. Capturar y conservar fixture reproducible de HTML oficial BCV y probar el parser con respuesta real. La recuperación oficial anterior devolvió 502; no sustituir por copias de terceros.
3. Obtener calendario bancario oficial SUDEBAN verificable. No afirmar que no existe ni codificar fechas desde terceros.
4. Justificar y aprobar límites del parser `MAX_EFFECTIVE_DATE_AGE_DAYS=10` y `MAX_EFFECTIVE_DATE_FUTURE_DAYS=7`; siguen hard-coded y no aprobados.
5. Configurar monitor de `BCV_SYNC_FAILED`, destino autorizado y prueba de entrega. Diseñar watchdog de `running` estancado con SLO/umbral medido; no inventar umbral.
6. Cerrar identidad efectiva del Worker, pruebas aisladas de recuperación, revisión legal/contable y semántica append-only de cambios, pagos parciales, anulaciones y reembolsos.
7. La contingencia de tasa manual por owner/admin sigue siendo una propuesta documentada, no una función activa. Mantener el diseño de autorización reforzada (PIN secreto verificado en servidor, límites/rate-limit, auditoría, caducidad y separación de funciones); no implementar ni permitir edición directa hasta cerrar revisión legal/contable y especificación.

## Reglas de continuidad

- No pedir otra vez Build IDs, capturas, terminal, CLI, TinyFish ni reconexiones si el dato está en GitHub o documentación. Si falta un dato imprescindible, pedirlo una sola vez y aceptar texto.
- Leer primero `AGENTS.md`, `WORK_CHECKPOINT.md`, `docs/CONSTITUTION.md`, `docs/CURRENT_STATE.md`, `docs/HANDOFF_NEXT_CHAT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md` y `docs/SECURITY_ROADMAP.md`.
- Mantener #287 Draft. CI verde no equivale a aprobación. No fusionar PR de procedencia por separado si su cambio ya está integrado.
- Actualizar este estado documental cuando haya una decisión, hallazgo o discrepancia nueva; después revalidar CI exact-HEAD.

---

# Estado operativo vigente — 9 de noviembre de 2026

> Este bloque es la referencia operativa más reciente. Los snapshots históricos posteriores conservados debajo no deben confundirse con el estado actual. Antes de actuar, volver a consultar GitHub y confirmar el HEAD.

## Integración BCV + checkout

- PR #287: OPEN / Draft, base `main`, HEAD de código validado `12550a3c50212234b39e3e84b45f36a07465abde`, 123 ahead / 0 behind, GitHub `mergeable=true`.
- CI de ese HEAD exacto: **13/13 workflow runs SUCCESS y 15/15 check-runs SUCCESS**. Los check-runs incluyen CI, PostgreSQL migration runner, database migration validation, Playwright, Semgrep, Trivy, secret-history, backup/restore, dependency review, ODD docs y builds Cloudflare.
- El endpoint de combined commit status informa `pending` con lista vacía de status contexts; no hay contextos legacy reportados. No confundirlo con los 15 check-runs, que están SUCCESS.
- PR #287 no tiene aprobación formal APPROVED ni hilos de revisión abiertos. CI verde no es aprobación ni autorización de merge.
- PR #295 sigue OPEN / Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`; su cambio funcional se integró/reconcilió en #287. Comparación #295 frente al HEAD de #287: 51 ahead / 9 behind, mergeable=false. Mantener como evidencia de procedencia; no fusionar independientemente.
- PR #255 y #269 siguen OPEN / Draft, ambos mergeable=false. No fusionar.
- PR #196 aparece actualmente CLOSED y no merged, aunque la restricción histórica lo describía como Draft. No reabrir ni modificar sin autorización. Issue #53 continúa OPEN.
- Los checks Cloudflare de este HEAD muestran únicamente URLs de preview para Pages y Workers; no muestran promoción a producción. No se ejecutó deploy manual ni se activó Cron de producción. `APP_ENV=preview` y `BCV_SYNC_ENABLED=false` siguen como protección de previews.

## Cambios de código reconciliados

- Checkout exige último sync exitoso (`last_success_at`, outcome `inserted`/`unchanged`, `last_effective_date >= hoy Caracas`) y una tasa BCV validada con fecha efectiva exacta de hoy.
- Checkout lee el singleton `bcv_sync_state` con `FOR SHARE` dentro de la transacción; no hay fallback a tasa anterior ni TTL arbitrario.
- Migración 0021 añade además trigger diferido `sales_latest_bcv_sync_success` para validar el mismo estado al completar una venta, incluso en escrituras SQL directas con rol runtime.
- La función del trigger es `SECURITY DEFINER`, propiedad de `microapp_migrator`, con permisos directos revocados a PUBLIC/runtime. Las aserciones de migración verifican la definición, el lock, los permisos y el trigger.
- Prueba PostgreSQL usa el rol runtime para intentar completar una venta directamente después de un sync fallido; espera rechazo SQLSTATE 23514.
- La protección SQL complementa el handler. No prueba resistencia ante compromiso del propio runtime, que conserva permisos column-scoped para que el Worker pueda escribir el estado de sincronización.

## Producción: NOT READY

Gates todavía pendientes:
1. CI exact-HEAD del commit documental posterior a este snapshot (el HEAD de código anterior está verde; un nuevo commit exige revalidación).
2. Fixture HTML reproducible de la fuente oficial BCV y pruebas con HTML real. La consulta pública directa a BCV devolvió 502; no hay fixture oficial capturado.
3. Calendario bancario oficial SUDEBAN verificable. La página pública muestra la sección “Calendario Bancario”, pero no se recuperó un PDF/circular 2027 oficial; no afirmar que no exista ni usar terceros como evidencia primaria.
4. Justificación/aprobación de límites del parser 10/7.
5. Alertas y recuperación operativa; identidad efectiva del Worker; revisión legal/contable.
6. Semántica comercial append-only de cambio, pagos parciales, anulaciones y reembolsos.
7. Reconciliación final de permisos/runtime identity y ensayo aislado de recuperación/concurrencia.

## Alertas operativas — investigación

Cloudflare documenta Alerts > Monitors con consultas SQL y destinos email/webhook disponibles en todos los planes; consultas, dashboards y alertas no tienen cargo adicional. El modelo Observability que comienza el 1-dic-2026 incluye 0,5 GB/día y 7 días de retención en Free, sujeto a límites del plan. Candidata: monitor sobre `logs.workersLogs` para `BCV_SYNC_FAILED`. Pendiente verificar en la cuenta real que Workers Logs está habilitado, que el dataset y columnas están disponibles y que el volumen cabe en el cupo. `apps/api/wrangler.toml` no declara explícitamente `observability`. No se configuró monitor ni destino.
El endpoint público `GET /api/exchange-rates/latest` expone la tasa actual, no el estado operativo del singleton. No existe todavía endpoint/panel admin de `last_attempt_at/last_success_at/last_outcome` ni watchdog de `running` estancado. No implementar retries automáticos ni configurar canales externos hasta cerrar diseño y autorización.

## Restricciones vigentes

No merge, no producción deploy, no Neon `main` writes, no migraciones remotas, no activar Cron, no cambios de secretos/DNS/billing, no datos reales. Mantener #287 y #295 Draft. No cerrar issue #53. No pedir al usuario datos ya documentados, terminal, CLI, capturas ni reconexiones innecesarias.

---

## PR #287 — estado posterior a sincronización con main — 2026-11-09 UTC

- HEAD exacto: `cabe98707c6f4c348df23bfcb7c47f5dd9756532`.
- PR #293 integró main mediante merge commit, no squash. Main `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71` quedó como ancestro; primer padre fue el HEAD previo #287 `254ebb6e741f7c1b147fbd4880bc188f17204807`.
- Comparación: **113 ahead / 0 behind**, GitHub `mergeable=true`.
- **CI exact-HEAD: 15/15 check-runs SUCCESS y 11/11 workflow runs SUCCESS**, incluidos verify, Playwright, PostgreSQL migration runner, database migration validation, backup/restore, Semgrep, Security, secret-history, dependency review y ODD docs.
- PR #287 sigue OPEN/Draft; no tiene APPROVED formal. No merge a main.
- Freshness/last-success sigue P1: checkout no consulta `bcv_sync_state.last_success_at`. Umbrales 10/7 sin aprobación, fixture BCV oficial y calendario SUDEBAN verificable pendientes; revisión legal/contable pendiente.
- No Neon writes, no deploy, no Cron BCV, no Cloudflare manual, secretos, DNS, billing ni datos reales. Producción NOT READY.
- Detalle completo en `docs/HANDOFF_NEXT_CHAT_2026-11-09_BCV-checkout-integration.md`.

## Reconciliación posterior a PR #291 — snapshot 2026-11-09 UTC

**Main al iniciar esta reconciliación:** `56ad2b29b994fbad31275c801e8f23a2b9736db2` (merge de PR #291). Post-merge exact-SHA: **11/11 check-runs SUCCESS**. Este snapshot documenta el estado inmediatamente posterior a #291; el PR docs-only que lo contiene volverá a mover main, por lo que reconsultar GitHub después del merge.

### PRs de integración y conflictos de sincronización
| PR | HEAD | Base registrada | Ahead / behind main | Check-runs | Workflow runs | Estado |
|---|---|---|---:|---:|---:|---|
| #255 BCV | `b0e47205b96f636b2ab270304d2598423a50ccc3` | `9c6b30281ed59726e532da840568fc9e80b528f7` | 88 / 2 | 15/15 SUCCESS | 10/10 SUCCESS | OPEN/Draft |
| #269 checkout + ledger | `7fc91b54f869664febb6a7daf1ed05b408bd8430` | `9c6b30281ed59726e532da840568fc9e80b528f7` | 63 / 2 | 18/18 SUCCESS | 11/11 SUCCESS | OPEN/Draft |
| #287 BCV + checkout rehearsal | `254ebb6e741f7c1b147fbd4880bc188f17204807` | `9247cb24effd7d98be29aabe8d44c51fbab7a138` | 111 / 2 | 15/15 SUCCESS | 11/11 SUCCESS | OPEN/Draft |

GitHub reporta `mergeable=false` / `mergeable_state=dirty` para #255, #269 y #287 después de los dos merges documentales #288 y #291. No hacer force-push ni intentar sincronización automática.

Archivos modificados tanto en las ramas como en el tramo de main:
- #255/#269: `docs/CURRENT_STATE.md`, `docs/HANDOFF_NEXT_CHAT.md`, `docs/PRODUCTION_READINESS.md`, `docs/PROJECT_PLAN.md`, `docs/SECURITY_ROADMAP.md`, `docs/STATE_JOURNAL.md`, `docs/WORKFLOW_AND_DEPLOYMENT_AUDIT.md`, `docs/WORK_CHECKPOINT.md`.
- #287: `docs/CURRENT_STATE.md`, `docs/HANDOFF_NEXT_CHAT.md`, `docs/PROJECT_PLAN.md`, `docs/SECURITY_ROADMAP.md`, `docs/STATE_JOURNAL.md`, `docs/WORK_CHECKPOINT.md`.

La lista es la intersección de paths modificados, no una afirmación de que cada archivo tenga conflicto textual. Antes de resolver, comparar base, main y cada rama, preservar evidencia específica de cada una y validar la combinación. Preferir una PR de reconciliación aislada por rama; no sobrescribir documentos completos.

### Estado de producto y gates
- PR #288 está MERGED y documenta Gestión de contingencia cambiaria como **propuesta no implementada**.
- PR #291 está MERGED; actualizó CURRENT_STATE/HANDOFF/CHECKPOINT/PLAN/JOURNAL/SECURITY_ROADMAP y añadió tarea ODD de reconciliación.
- #287 corrigió la carrera de intentos BCV supersedidos con `attempt_id` bajo `SELECT ... FOR UPDATE` y una prueba PostgreSQL de tasas diferentes; PR #289 y #290 se integraron solo en la rama #287. Su código HEAD validado es `254ebb6...`, 15/15 check-runs y 11/11 workflows SUCCESS.
- Freshness sigue P1: checkout no consume `bcv_sync_state.last_success_at`; una fila same-day `valid` puede permanecer utilizable después de un fallo posterior. Definir política y pruebas fail-closed.
- Los umbrales `MAX_EFFECTIVE_DATE_AGE_DAYS=10` y `MAX_EFFECTIVE_DATE_FUTURE_DAYS=7` no tienen justificación/aprobación de negocio.
- No se obtuvo fixture HTML real BCV ni circular/calendario oficial 2027 verificable. BCV directo devolvió 502; SUDEBAN no pudo recuperarse directamente y la búsqueda oficial no devolvió PDF 2027. No afirmar inexistencia ni usar terceros como fuente primaria.
- Revisión legal/contable de tasa efectiva, IVA/facturación, contingencia manual y evidencia de aceptación del cliente sigue pendiente.
- PR #255/#269/#287 no tienen review APPROVED formal. #269 conserva un único thread histórico RESOLVED; #255/#287 sin threads abiertos.

### Seguridad y límites
No merge de #255/#269/#287. No deploy manual, Neon writes, Cron BCV activado, Cloudflare manual, secretos, DNS, billing ni datos reales. Neon rehearsal #42507066215 fue aislado; no repetir. **Producción: NOT READY.**

### Próxima secuencia
1. Resolver conflictos de #287 primero, preservando la evidencia de integración BCV+checkout; mantener Draft.
2. Después reconciliar #255/#269 individualmente, sin copiar snapshots obsoletos ni force-push.
3. Cerrar freshness/last-success, fixture BCV, calendario oficial, permisos/runtime identity y revisión legal/contable.
4. Revalidar CI en cada SHA final y obtener la aprobación requerida antes de integrar código.

## Revalidación autoritativa — 2026-11-09 UTC

**Main observado:** `bfa7d0047d158d5caae4798337f239e767c30acd` (merge documental #288). Sus check-runs post-merge: **11/11 SUCCESS**. Este bloque prevalece sobre snapshots históricos inferiores; consultar GitHub antes de cualquier acción posterior.

### Cambios documentales recientes
- **PR #288 — Gestión de contingencia cambiaria:** MERGED por squash en main, SHA `bfa7d0047d158d5caae4798337f239e767c30acd`. Añade `docs/sdd/FX_CONTINGENCY_MANAGEMENT.md`, `docs/decisions/ADR-20261109-fx-contingency-authorization.md` y `odd/tasks/fx-contingency-management.md`. Es una propuesta documentada, no una funcionalidad implementada ni habilitada.
- La propuesta define BCV automático como modo normal; contingencia manual temporal, no automática, con motivo, tasa, alcance, vencimiento, PIN individual para pequeño negocio, MFA/doble aprobación opcional para empresa, auditoría y snapshots inmutables. Pendiente reconciliar Owner vs Admin delegado con la matriz de permisos y revisión legal/contable venezolana.

### PRs de integración — lectura viva de GitHub
| PR | HEAD exacto | Comparación contra main | Check-runs | Workflow runs | Estado |
|---|---|---:|---:|---:|---|
| #255 BCV | `b0e47205b96f636b2ab270304d2598423a50ccc3` | 88 ahead / 1 behind | 15/15 SUCCESS | 10/10 SUCCESS | OPEN/Draft |
| #269 checkout + ledger | `7fc91b54f869664febb6a7daf1ed05b408bd8430` | 63 ahead / 1 behind | 18/18 SUCCESS | 11/11 SUCCESS | OPEN/Draft |
| #287 BCV + checkout rehearsal | `254ebb6e741f7c1b147fbd4880bc188f17204807` | 111 ahead / 1 behind | 15/15 SUCCESS | 11/11 SUCCESS | OPEN/Draft |

- #255, #269 y #287 tienen `mergeable=true` en la consulta, pero **ninguna tiene aprobación formal APPROVED**. #269 tiene un review thread histórico, marcado RESOLVED; #255 y #287 no muestran threads abiertos.
- #287 incluye la corrección de concurrencia: el intento supersedido verifica `attempt_id` bajo `SELECT ... FOR UPDATE` antes de persistir; una prueba PostgreSQL fuerza dos tasas diferentes para la misma fecha y confirma que la tasa más nueva permanece `valid`. PR #289 (fix de aserción del handler) y PR #290 (handoff/ODD) se integraron únicamente en la rama de #287; no en main.
- Las ramas #255/#269 parten de base registrada `9c6b30281ed59726e532da840568fc9e80b528f7`; #287 de `9247cb24effd7d98be29aabe8d44c51fbab7a138`. Todas aparecen 1 commit detrás de main por el merge documental #288. No force-push; sincronizar no destructivamente y volver a ejecutar CI exact-HEAD cuando corresponda.

### Gates P1 pendientes — BCV y checkout
1. **Freshness:** la migración 0021 registra `last_attempt_at/last_success_at`, pero `findApplicableCheckoutRate()` no consulta `bcv_sync_state`. Una fila del día `valid` puede seguir siendo consumida tras un intento de sincronización fallido. Definir política de last-success y prueba fail-closed; no inventar ventana.
2. **Umbrales:** `MAX_EFFECTIVE_DATE_AGE_DAYS=10` y `MAX_EFFECTIVE_DATE_FUTURE_DAYS=7` siguen hard-coded sin justificación/aprobación como política.
3. **Fixture BCV:** no se obtuvo HTML real oficial reproducible; la recuperación directa de `https://www.bcv.org.ve/` devolvió 502 en esta consulta.
4. **Calendario:** SUDEBAN muestra una sección “Calendario Bancario”, pero la página directa agotó el tiempo y la búsqueda restringida al dominio oficial no devolvió circular/PDF oficial 2027 verificable. No afirmar que no exista; no usar calendarios de terceros como prueba primaria.
5. **Legal/contable:** validar fecha efectiva, IVA/facturación, tasa manual excepcional y evidencia de aceptación del cliente antes de habilitar.
6. **Checkout comercial:** revisar devoluciones, anulaciones, cambio en efectivo y pagos parciales; mantener las ventas completadas append-only.

### Seguridad y producción
- No merge de #255/#269/#287; siguen Draft. CI verde no equivale a aprobación formal ni a readiness productiva.
- No deploy manual, no escrituras Neon, no Cron BCV activado, no cambios Cloudflare manual, secretos, DNS, billing ni datos reales.
- Neon rehearsal #42507066215 fue aislado y cubrió 0001–0019; no repetir escrituras.
- **Producción: NOT READY.**

### Próxima secuencia
1. Cerrar freshness/last-success con decisión de producto y pruebas PostgreSQL de fallos y concurrencia.
2. Obtener fixture oficial BCV y circular/calendario oficial SUDEBAN verificables; mantener bloqueos si la fuente no es accesible.
3. Revisar permisos y runtime identity de Worker; no activar Cron.
4. Validar legal/contablemente la política cambiaria y el contrato comercial checkout.
5. Solo después, sincronizar ramas de forma no destructiva, revisar PRs y obtener la aprobación requerida.

## Revalidación de continuidad — 2026-11-08 UTC

Fuente autoritativa y detalle técnico: `docs/CURRENT_STATE.md`. Main observado: `594382f6f191f2ea0b55d913683841e51c210e5d`; post-merge 13/13 check-runs y 11/11 workflow runs push SUCCESS.

- #269: HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 27 ahead / 3 behind main, mergeable=true; 16/16 check-runs y 14/14 workflow runs SUCCESS exact-HEAD. Sigue Draft por contrato comercial checkout y decisión USD-only/BCV.
- #255: HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 54 ahead / 3 behind main, mergeable=true; 15/15 check-runs y 13/13 workflow runs SUCCESS exact-HEAD. Sigue Draft por gates P1 BCV.
- #286: snapshot previo al commit actual `3666bc1043733a21f880ca5da68a6be45e59e261`, 14/14 checks y 12/12 workflows SUCCESS, mergeable=true, sin reviews formales ni threads. El commit documental de esta rama cambia el HEAD; consultar nuevo SHA y revalidar CI exact-HEAD.

## Próxima secuencia
1. Validar el nuevo HEAD y CI de #286; no reutilizar resultados del SHA anterior.
2. Mantener #269 Draft hasta que se aprueben contrato checkout y decisión BCV USD-only.
3. Mantener #255 Draft hasta resolver anomalías/freshness, observabilidad, fixture oficial y feriados.
4. Continuar pruebas PostgreSQL desechables y auditoría técnica; no ejecutar más escrituras Neon.

No pedir terminal, CLI, capturas ni TinyFish salvo necesidad real demostrada. No tocar Neon main, datos reales, secretos, Cloudflare manual, DNS, billing ni despliegues.

# Handoff operativo — BTF14/Micro-app — 2026-11-08 UTC

**Punto de partida verificado:** `main` está en `594382f6f191f2ea0b55d913683841e51c210e5d`, merge SHA de #285 y último commit observado en GitHub. La sección autoritativa y detallada del estado está en `docs/CURRENT_STATE.md`; no duplicarla aquí.

## Estado vivo
- **#286 — documentación:** OPEN/Draft, docs-only; HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 17 ahead / 0 behind de main; GitHub `mergeable=true`, `mergeable_state=clean`. En el SHA exacto: 14/14 check-runs y 10/10 workflow runs SUCCESS; los seis checks requeridos de `main` están SUCCESS. `main` aparece protegida; el resumen expone los seis checks, pero el endpoint de reglas detalladas devuelve 403. Sin reviews formales ni threads inline. Mantener Draft; checks verdes no equivalen a aprobación independiente. El commit de actualización documental posterior cambia el HEAD: consultar GitHub y revalidar exact-HEAD antes de decidir.
- **#233:** CLOSED como superseded por #269, no merged. Auditoría semántica: 18/18 paths preservados/evolucionados; 5 idénticos y 13 evolucionados. Conservar la rama y sus 83 commits históricos.
- **#269 — checkout + ledger:** OPEN/Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; frente a main 26 ahead / 3 behind. En el SHA exacto se observaron 11/11 workflow runs pull_request SUCCESS. Mantener Draft por contrato comercial checkout y dependencia BCV para ventas USD-only aún sin decisión.
- **#255 — BCV:** OPEN/Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; frente a main 54 ahead / 3 behind. En el SHA exacto se observaron 10/10 workflow runs pull_request SUCCESS. Mantener Draft por anomalías/freshness, last-attempt/last-success y alertas, fixture HTML oficial y calendario de feriados.
- **Neon:** rehearsal #42507066215 SUCCESS en `microapp_rehearsal`, migraciones 0001–0019. No repetir escrituras ni migraciones remotas.

## Próxima secuencia
1. #286 ya tiene mergeability `clean` y sus seis checks requeridos pasan en el HEAD observado; no fusionar mientras siga Draft y sin review formal independiente. Si se modifica, repetir validación exact-HEAD.
2. Revisar el solapamiento documental antes de sincronizar #269 y #255 con main; usar merges no destructivos, nunca force-push, y ejecutar CI en cada HEAD nuevo.
3. Mantener ambas PR Draft hasta cerrar sus gates de producto/operación.
4. Continuar validaciones en PostgreSQL desechable. Producción sigue **NOT READY**.

## Límites
No tocar Neon main, datos reales, secretos, Cloudflare manual, DNS, billing ni despliegues. No repetir Neon bootstrap-and-migrate. No reutilizar CI de SHAs anteriores.

---

## Corrección posterior a PR #284 — 2026-11-08 UTC

La sección inmediatamente inferior documenta correctamente la punta que existía **antes** de integrar #284 (`d35946a88ab5c8361307b4503dd7c8a879e90f8f`), pero ya no es la punta actual tras ese merge. PR #284 está MERGED por squash en `b752d69622832e2b4cf341bf695997da4c2612fb`; ese SHA es la base de esta corrección documental, no debe reutilizarse como punta posterior si esta PR también se integra. Consultar GitHub para obtener el nuevo merge SHA.

### Estado de PRs revalidado después de #284
- **#269:** OPEN/Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; base registrada todavía `9c6b30281ed59726e532da840568fc9e80b528f7`. Comparada con main `b752d696...`: 26 ahead / 2 behind, diverged; GitHub reporta `mergeable=false`. No fusionar ni reutilizar resultados CI como si validaran una base actualizada.
- **#255:** OPEN/Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; base registrada todavía `9c6b30281ed59726e532da840568fc9e80b528f7`. Comparada con main `b752d696...`: 54 ahead / 2 behind, diverged; GitHub reporta `mergeable=false`. No fusionar ni activar BCV.
- **#284:** MERGED por squash en `b752d69622832e2b4cf341bf695997da4c2612fb`. Su HEAD exacto `764097ffe454f9551cf70b22d337c0bad1d44724` terminó con 14/14 check-runs SUCCESS y 12/12 workflow runs SUCCESS (10 pull_request + 2 push). La comprobación Workers Build y Pages fue de preview/check de PR; no representa autorización de despliegue productivo.
- **Post-merge de #284:** en el merge SHA `b752d696...`, al último sondeo había 9/11 check-runs SUCCESS y 8/9 workflow runs SUCCESS; `verify` y Workers Build seguían IN_PROGRESS, y CI push seguía IN_PROGRESS. No declarar el post-merge completo hasta que terminen.
- La PR #269 y #255 deben sincronizarse con main mediante merge no destructivo y ejecutar CI de nuevo en sus nuevos HEAD exactos antes de evaluar cualquier integración. No force-push.

### Reglas
Los SHA anteriores describen un snapshot temporal de la consulta del 2026-11-08; la punta de main cambia al integrar PRs. Esta sección es la corrección más reciente y prevalece sobre snapshots inferiores. Mantener #269/#255 Draft por sus gates de producto/BCV, aunque los checks históricos estuvieran verdes.

---

## Corrección autoritativa de punta y reconciliación — 2026-11-08 UTC

**Punta de `main` verificada en GitHub:** `d35946a88ab5c8361307b4503dd7c8a879e90f8f`. Es el commit más reciente observado en la consulta de commits del repositorio. Integra PR #283 por squash; #283 reconcilió documentación después de #280/#282 y de la recuperación checkout-ledger. Por tanto, las referencias que siguen en snapshots anteriores a `9c6b30281ed59726e532da840568fc9e80b528f7` son históricas, no la punta actual.

### Correcciones de estado que prevalecen sobre los snapshots inferiores
- PR #280 MERGED en `aa2804a0a6e7879f684b3baeb60646e50f1d6419`; PR #282 MERGED en `9c6b30281ed59726e532da840568fc9e80b528f7`; PR #283 MERGED y su commit resultante es la punta indicada arriba.
- PR #258 y #262 están CLOSED como superseded, no merged. No presentarlas como abiertas ni como trabajo perdido: su contenido fue comparado y preservado/evolucionado en #269. No borrar ramas ni commits históricos.
- PR #233 continúa OPEN/Draft como fuente histórica. El cuerpo histórico del PR todavía contiene referencias antiguas a #258/#262 como abiertas y a su antigua función de recuperación; esas referencias no describen el estado vivo. No cerrar #233 hasta completar la revisión semántica de sus 18 paths/83 commits y demostrar que no queda comportamiento único sin preservar.
- PR #193 continúa fuera de alcance de esta reconciliación; mantenerla intacta.
- #269 checkout+ledger y #255 BCV siguen OPEN/Draft según la última consulta de PRs disponible. Los SHA/checks descritos en sus cuerpos son evidencia histórica de esos SHA; antes de una decisión de integración, consultar en vivo el HEAD/base, comparación, checks exactos, reviews y threads. No reutilizar CI de SHA anteriores.
- #269 no debe fusionarse mientras permanezcan sin resolver la aprobación del contrato comercial checkout y la decisión de si ventas USD-only requieren tasa BCV. #255 no debe integrarse/activarse en producción mientras sigan abiertos los gates P1 de anomalías/freshness, persistencia de último intento/éxito y alerta, fixture oficial BCV y calendario de feriados.
- El intento de leer branch protection devolvió HTTP 403 al conector. No afirmar que la configuración de protección fue verificada; distinguir siempre workflow runs, check-runs, status contexts y reviews formales.

### Neon y límites
El ensayo autorizado #42507066215 completó bootstrap-and-migrate en la base aislada `microapp_rehearsal`, con migraciones 0001–0019, assertions 0017–0019 y comprobaciones de ownership/grants. No repetir escrituras ni migraciones remotas. Esto no certifica el Worker productivo ni autoriza cambios en Neon main, `neondb`, secretos, Cloudflare, DNS, billing o despliegues. Producción permanece **NOT READY**.

**Regla de continuidad:** este bloque prevalece sobre cualquier snapshot contradictorio inferior. Los bloques antiguos se conservan como historial append-only; no reescribirlos como si hubieran sido el estado actual. Consultar GitHub para la punta viva antes de cada decisión y actualizar este encabezado cuando cambie main.

---

## Estado autoritativo — 2026-11-08 UTC (posterior a PR #280/#282 y recuperación checkout-ledger)

**Main vivo:** 9c6b30281ed59726e532da840568fc9e80b528f7. PR #280 integrada por squash en aa2804a0a6e7879f684b3baeb60646e50f1d6419; PR #282 integrada en 9c6b30281ed59726e532da840568fc9e80b528f7. La auditoría documental de #280 ya está en main. Consultar la punta viva antes de cualquier operación.

### Estado vivo de PR
- **#269 checkout + inventory ledger projection:** OPEN/Draft, base main 9c6b30281ed59726e532da840568fc9e80b528f7, HEAD 8f05befb7ac1a46d68850b9f89f89edc8cd46283, 26 ahead / 0 behind, mergeable=true. En ese HEAD exacto: 16/16 check-runs y 14/14 workflow runs SUCCESS. Incluye verify, Chromium, JS/TS, postgres-migration, migration-runner, Trivy, secret-history, ODD, Playwright, Semgrep, backup restore y builds Pages/Workers. Reviews: tres COMMENTED, cero APPROVE; el hilo inline sobre sucursal inactiva está RESOLVED. Mantener Draft: sigue pendiente aprobación explícita del contrato comercial checkout y decisión sobre dependencia BCV en ventas USD-only.
- **#255 BCV:** OPEN/Draft, base main 9c6b30281ed59726e532da840568fc9e80b528f7, HEAD 7e43d7fd1519889605174da5818190bb84685059, 54 ahead / 0 behind, mergeable=true. En ese HEAD exacto: 15/15 check-runs y 13/13 workflows SUCCESS. Mantener Draft por gates operativos P1: política de anomalías, last-attempt/last-success persistente y alerta externa, freshness real, fixture HTML oficial BCV y calendario oficial de feriados bancarios.
- **#258 checkout** y **#262 inventory ledger projection:** cerradas como superseded, no merged. Su contenido único fue comparado por paths/blobs y preservado/evolucionado en #269. No borrar sus ramas ni commits históricos.
- **#233:** OPEN/Draft histórica; no cerrar hasta comparar todo su contenido único contra el conjunto integrado. **#193:** OPEN; mantener sin cambios.
- #280 y #282: MERGED. No presentar los checks de una PR como aprobación humana independiente.

### Neon rehearsal y alcance real
Run #42507066215 SUCCESS, operación bootstrap-and-migrate, fuente inmutable 6227a3a8497f6be94d675b64da5da61530c200fc, destino aislado microapp_rehearsal / br-curly-poetry-b7dxsddm. 0001–0019 aplicadas; 19 registros applied; assertions 0017–0019 y ownership/grants verificados. Los seis archivos de migración 0017–0019 y assertions tienen blobs idénticos entre el source ensayado y el HEAD actual #269. No repetir bootstrap-and-migrate ni realizar escrituras Neon adicionales.
El ensayo verifica el bundle SQL y roles en la base aislada; no prueba el comportamiento HTTP del Worker conectado a Neon ni la identidad real del DATABASE_URL productivo. CI ejecuta pruebas PostgreSQL desechables con login microapp_runtime real. No tocar Neon main, parent clone neondb, datos reales, secretos, Cloudflare productivo, DNS, billing o despliegues.

### Revisión de seguridad y cambios consolidados
- Migration 0018 protege allocation_position y la reconciliación diferida por pago; revoca DELETE/TRUNCATE sobre payments a PUBLIC/runtime y las assertions verifican esos privilegios.
- Migration 0019 convierte el ledger append-only en única fuente runtime de cambios de stock; runtime no tiene INSERT/UPDATE/DELETE/TRUNCATE sobre inventory_balances. El movimiento vuelve a validar y estabilizar branches.is_active con FOR SHARE NOWAIT; hay regresión PostgreSQL para sucursal desactivada.
- #269 pasó CI exact-HEAD después de estas correcciones. El resultado de CI no elimina el gate de contrato comercial ni certifica producción.
- El conector no pudo leer la configuración de branch protection: endpoint devolvió HTTP 403 Resource not accessible by integration. Por ello no afirmar una lectura nueva de la configuración; los check-runs observados sí están verdes.

### Bloqueos de producto / BCV
- Checkout: no cambiar por inferencia el contrato de una moneda de liquidación por venta, liquidación exacta, sin parciales/sobrepagos/cambio. El propietario aún no ha aprobado explícitamente ese contrato.
- Checkout exige actualmente una tasa BCV válida incluso para ventas USD-only; decidir si es requisito comercial o dependencia innecesaria antes de modificar.
- BCV: latest API/checkout usan effective_date + validation_status, no antigüedad de fetched_at. La persistencia unchanged no actualiza fetched_at; no representa last-success. Un Cron fallido o corrección tardía de BCV puede dejar una tasa antigua marcada current.
- Sin política aprobada de anomalías/freshness, registro persistente de último intento/éxito y alerta, fixture HTML real y calendario oficial de feriados, no activar Cron ni declarar conversión VES lista.
- **Producción: NOT READY.** No hubo smoke test comercial autenticado en Worker productivo, validación de identidad efectiva del Worker, ni despliegue productivo.

### Próximo orden de trabajo
1. Mantener #269 Draft hasta resolver contrato comercial checkout y dependencia BCV USD-only; no inventar decisiones.
2. Cerrar gates P1 de #255 con política aprobada y observabilidad comprobable; no activar Cron en producción.
3. Revisar #233 para determinar si queda contenido histórico único fuera de #269; no cerrar por antigüedad.
4. Continuar pruebas aisladas de checkout/pagos/idempotencia/rollback, inventario/concurrencia y runtime role; documentar evidencia.
5. Mantener main/Neon productivo intactos y actualizar este estado cuando cambie el HEAD o una PR.

---

# Handoff operativo — BTF14/Micro-app — 2026-11-08 UTC

**Último main verificado antes de este checkpoint:** `e6f0c6021d82cfffce12f4c1d5283f657dc74c64`, merge SHA de PR #281. PR #280 también está integrada (merge SHA `aa2804a0a6e7879f684b3baeb60646e50f1d6419`). La punta de `main` es dinámica: antes de cualquier decisión, consultar GitHub directamente; no interpretar este SHA histórico como garantía de la punta actual después de este checkpoint.

**Validación post-merge de PR #281:** 9/9 workflow runs SUCCESS y 11/11 check-runs SUCCESS en `e6f0c6021d82cfffce12f4c1d5283f657dc74c64`, incluidos CI, Playwright, PostgreSQL migration runner, database migration validation, SAST, secret-history, Pages y Workers Builds. Esto confirma CI/builds automáticos; no demuestra tráfico productivo ni smoke test comercial autenticado. **Producción permanece NOT READY.**

**Neon rehearsal:** run [#42507066215](https://github.com/BTF14/Micro-app/actions/runs/42507066215) SUCCESS, `bootstrap-and-migrate`, fuente inmutable `6227a3a8497f6be94d675b64da5da61530c200fc`, destino aislado `microapp_rehearsal` / branch `br-curly-poetry-b7dxsddm`. Migraciones 0001–0019, 19 registros `applied`, fingerprint 0002, assertions 0017–0019 y ownership/grants de roles verificados. No se tocó Neon main, la parent clone `neondb`, secretos, DNS, billing ni datos productivos. No repetir escrituras ni `bootstrap-and-migrate`.

## PRs abiertas — última consulta GitHub

- **#269 checkout + ledger:** OPEN/Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 24 commits ahead / 4 behind main; diverged y `mergeable=false`. En ese HEAD hay 5 check-runs SUCCESS (postgres-migration, Trivy, secret-history, Pages y Workers) y 3 workflows de evento push SUCCESS. No hay workflows de evento `pull_request` para ese SHA; faltan los contextos requeridos `verify`, `Chromium authentication smoke tests` y `JavaScript and TypeScript static analysis`. No reutilizar el 16/16 histórico de source SHA 6227 ni de otros SHA. Reviews existentes son COMMENTED, no APPROVE; el único hilo inline está resuelto. **Mantener Draft:** el contrato comercial del checkout (una moneda por venta, liquidación exacta, sin parciales/sobrepagos/cambio) sigue pendiente de aprobación del propietario.
  - El rehearsal usó source `6227a3a8497f6be94d675b64da5da61530c200fc`. Los cinco commits posteriores solo tocan workflow/documentación/ODD; las migraciones 0017–0019 y los archivos `sales-checkout.ts` / `inventory-counts.ts` consultados conservan los mismos blobs. El ensayo valida ese bundle SQL en DB aislada, no el comportamiento funcional del Worker sobre Neon.
  - El ODD `SALES_CHECKOUT_MODEL.md` contiene snapshots antiguos: migration 0018 sí añade `allocation_position` y validación SQL diferida por pago, por lo que la antigua brecha de ordinal debe marcarse resuelta. También debe actualizarse el texto que dice que el ensayo Neon está bloqueado.
  - Riesgo BCV compartido con #255: el checkout y el trigger 0017 confían en `effective_date` + `validation_status`, no en antigüedad de `fetched_at`. Una tasa futura podría seguir aceptándose si falla el Cron o BCV la corrige después. Definir política con el propietario; no inventar umbral. Confirmar además si una venta USD-only debe depender de disponibilidad BCV.
- **#255 BCV:** OPEN/Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 53 ahead / 11 behind main; diverged. Los 10 workflows SUCCESS corresponden a ese HEAD anterior a sincronización. P1 pendientes: política de anomalías; freshness de `fetched_at`; falta de last-attempt/last-success y alerta externa; fixture real HTML BCV; calendario de feriados. El Cron falla/re-lanza y registra código sanitizado, pero eso no sustituye alerta persistente.
- **#258 checkout:** OPEN/Ready; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 35 ahead / 42 behind main; diverged, `mergeable=false`. Mantener abierta mientras se verifica que #269 conserva todo su contenido único.
- **#262 ledger projection:** OPEN/Ready; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; apilada sobre #258; comparación contra main 107 ahead / 42 behind. No fusionar independientemente de su base.
- **#233:** OPEN/Draft histórica; conservar hasta demostrar que todo su contenido único está preservado. **#193:** OPEN; no modificar.

## Próxima secuencia

1. Sincronizar #269 con main mediante merge commit no destructivo, sin force-push; conservar código y aplicar los documentos/workflow actuales de main.
2. Actualizar ODD y modelo de checkout para reflejar Neon rehearsal completado, migration 0018 y riesgos BCV; revalidar los seis contextos requeridos en el HEAD exacto.
3. Mantener #269 Draft hasta CI exact-HEAD completo y aprobación explícita del contrato comercial; no inventar una decisión de pagos.
4. Sincronizar #255 por separado; revisar fecha efectiva BCV, freshness, fallos del proveedor, observabilidad y Cron. Mantener Draft hasta cerrar P1.
5. Mantener #258/#262 sin fusionar ni cerrar hasta verificar contenido único y dependencias.
6. Validar runtime, permisos, checkout, pagos, idempotencia y rollback en PostgreSQL desechable con login runtime real. No repetir escrituras remotas Neon.

---
## Estado vivo — corrección Neon pinned rehearsal integrada (2026-11-08 UTC)

- Main protegido: `209e3fe9f99c96a07546bb87c04b90755257d918`. PR [#278](https://github.com/BTF14/Micro-app/pull/278) fusionada por squash; HEAD revisado `b444344543a2edafaa70cf68f8450cade73c9fc4`; merge SHA indicado.
- Causa de Neon rehearsal #2: el workflow comparaba SOURCE_SHA `6227a3a8497f6be94d675b64da5da61530c200fc` contra el tip mutable de la rama, ya avanzado a `a750d1868f0ad4ae78b3de197d160d376af688ab`. Falló antes de extraer migraciones y antes de conectarse a Neon.
- Corrección integrada: el workflow hace fetch del SHA inmutable directamente y valida FETCH_HEAD exacto. Cambio limitado a `.github/workflows/neon-pinned-migration-rehearsal.yml`.
- Evidencia PR #278: 9/9 workflow runs SUCCESS en HEAD exacto; main base coincidía, cero commits de divergencia; branch protection activa con seis contextos requeridos. Revisión técnica manual completada; cero reviews formales/hilos, sin presentarla como aprobación humana independiente.
- Verificación manual posterior (log recibido; inicio 2026-11-08 17:21:02 UTC): `verify-empty` en `main` alcanzó `EMPTY_REHEARSAL_TARGET_VERIFIED`. Fetch exacto de SOURCE_SHA exitoso; cadena 0001–0019 validada; conexión directa a `microapp_rehearsal`; identidad de database/login/session/branch/project y restricciones de roles validadas; target vacío confirmado.
- El `verify-empty` manual ya fue ejecutado y validado por su log. No queda pendiente otra acción manual para este gate.
- Neon: hubo conexión de solo lectura a `microapp_rehearsal` y consultas SELECT de identidad/roles/estado vacío. No hubo DDL/DML ni migraciones. No tocar DB `neondb` parent-data clone ni Neon main. Producción sigue NOT READY.

---

## Estado vigente — 2026-11-08 (posterior a PR #275)

**Main:** 11ca2b49bfa650066a708d2423cc73cea6c99e2d (protegida). PR #275 se fusionó por squash en este SHA; PR #274 quedó cerrada como supersedida. #275 añadió el workflow manual `.github/workflows/neon-pinned-migration-rehearsal.yml` y el allowlist Gitleaks de un único fingerprint falso positivo. Ninguna migración Neon se ejecutó.

### Estado de integración vivo
- **#269 checkout + ledger:** Open/Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 15 ahead / 3 behind main; mergeable=false; 11/11 workflows SUCCESS en su HEAD. Mantener Draft: decisión comercial y rehearsal 0017–0019 pendientes.
- **#255 BCV:** Open/Ready; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 53 ahead / 5 behind main; mergeable=false; 10/10 workflows SUCCESS en su HEAD. Persisten gates P1: política de anomalías, estado persistente/alerta y fixture HTML real BCV.
- **#258 checkout:** Open/Ready; 35 ahead / 36 behind main; mergeable=false. #262 ledger: Open/Ready, 107 ahead / 36 behind main, apilada sobre #258. #269 conserva el contenido consolidado de ambas; mantener abiertas hasta confirmar integración en main.
- **#233:** Open/Draft histórica, no fusionar por antigüedad. **#193:** Open; no modificar.
- PR abiertas actuales: #269, #262, #258, #255, #233 y #193 (6).

### Neon rehearsal
- Proyecto `ID_PROYECTO_NEON_REDACTADO`; branch rehearsal `br-curly-poetry-b7dxsddm`; database segura objetivo `microapp_rehearsal`; rol `microapp_migrator`.
- El run anterior #42479603848 del workflow antiguo `neon-rehearsal-migrations.yml`, tras la rotación del secreto, finalizó SUCCESS: conexión directa, secreto enmascarado/no vacío, identidad esperada y baseline 0002 verificado; pasos de escritura SKIPPED.
- SELECT independiente posterior confirmó en `microapp_rehearsal`: current_database/rol/branch/project exactos; schemas solo pg_catalog, information_schema, pg_toast y public; 0 relaciones públicas, 0 funciones públicas y sin ledger. No se modificó la DB.
- El workflow fijado ya se ejecutó manualmente desde `main` en `verify-empty`: el log confirmó descarga exacta del SHA, migraciones 0001–0019, conexión a `microapp_rehearsal`, identidad/roles esperados y target vacío. No se aplicaron migraciones ni escrituras.
- Nunca usar la DB `neondb` de la rama rehearsal: es parent-data clone con filas heredadas. Neon main/producción fuera de alcance.

### Verificación post-merge #275
- GitHub Actions en merge SHA: 9/9 workflow runs SUCCESS; required contexts `verify`, `postgres-migration`, `Chromium authentication smoke tests`, `JavaScript and TypeScript static analysis`, `Scan tracked files and reachable Git history` y `Trivy filesystem and configuration scan` en SUCCESS.
- Cloudflare Pages y Workers Builds check-runs terminaron SUCCESS en el merge SHA. No se ejecutó smoke test HTTP autenticado contra endpoints productivos; por ello no se declara producción validada.
- Producción: **NOT READY**. No DDL/DML remoto, no migraciones, no cambios de Neon main, secretos de producción, DNS o billing.

## Estado reconciliado — 2026-11-08 (snapshot posterior a CI de PR #274)

**Fuente de verdad:** GitHub API y consultas SELECT de Neon. Snapshot de código/main: 37e8c40d5bacfb71133942d774c3f87d71d61b9e; último commit documental integrado #272: 33016a2d206c7b8cfc60e53e34a56a26651141d7. La actualización documental y el workflow de ensayo fijado se integran conjuntamente en PR #274.

### Main y PR abiertas
- **#270:** merged en 37e8c40d5bacfb71133942d774c3f87d71d61b9e; corrección de dos líneas de quoting en el resumen Neon. 9 workflow runs SUCCESS exact-HEAD.
- **#272:** merged en 33016a2d206c7b8cfc60e53e34a56a26651141d7; documentación, 10/10 workflow runs SUCCESS exact-HEAD. #271 cerrada como supersedida, sin pérdida de contenido.
- **#269 checkout + ledger:** Open/Draft; HEAD bc3939510e132e6f77c751514ff1b7dca58cdd4d; 13 ahead / 2 behind main; mergeability fluctuó entre consultas; 11/11 workflow runs SUCCESS exact-HEAD. Reviews COMMENTED (no APPROVE). Cambio adicional en 0018: revoca DELETE/TRUNCATE de payments para PUBLIC y microapp_runtime y añade assertions; checkout runtime no expone operación DELETE. Mantener Draft: decisión comercial y ensayo 0017–0019 pendientes.
- **#255 BCV:** Open/Ready; HEAD a19a5c61f3f9e878d531ef1150f9c1aa033d6cc7; 48 ahead / 4 behind; mergeable=true; 10/10 workflow runs SUCCESS exact-HEAD. Review COMMENTED ID 5818042583, no APPROVE. BCV_SYNC_COMPLETED registra outcome; BCV_SYNC_FAILED registra solo código permitido y relanza error genérico para que Cloudflare marque el Cron como fallido. Persisten P1: política de anomalías de tasa y estado persistente/alerta externa; fixture del HTML real BCV pendiente. No integrar.
- **Otras PR abiertas:** #258 Open/Ready/mergeable=false y #262 Open/Ready/mergeable=true (apilada sobre #258). Comparación de archivos: #269 incluye las migraciones 0017 y 0019 y sus assertions; 0019, inventory-counts.ts, inventory-locks.ts y sus tests son idénticos a #262; #269 mejora el lock de checkout pasando branchId y endurece 0018. #269 es el reemplazo consolidado candidato. Comentarios de trazabilidad en #258 y #262; mantenerlas abiertas hasta que #269 se integre y se verifique en main. #233 Open/Draft histórica; #193 Open/Ready. **No modificar #193.**
- PR #275 (branch fix/neon-pinned-rehearsal-clean-history-20261108) reemplaza el intento #274, cuyo secret-history scan detectó un falso positivo por una frase `GitHub API:` seguida de un SHA de commit en STATE_JOURNAL; el contenido se preservó desde main sin ese contexto. El HEAD/checks exactos deben leerse en GitHub vivo. Workflow manual main-only; default verify-empty read-only; no dispatch ni migración ejecutados aún.

### Neon: distinción entre copia de main y base vacía
- Proyecto ID_PROYECTO_NEON_REDACTADO; branch rehearsal-baseline-20261107, ID br-curly-poetry-b7dxsddm.
- Esta rama tiene como padre la rama primaria/default main (br-summer-math-b7297a60) y init_source=parent-data. La DB original neondb contiene filas heredadas: app_users 1, auth_allowlist 1, auth_bootstrap 1, auth_sessions 6, organization_members 1, organizations 1; demás tablas 0. No se inspeccionó contenido. Tratar esos registros como potencialmente reales. **No ejecutar migraciones ni DDL/DML sobre esa DB.**
- Se creó una base nueva y vacía microapp_rehearsal (database ID 1333740), owner microapp_migrator, dentro de la misma branch no-primary. get_database_tables devolvió cero tablas; SELECT confirmó current_database/user/session_user y branch/project exactos.
- En microapp_rehearsal, migrator tiene CONNECT, public USAGE/CREATE; runtime tiene CONNECT y public USAGE, sin CREATE. Los atributos globales de ambos roles son restrictivos y las membresías cumplen el preflight.
- No se ha ejecutado ninguna migración en microapp_rehearsal; sigue vacía.

### GitHub Actions — secreto y verify
- El propietario confirmó que actualizó NEON_REHEARSAL_DATABASE_URL.
- Se reintentó el run #42479603848 en operación verify. SUCCESS: secreto presente y enmascarado; conexión directa; identidad exacta neondb|microapp_migrator|microapp_migrator|br-curly-poetry-b7dxsddm|ID_PROYECTO_NEON_REDACTADO; BASELINE_VERIFIED 294 facts. Pasos de adopción/migración quedaron SKIPPED. Run: https://github.com/BTF14/Micro-app/actions/runs/42479603848.
- Ese rerun conservó SHA/ref originales y ejecutó el resumen antiguo, que emitió tres command not found inocuos; #270 corrigió el resumen en main. No se afirma que el rerun probara el summary nuevo.
- La comparación de fingerprint 294/294 se realizó sobre la DB original neondb, que es copia de main; fue estrictamente SELECT y no cambió datos.

### Alcance de migraciones y próximo diseño
- Main contiene migraciones hasta 0016. Los archivos 0017, 0018 y 0019 solo existen en la rama #269 (bc3939510e132e6f77c751514ff1b7dca58cdd4d).
- El workflow actual adopt-and-migrate desde main solo vería hasta 0016 y está pensado para adoptar un schema baseline existente. No usarlo para probar 0017–0019.
- scripts/db/migrate.sh admite MIGRATIONS_DIR; sobre una DB vacía puede ejecutar 0001–0019 con ledger/checksums. El runner no ejecuta por sí solo los archivos .assertions.sql ni .deferred_failure.sql; un workflow de rehearsal debe ejecutarlos explícitamente después de aplicar, con expectativas de rollback/fallo verificadas.
- Próximo diseño: workflow manual desde main, source SHA fijado a #269 revisado, solo extraer SQL migrations/assertions del SHA (no ejecutar scripts shell de la rama), usar runner de main y apuntar exclusivamente a microapp_rehearsal. Derivar el nombre de DB en memoria desde el secreto sin imprimirlo. Operación de escritura con confirmación exacta separada. **No ejecutar hasta aprobación explícita.**

### Dictamen
**Producción: NOT READY.** No se tocó Neon main ni la DB original neondb; no hubo DDL/DML sobre datos heredados, cambios de secretos, Worker productivo, Cloudflare, DNS, billing ni despliegues manuales.
---

## Estado operativo actualizado — 2026-11-08 UTC (posterior a PR #264)

**GitHub main:** `c46ed6f3e57a12bf92a7f0718435dfff8096b540`. PR #264 se fusionó en `c46ed6f3e57a12bf92a7f0718435dfff8096b540`; su workflow `.github/workflows/neon-rehearsal-migrations.yml` ya existe en main. En el HEAD de PR #264 los checks finalizaron correctamente (15 check-runs SUCCESS; el recuento API posterior incluyó 16 por checks duplicados). El workflow es manual; no hay evidencia de ejecución del workflow de Neon ni de migraciones remotas.

| PR | HEAD | Base declarada / SHA que GitHub reporta | Estado vivo | Checks exact-HEAD |
|---|---|---|---|---:|
| #255 BCV | `f49fb402f9bd5a40591970c9efe3665a5e212ebb` | `main` / `8c13da8b2d55d0a45490b19499b1b7c53e0ec966` (base anterior a #261/#264) | Ready, mergeable clean | 15/15 SUCCESS |
| #258 checkout | `8935842cab6a7e2b8a6c0aa078e9b3e77866e48c` | `main` / `0a9e2f7c0d8b4d68b1efe6b372c10c107b160d67` | Ready, mergeable dirty | 16/16 SUCCESS |
| #262 ledger | `19103c000b354da85c1a478867a6a18e2ec25cd7` | `feat/sales-checkout-recovered-main-20261108` / `df1ba996babb859a83da09d72cdec63a69b3965c` | Ready, mergeable clean, pero stacked sobre #258 antiguo | 8/8 SUCCESS |
| #233 histórico | `07a13c7eb68e0e933f93f35a1ecd9a22f19bf2d0` | rama histórica | Draft | 9/9 SUCCESS histórico |
| #193 inventario Fase B | `ac57ab4f3415f82279b8a49c0befe09f8e3aec68` | `main` | Open; mantener intacta | 12/12 SUCCESS histórico |
| #265 reconciliación documental | `075e3b7141149cd4423dc78ca8fbe3e9ed0b58bd` | `main` / `c46ed6f...` | Open, mergeable; checks todavía ejecutándose | Exact-HEAD pendiente |

PR #266 fue creado solo para diagnosticar la sincronización de #258; GitHub reportó `mergeable=false` y se cerró sin fusionar. El solapamiento incluye nueve archivos sensibles (workflows CI/migration, `index.ts` y documentación de estado). No se actualizó ni forzó la rama de #258.

La comparación viva de la rama de #258 contra main es **diverged: 35 commits ahead / 31 behind**, merge-base `0a9e2f7c0d8b4d68b1efe6b372c10c107b160d67`. No basta con decir “29 detrás”. No actualizar ni forzar la rama a ciegas: primero reconciliar el conjunto de commits y conflictos. Los checks verdes citados pertenecen a los HEAD exactos arriba, no validan una futura sincronización.

### Runner de Neon y límites de credenciales

- PR #264 ya está integrada en main. El workflow solo admite `workflow_dispatch` desde `main`, modo predeterminado `verify`, conexión directa/no pooler y comprobación exacta de database/login/branch/project antes de cualquier operación.
- Requiere el secreto de Actions `NEON_REHEARSAL_DATABASE_URL`. El conector GitHub disponible no permite consultar la API de secretos; por tanto **no se afirma si el secreto ya existe**. Tampoco hay evidencia de que el workflow se haya ejecutado.
- Neon rehearsal `br-curly-poetry-b7dxsddm`: fingerprint 294/294 igual al baseline 0002; 15 tablas y 2 secuencias bajo `microapp_migrator`; sin ledger; no se aplicaron 0003–0016. No se ejecutó baseline adoption ni migration runner.
- Neon main `br-summer-math-b7297a60`: consulta solo de metadatos confirmó que no existen roles `microapp_runtime`/`microapp_migrator`, `schema_migrations`, `auth_bootstrap_attempts`, `branches`, `warehouses` ni `inventory_balances`; sí existe `auth_rate_limits`; `exchange_rates.rate` es `NUMERIC(14,6)`. El esquema sigue desfasado respecto del código.
- El Cron de retención #251 está configurado en main, pero deployment y ejecución real no están verificados. Si está activo contra el esquema de Neon main observado, la segunda DELETE falla por falta de `auth_bootstrap_attempts`; la primera puede haber confirmado por separado.
- Ninguna escritura en Neon main, secreto de producción, Worker `DATABASE_URL`, Cloudflare manual, DNS o billing.

### Siguiente secuencia segura

1. Determinar si el secreto de rehearsal existe mediante el panel de GitHub Actions; no pegar su valor en chat. Si falta, crearlo como secreto de repositorio con conexión directa `microapp_migrator` únicamente a la rama rehearsal.
2. Ejecutar primero el workflow #264 en modo `verify`; revisar el resultado exacto antes de decidir si autorizar `adopt-and-migrate`. No activar modo de escritura por inferencia.
3. Completar y validar todas las migraciones en rehearsal, incluido ledger/checksums, ownership, runtime grants, precisión BCV y grants/columnas de auth cleanup.
4. Verificar el principal real de Cloudflare Worker y estado del Cron con un canal autorizado; no asumirlo desde CI previews.
5. Reconciliar #255 con el main actual y ejecutar checks en HEAD actualizado. No fusionar solo porque hoy esté clean.
6. Reconstruir/sincronizar #258 sin force-push; revisar el diff completo y validar contrato comercial. #262 debe rebasarse/reconstruirse sobre el HEAD final de #258.
7. Mantener #193 intacta y #233 como histórica hasta confirmar que no conserva contenido único.

**Producción: NOT READY.** El único paso integrado aquí es el workflow de ensayo, no las migraciones ni el despliegue productivo. Single-maintainer: revisión técnica asistida, CI exact-SHA y autorización del propietario se registran por separado; nunca inventar una aprobación independiente.

---

## Estado operativo vivo — posterior a #261 y preparación del runner Neon — 2026-11-08

**main protegido:** `10ed02c6c6d30940ef2e2a75db009f6ea6859bd3`. #251 está fusionada en `8c13da8`; #261 documentación está fusionada en `10ed02c`. El inventario de este snapshot muestra seis PR abiertas:

| PR | HEAD conocido | Estado | Próximo paso |
|---|---|---|---|
| #255 BCV | `f49fb402f9bd5a40591970c9efe3665a5e212ebb` | Ready, 15/15 checks SUCCESS, mergeable clean | No integrar hasta validar baseline/migraciones/grants en Neon rehearsal y Worker/Cron identity. |
| #258 checkout | `8935842cab6a7e2b8a6c0aa078e9b3e77866e48c` | Ready, 16/16 checks SUCCESS, mergeable dirty, 29 commits detrás de main | Resolver conflicto/sincronizar; requiere aprobación funcional del contrato de pagos. |
| #262 ledger | `19103c000b354da85c1a478867a6a18e2ec25cd7` | Ready, 8/8 checks SUCCESS; apilada sobre un HEAD anterior de #258 | No integrar por separado; reconstruir base después de resolver #258. |
| #233 checkout histórico | `07a13c7eb68e0e933f93f35a1ecd9a22f19bf2d0` | Draft | No fusionar; conservar hasta verificar que #258 rescató todo lo único. |
| #193 inventario Fase B | `ac57ab4f3415f82279b8a49c0befe09f8e3aec68` | Open | Restricción expresa: no modificar. |
| #264 runner Neon rehearsal | Rama `security/neon-rehearsal-migration-runner-20261108` | PR nueva; CI exact-HEAD en ejecución | Completar CI y revisar el workflow; aún no está fusionada ni ejecutada. |

Los checks indicados pertenecen a los SHA históricos señalados; cada commit nuevo exige volver a validar el SHA exacto. Los previews Cloudflare no son pruebas de producción.

### Neon rehearsal y runner

- Rama: `rehearsal-baseline-20261107` / `br-curly-poetry-b7dxsddm`, proyecto `ID_PROYECTO_NEON_REDACTADO`.
- Huella de esquema: 294/294 hechos coinciden exactamente con baseline canónico 0002.
- 15 tablas y 2 secuencias existentes pertenecen a `microapp_migrator`; roles directos existen; no hay ledger de migraciones.
- `microapp_runtime` aún no tiene los grants de tabla posteriores a 0002; no se han aplicado migraciones 0003–0016.
- PR #264 prepara un workflow manual con destino fijo, login directo/no pooler, branch/project identity guard, modo verify predeterminado y confirmación separada para aplicar baseline+migraciones. Requiere el secreto nuevo `NEON_REHEARSAL_DATABASE_URL`; no se ha creado ni cambiado ningún secreto y el workflow no se ha ejecutado.
- No pegar migraciones en la herramienta SQL ni ejecutar DDL/DML manual. No tocar Neon main.

### Riesgo Cron #251

main contiene el Cron horario `17 * * * *` y el handler de retención ejecuta dos DELETE separados: `auth_rate_limits` y `auth_bootstrap_attempts`. El último snapshot de Neon main documentado y la rama rehearsal no contienen `auth_bootstrap_attempts`. Si el Worker con ese Cron ya fue desplegado contra ese esquema, el segundo DELETE fallará; la primera consulta puede haber confirmado por separado. El despliegue/ejecución real y los logs de Cloudflare no están verificados. No desactivar ni cambiar Cloudflare manualmente.

### Límites y siguiente secuencia

1. Terminar CI exact-HEAD y revisión del PR #264; fusionarlo solo si todos los gates pasan.
2. El propietario debe crear explícitamente `NEON_REHEARSAL_DATABASE_URL` con login directo/no pooler `microapp_migrator` para la rama de ensayo. Ejecutar primero `verify`; revisar resultado; después, solo con confirmación expresa en el workflow, `adopt-and-migrate`.
3. Validar ledger/checksums/ownership, precisión NUMERIC(18,8), grants de BCV y auth cleanup; probar login real de runtime con el conector Neon.
4. Mantener Neon main y secretos de producción fuera de alcance hasta autorizaciones separadas.
5. Resolver #255; luego sincronizar #258 y reestablecer #262 sobre su HEAD final.
6. Obtener aprobación funcional del propietario para una moneda de liquidación por venta, pago exacto completo, sin pagos parciales ni sobrepago.
7. Mantener #193 intacta; cerrar #233 solo cuando no quede contenido único.

**Producción: NOT READY.** La autorización permanente cubre merges elegibles y despliegue automático inherente; no autoriza Neon main, migraciones remotas, secretos, datos reales, Cloudflare manual, DNS ni billing. Single-maintainer: documentar revisión técnica asistida por IA, CI exact-SHA y autorización del propietario por separado; no fabricar una aprobación independiente.

\n## Estado GitHub verificado — 2026-11-08 ~09:20 UTC

**Fuente de verdad:** GitHub API. `main` protegido, HEAD `a8e726e811e5b44b1561982be3b064059f505722`. No se realizó ningún merge en esta sesión.

| PR | HEAD exacto | Base | Estado | Checks exact-HEAD |
|---|---|---|---|---:|
| #251 auth retention | `30ec0cedafbb8281c7b5ea56572581ddc022a180` | main (base snapshot `0a9e2f7...`) | Ready for review | 15/15 SUCCESS |
| #255 BCV | `f49fb402f9bd5a40591970c9efe3665a5e212ebb` | #251 | Ready for review | 15/15 SUCCESS |
| #258 atomic checkout | `8935842cab6a7e2b8a6c0aa078e9b3e77866e48c` | main (base snapshot `0a9e2f7...`) | Ready for review | 16/16 SUCCESS |
| #261 state docs | `dd50e49451febfc9ecf1f9ce850dc6a1d31d41e3` | main | Ready for review | 14/14 SUCCESS |
| #262 ledger projection | `c09bc06a2caa4b99728073bd4acb8063c6187299` | #258 | Ready for review | 8/8 SUCCESS |
| #193 Phase B scope | `ac57ab4f3415f82279b8a49c0befe09f8e3aec68` | main snapshot `705d3db...` | Open, not Draft | 12/12 SUCCESS |
| #233 historical checkout | `07a13c7eb68e0e933f93f35a1ecd9a22f19bf2d0` | historical docs branch | Draft | 9/9 SUCCESS |

**Formal reviews:** #251, #255, #258, #261 and #262 have zero formal reviews and zero unresolved review threads. Green CI is not approval.

### Ledger P1 — remediation verified
- #262 migration 0019 revokes runtime direct balance writes and projects ledger movements through SECURITY DEFINER triggers.
- Count movements require a matching confirmed count and line; confirmer must be active owner/admin/inventory, with active branch membership for inventory. Opening count requires an empty warehouse. Physical count movement rechecks expected on-hand quantity and balance_version under the warehouse mutex.
- Actor role/scope is revalidated at movement insertion with NOWAIT locks; sale movements must match a draft sale and exact sale line. Unsupported purchase/transfer/return/reversal movement types remain blocked.
- Exact HEAD #262 `c09bc06a2caa4b99728073bd4acb8063c6187299`: 8/8 SUCCESS, including actual `microapp_runtime` login smoke, unauthorized cashier rejection, stale snapshot rejection, PostgreSQL integration and backup/restore. P1 follow-up comment: https://github.com/BTF14/Micro-app/pull/262#issuecomment-6719627864.
- Residual: shared runtime role validates the claimed actor's role/scope but does not cryptographically bind `actor_user_id` to the HTTP session. Application `authorizeBranchOperation` remains mandatory. No new movement types until their source-document contracts exist.

### Integración ordenada
1. #251 → #255 (auth retention root, then official BCV ingestion).
2. #258 (checkout, including 0017 weekend effective date and 0018 payment allocation). After #255 merges, sync/reconcile #258 `index.ts` route registration and `wrangler.toml` Cron configuration, then rerun checks on its new HEAD.
3. #262 (after #258 merges, retarget its base to main and rerun exact-HEAD checks).
4. #261 documentation can be merged independently after formal review.
5. Keep #233 open until #255/#258 are integrated, then close as superseded based on its completed tree/migration audit. Do not modify #193 under the existing constraint; preserve its Phase B design document for separate review.

**Producción: NOT READY.** No Neon main, real data, secrets, production Worker, DNS, billing or manual deployment changed. Neon runtime identity/ownership and protected rehearsal remain unverified. No screenshots, Build IDs, terminal, CLI or TinyFish required from the user.

---

## Seguimiento técnico — 2026-11-08 ~08:55 UTC

### PR #262 — resultado de la última ejecución y corrección siguiente
- HEAD `a8e726e811e5b44b1561982be3b064059f505722`: la migración PostgreSQL, backup/restore, seguridad, build Cloudflare y demás checks pasaron; `verify` falló en una única prueba de inventario (23/24 tests pasaron).
- Fallo exacto: `CONFIRMED_INVENTORY_COUNT_LINES_IMMUTABLE` durante la limpieza de un fixture, no en el flujo de producción. El test intentaba borrar una línea de conteo ya confirmada.
- Corrección enviada en HEAD `a8e726e811e5b44b1561982be3b064059f505722`: deshabilita temporalmente triggers USER de `inventory_count_lines` y `inventory_counts` solo durante la limpieza del fixture desechable, y los vuelve a habilitar en `finally`. Check-runs de este SHA quedaron queued/in progress al momento de escribir esta nota. No declarar #262 verde todavía.
- La prueba ABA ya usa dos conteos físicos confirmados para probar el retorno 8.250 → 8.500 → 8.250; el conteo cero espera ausencia de fila de balance, según el contrato de la migración 0019.

### Auditoría de PR #233 — extracción histórica concluida
- El compare de #233 contra su base vieja muestra 408 commits ahead / 22 behind y un diff grande; no es una PR de un solo documento.
- Comparé los árboles completos de #233, main, #258 y #255. Las migraciones históricas de almacenes, roles, audit logs, conteos, ledger y auth bootstrap coinciden byte-a-byte con las migraciones actuales correspondientes, salvo comentarios de numeración en algunos archivos.
- La antigua migración 0015 de checkout es una versión anterior; la migración actual de main es más completa. El handler/tests de checkout históricos están reemplazados por #258; exchange-rates y documento BCV están reemplazados por #255.
- El único documento aislado `docs/security/AUTH_RATE_LIMIT_DEPLOYMENT.md` está obsoleto y contradice #251: exige `AUTH_RATE_LIMIT_HMAC_KEY` y prohíbe reutilizar `GOOGLE_CLIENT_SECRET`, mientras #251 reutiliza el secreto OAuth existente como pepper y declara que no agrega un secreto nuevo. No copiarlo.
- Comentario de auditoría publicado en #233: https://github.com/BTF14/Micro-app/pull/233#issuecomment-6719439571. Mantener #233 abierta como registro hasta integrar y validar #258/#255; después cerrar como supersedida. No se ha perdido una implementación vigente.

### PRs listas para review formal
- #258 HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 15/15 SUCCESS; Ready for review.
- #251 HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 15/15 SUCCESS; Ready for review.
- #255 HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 15/15 SUCCESS; Ready for review; base #251.
- Ninguna tiene aprobación formal independiente. No autoaprobar. #258 mantiene pendiente la confirmación funcional final del contrato de pago; #251/#255 conservan los gates de rehearsal y feriados descritos arriba.

No se tocaron Neon main, datos reales, secretos, Worker productivo, DNS, billing ni deploy manual. Producción NOT READY.

---

## Actualización de estado en vivo — 2026-11-08 ~08:50 UTC

- `main` confirmado: `d28b80edc6b2a63019ded100e46bb4b11e81153a`.
- **#258 checkout:** HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 15/15 check-runs SUCCESS en ese SHA; mergeable clean; convertido de Draft a Ready for review. Compare con main vivo: 35 ahead / 1 behind. Requiere review formal independiente; sigue pendiente la confirmación funcional final del contrato de liquidación.
- **#251 retención auth:** HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 15/15 SUCCESS; mergeable clean; Ready for review. Compare con main: 27 ahead / 1 behind. No activar Cron productivo ni fusionar antes de review y rehearsal de Neon/runtime.
- **#255 BCV:** HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 15/15 SUCCESS; mergeable clean; Ready for review. Apilada sobre #251. Compare con main: 74 ahead / 1 behind. El manejo de feriados bancarios entre semana permanece fail-closed y documentado como limitación.
- **#262 ledger:** HEAD actual `7204d327cf8c2dbd7648533ec0c351fae042df16`; PR sigue Draft. La ejecución exact-HEAD anterior `7d626512e25dee603429786c53647d401acfb8c3` pasó las pruebas PostgreSQL/migración, pero falló `verify` en TypeScript por la firma nueva de `lockInventoryBalances` en checkout. Se corrigió la llamada pasando el par warehouse/branch; los checks nuevos de 7204 están en ejecución. No considerar P1 cerrado hasta CI verde y revisión final.
- **#261 documentación:** HEAD observado antes de esta actualización `5d7c0ef985589d0561fb71f5473f56c1dfc44b42`; 14/14 SUCCESS en ese SHA; Draft; mergeable clean. Compare con main: 19 ahead / 1 behind. Esta actualización vuelve a disparar sus checks.
- **#193 inventario Fase B:** HEAD `a8e726e811e5b44b1561982be3b064059f505722`; compare con main: 5 ahead / 24 behind; el único archivo diferencial contra main es `docs/sdd/PHASE_B_BRANCH_INVENTORY_SCOPE.md` (543 líneas). Mantener y preservar; no cerrar por antigüedad.
- **#233 checkout histórico:** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base antigua `docs/sales-checkout-design-gates-20261105`; compare contra su base: 408 ahead / 22 behind y más de 100 archivos diferenciales. No fusionar ni cerrar; requiere comparación controlada contra main y extracción de aportaciones únicas. No describirlo como una PR de un solo documento.
- No hay reviews formales independientes registradas en estas PR al momento de esta actualización. Checks verdes no equivalen a aprobación.
- El hallazgo P1 #262 fue seguido con el comentario #6719397793: el trigger nuevo permite solo conteos confirmados y ventas vinculadas a una venta draft/línea exacta; los demás tipos de movimiento se rechazan hasta existir documentos fuente y flujos autorizados. La corrección sigue pendiente de CI exact-HEAD.
- No se modificaron Neon main, datos reales, secretos, Worker productivo, DNS, billing ni se ejecutó deploy manual. Producción sigue NOT READY.

### Próxima secuencia
1. Esperar y resolver los checks exact-HEAD de #262; inspeccionar cualquier fallo, no rerun ciego.
2. Terminar revisión de #262, confirmar el flujo checkout con proyección y pruebas runtime de movimientos no autorizados.
3. Obtener review formal de #258, #251 y #255; no autoaprobar trabajo propio. Mantener el gate funcional de checkout y los gates de Neon.
4. Actualizar esta reconciliación cuando #262 termine; luego preparar #261 para review.
5. Preservar #193 y hacer extracción controlada de #233 sin descartar contribuciones únicas.

---

## Handoff vigente — 2026-11-08 08:25 UTC

La fuente de estado completa es `docs/CURRENT_STATE.md` (reconciliación GitHub en vivo). Main: `d28b80edc6b2a63019ded100e46bb4b11e81153a`. Hay 7 PR abiertas: #193, #233, #251, #255, #258, #261 y #262. Ninguna tiene review formal registrada. #258/#262/#251/#255/#261/#193/#233 tienen respectivamente 15/8/15/15/13/12/9 check-runs SUCCESS en sus HEADs observados; consultar CURRENT_STATE para SHA, bases y bloqueos exactos.

**Bloqueos que no deben perderse:**
- #258: aprobación funcional pendiente para una moneda por venta, pago exacto, sin parcial/sobrepago; BCV #255 y rehearsal Neon siguen pendientes.
- #262: comentario P1 #6719238384 sobre runtime INSERT directo al ledger sin validación DB de documento fuente para tipos no-count. No habilitar esos tipos hasta cerrar.
- #251 → #255: mantener la pila; no activar Cron productivo antes de rehearsal protegido y verificación de runtime login/ownership/grants.
- #193: conservar el documento único de 543 líneas; no cerrar ni reescribir la rama sin análisis.
- #233: no fusionar la rama histórica; preservar contenido único.

No modificar Neon main, datos reales, secretos, Worker productivo, DNS, billing ni hacer deploy manual. No pedir capturas/Build IDs/terminal/CLI/TinyFish. No confundir checks verdes con review ni readiness productiva. Continuar el siguiente paso técnico seguro; actualizar CURRENT_STATE, este handoff, checkpoint y diario al cambiar el estado.

---

## Estado operativo verificado — 2026-11-08 06:45 UTC

- **main:** `0a9e2f7c0d8b4d68b1efe6b372c10c107b160d67`. Repositorio público `BTF14/Micro-app`; rama protegida según metadatos de GitHub.
- **PR abiertas (5):** #193, #233, #251, #255 y #258. #257 (reconciliación documental), #259 (serialización de CI) y #260 (refresh de continuidad) están fusionadas.
- **PR #251 — retención auth 48 h:** Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main; 27 ahead / 0 behind. HEAD exacto: 15/15 check-runs SUCCESS y 13/13 workflow runs SUCCESS. Sin review formal independiente.
- **PR #255 — BCV oficial:** Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base #251 HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 47 ahead / 0 behind. HEAD exacto: 15/15 check-runs SUCCESS y 13/13 workflow runs SUCCESS. Sin review formal independiente; conservar la pila #251 → #255.
- **PR #258 — checkout atómico:** Draft; HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main; 29 ahead / 0 behind. HEAD exacto: 15/15 check-runs SUCCESS y 13/13 workflow runs SUCCESS. El workflow CI exacto (run 42450188433) pasó 141 pruebas unitarias, 85 pruebas PostgreSQL runtime-role y 19 pruebas PostgreSQL de checkout; también pasó las assertions SQL de migrations 0017 y 0018. Sin review formal independiente.
- **PR #261 — reconciliación viva de continuidad:** Draft, rama `docs/live-state-reconcile-20261108`, base main; actualiza CURRENT_STATE, HANDOFF, WORK_CHECKPOINT, SECURITY_ROADMAP, PROJECT_PLAN y STATE_JOURNAL. Su HEAD debe verificarse junto con sus propios checks antes de integrar.
- **PR #193 — alcance inventario Fase B:** abierta y mergeable según metadata; 5 commits únicos / 23 detrás de main. El compare confirma que el único archivo diferencial es `docs/sdd/PHASE_B_BRANCH_INVENTORY_SCOPE.md` (543 líneas), que no existe en main. No cerrar ni descartar: conservar y revisar el documento antes de decidir integración.
- **PR #233 — checkout histórico:** abierta, Draft y divergida (408 ahead / 21 behind al compararla con main). Es fuente histórica; no fusionar ni reutilizar sus checks. El código útil se recuperó selectivamente en #258. Mantener hasta comprobar que no queda contenido único y que #258/#255 se integran.
- **Reviews y status:** las consultas de reviews y review threads para #193/#251/#255/#258 no devolvieron revisiones formales ni hilos; los combined status contexts para los SHAs revisados no devolvieron contextos. No confundirlo con check-runs/workflow runs, que sí están verdes.
- **Checkout #258:** incluye endpoint transaccional, idempotencia, locks de sucursal/almacén/balances, ledger/auditoría, rate limit 60/min por IP Cloudflare con HMAC y fail-closed, migration 0017 (BCV weekday/weekend) y migration 0018 (asignación USD individual por pago VES y residuo). La validación exacta en CI está confirmada en df1ba99.
- **Gates todavía abiertos:** review independiente; ingesta BCV y dependencia #251/#255; rehearsal Neon mediante runner protegido y verificación de login/ownership/grants; runtime conserva escritura directa de `inventory_balances` frente a la decisión SECURITY DEFINER pendiente; aprobación de producto para una sola moneda/pago exacto sin parcial ni sobrepago; calendario oficial de feriados weekday; UI checkout y flujo operativo E2E. El rate limit checkout y la validación SQL individual por pago ya no deben listarse como ausentes.
- **Producción: NOT READY.** CI verde no demuestra Neon aplicado, runtime identity/grants efectivos, Worker productivo, flujo UI/E2E ni readiness comercial. En esta recuperación no se hicieron escrituras en Neon, cambios de secretos, Cloudflare manual, DNS, billing ni despliegues manuales.

### Orden de continuación

1. Obtener revisión independiente de #251, #255 y #258; mantenerlas Draft hasta resolver los gates aplicables.
2. Revisar #251 y luego #255 como pila; no retargetear #255 a main sin reconstruir su dependencia.
3. Completar revisión de seguridad/finanzas de #258 sobre su HEAD exacto; no reutilizar checks de SHAs anteriores.
4. Auditar y preservar el contenido único de #193; resolver el modelo de proyección de balances antes de producción.
5. Resolver Neon rehearsal solo mediante runner protegido; Neon main permanece fuera de alcance.
6. Cerrar contrato comercial y feriados antes de construir/activar checkout UI y operación real.
7. Mantener #233 como evidencia histórica hasta demostrar que no conserva contenido único; nunca fusionar su rama antigua.

### Instrucción de continuidad
Revalidar GitHub antes de actuar. No solicitar información ya documentada; no tocar Neon main, secretos ni configuraciones productivas. Trabajar por bloques completos y conservar todo cambio único.

---

Empieza leyendo `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/CURRENT_STATE.md`, este handoff, `docs/WORK_CHECKPOINT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/SECURITY_ROADMAP.md` y los SDD/ODD aplicables. Usa GitHub como fuente de verdad y comprueba refs/HEADs antes de actuar.

No pedir Build IDs, capturas, terminal, CLI, TinyFish ni reconexiones ya documentadas. No hacer SQL manual ni escribir en Neon main. No cambiar secretos, Worker productivo, DNS o billing. No fusionar por CI verde solamente; separar check-runs, workflows, status contexts y reviews formales.
## Handoff vigente posterior a #257 — 2026-11-08 UTC

Empieza leyendo `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/CURRENT_STATE.md`, este handoff, `docs/WORK_CHECKPOINT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/SECURITY_ROADMAP.md` y los SDD/ODD aplicables. Usa GitHub como fuente de verdad y comprueba los HEADs actuales antes de actuar.

### Estado exacto de trabajo

- #259 CI serialization y #257 documentación ya están fusionadas en main.
- #258 Draft: HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 15/15 check-runs y 13/13 workflows SUCCESS; 141 unit tests, 85 runtime-role tests y 16 checkout PostgreSQL tests. Incluye handler transaccional, migration 0017, selección BCV weekday/weekend y defensa SQL de aritmética por línea. No está fusionada ni aplicada en Neon.
- #255 Draft, base #251: parser/productor/API/Cron BCV; no está en main. #251 también Draft. Sus checks verdes no son review formal ni prueba de despliegue/Neon.
- #233 es la fuente antigua divergida; no fusionar. El código de checkout se recuperó en #258.
- #193 no modificar; respetar la restricción previa. Su revisión de privilegios inventario está registrada.

### Próximas acciones

1. Mantener #258 Draft hasta resolver los gates restantes: BCV #255, aprobación explícita de política de pagos, assertion SQL por pago, privilegios de balances, feriados y UI.
2. Resolver ordenadamente la pila #251 → #255 y después sincronizar #258; revisar conflictos de `index.ts`, `ci.yml` y `wrangler.toml`. No copiar checks de SHA anterior.
3. Continuar el plan de Neon rehearsal solo con runner protegido y autorización específica; Neon main permanece intocable.
4. Cerrar #233 solo después de integrar #258/#255 y comprobar que no queda contenido único.
5. Actualizar documentación viva después de cada cambio sustancial; no dejar HEADs, PRs o gates obsoletos.

### Límites

No Neon main, datos reales, secretos, Cloudflare manual, DNS, billing ni deploy manual. No pedir Build IDs, capturas, terminal, CLI, TinyFish ni reconexiones ya documentadas. No fusionar por CI verde solamente; distinguir check-runs, workflows, status contexts y reviews formales.

## Handoff vivo — 2026-11-08 UTC — usar este snapshot antes de continuar

## Snapshot operativo autoritativo — 2026-11-08 UTC — sincronización #259 y recuperación de ventas

- **main:** `07b146a3f2b7830bbd328a585535084e57e43c4e`. #259 está fusionada; CI serializa las suites PostgreSQL runtime-role con `--no-file-parallelism`.
- **PR #251 — retención auth 48 h:** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main, 25 ahead / 0 behind; **15/15 check-runs y 13/13 workflows SUCCESS**. La prueba ahora verifica límite 500 por tabla y drenaje del remanente en una segunda invocación. Sin review formal. Cron no activar hasta cerrar Neon/runtime.
- **PR #255 — tasa oficial BCV:** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base #251 `e2015f3742c2fba62bada2468efdb3689e2e1db4`, 44 ahead / 0 behind; **15/15 check-runs y 13/13 workflows SUCCESS**. Incluye parser BCV, API/UI, persistencia decimal y Cron. Sin review formal. No se ha hecho smoke test contra BCV/Worker productivo; feriados entre semana siguen fail-closed.
- **PR #258 — checkout atómico:** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main, 13 ahead / 0 behind; **12/15 check-runs y 12/13 workflows SUCCESS**, sin fallos. Pendientes: Workers Builds, verify, Cloudflare Pages y workflow CI. No reutilizar los verdes de SHAs anteriores. La implementación base anterior `d9ae6cd7f65c99126e7c4e45faa20a1dadaf3cdb` pasó 141 unit tests, 85 runtime-role tests y 15 checkout PostgreSQL tests; los cambios posteriores deben revalidarse en el SHA final. Migration 0017 está solo en la PR.
- **PR #257 — esta reconciliación documental:** Draft, HEAD previo a este refresh `f791b312b53541cacca67161ed1f6e5b9ab54173`, base main, 29 ahead / 0 behind; 6/14 check-runs y 6/13 workflows SUCCESS, el resto pendiente, sin fallos. Este commit documental cambia el SHA y obliga a validar de nuevo.
- **PR #193:** sigue abierta para revisión técnica de inventario; no modificar su rama ni cerrar. **PR #233:** sigue abierta como fuente histórica; no fusionar su rama antigua. El handler/tests recuperados están en #258. #202 y #211 se cerraron tras preservar sus contenidos/hallazgos en esta rama.
- **Reviews:** no hay revisión formal independiente registrada para #251, #255 ni #258. CI verde no equivale a aprobación.
- **Neon:** no se aplicaron migraciones ni se escribieron datos en main o rehearsal. Main sigue sin roles runtime/migrator, ledger y tablas 0003–0016; rehearsal tiene los logins pero runtime carece de grants de tabla y no existe ledger. El runner CI es PostgreSQL efímero, no despliegue a Neon.
- **Producción: NOT READY.** No se modificaron secretos, configuración manual de Cloudflare, DNS, billing, Worker productivo ni datos reales. Los builds Pages/Workers de PR son previews de rama, no despliegues productivos.

### Gates técnicos que no se deben perder

1. #251/#255: revisión independiente, baseline/migraciones/grants Neon por runner protegido, login runtime real y Cron/Worker identity verificados.
2. #258: fuente BCV #255 integrada; política de feriados; UI checkout; aprobación funcional explícita de pago en una sola moneda y pago exacto completo; assertions SQL de cálculo por línea y asignación USD equivalente por pago.
3. #258/#193: migration 0012 concede UPDATE/INSERT directo a runtime en `inventory_balances`; migration 0010 exige pairing con ledger, pero no hace la proyección exclusivamente SECURITY DEFINER. Resolver antes de producción.
4. El endpoint checkout aún no tiene bucket de rate limiting específico; la idempotencia no sustituye limitación de frecuencia. Resolver antes de exponer POS real.
5. No activar Cron, aplicar migration 0017 en Neon ni fusionar estas PRs por CI verde solamente.

---


### Orden de trabajo

1. Terminar los checks exactos pendientes de #258 HEAD `a8e726e811e5b44b1561982be3b064059f505722`; no reutilizar checks de SHAs previos.
2. Terminar este refresh documental y verificar el nuevo SHA de #257.
3. Obtener revisión independiente de #251, #255 y #258; mantener Draft mientras no exista.
4. Mantener #251 → #255 como pila: no retargetear #255 a main sin reconstruir la dependencia.
5. Resolver los gates de Neon rehearsal, identidad runtime, balance projection y checkout antes de cualquier activación productiva.
6. Continuar #193 sin cambiar su rama; mantener #233 histórica hasta que la recuperación #258 esté completa.

## Continuidad actualizada — 2026-11-08 UTC

Retoma desde el estado vivo de `docs/CURRENT_STATE.md`. No repitas investigaciones ni vuelvas a preguntar decisiones ya documentadas. Lee primero `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/CURRENT_STATE.md`, este handoff, `docs/WORK_CHECKPOINT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/SECURITY_ROADMAP.md` y los SDD/ODD aplicables.

### Estado de checkout

- #233 no es integrable: rama antigua divergida y basada en PR cerrada. Se preservó como fuente; no fusionar.
- #258 recupera handler, unit tests, PostgreSQL integration tests y route registration sobre main. Añade migration 0017, sin tocar migration 0015. El implementation SHA `d9ae6cd7f65c99126e7c4e45faa20a1dadaf3cdb` pasó 15/15 checks, 13/13 workflows, 141/141 unit tests y 15/15 checkout PostgreSQL tests. Tras sincronizar el merge #259, el HEAD `a8e726e811e5b44b1561982be3b064059f505722` tenía 13/15 check-runs y 12/13 workflows SUCCESS; verificar los checks pendientes de ese SHA antes de cualquier integración.
- #255 contiene el productor y Cron BCV, sigue Draft y no está en main. #258 debe fallar cerrado sin tasa válida; no activar checkout hasta integrar la ingesta BCV y reconciliar `index.ts`, `ci.yml` y `wrangler.toml`.
- #257 falló en el runtime-role batch por concurrencia DDL/DML entre archivos de test que comparten la misma DB desechable. #259 añade `--no-file-parallelism`; verificar sus checks y luego actualizar/revalidar #257. No etiquetar el fallo como flaky sin resolver la causa.

### Orden siguiente

1. #259 ya está fusionada en main como `07b146a3f2b7830bbd328a585535084e57e43c4e`; no reabrirla.
2. Verificar los workflows pendientes del HEAD vivo de #258; revisar handler/migration 0017 y no reutilizar checks de SHA anterior.
3. #257 volvió a basarse en main; verificar su nuevo SHA tras este refresh documental.
4. Resolver la dependencia #255 (ingesta/Cron BCV) y planificar integración sin perder cambios de `index.ts`, `ci.yml` ni `wrangler.toml`.
4. Antes de producción, cerrar: aprobación explícita de moneda única/sin pagos parciales/sin sobrepago; assertions SQL de fórmula por línea y asignación USD equivalente por pago; privilegio directo runtime sobre `inventory_balances`; feriados bancarios entre semana; UI checkout.
5. Actualizar esta documentación y el estado de #233 solo después de preservar y verificar cada cambio único. No cerrar #233 antes de que #258/#255 queden integradas.
6. Continuar la reconciliación de inventario #193 sin alterar su rama ni su PR mientras siga vigente la restricción documentada.

### Límites operativos

- No Neon main, datos reales, secretos, Cloudflare productivo, DNS, billing, ni deploy manual.
- Neon rehearsal solo mediante runner protegido y autorización específica documentada; nunca SQL manual.
- No pedir Build IDs, capturas, terminal, CLI, TinyFish ni reconexiones ya documentadas. Si un dato imprescindible falta, preguntar una sola vez y aceptar texto.
- No fusionar por CI verde solamente. Distinguir check-runs, workflow runs, status contexts y reviews formales.

# CONTINUIDAD MAESTRA — BTF14/Micro-app — 2026-11-08 UTC

Actúa como Staff Engineer/arquitecto senior. Continúa desde el estado real descrito aquí; no reinicies el proyecto ni repitas investigaciones ya documentadas.

## Fuentes obligatorias antes de intervenir

Lee `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/CURRENT_STATE.md`, `docs/WORK_CHECKPOINT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/SECURITY_ROADMAP.md`, `docs/security/NEON_MIGRATION_APPLICATION_PLAN.md`, los SDD y ODD relacionados con la tarea.

## Estado exacto

- GitHub main: `96e2e2d9f76bc8fcc3bab2fa9503e480545c8869`.
- PR #251: Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main, 15/15 check-runs SUCCESS, cero commits detrás.
- PR #255: Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base #251 HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 13 workflow runs y 15/15 check-runs SUCCESS, cero commits detrás.
- PR #257: Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main, 10/10 check-runs SUCCESS.
- PRs #193, #202, #211 y #233 siguen abiertas para reconciliación; #233 conserva checkout handler/tests únicos. No fusionar sus ramas antiguas directamente.
- #200, #204, #205, #207–#210 y #227–#232 fueron cerradas como supersedidas tras comparar su contenido con main y/o #255/#257. No reabrir ni recrear esas PRs.

## Próximo orden de ejecución

1. Revisión técnica independiente y exacta de #251 y #255; CI verde no es aprobación. Mantener Draft si no existe revisión requerida.
2. Completar el gate Neon solo mediante runner protegido. El branch de ensayo tiene roles, pero runtime no tiene grants de tabla y no se han aplicado 0003–0016. No usar SQL manual para aplicar migraciones. Antes de ejecutar `adopt-baseline.sh apply`/`migrate.sh` en rehearsal, obtener autorización específica para crear/usar `NEON_REHEARSAL_DATABASE_URL` y el workflow protegido. No tocar Neon main ni secretos de producción.
3. No fusionar #251 ni #255 hasta verificar esquema, grants, login real de runtime y comportamiento del Cron. Los checks de Cloudflare de PR son checks de preview/build, no evidencia de producción.
4. Después de cerrar BCV, recuperar #233 en una rama nueva basada en la línea actual #255: portar únicamente handler/tests únicos, no su migration 0015 antigua; preparar migration 0017 para que el trigger use la misma regla de fecha efectiva que BCV latest. Mantener pendiente la aprobación funcional del modelo de pagos.
5. Revisar PR #193 y reconciliar sus diferencias con el código: migration 0012 permite INSERT/UPDATE directo de `inventory_balances` a runtime (0010 obliga a pairing con ledger, pero no reemplaza una proyección estrictamente SECURITY DEFINER); `reference_type/reference_id` siguen sin FK tipada y `legacy_stock_snapshot` no existe. Decidir/implementar el modelo de privilegios y preservación legado antes de producción. Las ocho decisiones de negocio ya aprobadas no se vuelven a preguntar.
6. Continuar auditoría del inventario y aislamiento tenant/sucursal; no reabrir ramas obsoletas. Recuperar cualquier cambio único antes de cerrar PRs.
7. Mantener actualizados CURRENT_STATE, WORK_CHECKPOINT, PROJECT_PLAN, STATE_JOURNAL y SECURITY_ROADMAP después de cada bloque.

## Reglas de colaboración

- El usuario trabaja principalmente desde el teléfono. No pedir terminal, CLI, capturas, Build IDs, reconexiones ni datos ya documentados.
- No pedir «continúa» tras cada paso. Investiga, decide, implementa, prueba y documenta de forma autónoma dentro de los gates.
- No cambiar secretos, Neon main, datos reales, DNS, billing ni Cloudflare production sin autorización específica.
- No declarar MVP/producción listo solo por CI. Separar workflows, check-runs, status contexts y revisiones formales.
- Si falta una autorización humana imprescindible, pedirla una sola vez, con el nombre exacto del permiso y la razón.

## Criterio de salida

MVP solo se declara funcional y listo cuando migraciones, permisos runtime, aislamiento multi-tenant/sucursal, inventario/Kardex, transferencias, checkout/pagos, backup/restore, E2E, Worker/API/frontend, observabilidad y recuperación estén probados de forma integrada en un entorno autorizado. Producción sigue NOT READY.

---

# Handoff operativo — 2026-11-07 UTC

## Estado actual y prioridades

- GitHub main: `a38463ea00415c7601d716132e70a29e381a2e34`; 20 PR abiertas en consulta directa.
- PR #251 auth retention: Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 11/11 workflows PR y 2/2 push security scans SUCCESS. Incluye cleanup 48 h limitado a 500 filas por tabla, `SKIP LOCKED`, preview skip y pruebas PostgreSQL con `microapp_runtime`. No mergear ni activar hasta resolver Neon schema/runtime gate.
- PR #255 BCV: Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base #251 HEAD `a8e726e811e5b44b1561982be3b064059f505722`, mergeable. 10/10 workflows pull_request y 3/3 runs push SUCCESS en SHA exacto; CI logs confirman 2/2 tests PostgreSQL BCV con admin y microapp_runtime. Reconstruye BCV de #227 y fix de #250 sobre la cadena actual, sin duplicar migration 0013.
- #254 está cerrada como duplicado de recuperación; su código completo está copiado en #255. #218–#226 están cerradas como supersedidas tras recuperación/verificación. #218 cleanup se conserva en #251.
- #227 fue reabierta como ancla temporal de dependencia/procedencia mientras #228–#233 sigan apuntando a su rama; Draft, no merge-ready. #250 está cerrada como supersedida; su fix está preservado en #255. #254 está cerrada como duplicado.
- PR #253 es esta reconciliación documental (Draft, base main `c4be53ea3247c69206a79ebe5fa2f875a4f9aac4`).

- PR #256 merged to main at `a38463ea00415c7601d716132e70a29e381a2e34`: backup/restore synthetic sale fixture no longer references removed `discount_usd`; exact-HEAD PR workflows passed, post-merge checks 10/10 check-runs + 8/8 push workflows SUCCESS, incluidos Cloudflare Pages y Workers builds.

## Reglas BCV verificadas

- **Base normativa para operaciones en días no hábiles:** el artículo 25 de la Ley del IVA dispone que, si el hecho imponible ocurre en un día no hábil para el sector financiero, se aplica el tipo de cambio vigente el día hábil inmediatamente siguiente. Referencia documental: Gaceta Oficial N.º 6.507 Extraordinario (29-01-2020), texto del artículo 25: <https://www.ivecofi.net/informacion/legislacion/leyes/ley-impuesto-valor-agregado/titulo-iv>. La publicación BCV lleva `Fecha Valor`; se usa la tasa con la fecha valor que corresponda al día hábil siguiente para sábado/domingo/feriado. El BCV suele publicar esa tasa en la tarde del día hábil anterior. Verificación explicativa secundaria: <https://elcambiove.com/guias/tasa-bcv-fin-de-semana/>. Esto documenta la regla de conversión de IVA; no sustituye revisión contable/fiscal del caso concreto.
- Días hábiles: usar fecha efectiva de hoy. Sábado/domingo: elegir la fecha efectiva futura más cercana. Una fecha futura no bloquea insertar una fecha anterior faltante. Nunca saltar una fila futura stale para usar una posterior.
- Fechas futuras aceptadas hasta 7 días. Los feriados bancarios entre semana todavía no tienen calendario autoritativo: fail closed, sin conversión VES, hasta implementar y validar el calendario.
- No usar tasa estimada ni proveedor tercero. La conversión requiere tasa BCV actual/validada y aritmética decimal exacta.

## Neon y seguridad

- Neon rehearsal `br-curly-poetry-b7dxsddm`, parent main `br-summer-math-b7297a60`. La huella es 133 columnas, 204 constraints, 46 índices, 17 relaciones y 15 tablas. En rehearsal existen logins migrator/runtime; runtime todavía no tiene grants de tabla. No hay ledger, `auth_bootstrap_attempts`, warehouses ni conteos.
- No se ejecutó baseline ni migraciones 0003–0016. Neon main intacta. No pegar SQL manualmente ni pedir secretos/terminal/capturas/TinyFish al usuario.
- PR #251 no puede mergearse/activarse hasta aplicar schema y probar roles/grants con el runner protegido en rehearsal y, después, obtener autorización específica para cualquier cambio de producción.
- PR #255 no puede mergearse/desplegarse hasta que migration 0013 esté aplicada y runtime login/grants y Cron real estén verificados.
- No cambiar secretos, Cloudflare dashboard, DNS, billing ni datos reales. No hacer despliegues manuales. El merge de #256 generó automáticamente builds/checks de Cloudflare Pages y Workers con SUCCESS; no se hizo smoke HTTP independiente contra producción. Producción sigue **NOT READY**.

## Próximas acciones

1. Solicitar/obtener revisión independiente de #255 y resolver cualquier hallazgo; su CI exacto ya terminó verde.
2. Confirmar PostgreSQL admin/runtime integration de BCV: mañana/fecha siguiente hábil primero, fecha de hoy después, idempotencia, latest de fin de semana, stale nearest future y endpoints latest/history.
4. Mantener #251 Draft hasta el gate de Neon; no activar Cron antes de la adopción segura y prueba con runtime login.
5. Reconciliar #228–#231 como supersedidas solo tras conservar la corrección útil del fixture de backup; portar #232 y revisar/portar #233 sobre #255, sin migration 0015 duplicada.
6. Diseñar migration 0017 para alinear el trigger SQL de checkout con BCV weekday/weekend; no activar checkout hasta resolver el contrato de pagos que migration 0015 ya impone (una moneda y pago exacto completo) y obtener confirmación funcional.
7. Resolver #200 por reconstrucción de cambios únicos sobre main; no rebase/merge wholesale.
8. Actualizar este handoff y el journal con cada cambio de estado real. No repetir preguntas ya documentadas.

---

## Snapshot histórico supersedido — 2026-11-07 (antes de #252/#255)



Fuente de verdad: GitHub consultado en vivo; main `fc332946a9128e92ce39a3eb1ef1ee7ebd261598`; 28 PR abiertas. El snapshot anterior de 25 PR quedó obsoleto.

### BCV corregido, aún no integrado
- PR #250 HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base #227 `83cf96b7fcb7b0e304f676d21ab721de61364a59`, 9 ahead/0 behind, Draft. Seis workflows exact-HEAD success: CI push/PR, migration-runner push/PR, Security scan, Secret history scan. La prueba PostgreSQL real valida mañana→hoy, selección por fecha America/Caracas e idempotencia. La prueba está protegida para ejecutarse solo contra localhost/127.0.0.1 y DB /microapp_test con CI=true. No reviews formales ni threads.
- PR #227 HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 13 workflows success; Draft, base #226. No integrar su stack completo sin reconstruirlo sobre main actual.
- #250 debe conservarse; no cerrar ni fusionar mientras su base dependa de la cadena vieja.

### Bloqueo estructural del stack
- PR #200 HEAD `a8e726e811e5b44b1561982be3b064059f505722`, main actual `fc332946a9128e92ce39a3eb1ef1ee7ebd261598`: diverged 37 ahead/14 behind, GitHub no mergeable. Main ya contiene migraciones 0005–0016; #200 tiene numeración incompatible (inventario 0005 y migraciones posteriores desplazadas) y amplio solapamiento de auth/catalog/tenant/workflows/lockfile. **No rebase ni merge automático**; reconstruir los cambios únicos en ramas basadas en main.
- PR #204 HEAD `a8e726e811e5b44b1561982be3b064059f505722` está diverged 8 ahead/5 behind respecto al #200 actual, con un único archivo cambiado (`inventory-counts.integration.test.ts`). Su fixture isolation ya está en main de forma más completa: `beforeEach` crea warehouse/product por test y `seedInventoryBalanceFor` registra el movimiento de fixture. Revisar el diff completo; si no queda comportamiento único, cerrar #204 como supersedida con comentario/evidencia.
- La secuencia descendiente activa incluye #205, #208, #207, #209, #210, #211, #218, #220–#227. Máximo dos frentes activos; resolver raíz y dependencias en orden. No cerrar PR sin rescatar y verificar sus cambios únicos.

- #205/#207/#208/#209/#210 llevan comportamiento ya integrado en main: #205 idempotency fields, handler y sus 21 test names están en main; #207 SQL igual a main 0008; #208 SQL igual a main 0007; #209 SQL igual a main 0009; #210 SQL igual a main 0010. Las assertions solo difieren en el comentario del filename. Auditar tests/workflows/docs restantes y dependencias downstream antes de cerrar como supersedidas.

### PR cerradas conservadas
- #214: cerrada como supersedida por #213, que está fusionada en main. No reintroducir su módulo rate-limit ni su secreto HMAC alternativo.
- #215: cerrada sin merge, pero el handoff OAuth server-side ya está integrado en main vía #240: migración main 0005 byte-identical a la antigua 0010 y flujo opaque handle/state hash/consumo atómico presente en `google-auth.ts`.
- #218 fue retargeteada a la rama activa #211 (51 ahead/0 behind) solo para auditar procedencia. Su branch contiene copias obsoletas de #214/#215 (`enforceAuthRateLimit`, migration 0010, google-auth antiguo) y no debe integrarse como está. El handoff y migration 0010 ya están en main vía #240; main usa #213 `consumeAuthRateLimit` y `readBodyWithinLimit`. El delta útil ya está portado en PR #251 (Draft), basada en main: Cron horario solo producción, cleanup de auth rows mayores a 48 h, preview skip, grants runtime verificados y PostgreSQL integration tests. HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 10/10 PR workflows success, incluido login real `microapp_runtime`. No mergear hasta que la adopción segura en Neon resuelva que main no tiene `auth_bootstrap_attempts` ni roles `microapp_runtime`/`microapp_migrator`. #218 queda abierta para revisar otros deltas únicos.

### Seguridad y límites
- Neon main intacta. Ensayo `rehearsal-baseline-20261107` aún sin aplicar baseline ni migraciones 0003–0016; runtime grants posteriores siguen pendientes.
- No tocar Neon main, datos reales, secretos, Cloudflare productivo, DNS, billing ni hacer despliegues manuales. No force-push. No fusionar PRs Draft ni stacks obsoletos.
- Producción **NOT READY**; gates P0/P1 e issue #53 continúan abiertos.

### Próximas acciones exactas
1. Auditar y reconstruir PR #200 sobre main actual, resolviendo numeración y contenido de migraciones con pruebas PostgreSQL.
2. Verificar que #204 no aporta más que fixture isolation ya presente y ampliada en main; si se confirma, documentar y cerrar como supersedida. Auditar #205–#211 contra las implementaciones ya integradas.
3. Sincronizar o portar solo diferencias únicas downstream en orden y revisar diff/CI en cada SHA final.
4. Portar #215/#218 sobre el rate limiter de #213 y validar grants para migration 0010.
5. Mantener #250 como corrección verificada; integrar solo después de tener base actual y exact-HEAD CI.

## Continuidad inmediata — estado real 2026-11-07

El main de GitHub está actualizado por #248; merge SHA fc332946a9128e92ce39a3eb1ef1ee7ebd261598. PR #244–#248 están fusionadas. La consulta viva más reciente reporta **28 PR abiertas**; ver la reconciliación al inicio de este archivo.

Neon: la rama principal br-summer-math-b7297a60 no fue modificada y sigue sin ledger ni roles app. La rama rehearsal-baseline-20261107 (br-curly-poetry-b7dxsddm) está lista, tiene microapp_migrator/microapp_runtime, 15 objetos propiedad de migrator, pero no ledger ni migraciones 0003–0016. SELECT con ambos logins confirmó conexión; runtime aún no tiene grants de tablas. El propietario debe ejecutar los scripts versionados reales en la rama de ensayo (no pegar migraciones manualmente) y verificar runtime después de grants. No usar Neon main.

BCV: la migración 0013 de #227 ya está en main. El bug mañana→hoy se corrigió en #250; HEAD `a8e726e811e5b44b1561982be3b064059f505722` pasó 6/6 workflows exactos, incluida integración PostgreSQL real con fecha America/Caracas e idempotencia. #250 sigue Draft y apilada sobre #227; no fusionar #227 completo ni su base antigua. Rescatar código BCV único sobre main después de reconstruir la cadena.

Backlog: 28 PR abiertas según consulta viva. #214 está cerrada como supersedida por #213; #215 cerrada sin merge conserva handoff único portado a #218. #200/#204 tienen drift y #218 se retargeteó a #211. Ver sección superior para refs actuales. El objetivo es consolidar en ramas basadas en main y fusionar PR elegibles, no rebasar/mergear a ciegas cada rama apilada.

Prioridad próxima: 1) auditar diferencias únicas de #200 frente a main y reconciliar migraciones; 2) verificar #204 como posible supersedida y revisar #205–#211 contra main; 3) portar handoff #215/#218 sobre rate limiter canónico #213; 4) mantener #250 y recuperar su código BCV sobre base actual; 5) continuar ensayo Neon solo en rama de rehearsal y bajo los gates específicos. Producción sigue NOT READY. No ejecutar Neon main, cambiar secretos, Cloudflare manual, DNS ni billing.

---

## Estado verificado — 2026-11-06

### PR #244 integrada
- PR #244 merged: `158ec68bd55825d6e8d5527d086023a13445a89c`.
- Post-merge commit checks: **10/10 SUCCESS**, incluyendo CI, PostgreSQL, migration runner, Playwright, Semgrep, Trivy, secret scan, Cloudflare Pages y Workers Builds.
- Cloudflare Pages y Workers Builds reportaron SUCCESS en el commit de merge. Un GET no autenticado a la ruta de catálogo de producción respondió 401 (esperado); no se realizó smoke autenticado de producción.
- PR #244 integró catálogo API/UI, BigInt exact decimals, inventory count lifecycle/idempotency, tenant/branch/warehouse locks, runtime-role tests, streaming body limits y preview API isolation.
- No hubo escrituras en Neon producción, baseline/adoption, cambios de roles/grants, secretos, DNS ni billing.

### Frente activo — inventario lectura/kardex
- Rama: `feat/inventory-read-ledger-20261106`, basada en main después de #244.
- Añade GET paginado de balances por almacén y GET paginado del kardex append-only, con tenant/branch/warehouse scope, locks de autorización, coste visible solo a owner/admin/inventory y oculto a cashier.
- Tests PostgreSQL preparan fixtures como admin y llaman API con el rol configurado; cubren saldos/reservas/disponible, coste por rol, paginación, kardex, acceso cross-tenant y almacén inactivo.
- Esta rama aún no tiene PR ni workflows ejecutados sobre su HEAD final. Mantenerla en Draft al abrir PR y validar exact-SHA.

### Pendientes de arquitectura
- Tras los endpoints de lectura, falta UI de inventario, detalle de conteos y movimientos/recepciones.
- Transferencias siguen siendo el modelo aprobado de dos etapas: despacho en origen y recepción en destino, con mercancía en tránsito y diferencias enviadas/recibidas. El esquema actual no contiene una entidad de transferencia; no simularla con movimientos sueltos. Diseñar migración/estado/idempotencia/auditoría antes de implementar.
- PR #227: corregir orden de fechas efectivas BCV (tasa futura almacenada no debe bloquear tasa de hoy), probar mañana→hoy y límites de cuerpo HTTP antes de habilitar BCV.
- Checkout de ventas sigue pendiente, después de inventario y BCV.
- Producción sigue **NOT READY**: sin baseline/adoption Neon, smoke autenticado productivo, cierre P0/P1 issue #53 ni validación integral E2E de negocio.

## Estado verificado — PR #244 — 2026-11-06

- PR: https://github.com/BTF14/Micro-app/pull/244 — Draft, base main.
- HEAD validado: `d3de5216fac446580e4afdd39376af503cc94b51`; 56 archivos, +5,630/-218.
- **10/10 workflows SUCCESS en este SHA exacto**: CI, PostgreSQL migration validation, migration-runner validation, Playwright E2E, Semgrep, Trivy, dependency review, secret-history scan, AutoSkills preview y progress dashboard.
- CI incluye build/typecheck, unit tests, integración PostgreSQL admin/runtime para auth, branch scope, register shifts, cashier own-shift, catálogo y conteos; todas pasaron.
- Correcciones de test harness: aserciones históricas se ejecutan junto a su migración, no después de aplicar toda la cadena; las fixtures usan conexión admin y las peticiones/helper checks usan runtime. Se añadió test que prueba que cashier open-shift ejecuta realmente con login runtime.
- Seguridad añadida: lecturas de catálogo/almacenes/conteos mantienen locks de sesión/tenant/sucursal durante la consulta; la lista de conteos bloquea el warehouse. Cantidades y costos de conteo solo aceptan strings decimales, no JSON numbers.
- UI: catálogo y formularios consumen el paquete BigInt compartido; aviso BCV ya no afirma conversión vigente cuando no existe tasa validada. Descuentos ausentes.
- Cloudflare Pages preview: https://HOST_PAGES_REDACTADO
- Cloudflare Worker preview: [URL WORKER REDACTADA]
- Smoke directo del Worker preview: `/health` responde 200; endpoint de catálogo devuelve 503, bloqueado por el aislamiento de preview. Esto no es producción.
- No hay reviews formales ni threads de revisión registrados en PR #244. main está protegido; la integración no tiene permiso para leer el endpoint de branch protection (403). No se ha intentado eludir protección.
- Producción sigue **NOT READY**: no hay baseline/adoption de Neon ejecutado, smoke autenticado de producción, cierre completo de issue #53/P0-P1, inventory movement/read UI, BCV corregido/integrado ni checkout de ventas en la app.

# Continuidad inmediata BTF14/Micro-app — 2026-11-06

Continúa desde el repositorio real, no desde supuestos. El último main verificado es 38e1d61acc083b3c0b9b73edcb2bc7887ca56872.

## Ya integrado
- PR #242: backlog recovery ledger, merge 7a719d593248341aac86b1ded980d5bb9a6f94e8.
- PR #243: secuencia canónica de migraciones 0001–0015, assertions, migration runner fail-closed y harness PostgreSQL. Merge 38e1d61acc083b3c0b9b73edcb2bc7887ca56872; final head 481f3b956c96c50b6f956541d1d675646fe66b51, 10/10 workflows SUCCESS.

## Frente activo
Rama feat/recover-inventory-application-20261106:
- API catalog read/create/update; BigInt exact-decimal package compartido.
- Inventario: create/confirm opening/physical counts, Idempotency-Key obligatorio, deterministic locks para tenant/branch/warehouse/balances.
- Central authorization sin operaciones de descuento.
- Streaming body limits para bootstrap/catalog writes.
- Worker preview API isolation.
- Web catalog navigation, product form, USD pricing; VES conversion permanece desactivada hasta BCV verificado.
- Nuevas pruebas unitarias y PostgreSQL integration para roles admin/runtime.
- PR #244 está abierta en Draft. Consultar el HEAD vivo y ejecutar/esperar todos los workflows sobre ese SHA exacto; no tratar resultados del SHA anterior como evidencia del HEAD actual.

## Hallazgos pendientes
- #227: validateEffectiveDate permite mañana, pero persistBcvOfficialRate puede rechazar la tasa de hoy si ya se guardó mañana. Corregir y probar el orden mañana→hoy.
- Aún falta portar BCV route/scheduler y checkout handler; no declarar ventas completas.
- Las PR originales deben permanecer abiertas hasta rescatar y verificar todo su contenido único.

## Seguridad / producción
No ejecutar escrituras Neon, baseline/ledger adoption, roles/grants, secretos, DNS, Cloudflare manual o billing sin autorización específica. El Neon main audit encontró esquema poblado sin ledger y sin login roles dedicados; no ejecutar el runner allí. Preview/CI green no equivale a smoke autenticado de producción. Producción sigue NOT READY.

## Instrucción de ejecución
Primero abre/consulta la PR de la rama activa, verifica el SHA exacto y deja correr CI, PostgreSQL, runtime-role, Playwright, SAST, Trivy, secret scan y backup/restore. Corrige todo fallo antes de marcar Ready. Después continúa con inventory read/movement, BCV y checkout, recuperando cambios de las PR fuente sin fusionar ramas antiguas divergidas.


## INSTRUCCIÓN EXPLÍCITA DEL PROPIETARIO — BACKLOG PR Y LIBERACIÓN

El propietario confirma que el backlog comunicado es de 26 PR y que el objetivo es completarlas y fusionarlas cuando cada una supere **todas** sus verificaciones y sea segura para integrarse. El número debe reconciliarse con GitHub en vivo (puede cambiar). No fusionar en bloque ni por CI verde aislado; tampoco dejar una PR elegible esperando a que finalicen todas las demás. Integrar raíz primero, actualizar/rebasar dependientes, preservar cambios únicos y mantener máximo dos frentes.

Para cada PR: revisar diff/base/head/dependencias, tests funcionales y de regresión, seguridad, migraciones/roles cuando aplique, typecheck/build/E2E, checks obligatorios del SHA final, reviews solicitadas y branch protection. Si todo pasa y no queda riesgo material, usar la autorización permanente de merge sin volver a preguntar; luego comprobar merge SHA, checks post-merge y despliegue, diferenciando preview y producción.

La liberación global requiere evidencia end-to-end y cierre de P0/P1, especialmente baseline y secuencia de migraciones, privilegios PostgreSQL efectivos mínimos y separación runtime/migrator/backup, integridad de inventario/ventas, auth y permisos, importes exactos sin descuentos, BCV verificable, backup/restore + RPO/RTO, alertas, seguridad, coste $0 y smoke test autenticado de producción. La autorización de merge no autoriza operaciones sensibles en Neon main, migraciones remotas, roles/grants, secretos, datos reales, Cloudflare manual, DNS o billing.
## CHECKPOINT DE CONTINUIDAD — 2026-11-06 03:49 UTC — estado vivo tras PR #240

Continuar desde el estado real de GitHub, no desde los snapshots históricos que siguen debajo.

### Estado verificado
- `main` = `71d6434a1877b5e618a093e60472621af8ef790f`. PR #240 está fusionada con 9/9 check-runs SUCCESS en su merge SHA. PR #213 también está integrada en `0f2c142a8e3dc624437e3c6c36c0951c64d3890b`.
- PR #215 está cerrada sin merge; su handoff server-side fue integrado mediante #240. PR #218/#220 siguen Draft con base heredada de #215: portar/reconciliar su diff con el código de main antes de considerar sus checks.
- 25 PR abiertas. PR #200 HEAD `a8e726e811e5b44b1561982be3b064059f505722` (33 ahead/2 behind; 19/19 checks success). PR #233 HEAD `a8e726e811e5b44b1561982be3b064059f505722` (9/9 checks success) y representa la pila funcional más integrada, pero sigue Draft.
- El éxito de Pages/Workers checks es evidencia del build/deployment reportado por CI; no se ha demostrado smoke test autenticado de producción.

### Bloqueadores P0 confirmados por lectura
1. Neon main carece de logins `microapp_runtime` y `microapp_migrator`; los roles backup/service/owner heredan `pg_write_all_data` vía `neon_superuser`, y `cloud_admin` es superuser.
2. No existe `public.schema_migrations`; el esquema `public` está poblado. El runner requiere conexión directa como migrator y falla cerrado con `MIGRATION_BASELINE_REQUIRED` para un esquema poblado sin ledger. No intentar ejecutarlo contra Neon main.
3. La numeración colisiona: main tiene `0005_auth_bootstrap_attempts`; el stack tiene `0005_warehouse_inventory` y repite la misma migración auth como `0010_auth_bootstrap_attempts`. SQL de auth 0010 y 0005 de main es el mismo blob.

### Secuencia candidata a consolidar (aún no implementada)
0001 initial → 0002 Google identity → 0003 branch scope → 0004 register shifts → 0005 auth bootstrap (main) → 0006 warehouse inventory → 0007 register shift roles → 0008 audit append-only → 0009 inventory count validation → 0010 balance-ledger coupling → 0011 runtime lock helpers → 0012 runtime grants → 0013 BCV precision/grants → 0014 no-discount sales → 0015 atomic checkout.

Actualizar todos los nombres SQL/assertions, pasos explícitos de migration-check/CI, runner tests y documentación. Retirar la copia 0010 auth y utilizar la migración/assertions 0005 ya fusionadas. Probar orden completo, checksums, rollback/injected failure, ledger gaps, role smoke y regresión API en PostgreSQL 18 efímero.

### Siguiente ejecución recomendada
1. Inspeccionar diff completo y bases actuales de #200, #204/#205/#207–#211 y #218–#233. Evitar fusionar PRs encadenadas con bases antiguas.
2. Preparar una única rama integrada desde main actual para la reconciliación de migraciones y sus pruebas, conservando los cambios de dominio y eliminando la duplicidad auth.
3. Diseñar baseline/adopción de la Neon poblada. Comparar el esquema real contra migraciones 0001–0005 y ownership/ACLs; no insertar filas de ledger por suposición. La provisión de roles/grants y cualquier migración remota siguen requiriendo autorización específica.
4. Mantener #200/#233 y endpoints dependientes de tablas nuevas sin merge/despliegue hasta resolver el P0 de runtime/migrator y un rollout seguro.
5. Mantener BCV y checkout con decimales exactos; no reintroducir descuentos.

### Evidencia persistente
- Comentario de auditoría en PR #233, ID `6676411612`, contiene la secuencia candidata y bloqueos.
- Merge #240: `71d6434a1877b5e618a093e60472621af8ef790f`, 9/9 checks success.
- Neon: consultas exclusivamente SELECT; no se cambiaron roles, grants ni datos.
- Producción: **NO LISTA**. No se ha probado un smoke test de producción.

---

## CHECKPOINT ACTUAL — 2026-11-06 UTC — fuente de verdad

> Este bloque supersede checkpoints antiguos. Si una sección histórica contradice este estado o `AGENTS.md` / `docs/AI_COLLABORATION_AND_PR_POLICY.md`, prevalece la política permanente y el estado vivo. Revalidar GitHub antes de cada acción.

- Repo `BTF14/Micro-app`; main `0f2c142a8e3dc624437e3c6c36c0951c64d3890b`.
- El propietario autoriza merge a main al pasar todos los gates y acepta Pages/Workers auto-deploy inherente. No pedir reconfirmación por PR. No cubre cambios manuales de Cloudflare, secretos, DNS, billing, roles/grants, migraciones o datos reales de Neon.
- Últimos merges: #237 (política), #206 (deps) y #213 (rate limit OAuth). #213 cubre start/bootstrap/callback con HMAC de GOOGLE_CLIENT_SECRET existente, CF-Connecting-IP, contador atómico y fail-closed; checks post-merge SUCCESS. #214 cerrada como duplicada. Backlog: 26 PR abiertas.
- Hallazgo Neon main, solo lectura: `backup_readonly`, `neon_service` y `neondb_owner` son miembros de `neon_superuser`; este hereda `pg_write_all_data`. `cloud_admin` es superuser. El supuesto rol backup readonly y el rol de servicio incumplen el principio de mínimo privilegio. No se leyeron secretos ni se modificó DB; identidad de cada Worker binding sigue sin mapear.
- #200: HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 33 ahead/0 behind, 30 archivos; check-runs/workflows SUCCESS. Sigue Draft porque las tablas de inventario 0005 no existen en Neon main. No fusionar hasta que migración/runtime estén preparados y autorizados.
- #213 merge SHA `0f2c142a8e3dc624437e3c6c36c0951c64d3890b`. #214 cerrada; el trabajo de bootstrap handoff distinto se conserva en #215.
- #215: Draft sobre #214; preservar handoff server-side + streaming body, eliminar rate-limit duplicado/secreto nuevo y portar sobre #213. Migración 0010 exige grants reales; no fusionar antes de resolver runtime/migrator.
- #224 runtime grants harness; #226 migration runner; #227 BCV dependen de la cadena de roles/migraciones. No se han aplicado migraciones 0005–0013 a Neon main.
- Issue #53 permanece OPEN/P0. Producción NO LISTA. Checks sintéticos no verifican grants efectivos, migraciones remotas, backup real ni smoke tests reales.
- Próxima secuencia: (1) plan de remediación de roles, (2) migrator/runtime separado y grants, (3) migración segura con rollback/restore, (4) portar #215, (5) integrar inventario y BCV raíz primero. Máximo dos frentes activos; no crear PR duplicadas; continuar al siguiente paso seguro sin pedir autorización de merge repetida.


---

# Handoff operativo — continuidad Micro-app — 2026-11-01 UTC

## Handoff — adopción ODD y evaluación ECC/E2E — 2026-11-04

- Repositorio: BTF14/Micro-app. Revalidar rama, HEAD, PR y checks en vivo antes de continuar.
- PR #197: `https://github.com/BTF14/Micro-app/pull/197`; rama `chore/agent-governance-speckit-20261104`; abierta como Draft, sin merge. Base SHA observado en la metadata de PR: `705d3db3220894c7d3baca8dc7e7a6b623dfbb94`. HEAD documental más reciente al escribir este checkpoint: `7f44102792855f2c39f5393fad2e8bd55c27b0d3`; verificar que no haya commits posteriores.
- ODD es el workflow predeterminado, definido en `docs/ODD_WORKFLOW.md`. El SDD workflow está retirado y `docs/SDD_WORKFLOW.md` redirige al nuevo documento. Los documentos de dominio en `docs/sdd/` permanecen vigentes y no deben borrarse por esta transición.
- Trabajo sustancial/crítico: un solo `odd/tasks/<feature>.md` antes de editar código. Trabajo pequeño: sin artefactos innecesarios. GitHub es la memoria durable; Engram no está instalado ni es requisito.
- Spec Kit v1.3.0: evaluación anterior archivada en `docs/SPEC_KIT_ADOPTION.md`; CLI no instalada/ejecutada. No instalar ni invocar como flujo activo.
- ECC: evaluación documental, licencia MIT declarada, soporte target Copilot CLI; no instalar perfil full ni hooks. Seleccionar skills concretas solo tras fijar release y revisar permisos/coste/telemetría.
- tester-army/e2e: evaluación documental, Apache-2.0 declarado; framework en desarrollo hacia 1.0, telemetría anónima documentada. No instalar ni añadir a CI. Candidato a piloto aislado tras estabilizar Playwright determinista y demostrar coste $0.
- RDD es independiente de ODD y no se activa automáticamente.
- **Gates intactos:** presupuesto $0; no tocar main/Neon producción/datos reales; no desplegar ni fusionar; Seguridad Nivel 1 no está cerrada mientras falten RPO/RTO, alerta externa y evidencia de coste $0; respetar la matriz aprobada y no crear lógica comercial nueva hasta cerrar los gates aplicables.
- PR #196 permanece independiente y Draft; PR #190/#193 e issue #53 no fueron modificadas por este trabajo.
- HEAD `a8e726e811e5b44b1561982be3b064059f505722` tuvo 9/9 workflows en success (CI, Playwright E2E, migraciones PostgreSQL, Semgrep, Security, Secret history, Dependency Review, documentación y dashboard). ODD-09 quedó cerrado. Este checkpoint puede generar un commit documental posterior: revalidar el HEAD vivo y sus checks al retomar.
- Próximo paso: revisar diff completo, validar enlaces/documentación y obtener CI del HEAD exacto desde un entorno que dispare Actions; corregir errores y dejar PR #197 Draft. No instalar herramientas externas en este paso.

---

> No reiniciar el proyecto. Este handoff describe el último estado comprobado; verificar GitHub en vivo antes de actuar.

## Estándar frontend aprobado — 2026-11-01

- El propietario aprobó `docs/FRONTEND_DESIGN_STANDARD.md` como estándar transversal para UI/UX y frontend.
- Antes de diseñar o implementar vistas, leer ese documento y `.agents/skills/micro-app-stack-guidance/SKILL.md`.
- Objetivo de accesibilidad: WCAG 2.2 AA; AAA cuando sea viable. Revisar contraste, teclado, foco, responsive (375/768/1280 px), estados de carga/vacío/error/éxito y patrones POS.
- Aplicación gradual: nuevas funcionalidades y pantallas modificadas. No rehacer todo el frontend ni declarar conformidad de pantallas existentes sin auditoría.
- El cambio es documental: no altera runtime, dependencias, despliegues ni producción.

## Punto exacto de reanudación

- Repositorio: `BTF14/Micro-app`. `main` verificado: `7ff887328f25cffff69ccb9e89bbb1ba25200aea` (merge PR #191, 2026-11-01).
- **PR #190:** abierta como Draft, no fusionada; rama `feat/org-catalog-read-endpoint-20261101`, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base `main` `88213507d088b82ea9231bbc72f49afade7ec99b`. Mantenerla independiente y no fusionar sin aprobación expresa.
- **PR #191:** fusionada el 2026-11-01. Merge commit y `main`: `7ff887328f25cffff69ccb9e89bbb1ba25200aea`. El estándar frontend está en `docs/FRONTEND_DESIGN_STANDARD.md` y se integra en `AGENTS.md`, el skill de stack, accesibilidad y colaboración.
- **PR #187 (merge `40244698e95d78122011019e456f3d8b392fb05c`):** corrige `docs/sdd/role-permission-decision-matrix.md` §2 (caja). La aprobación original (PR #182) había otorgado a Owner/Admin la facultad de cerrar/reabrir el turno de otro miembro ("cierre por supervisor"), lo cual contradice `docs/sdd/REGISTER_SHIFT_MODEL.md` §2/§4 (sin cierre por supervisor en la política base; reapertura bloqueada por trigger de PostgreSQL en la migración 0004 para todos los roles, incluido Owner — no solo una cuestión de permisos de aplicación). Corregido con filas de denegación explícita; cualquier excepción futura (p. ej. cierre forzado por soporte) requiere un diseño de permiso, motivo obligatorio y auditoría aprobados aparte por el propietario.
- **Auditoría de Seguridad Nivel 1 — realizada 2026-11-01** (branch protection, backups, Dependabot, cabeceras/CORS/bundle). Resultados volcados en `docs/SECURITY_ROADMAP.md` (sección "Nivel 1") y resumidos en `docs/CURRENT_STATE.md`. **Corrección de precisión (2026-11-01, misma sesión):** una versión anterior de este párrafo decía "todos los controles de Nivel 1 están implementados y verificados" y "Seguridad Nivel 1 completa" — eso era impreciso. Lo verificado con evidencia reproducible es: protección de `main` (en vivo), Dependabot (config + ver nota de alertas abajo) y cabeceras/CORS/bundle (en vivo). **Backups no está cerrado**: la restauración técnica y la prueba sintética con datos poblados pasaron, pero RPO/RTO no están medidos, no hay alerta externa fuera del resumen de GitHub Actions, y el coste $0 no está confirmado con evidencia (ver desglose completo en `docs/BACKUP_AND_RECOVERY.md` §6 y §8). No declarar Nivel 1 cerrado mientras ese punto siga abierto.
- **Dependabot — alertas revisadas por el propietario el 2026-11-01:** el propietario confirmó visualmente en `https://github.com/BTF14/Micro-app/security/dependabot` (filtro `is:open`): **0 alertas abiertas, 15 cerradas**. Esta IA no pudo leer `/repos/BTF14/Micro-app/dependabot/alerts` vía API (403 `Resource not accessible by integration`); el dato proviene de la captura de pantalla del propietario, no de una verificación automatizada propia. Tratar como evidencia válida pero de fuente manual, no reproducible por CI.
- **Punto "inventario" revisado y sin contradicción:** el documento externo que motivó esta auditoría flagueó una posible ambigüedad entre el alcance "sucursal" de Inventory en la matriz y que `products.stock_quantity` sigue siendo organizacional. Se revisó: la matriz ya aclaraba esto correctamente desde su aprobación original (sección "Límites que se mantienen vigentes"); no requirió corrección.
- **Issue #78 (CORS): CERRADA el 2026-10-31.** PR #181 añadió `.github/workflows/cors-verification.yml` (manual + semanal, runner con salida completa a internet, a diferencia de los sandboxes de IA de este proyecto, que confirmaron `403` en el `CONNECT` saliente tanto hacia el Worker como hacia Pages). PR #183 lo reforzó con aserciones explícitas de status HTTP/código de salida de `curl` y un tercer preflight pidiendo `Access-Control-Request-Headers: authorization,content-type`. PR #185 añadió `.github/workflows/frontend-bundle-verification.yml`, que descarga el bundle JS realmente publicado en Pages y confirma que contiene la URL de API canónica (no solo el código fuente versionado). Evidencia real en runs [41186202382](https://github.com/BTF14/Micro-app/actions/runs/41186202382), [41186391247](https://github.com/BTF14/Micro-app/actions/runs/41186391247), [41254331839](https://github.com/BTF14/Micro-app/actions/runs/41254331839) (CORS) y [41255425480](https://github.com/BTF14/Micro-app/actions/runs/41255425480) (bundle): todos `success`. Origen permitido recibe ACAO/ACAC/métodos/headers correctos; origen externo no recibe ACAO; el bundle publicado contiene `[URL WORKER REDACTADA]`. Ambos workflows quedan como guardia de regresión semanal. **Pendiente real fuera de alcance de IA:** verificación autenticada del dashboard de Cloudflare, requiere al propietario.
- **Matriz de permisos por rol (`docs/sdd/role-permission-decision-matrix.md`): APROBADA el 2026-10-31, corregida el 2026-11-01** (PR #182, corrección en PR #187). El propietario decidió explícitamente ventas/descuentos, devoluciones/anulaciones y gestión de miembros/políticas; delegó explícitamente a criterio técnico catálogo/inventario, caja y reportes/auditoría. **No implementa nada**: cero endpoints comerciales, cero middleware de autorización en `apps/api/src`.
- Auditoría de callsites (2026-10-31, solo lectura): `resolveTenantContext`, `resolveBranchContext`, `resolveOpenCashierRegisterShift` son fail-closed y correctos en su SQL, pero no tienen ningún callsite de producción — solo los invocan sus propios archivos de test. No se encontró defecto que corregir.
- **Issue #53 sigue ABIERTA**: falta implementar los endpoints comerciales siguiendo la matriz aprobada, el middleware de autorización server-side, y pruebas automatizadas de aislamiento cross-tenant/rol en PostgreSQL desechable, antes de poder cerrarla.
- Arquitectura: `organization_members.role` es un rol único por miembro/organización; `branch_memberships` solo asigna acceso a sucursales, sin roles. Inventario organizacional; caja por turnos y apertura/cierre ordinario.

## Orden de trabajo

1. Diseñar e implementar los primeros endpoints comerciales (sugerido: empezar por lectura de catálogo/inventario, el caso más simple y de menor riesgo) siguiendo exactamente `docs/sdd/role-permission-decision-matrix.md` (ya corregida en su sección de caja), con middleware server-side que encadene `resolveTenantContext` → `resolveBranchContext` → `resolveOpenCashierRegisterShift` donde aplique, denegando por defecto.
2. Antes de fusionar cualquier endpoint comercial: pruebas automatizadas de aislamiento cross-tenant (organización A nunca lee/escribe datos de B, ni manipulando IDs) y de aislamiento de rol, con PostgreSQL desechable.
3. Registro de auditoría (Nivel 2, punto 7 de `docs/SECURITY_ROADMAP.md`) para acciones sensibles antes de considerar el gate de #53 completo.
4. Revisar periódicamente el workflow `cors-verification.yml` (corre solo automáticamente los lunes); si falla, es una regresión real de CORS, no un falso positivo de entorno.
5. No asumir que la aprobación documental de la matriz habilita por sí sola producción ni que sustituye las pruebas de aislamiento.
6. No bloqueante para #53, pero pendiente: medir RPO/RTO de backups, confirmar coste $0, decidir sobre alerta externa de backups, y que el propietario revise manualmente las alertas de Dependabot en GitHub.

## Restricciones no negociables

- Cloudflare Pages/Workers, Neon PostgreSQL. Presupuesto USD 0.
- No tocar Cloudflare producción, tráfico, deployments productivos, variables, secretos, DNS, billing, Neon main ni datos reales.
- PostgreSQL desechable primero; no ejecutar migraciones remotas.
- No reescribir historial Git ni entradas previas de `docs/STATE_JOURNAL.md`.
- No afirmar pruebas, revisiones, aprobaciones o verificaciones sin evidencia.
- No crear endpoints comerciales, middleware ni mapeos rol→operación que se aparten de la matriz ya aprobada sin una nueva decisión explícita del propietario.

## Prompt para el siguiente chat de ChatGPT

Continúa BTF14/Micro-app como responsable técnico senior. Lee `AGENTS.md`, este handoff, `docs/CURRENT_STATE.md`, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, los registros de recursos/seguridad (incluida la sección "Nivel 1" de `docs/SECURITY_ROADMAP.md`, auditada el 2026-11-01) y los SDD de autorización/sucursales (incluida la matriz de permisos, aprobada y corregida). Verifica GitHub en vivo. `main` verificado: `c7bd0a198c30d190586aa6acd207d954f41ff7c9`. Issue #78 (CORS) está CERRADA con evidencia real reproducible (PRs #181/#183/#185, incluida verificación del bundle JS realmente publicado). La matriz de permisos de #53 está APROBADA y su sección de caja fue corregida en PR #187 (ya no permite cierre de turno por supervisor, consistente con `REGISTER_SHIFT_MODEL.md` y el trigger de la migración 0004). Seguridad Nivel 1: branch protection, Dependabot (0 alertas abiertas confirmadas por el propietario el 2026-11-01) y cabeceras/CORS/bundle están verificados con evidencia reproducible; **backups NO está cerrado** — faltan RPO/RTO medidos, alerta externa y confirmación de coste $0 (ver `docs/BACKUP_AND_RECOVERY.md` §6/§8). No declarar Nivel 1 completo mientras ese punto siga abierto. #53 sigue abierta: falta implementar endpoints comerciales con middleware de autorización y pruebas de aislamiento cross-tenant/rol, con PostgreSQL desechable — ese es el siguiente trabajo de fondo, con un alcance técnico propuesto pendiente de aprobación del propietario antes de escribir código. No tocar producción/Neon main/secretos/DNS/billing/datos reales. No te apartes de la matriz aprobada sin una nueva decisión explícita del propietario. Registrar solo hechos verificados y mantener STATE_JOURNAL append-only.

## Snapshot previo — retiro de rama heredada (histórico; no usar como estado actual)

## Actualización posterior — eliminación segura de rama heredada (2026-10-30 UTC)

- La rama original `fix/vercel-api-esm-imports` fue eliminada de GitHub mediante la sesión autenticada del propietario, después de comprobar que el respaldo `archive/legacy-api-esm-experiment-20261020` existía y apuntaba al mismo HEAD exacto: `b1330a5fa547071a5f500f0481ce88109c612f81` (compare devolvió `identical`, 0 ahead / 0 behind).
- Verificación posterior independiente: la búsqueda de ramas no devuelve `fix/vercel-api-esm-imports`; sí devuelve `archive/legacy-api-esm-experiment-20261020`. El respaldo conserva los tres commits. PR #72 permanece cerrada y no fusionada; no se borró ni modificó.
- Alcance de la operación: solo la referencia de rama original. No se modificaron otras ramas, tags, archivos, PRs, settings, deployments, integraciones, Cloudflare, Neon ni producción.
- No integrar el código archivado: es una rama ESM heredada, superada por main. El archive es evidencia/recuperación, no una línea de desarrollo activa.

## Handoff anterior (histórico; supersedido por el checkpoint y prompt superiores)

**Checkpoint verificado — 2026-10-30 UTC:** `main` = `82386c6e9300e06f8fa209aa52995b939a72442a`, merge SHA de PR #177. PR #177 fusionada; no había PR abiertas al verificar. Cloudflare autenticado, solo lectura: Worker `API_WORKER_REDACTADO` versión `49975c43` en Producción con 100% de tráfico asignado; Pages project producción `main` en el mismo SHA. El dashboard de Pages muestra una lista vacía, pero `apps/web/.env.production` versionado define `VITE_API_BASE_URL` hacia el Worker y `vite.config.ts` la carga con `loadEnv`. La página pública contiene el enlace OAuth al Worker; no se pudo inspeccionar el bundle JS ni confirmar todas las llamadas API. CORS real sigue sin probarse. La matriz comercial continúa **NO APROBADA**.

**PR activa:** [#178](https://github.com/BTF14/Micro-app/pull/178) está abierta como draft en `docs/reconcile-role-model-and-cloudflare-20261030`. Continuar y revisar esa PR; no crear otra para el mismo alcance. Revalidar su HEAD y checks en vivo después de cada actualización.

**Auditoría de hosting alternativo — 2026-10-30:** el inventario completo del repositorio no encontró configuración, dependencias, scripts, CLI ni workflows de otro proveedor de hosting. La arquitectura vigente es Cloudflare Pages + Cloudflare Workers/Hono + Neon. Se limpiaron las referencias operativas obsoletas en CURRENT_STATE, HANDOFF, PROJECT_PLAN, CONSTITUTION, ARCHITECTURE_AND_ZERO_COST y RESOURCE_REGISTRY. El diario histórico se conserva append-only. `VITE_API_BASE_URL` se mantiene porque es una variable pública de Vite que apunta al Worker; no es específica del proveedor de hosting. Se encontró una rama heredada asociada a PR #72 (cerrada sin merge), con HEAD `a8e726e811e5b44b1561982be3b064059f505722`; ese SHA exacto se preservó en `archive/legacy-api-esm-experiment-20261020` y la comparación confirmó referencias idénticas (0 ahead / 0 behind). Tras autorización explícita del propietario, se eliminó únicamente `fix/vercel-api-esm-imports` desde la interfaz GitHub autenticada. La verificación posterior confirmó que la rama original ya no aparece, el archive permanece y PR #72 sigue cerrada y sin merge. Los tres commits continúan preservados en la rama archive.

## Lectura obligatoria
1. `AGENTS.md`.
2. `docs/CURRENT_STATE.md`.
3. `docs/HANDOFF_NEXT_CHAT.md`.
4. `docs/AI_COLLABORATION_AND_PR_POLICY.md`.
5. `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md`, `docs/SECURITY_ROADMAP.md`, `docs/COMPLIANCE_AND_ACCESSIBILITY.md`, `docs/GENTLEMAN_PROGRAMMING_EVALUATION.md`.
6. `docs/API_INTEGRATION.md`, `docs/sdd/role-permission-decision-matrix.md`, `docs/sdd/OPERATION_AUTHORIZATION_ARCHITECTURE.md`, `docs/sdd/ORGANIZATION_COMMERCIAL_POLICY_CONFIGURATION.md`, `docs/sdd/MULTI_BRANCH_DATA_MODEL.md`.
7. Verificar GitHub en vivo y leer las skills del proyecto aplicables antes de editar.

## Prompt de continuación anterior (HISTÓRICO — NO COPIAR; supersedido por el prompt superior)

Continúa el proyecto existente **BTF14/Micro-app** como responsable técnico senior. No reinicies el proyecto ni repitas trabajo completado. Lee `AGENTS.md`, `docs/CURRENT_STATE.md`, este handoff, `docs/CONSTITUTION.md`, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/PROJECT_PLAN.md`, `docs/WORK_CHECKPOINT.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md`, `docs/API_INTEGRATION.md` y los SDD de permisos/sucursales. Sigue también la secuencia adicional de lectura de `AGENTS.md`. Verifica GitHub en vivo antes de cualquier cambio.

**Punto de reanudación GitHub:** repositorio `BTF14/Micro-app`; rama `docs/reconcile-role-model-and-cloudflare-20261030`; base conocida `main` = `82386c6e9300e06f8fa209aa52995b939a72442a`. El último HEAD verificado antes del commit de sincronización documental fue `a45d84eb5f51e50d3a24f9d6858b5d14efb3ce6b`; ese commit mueve la punta. Resolver el HEAD real y consultar todos los checks del nuevo SHA, no reutilizar los 11/11 Actions ni las previews del padre. PR #178: https://github.com/BTF14/Micro-app/pull/178; último estado observado OPEN, DRAFT, NOT MERGED; no marcar Ready ni fusionar sin autorización explícita.

**Evidencia del SHA padre `a45d84eb5f51e50d3a24f9d6858b5d14efb3ce6b`:** comparación 68 ahead / 0 behind; 13 archivos documentales; 11/11 Actions success (9 runs PR y 2 runs push); Cloudflare Pages y Workers previews success para el mismo SHA; 0 reviews formales y 0 threads inline. Los enlaces y run IDs están en la portada de `docs/CURRENT_STATE.md`. Branch protection no pudo confirmarse por 403 anterior.

**Revisión de los cinco hallazgos:** `VITE_API_BASE_URL` existe en `apps/web/.env.production` y `vite.config.ts` la carga mediante `loadEnv`; solo falta inspeccionar el valor efectivo en el bundle publicado. Los snapshots vivos se actualizaron con SHA/estado exactos y los anteriores quedan históricos. La rama `fix/vercel-api-esm-imports` fue eliminada y el SHA `b1330a5fa547071a5f500f0481ce88109c612f81` permanece preservado en `archive/legacy-api-esm-experiment-20261020`. Los checkpoints se alinearon con el estado real. La matriz se formula como permisos por operación/ámbito de recurso y no como roles por sucursal. Revalidar el diff completo del nuevo HEAD.

**Arquitectura y gates:** Cloudflare Pages, Cloudflare Workers + Hono, Neon PostgreSQL. Un único `organization_members.role` por miembro/organización; `branch_memberships` solo concede/revoca acceso a sucursales. Issue #53 sigue abierta y la matriz comercial **NO APROBADA**: no crear endpoints comerciales, middleware ni mapeos rol→operación antes de aprobación explícita. Inventario sigue organizacional; inventario por sucursal/almacén no está implementado. Caja conserva turnos y apertura/cierre ordinario; no introducir cierres de supervisor incompatibles.

**Issue #78 / CORS:** sigue **NO VERIFICADO**. Ambos OPTIONS reales contra `[URL WORKER REDACTADA]`, con origins `https://HOST_PAGES_REDACTADO` y `https://attacker.example`, fallaron en este entorno con curl exit 6 (`Could not resolve host`); no se obtuvo status ni headers `Access-Control-*`. Repetir solo desde un entorno con conectividad real. Inspeccionar también el bundle JS publicado para confirmar el valor compilado de `VITE_API_BASE_URL`. No modificar configuración, variables, secretos ni despliegues.

**Restricciones permanentes:** no modificar Cloudflare, tráfico, deployments, variables, secretos, DNS, billing ni producción; no tocar Neon main ni datos reales; PostgreSQL desechable primero; presupuesto USD 0. No reescribir historial Git ni `STATE_JOURNAL.md`. No afirmar pruebas, reviews, aprobaciones o verificaciones sin evidencia. Cada commit requiere revisar los checks del SHA nuevo.

---
> **Archivo histórico — no usar como estado operativo.** Las entradas siguientes se conservan para trazabilidad y describen estados de su fecha. GitHub en vivo y el checkpoint superior prevalecen.


> **Archivo histórico — no usar como estado operativo.** Los handoffs y prompts anteriores se conservan para trazabilidad; pueden contener instrucciones, ramas, SHA o estados superados. Utilizar únicamente el prompt superior y verificar GitHub en vivo.



> **Archivo histórico — no usar como estado operativo.** Las entradas siguientes se preservan para trazabilidad y pueden contener SHA, prioridades o estados que eran correctos en su fecha. Para el estado actual, usar el checkpoint de arriba y verificar GitHub en vivo.


> **Estado post-merge PR #172 — 2026-10-30 UTC:** GitHub confirma PR #172 fusionada (merge SHA y HEAD de `main`: `a7fa51d059d35fc679b53de112689a19f37fe967`). HEAD de PR validado: `2301a33810067b99ed9b8bd4e74105e65beff701`. En ese HEAD: 12 check-runs; 11 success y `Cloudflare Pages` seguía `in_progress` en la última consulta. Los seis checks requeridos por protección de `main` estaban completed/success; cero checks fallidos. PR #172 era exclusivamente documental (7 archivos, 413 adiciones, 0 eliminaciones), mergeable y autorizada por el propietario tras revisión manual y CI. Reviews formales: 0; threads inline sin resolver: 0. Codex no completó por límite de uso; revisión independiente Claude/Codex queda pendiente y no se considera aprobada. La preview Cloudflare no es certificación de producción. La matriz `docs/sdd/role-permission-decision-matrix.md` continúa **NO APROBADA**. El merge no autoriza permisos comerciales, endpoints, middleware, migraciones ni cambios de producción. Issues #53 y #78 siguen abiertas.

> **Revisión pre-merge — 2026-10-30 UTC:** PR #172, HEAD previo `6ade1ed1daad8a50b34eb6fd33c5767255d3aa93`, base `main` en `a6db2dcaf57e2a0bf1735eb282c3ac2256cd314c`. GitHub reportó 12/12 check-runs completados con éxito; los seis checks requeridos por protección de `main` están incluidos y verdes. Diff documental: 7 archivos; sin runtime, esquema, migraciones, workflows, secretos, datos ni infraestructura. Revisión manual del alcance y del contenido realizada; no hay reviews formales ni threads inline. La revisión Codex no pudo completarse por límite de uso, por lo que **no se considera aprobada**. Se deja pendiente una revisión independiente por Claude o Codex cuando vuelva a estar disponible; esa revisión futura debe registrar hallazgos y correcciones, pero no invalida esta decisión de fusionar el cambio documental con revisión manual y CI verde. La matriz comercial sigue **NO APROBADA**; este merge no autoriza endpoints ni permisos comerciales. Consultar GitHub en vivo antes de cualquier acción posterior, porque el siguiente commit generará un HEAD nuevo y requerirá sus propios checks.

> **Snapshot de revisión GitHub — 2026-10-30 UTC:** `main` = `a6db2dcaf57e2a0bf1735eb282c3ac2256cd314c`. Antes de esta sincronización, PR #172 estaba abierta y lista para revisión, con HEAD `a8e726e811e5b44b1561982be3b064059f505722`; en ese SHA se observaron 9/11 check-runs success y 2 in progress (`verify` y `Chromium authentication smoke tests`), sin fallos. No había reviews formales ni threads inline. **Este snapshot es histórico y no identifica el HEAD de la rama después de esta edición**: consultar siempre [PR #172](https://github.com/BTF14/Micro-app/pull/172) y los checks del SHA vivo antes de actuar. Pages/Workers son previews, no certificación de producción. Issues #53 y #78 abiertas; matriz comercial **NO APROBADA**. No se modificaron `main`, Neon main, datos reales, secretos, DNS, billing ni configuración de producción.
# Handoff operativo — continuar autorización server-side — 2026-10-30 UTC

> **Instrucción para el siguiente chat:** no reiniciar el proyecto ni repetir trabajo completado. Leer esta portada y el checkpoint; después consultar GitHub en vivo antes de escribir.

## Punto exacto de reanudación

- Repo: `BTF14/Micro-app`.
- Main conocido: `a6db2dcaf57e2a0bf1735eb282c3ac2256cd314c`. Consultar el ref vivo; no asumir que sigue igual.
- Último merge runtime: PR #169, `be35a0fde3886271b6ed98b7ccc29cc1255d50e5`.
- PR #170 y #171: solo documentación/continuidad, fusionadas.
- PR activa: [#172 — server-side operation authorization architecture](https://github.com/BTF14/Micro-app/pull/172), abierta, no fusionada, base main. Rama `docs/operation-authorization-architecture-20261030`; consultar estado draft/ready y HEAD vivo.
- Último checkpoint previamente validado: `87de879b021cd4b68ce4267b138832279d4a043a` (12/12 checks success). Los commits documentales posteriores requieren validación propia; no reutilizar checks de un SHA anterior.
- Matriz `docs/sdd/role-permission-decision-matrix.md`: **NO APROBADA**. No asumir permisos desde los nombres owner/admin/cashier/inventory.
- Issues #53 y #78: abiertas al último chequeo previo; consultar estado actual.
- No hay handlers/endpoints comerciales. Los helpers de tenant, branch y turno no autorizan operaciones.
- Neon main no se tocó; no se aplicaron 0003/0004 remotamente. No cambiar secretos, DNS, billing, Cloudflare settings ni producción.

## Qué se hizo en esta continuación

1. Se revalidó `main` y PR #172 directamente en GitHub.
2. Se verificó el documento técnico contra el contrato tenant, resolvers de contexto, helper de turno, DB transaction helper y documentación API existente.
3. Se añadió `docs/sdd/OPERATION_AUTHORIZATION_ARCHITECTURE.md` con límites explícitos: autenticación ≠ tenant membership ≠ resource scope ≠ operación autorizada.
4. Se reforzó el texto para requerir revalidación de sesión dentro de la transacción y protección frente a revocaciones concurrentes/TOCTOU; no asumir columnas de versión que aún no existen.
5. Se abrió PR #172 como draft, no fusionada. No se tocó runtime, esquema, migraciones ni infraestructura.
6. En HEAD `a8e726e811e5b44b1561982be3b064059f505722`, GitHub reportó 12/12 check-runs completed/success; corresponde a ese SHA histórico, no a commits posteriores.

## Orden recomendado desde aquí

1. Consultar `main`, PR #172, diff completo, reviews/threads y checks exactos del HEAD vivo.
2. Antes de fusionar, confirmar que el HEAD vivo tiene los seis checks requeridos verdes y que no hay feedback pendiente. La matriz comercial no queda aprobada por fusionar esta propuesta.
3. No programar permisos por rol hasta aprobación explícita de la matriz.
4. Cuando el propietario apruebe decisiones, cerrar catálogo de operaciones, scope por recurso y reglas sensibles.
5. Diseñar auditoría (evento, actor, scope, operación, motivo, aprobador, idempotency/correlation, retención/immutabilidad) sin afirmar que ya existe.
6. Diseñar autorización dentro de la misma transacción de cada mutación, con sesión/membresía/rol/assignment revalidados y locks/isolation definidos por invariantes.
7. Diseñar ledger de caja e inventario antes de ventas/pagos/ajustes/reversos.
8. Implementar una sola vertical slice, con pruebas PostgreSQL efímeras reales de handler, denegación sin side effects, cross-tenant/branch, revocación concurrente, rollback e idempotencia.

## Gates que no se deben saltar

- No inferir permisos comerciales de roles, sucursal asignada, turno abierto o configuración comercial.
- No habilitar descuentos, anulaciones, devoluciones, cambios de precio, cierres ajenos ni aprobaciones sin decisión explícita.
- No crear endpoints comerciales antes de autorización por operación y pruebas end-to-end.
- No aplicar 0003/0004 a Neon main ni ejecutar SQL en producción desde esta tarea.
- No declarar Cloudflare preview como producción validada.
- No afirmar que auditoría/ledger ya existen.
- No volver a repetir auditorías previas o reconstruir helper de turno ya fusionado.

## Archivos de continuidad a leer

`AGENTS.md`, `docs/CURRENT_STATE.md`, `docs/WORK_CHECKPOINT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/API_INTEGRATION.md`, `docs/sdd/OPERATION_AUTHORIZATION_ARCHITECTURE.md` y `docs/sdd/role-permission-decision-matrix.md`.

---

# Handoff operativo — post PR #169 — 2026-10-30 UTC

## Punto de reanudación verificado

- Repositorio: `BTF14/Micro-app`.
- Último merge con cambios de runtime: PR #169, SHA `be35a0fde3886271b6ed98b7ccc29cc1255d50e5`. PR #170 (`af08cd913a4e0e155b1b74183a71efc51e5d4646`) fue documental. Consultar el SHA vivo de `main` antes de cualquier cambio.
- PR #169 fusionada; head revisado `0c437509c0ad1a02b91c08d03d9dba62f0e9bd78`.
- PR #166–#170 fusionadas; #170 sincronizó el estado documental posterior a #169. No hay PR de código abierta.
- Post-merge en el SHA real de main: 7/7 workflows Actions success y Cloudflare Pages/Workers 2/2 success. CI confirma 7/7 tests del nuevo helper en PostgreSQL 18 desechable, además de build/typecheck y suites existentes.
- Reviews formales/threads GitHub: 0. Codex review agotó cuota; revisión manual fallback, no aprobación externa.
- Issues #53 y #78 siguen abiertos. No se modificaron.
- Migraciones 0001–0004 están en Git; 0003/0004 no aplicadas a Neon main.

## Lectura obligatoria antes de otro cambio

Seguir AGENTS.md y volver a leer: README, CURRENT_STATE, HANDOFF_NEXT_CHAT, WORK_CHECKPOINT, PROJECT_PLAN, STATE_JOURNAL, AI_COLLABORATION_AND_PR_POLICY, CONSTITUTION, DATABASE_SCHEMA, SCHEMA_REVIEW, SAAS_ARCHITECTURE_DECISIONS, SDD/MULTI_BRANCH_DATA_MODEL, SDD/REGISTER_SHIFT_MODEL, SDD/role-permission-decision-matrix.md y el skill PostgreSQL. Para mutaciones DB, leer BACKUP_AND_RECOVERY.

## Helper fusionado

- Archivo: `apps/api/src/cashier-open-shift.ts`.
- Función: `resolveOpenCashierRegisterShift(client, branchContext)`.
- El contexto debe proceder de `resolveBranchContext` tras `resolveTenantContext`; no construirlo desde request data.
- Exige role `cashier`; revalida org/branch/register/user/membership/role/assignment activos; filtra org/user/branch/open shift.
- Retorna null si no existe turno o el scope no es válido.
- `FOR SHARE OF s` mantiene el turno estable frente a cierre concurrente si el caller comparte la transacción. El helper no crea una transacción.
- Pruebas unitarias y 7 integraciones PG18 pasan. No hay endpoints comerciales ni permisos de operación implementados.

## Próximo trabajo

1. Obtener aprobación del propietario de la matriz de permisos por rol, organización y sucursal.
2. Diseñar autorización server-side por operación (incluidos actor, scope, permisos y auditoría) antes de crear handlers.
3. Solo después diseñar endpoints y pruebas transaccionales de ventas/pagos/inventario/caja.
4. Mantener pruebas PostgreSQL 18 desechables; no usar Neon main.

## Restricciones

- No endpoints comerciales antes de aprobación de permisos y diseño de autorización.
- No asumir que owner/admin pueden operar como cajero.
- No Neon main, migraciones remotas, datos reales, secretos, DNS, billing ni Cloudflare settings.
- Coste $0; no depender de Codex mientras su cuota esté agotada.
- No pedir autorización de merge de nuevo; fusionar PR futuras cuando todos los gates estén completos.

---

# Reanudación inmediata — 2026-10-30 UTC, post PR #161

**Leer primero:** [docs/WORK_CHECKPOINT.md](WORK_CHECKPOINT.md), [docs/CURRENT_STATE.md](CURRENT_STATE.md), [AGENTS.md](../AGENTS.md) y la política de colaboración.

- PR #160 y PR #161 están fusionadas. Merge #160: `be6f19486caf5cf3605c6ca6615f87e305822ea7`; merge #161: `c7abcb477afd649161176aad8cae707f5e42f632`.
- La sincronización de continuidad está integrada. No abrir otra PR solo para repetir estos checkpoints; a partir de ahora, actualizar checkpoint y journal dentro de la PR de trabajo que corresponda.
- Los 12 checks del HEAD PR #161 `a17a4b95312876f0bf4b201c6a84a323fb69fa3b` terminaron success. No equivalen a un run post-merge separado.
- Codex review falló por cuota; se realizó revisión manual fallback. Protección de rama no revalidada (HTTP 403).
- **Siguiente trabajo técnico:** cerrar arquitectura antes de endpoints comerciales. La matriz de permisos por rol/sucursal sigue sin aprobación explícita; no implementar permisos de negocio basados en la propuesta de IA.
- API: auth/health solamente; no hay handlers comerciales. `resolveTenantContext` valida sesión/membresía/organización, no permisos por operación ni sucursal y no está conectado a handlers.
- `auth_rate_limits` existe en DDL pero no tiene caller runtime.
- Esquema: stock por organización; faltan sucursales, almacenes, cajas/turnos; faltan reconciliación venta-líneas-pagos, idempotencia de pagos, consistencia stock-ledger, guard del último owner y auditoría append-only.
- `feat/neon-transaction-adapter` corresponde a PR #1 ya fusionada; rama 14 ahead/245 behind. No reabrir ni fusionar.
- No tocar Neon main, secretos, datos reales, billing, DNS ni producción. No ejecutar migraciones ni desplegar producción sin gates.

---

## Handoff histórico previo a PR #161


**Leer primero:** [docs/WORK_CHECKPOINT.md](WORK_CHECKPOINT.md), después [docs/CURRENT_STATE.md](CURRENT_STATE.md), [AGENTS.md](../AGENTS.md) y la política de colaboración.

- PR #160 está fusionada en `main`; merge commit `be6f19486caf5cf3605c6ca6615f87e305822ea7`. No reabrirla ni duplicar su trabajo.
- Los 12 checks del HEAD PR `fcb4269a459831be7858358c56e90346d5e4e9a6` terminaron en success. Esos checks cubren el HEAD de PR, no son una ejecución post-merge sobre el squash commit.
- Codex review no se completó por cuota. Se realizó revisión manual del diff y no quedaron hallazgos materiales.
- La protección de rama no se pudo revalidar por HTTP 403; no asumir que sigue configurada como en la lectura histórica del 26 oct.
- **Siguiente trabajo técnico:** completar diseño de arquitectura antes de handlers comerciales. La matriz de permisos por rol sigue sin aprobación explícita del propietario; no implementar permisos comerciales a partir de la propuesta de IA.
- Inventario verificado: API solo registra auth/health; no hay handlers comerciales. `resolveTenantContext` valida sesión/membresía/organización pero no permisos por operación ni sucursal y no aparece conectado a handlers. `auth_rate_limits` existe en DDL pero no tiene caller runtime.
- Esquema inicial: stock por organización; faltan sucursales, almacenes, cajas y turnos; faltan reconciliación venta-líneas-pagos, idempotencia propia de pagos, vínculo fuerte entre saldo y ledger, guard del último owner y política append-only de auditoría.
- La rama `feat/neon-transaction-adapter` pertenece a PR #1 ya fusionada; está 14 commits ahead/245 behind de main. No reabrir ni fusionar; el código vigente está en main.
- No tocar Neon main, secretos, datos reales, billing, DNS ni producción. No ejecutar migraciones ni desplegar producción sin superar los gates de AGENTS/CONSTITUTION.
- Documentar cada bloque significativo durante el trabajo; actualizar WORK_CHECKPOINT y STATE_JOURNAL antes de cambiar de área o cerrar el chat.

---

## Handoff histórico previo a la fusión de PR #160


**Leer primero:** [docs/WORK_CHECKPOINT.md](WORK_CHECKPOINT.md), después [docs/CURRENT_STATE.md](CURRENT_STATE.md).

- PR #160 está abierta, no draft, no fusionada. Último SHA verificado antes de esta actualización: `be9475d85e1739e3ea5fecabf69ac0104928fa98` (WORK_CHECKPOINT actualizado; CURRENT_STATE/HANDOFF/PROJECT_PLAN/STATE_JOURNAL pueden mover el HEAD después).
- En el HEAD previo `bcc667fc6ccd154b8e4f93f041e33d16c29195f0`, CI workflow `41002801690` estaba pending; siete workflows adicionales terminaron success. No declarar CI completo ni reutilizar resultados para un SHA posterior.
- Codex review agotó cuota en un SHA anterior. No es aprobación. No depender de Codex.
- **Siguiente paso inmediato:** consultar el HEAD vivo de PR #160, consultar workflows de ese SHA, completar revisión manual del diff final y mantener abierta la PR mientras cualquier check requerido esté pendiente/no verificado.
- **Después:** si todo pasa y no hay hallazgos materiales, fusionar #160 con squash, verificar main y registrar merge. La autorización general del propietario permite fusionar cuando se cumplan los gates.
- Continuar auditoría de arquitectura/API/esquema; revisar `feat/neon-transaction-adapter` sin merge ciego. Priorizar autorización por operación, aislamiento organización/sucursal, idempotencia, consistencia transaccional y rate limiting antes de endpoints comerciales.
- No modificar Neon main, secretos, datos reales, billing, DNS ni producción; no desplegar manualmente ni incurrir en costes.

---

# Reanudación inmediata — 2026-10-30 UTC

**Punto de entrada obligatorio:** [docs/WORK_CHECKPOINT.md](WORK_CHECKPOINT.md).

- PR activa: [#160](https://github.com/BTF14/Micro-app/pull/160), rama `docs/continuity-post-158-159-20261030`, abierta, no draft y no fusionada; HEAD verificado `0e6c27bac8a9ef1a9d80da109a136c34aec99a9a`, base `dbc7b6c9cf57113a38cddb4155d2917cc3aaeafc`; 14 commits y 8 archivos. Workflow runs y combined status devolvieron listas vacías para ese SHA: CI pendiente de verificación.
- La revisión automática de Codex quedó incompleta por cuota agotada; no tratarla como aprobación. Ver comentarios enlazados en WORK_CHECKPOINT.
- Se añadió a la misma PR la política de checkpoints incrementales en `docs/AI_COLLABORATION_AND_PR_POLICY.md` y se creó `docs/WORK_CHECKPOINT.md`. No abrir otra PR para este objetivo.
- **Primero:** verificar SHA actual y leer WORK_CHECKPOINT; completar sincronización de CURRENT_STATE/HANDOFF/STATE_JOURNAL; comprobar checks del SHA exacto; revisar manualmente el diff completo de PR #160.
- **Después:** continuar la prioridad técnica del estado vivo: cerrar auditoría de arquitectura/API/esquema y brechas P0; revisar `feat/neon-transaction-adapter` sin merge ciego; diseñar autorización por operación y aislamiento organización/sucursal antes de rutas comerciales.
- No repetir tareas ya verificadas ni afirmar pruebas que no se ejecutaron. No merge, producción, Neon main, secretos, DNS, billing ni cambios de infraestructura sin los gates/consentimientos aplicables.

---

# Estado vivo verificado — 2026-10-30 UTC

- **Fuente viva:** GitHub confirma `main` en `dbc7b6c9cf57113a38cddb4155d2917cc3aaeafc`. PR #158 y #159 están fusionadas; PR #160 está abierta. La protección de rama de GitHub no se pudo confirmar por API y no debe afirmarse como verificada.
- **PR #158:** merge commit `3fba9870b69a7e1ef05cc20db6d19f3ee18df51d`; auditoría documental de Cloudflare/workflows/continuidad.
- **PR #159:** merge commit `dbc7b6c9cf57113a38cddb4155d2917cc3aaeafc`; fija Node.js `24.22.2` mediante `.node-version` y pnpm `10.34.9` mediante `packageManager`, con alineación en workflows.
- **Checks del SHA exacto de main:** 9/9 completed/success, incluidos Workers Build, Cloudflare Pages, Chromium smoke, verify, secret-history scan, postgres-migration, Trivy, generate-progress y static analysis. No extrapolar estos checks a commits futuros.
- **Producción observada tras merge:** Pages `https://HOST_PAGES_REDACTADO` cargó la pantalla de acceso; Worker `[URL WORKER REDACTADA]` respondió HTTP 200 con `status=ok`, `service=API_WORKER_REDACTADO`, `stage=scaffold`. Es una comprobación básica, no una certificación funcional/comercial.
- **Neon, lectura de metadatos:** proyecto `micro-app-db`, plan `free_v3`, PostgreSQL 18, región `aws-us-east-1`; periodo de consumo mostrado 2026-10-17 a 2026-11-01. Tamaño lógico de main: 32,866,304 bytes (~31.34 MiB). Consumo del periodo: 5,645,769 bytes transferencia; 5,911 segundos compute; 23,240 segundos activo; 0 bytes escritos reportados. Ramas: 3/10; main 32.87 MB, restore-test ~33.57 MB, integrity-test ~31.69 MB. Son metadatos/contadores del proveedor, no benchmark ni capacidad SaaS.
- **Seguridad Neon:** metadatos actuales muestran `main.protected=false`, `allowed_ips.ips=[]`, `protected_branches_only=false`, `block_public_connections=false`; ramas listadas sin protección. No cambiar estos ajustes sin evaluación/plan y autorización correspondiente. No se leyó SQL, secretos, roles ni datos.
- **Protocolo README:** PR #159 ya cambió toolchain de forma concreta y verificada; README debe reflejar Node/pnpm exactos. Este checkpoint actualiza el README y continuidad para no dejar instrucciones contradictorias.
- **Guardrails vigentes:** no SQL ni cambios en Neon main; no secretos, datos reales, billing, DNS ni ajustes Cloudflare; no merge/deploy de producción sin aceptación explícita. Objetivo $0. No depender de Codex.
- **Siguiente prioridad:** cerrar lectura documental de arquitectura/API/esquema e inventariar brechas P0; revisar rama `feat/neon-transaction-adapter` con diff completo antes de rescatar nada; después diseñar tenant/branch authorization y rate limiting antes de endpoints comerciales. No prometer número de organizaciones hasta pruebas sintéticas.
- **Nota histórica:** los bloques inferiores que digan #158/#159 “abiertas”, “draft” o “no mergeadas” son históricos y quedan supersedidos por este estado vivo y por GitHub.

---

## Instrucción de continuidad para la siguiente IA

Continúa Micro app desde el estado vivo de este documento, no desde los snapshots históricos inferiores. Primero vuelve a verificar main, PRs y checks exactos. Lee `AGENTS.md`, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/CONSTITUTION.md`, `docs/PROJECT_PLAN.md`, `docs/SECURITY_ROADMAP.md`, `docs/CAPACITY_AND_LIMITS.md`, `docs/SAAS_ARCHITECTURE_DECISIONS.md` y `docs/SCHEMA_REVIEW.md`. Sigue el orden de inicio de AGENTS.md y el protocolo README. No dependas de Codex. No crees PRs de relleno. No toques Neon main, secretos, datos reales, billing, DNS ni producción. Haz auditoría estática y pruebas aisladas; distingue implementado, probado, desplegado y pendiente. Revisa `feat/neon-transaction-adapter` sin merge ciego. Antes de habilitar rutas comerciales, resuelve autorización por operación, aislamiento organización/sucursal, abuso/rate limiting y consistencia transaccional. Documenta SHA, comandos, checks y limitaciones. README solo se actualiza para avances concretos verificados.

---

# Checkpoint continuidad — 2026-10-30 UTC (Node/pnpm corregidos en PR #159)

- **PR #158** (documentación Cloudflare/CI): https://github.com/BTF14/Micro-app/pull/158. Rama docs/workflow-deployment-audit-20261030; abierta, draft, no mergeada. HEAD conocido antes de este checkpoint: 162765fac25bf3aa623a41676d56e570afabd7fd; 12/12 checks success.
- **PR #159** (pinning de toolchain): https://github.com/BTF14/Micro-app/pull/159. Rama fix/cloudflare-node-pnpm-pinning-20261030; abierta, draft, no mergeada. HEAD 57de704c03fffebfd9aee2ae91c05a0e3af7515a; 13/13 checks success.
- PR #159 añade .node-version = 24.22.2, packageManager = pnpm@10.34.9 y alinea node-version-file/pnpm exactos en CI, Playwright, AutoSkills preview, Daily Dependency Watch y Regenerate Lockfile.
- Cloudflare Pages build log del SHA 57de704 confirmó Node 24.22.2 + pnpm 10.34.9, build exitoso, sin Unsupported Engine warning; preview https://HOST_PAGES_REDACTADO. No se fusionó ni se desplegó producción.
- Mantener PRs separadas: #158 solo docs; #159 solo toolchain/workflows. No fusionar ninguna sin autorización explícita porque push/merge a main activa despliegues externos.
- No cambiar Cloudflare settings, Neon main, secretos, DNS, billing, datos reales ni producción. Objetivo USD 0. Sin Codex.

---

# Checkpoint final — 2026-10-30 UTC (PR #158 HEAD 5b1b573)

- **PR #158:** abierta, draft, no fusionada; base main = 1ee1808af4aae484a71dc24750237ff4f4d934a0.
- **HEAD actual:** 5b1b5734f3fa8024f060694e5dbc5f5f9f8ab766; cinco archivos de documentación, cinco commits, sin cambios de aplicación/workflows/migraciones.
- **Checks del SHA exacto:** 12/12 success (GitHub Actions y Cloudflare). Cloudflare Pages preview: https://HOST_PAGES_REDACTADO. Workers preview: [URL WORKER REDACTADA] Son previews, no producción.
- **Pages Settings:** main producción; root vacío; build corepack enable && pnpm install --frozen-lockfile && pnpm --filter @micro-app/web build; output apps/web/dist; build system v3; cache off; monitoring *; preview público por defecto; sin dominio custom. Detalles completos en docs/WORKFLOW_AND_DEPLOYMENT_AUDIT.md.
- **Preview isolation:** verificado en código main: API base vacía, llamadas API bloqueadas, login deshabilitado, CSP sin API en previews; _headers define CSP/seguridad para producción. Mantener pruebas de regresión.
- **Pendientes:** revisar build logs para versión efectiva Node/pnpm; evaluar pin pnpm, build cache y semántica “Fail open” sin cambiar ahora; verificar headers HTTP efectivos; revisar cuota Pages; confirmar required checks/branch protection (no confirmado).
- **Guardrails:** no merge/deploy sin permiso explícito; no tocar Cloudflare settings, Neon main, secretos, datos reales, billing ni DNS. Objetivo USD 0. No Codex.

---

## Checkpoint Pages Settings — 2026-10-30 UTC

- TinyFish accedió a Settings de Pages project, solo lectura. Production branch `main`; root directory vacío; build command `corepack enable && pnpm install --frozen-lockfile && pnpm --filter @micro-app/web build`; output `apps/web/dist`; build system v3; cache off; monitoring routes `*`; automatic deploys on; no deploy hooks; build comments on; preview access public by default; no custom domains; vars names only: `CLOUDFLARE_INCLUDE_PROCESS_ENV`, `VITE_API_BASE_URL`.
- Compatibility date `2026-10-17`; flags panel mostró True; Functions setting mostró `Fail open` (no interpretar/cambiar sin confirmar).
- Repo main confirma monorepo pnpm `apps/*`; root package requiere Node `>=24.22.2 <25` pero no fija `packageManager`. Pendiente verificar Node/pnpm efectivos en build logs; evaluar pinning en PR separada.
- Build command compila web vía `apps/web/package.json` script `tsc -b && vite build && node scripts/postbuild.mjs`; API se valida en workflows separados.
- `apps/web/public/_headers` existe: nosniff, DENY, Referrer-Policy, Permissions-Policy, HSTS, CSP. CSP prod permite API Worker. Postbuild quita Worker de CSP en preview; Vite deja API base vacía y activa preview flag; auth.ts bloquea API y App.tsx deshabilita login y muestra aviso. Preview público por defecto, pero aislamiento API está implementado en main auditada. Mantener tests de regresión.
- `_redirects` no existe en `apps/web/public/`; UI no mostró configuración de redirects/headers.
- Cache deshabilitado puede consumir más build time; medir antes de cambiar. Pages usage/billing no consultados.
- Sin cambios en configuración/infra/secretos/builds/producción. PR #158 sigue draft y no fusionada.

# Handoff prioritario — 2026-10-30 UTC (Pages audit y continuidad)

- Repo `BTF14/Micro-app`; PR #158 abierta/draft: https://github.com/BTF14/Micro-app/pull/158. Rama `docs/workflow-deployment-audit-20261030`. No mergear.
- Corregir auditoría CI: duplicación general potencial solo `secret-history-scan.yml` (push ** todas las ramas) y `security-scan.yml` (push sin filtro). Los demás workflows restringen ramas/paths o son manuales/programados. Ver `docs/WORKFLOW_AND_DEPLOYMENT_AUDIT.md`.
- Cloudflare Workers Free $0: 100k req/día, 10ms CPU/req, 3.000 build minutes/mes, 100 Workers, 5 Cron triggers. Worker `API_WORKER_REDACTADO`: main producción; docs branches previews. PR #158 preview Worker successful.
- Cloudflare Pages project: producción branch `main`, auto deploy push main. Último deploy prod observado activo: commit `1ee1808af4aae484a71dc24750237ff4f4d934a0`, URL `https://HOST_PAGES_REDACTADO`; primary `https://HOST_PAGES_REDACTADO`. PR #158 commit `79be208` preview successful `https://HOST_PAGES_REDACTADO`; `d3f056b` preview `https://HOST_PAGES_REDACTADO`. No confundir previews con producción.
- Pages mostró 15 deployments recientes (1 prod + 14 previews), 1.100 total en historial; todos los 15 visibles success. No implica historial completo sin fallos.
- Settings de Pages no cargó: build command, output dir, root dir, framework, env, Functions, redirects, headers y uso/cuotas no disponibles. No inventar.
- No custom domain visible. Push/merge a main despliega producción. Merge y deploy separados; no autorizar deploy por inferencia.
- Rulesets API vacío, legacy branch protection 403; protección/contextos requeridos no confirmados.
- Sin Codex; no Neon main/SQL remoto; no secretos/datos reales; no billing/upgrade; no cambios Cloudflare/DNS/tráfico. Objetivo $0. Capacidad multi-tenant no medida.

## Próximos pasos
1. Completar Settings Pages read-only.
2. Confirmar required checks y evaluar los dos triggers push amplios.
3. Revisar PR #158 diff/checks SHA exacto, mantener draft.
4. Continuar arquitectura y pruebas sintéticas aisladas.

---

# Handoff prioritario — 2026-10-30 UTC (Cloudflare y corrección de auditoría CI/CD)

> Continuar el mismo proyecto. Este checkpoint corrige explícitamente una conclusión equivocada de la auditoría anterior.

- **Repositorio:** `BTF14/Micro-app`.
- **PR #158:** https://github.com/BTF14/Micro-app/pull/158 — abierta, draft, documental; mantener sin merge hasta autorización explícita de producción.
- **Rama PR:** `docs/workflow-deployment-audit-20261030`. HEAD observado antes de actualizar: `d3f056b780ddad62deb5c1e1c0f1679bba19bb50`; base `main` = `1ee1808af4aae484a71dc24750237ff4f4d934a0`.
- **Corrección CI:** no son siete workflows sin filtros. Solo `secret-history-scan.yml` (push todas las ramas) y `security-scan.yml` (push sin filtro) tienen potencial duplicación general con PR. CI/Playwright/Semgrep restringen push a main; migration-check y project-progress usan ramas explícitas; otros workflows tienen filtros paths/branch. Leer siempre `docs/WORKFLOW_AND_DEPLOYMENT_AUDIT.md`.
- **Cloudflare Workers Free:** $0/mes; cuotas observadas: 100k requests/día, 10 ms CPU/request, 3.000 build minutes/mes, 100 Workers, 5 cron triggers. Snapshot: 183 requests, 0 errores, 106,68 build minutes últimas 24 h; Worker view también 85 invocaciones y P90 CPU 10 ms. No usar esto como benchmark.
- **Worker:** `API_WORKER_REDACTADO` en workers.dev. `main` es producción observada; ramas docs son previews. PR #158 obtuvo previews exitosos de Worker y Pages confirmados por comentarios automáticos de Cloudflare; no producción.
- **Pages:** proyecto `micro-app`, URL `https://HOST_PAGES_REDACTADO/`; conectado a BTF14/Micro-app. Preview de PR #158 successful. Historial de versiones productivas, build settings y consumo Pages todavía no extraídos.
- **Logs/Traces:** aparecían desactivados; evaluar seguridad/coste antes de activarlos.
- **No confirmados:** usage restante, billing detallado, Pages deployment history/production branch, branch protection y contexts requeridos (rulesets vacío; legacy endpoint 403).
- **No Codex. No Neon main ni SQL remoto. No secretos ni datos reales. No pagos. No tocar Cloudflare/DNS/tráfico. No merge ni deploy sin permiso explícito. Producción no lista y capacidad SaaS no medida.**

## Secuencia de continuación
1. Completar Pages read-only: producción branch, root/build command, previews, versiones y Analytics/usage.
2. Confirmar checks requeridos en GitHub si la conexión permite leer branch protection; no asumir ausencia por 403.
3. Proponer optimización focalizada de los dos workflows con push amplio, solo si preserva los checks requeridos.
4. Actualizar PR #158 y ejecutar revisión manual de diff/checks exactos. Mantener draft.
5. Seguir con arquitectura org → branch → warehouse/register/shift, autorización, integridad transaccional y pruebas aisladas.

---

# Handoff prioritario — 2026-10-30 UTC (post PR #157)

> Este bloque prevalece sobre notas inferiores. Continuar el mismo proyecto y verificar el estado vivo antes de actuar.

- **Repositorio:** `BTF14/Micro-app`; **main:** `1ee1808af4aae484a71dc24750237ff4f4d934a0`.
- **PR #157:** cerrada y fusionada. Merge SHA = main. HEAD `a8e726e811e5b44b1561982be3b064059f505722`; ocho workflow runs recuperados para ese HEAD y los ocho success. No hay evidencia recuperada de CI post-merge; no afirmar que existió.
- **PRs abierta:** [PR #158](https://github.com/BTF14/Micro-app/pull/158), documental y en borrador. No fusionar.
- **Auditoría:** leer [WORKFLOW_AND_DEPLOYMENT_AUDIT.md](WORKFLOW_AND_DEPLOYMENT_AUDIT.md). No hay deploy de Cloudflare en GitHub Actions; los builds históricos de Pages/Workers parecen provenir de Git integration externa. No se puede inspeccionar el dashboard con las conexiones disponibles.
- **Peligro de merge:** push a `main` puede activar producción por integración externa. No fusionar sin autorización explícita de producción, aunque el cambio sea documental.
- **CI:** siete workflows usan ambos eventos `push` y `pull_request` sin filtros; un commit a rama con PR puede duplicar validaciones. `sdd-docs-validation` sí limita ramas y paths. Primero revisar branch protection/rulesets, luego proponer una sola optimización coherente.
- **Producto:** API auth/health únicamente; sin endpoints comerciales; tenant context no autoriza operaciones ni branch scope; esquema sin sucursales/almacenes/cajas/turnos; matriz de permisos NO aprobada; capacidad sin medir.
- **Restricciones:** no depender de Codex; no tocar Neon `main`, secretos, datos reales ni producción; no ejecutar SQL remoto; no activar servicios pagos; objetivo USD 0.

## Secuencia

1. Revisar branch protection/rulesets y los contexts obligatorios en GitHub.
2. Verificar en Cloudflare, solo lectura, Git integration, ramas de deploy, build settings y estado real de Pages/Workers.
3. Reducir duplicación CI sin eliminar checks requeridos ni aplicar paths filters sin mapa de dependencias.
4. Continuar inventario de queries/callers y ERD multi-sucursal.
5. Preparar decisiones de roles sensibles para aprobación del propietario; no implementarlas por inferencia.
6. Mantener CURRENT_STATE, PROJECT_PLAN, STATE_JOURNAL, README y este handoff alineados.

---

# Handoff prioritario — 2026-10-30 UTC

> Fuente de verdad: repositorio `BTF14/Micro-app`. Leer primero `AGENTS.md`, `docs/CURRENT_STATE.md` y `docs/AI_COLLABORATION_AND_PR_POLICY.md`. No depender de Codex: está fuera de disponibilidad por tiempo indefinido y el trabajo debe continuar con revisión manual, tests y GitHub Actions.

- **Main:** `18961456ac535146c4a1687d3b07d8f6693ce141`, merge de PR #156.
- **PR #156:** cerrada y fusionada. HEAD de PR `6c068f3e9734736ac26e51ff754e39915d660abe`; 9/9 workflows success en ese SHA. No hubo review formal ni threads; diff revisado manualmente. No se comprobó un nuevo workflow post-merge del merge SHA.
- **PRs abiertas al último chequeo:** ninguna. Volver a consultar en vivo.
- **PR #157 abierta:** `docs/post-pr156-audit-continuity-20261030`; consolida CURRENT_STATE, HANDOFF, PROJECT_PLAN, STATE_JOURNAL, SCHEMA_REVIEW, DATABASE_SCHEMA, API_INTEGRATION, SECURITY_ROADMAP y la matriz de roles. Comprobar el SHA vivo, revisar diff y exigir todos los checks obligatorios antes de fusionar.
- **API:** rutas existentes: auth register/login (ambas fail-closed), me/logout, Google OAuth GET/POST bootstrap/callback, y health. No existen endpoints comerciales HTTP.
- **Tenant context:** valida sesión/membresía/organización activas, pero no aplica autorización por operación ni sucursal; la búsqueda de callsites no encontró handlers que invoquen el helper. `withDatabaseTransaction` solo tiene uso actual en el bootstrap Google, no en operaciones comerciales.
- **Esquema actual:** organización/membresía y entidades comerciales iniciales con FK tenant-scoped; no hay sucursales, almacenes, cajas/turnos, compras/recepciones, devoluciones ni transferencias. Stock por organización. La migración inicial no está aplicada a Neon main.
- **Hallazgos SQL pendientes:** reconciliación venta-líneas-pagos; consistencia stock-ledger; referencias polimórficas de movimientos; idempotencia de pagos; regla del último owner; índices y consultas a validar con datos sintéticos.
- **Matriz de roles:** sigue NO aprobada. Cajero/inventario no deben obtener acceso global; requieren asignación de sucursal, y caja/turno para operaciones de caja. La gestión de allowlist es privilegio de plataforma separado de `owner/admin` de tenant; falta definir identidad/recuperación del operador.
- **Rate limiting:** `auth_rate_limits` solo existe en el DDL; no se encontraron funciones ni callers en runtime. Verificar si Cloudflare aplica límites de cuenta y diseñar control distribuido antes de ampliar acceso OAuth/bootstrap.
- **Capacidad SaaS:** sin medir; no prometer empresas/locales concurrentes. Objetivo de coste USD 0.
- **No usar Codex, no esperar a Codex.** Revisión manual del diff completo + pruebas + workflows; si una herramienta de IA revisora no está disponible, documentar limitación sin convertirla en bloqueo artificial.
- **No producción, no Neon main, no secretos, no datos reales, no billing.**

## Secuencia de continuación

1. Verificar rama principal, PRs abiertas, PR #156 fusionada y workflows del SHA actual.
2. Completar el inventario de queries SQL y el mapa de llamadas de auth/tenant; agregar rutas y tests concretos al contrato de autorización.
3. Completar ERD organizacional y operacional sin ejecutar migraciones.
4. Preparar decisión de roles y permisos sensibles para aprobación del propietario; no inferir porcentajes ni excepciones.
5. Diseñar esquema v2 y migraciones solo después del ERD; probar desde base vacía y upgrade en PostgreSQL desechable.
6. Diseñar pruebas negativas cross-tenant/cross-branch, transacción, idempotencia y concurrencia.
7. No reabrir `feat/neon-transaction-adapter`: su PR #1 ya se fusionó el 2026-10-17 (merge `b6511d0876e33096f75df2466653449165888821`); la rama está divergida (14 ahead/242 behind). La tarea correcta es revisar la implementación vigente en main y sus callsites, no fusionar la rama histórica.
8. Actualizar README solo tras avances concretos verificados y mantener CURRENT_STATE, PROJECT_PLAN, STATE_JOURNAL y este handoff al día.

## Prompt de continuidad

Continúa el trabajo existente de `BTF14/Micro-app`, no crees un proyecto nuevo. Lee los documentos obligatorios de `AGENTS.md` y verifica GitHub en vivo. No uses ni dependas de Codex. La PR #156 ya está fusionada en main con merge SHA `18961456ac535146c4a1687d3b07d8f6693ce141`; su SHA de PR `6c068f3e9734736ac26e51ff754e39915d660abe` tuvo 9/9 workflows success. Continúa desde el inventario de API/schema/queries y los hallazgos de integridad descritos en CURRENT_STATE y SCHEMA_REVIEW. Trabaja con ramas y una PR coherente, revisa manualmente el diff, exige checks del SHA exacto y documenta todo. No despliegues producción, no toques Neon main, secretos, datos reales ni recursos pagos. No implementes endpoints comerciales ni migraciones hasta cerrar ERD, matriz de permisos y pruebas de aislamiento. Mantén el coste objetivo USD 0.

---

# Handoff prioritario — 2026-10-30

> Leer AGENTS.md, CURRENT_STATE.md y AI_COLLABORATION_AND_PR_POLICY.md. Verificar el estado vivo de GitHub antes de actuar.

- Reutilizar PR [#156](https://github.com/BTF14/Micro-app/pull/156), rama `docs/reconcile-main-after-pr155-20261029`; no abrir otra PR documental.
- Último bloque: README, AGENTS, política, Constitución y SCHEMA_REVIEW reconciliados con el estado actual de auth. Cambios solo documentales.
- Google OAuth + allowlist/bootstrap seguro, state/PKCE, sesión HttpOnly revocable y validación Google `email_verified` implementados según PR #153/#155. Login/registro por contraseña disabled/fail-closed. MFA, recuperación de cuenta/administrativa y limpieza automática de sesiones pendientes.
- API actual sin endpoints comerciales HTTP; solo identidad y health. Sucursales/almacenes/cajas/turnos no están modelados en esquema. SaaS multi-org/multi-sucursal es dirección documentada, no producto implementado.
- Capacidad no medida. Verificar límites de Neon y Cloudflare, hacer pruebas sintéticas y mantener USD 0; no prometer número de empresas/locales.
- README debe actualizarse al cerrar avances concretos y verificados, nunca para presentar propuestas como funcionalidades.
- No producción, secretos, datos reales ni Neon main.

## Próximas acciones
1. Consultar SHA actual de la rama/PR #156, base, estado, diff y workflows exactos.
2. Revisar README contra `apps/api/src/index.ts`, `google-auth.ts`, `auth.ts`, `tenant-context.ts` y `docs/API_INTEGRATION.md`.
3. Obtener revisión independiente solicitada; no autoaprobar ni fusionar.
4. Seguir auditoría read-only de rutas/esquema/constraints/índices/queries; preparar ERD org→sucursal→almacén/caja/turno y reconciliar matriz de permisos. No migraciones/endpoints comerciales antes de gates.

---

# Handoff prioritario — 2026-10-29

> Leer primero este bloque y `AGENTS.md`. Después seguir la política y los documentos canónicos. Las secciones históricas inferiores son contexto, no estado vivo.

- Repo único: `BTF14/Micro-app`; PR documental en curso [#156](https://github.com/BTF14/Micro-app/pull/156); rama `docs/reconcile-main-after-pr155-20261029`.
- PR #156 se debe reutilizar para integrar decisiones de arquitectura y continuidad; no abrir una segunda PR documental solapada.
- Última consulta: PR #156 abierta/mergeable; base `main` SHA `5a9bdc5a18a54c3c68639f52125d913d4e725b91`; 9 archivos modificados; sin reviews ni review threads. El HEAD cambia al actualizar documentos: consultar siempre el SHA vivo. En HEAD observado `a5aced77ffd1a628bb8175b91cbc7305144fb696` se dispararon 8 workflows (1 success, 4 pending/in_progress, 3 queued); esperar y verificar los resultados del HEAD más reciente en GitHub Actions antes de solicitar merge.
- Leer `docs/SAAS_ARCHITECTURE_DECISIONS.md` antes de proponer esquema, API comercial, BCV, búsqueda, caché, roles o cuotas.
- Decisión arquitectónica de dirección: una plataforma multi-organización, multi-sucursal y multiusuario; catálogo compartido por organización, stock por sucursal/almacén, caja/turno por sucursal.
- BCV y buscador siguen NO implementados. Fuente BCV aún debe investigarse; no inventar API. Búsqueda SQL indexada primero; caché de catálogo solo después de medir. KV nunca autoriza ni confirma una venta.
- La matriz de roles sigue pendiente de aprobación y debe reconciliarse con alcance de sucursal/caja. No implementar permisos comerciales basándose en celdas no aprobadas.
- No hay modelo de sucursales/almacenes/cajas ni rutas comerciales HTTP verificadas; stock actual es por organización.
- Capacidad SaaS sin medir. Revisar límites de Neon, Workers, Pages, KV y transferencia; pruebas sintéticas solamente. Presupuesto $0.
- No producción, secretos, datos reales ni Neon `main`. Producción NO lista.

- **Verificación de CI más reciente completa:** HEAD `a8e726e811e5b44b1561982be3b064059f505722` tuvo los 8 workflows requeridos en `success`, incluidos los seis contexts de protección (`verify`, `postgres-migration`, Chromium authentication smoke tests, JavaScript/TypeScript static analysis, Trivy y secret-history scan), además de Dependency Review y dashboard. Runs: 40978525543, 40978521649, 40978521865, 40978521671, 40978521571, 40978521386, 40978521350 y 40978521537. Después se añadieron dos commits documentales hasta `23cbb313ebb163d3c808f8d0953b85645262c520`; no se devolvieron runs/statuses para ese HEAD. Por tanto, **no declarar verde el HEAD actual** ni fusionar hasta verificarlo.

## Pasos para el siguiente agente

1. Confirmar branch HEAD, main SHA, estado PR #156, reviews, threads y checks exactos.
2. Revisar el diff de PR #156 completo; corregir errores documentales y esperar revisión adicional antes de merge.
3. Continuar auditoría read-only de esquema/rutas/constraints/índices/queries, y registrar evidencias.
4. Preparar ERD y matriz de propiedad/scope de organización-sucursal-almacén-caja.
5. Cerrar decisiones de roles y operaciones sensibles con aprobación explícita.
6. Diseñar API y transacciones de catálogo/inventario/compra/caja/venta/devolución, con idempotencia y pruebas negativas.
7. Investigar proveedor BCV, fuente/fecha/frescura/fallback; implementar después de validar fiabilidad y condiciones.
8. Medir capacidad antes de definir límites comerciales.

## Continuidad prioritaria — hardening de FRONTEND_ORIGIN (2026-10-29 UTC)

- Main base verificada: `0ba45e47daa5af9bbd9034690443405aa8bedf44`.
- PR #154: abierta, sin reviews; ocho workflows consultados para su SHA exacto terminaron success. Codex review falló por cuota; no existe review independiente. Respetar el gate de revisión y no fusionar.
- Rama de trabajo nueva: `fix/google-auth-frontend-origin-https-20261029`; objetivo único: alinear validación de `FRONTEND_ORIGIN` en `google-auth.ts` con `index.ts` (HTTPS salvo loopback HTTP), y añadir pruebas negativas.
- Diff revisado manualmente. En SHA `18cf2f158552ce7c97bacc66018e0cfdae60e2d3`, los 8 workflows consultados terminaron `success`, incluidos CI (build/typecheck, unit tests, PostgreSQL auth integration) y Playwright E2E. PR #155 sigue abierta; no declarar corregido en main hasta merge autorizado y verificado.
- No tocar Neon `main`, secretos, datos reales, esquema/migraciones ni producción. Previews de Cloudflare son automáticos y no son producción.
- Tras cerrar este hardening, continuar auditoría de arquitectura multiempresa y preparar propuesta de sucursales. No implementar endpoints comerciales ni permisos hasta aprobación de la matriz de roles.
- La capacidad sostenible de tenants no está medida; revisar todos los límites Neon/Cloudflare y probar en entorno sintético antes de prometer cantidades.

---

## CONTINUIDAD VIVA — después de PR #152 (2026-10-29 UTC)

- PR [#152](https://github.com/BTF14/Micro-app/pull/152) fusionada en `main`, merge commit `9376419231501f837a2d85d8741f7bfa9f57a0cc`. Los 13 checks del HEAD de PR y los nueve checks post-merge observados terminaron en `success`.
- Rama activa para la siguiente corrección: `fix/bootstrap-token-post-body-20261029`. Objetivo único: dejar de aceptar `bootstrap_token` por URL, exigir POST con cuerpo, Origin exacto del frontend configurado, campos únicos/permitidos y límite de 2 KiB; pruebas de regresión incluidas.
- No considerar el riesgo mitigado hasta comprobar CI del SHA final, revisar diff y fusionar por el proceso protegido. No autoaprobar ni saltar reglas.
- No producción, secretos ni Neon `main`; no ejecutar migraciones ni borrar ramas/backups.
- Luego retomar auditoría de consultas/constraints, contrato organización → sucursal → membresía/rol y matriz de permisos aún pendiente de aprobación.

---

## ESTADO OPERATIVO VIGENTE — respaldo cifrado (2026-10-29 UTC)

> Esta sección prevalece sobre notas históricas inferiores que todavía digan que el incidente de subida está pendiente. No borrar el historial: interpretar cada incidente según la evidencia posterior.

- **Subida del backup: VERIFICADA.** Run [40921815702](https://github.com/BTF14/Micro-app/actions/runs/40921815702) terminó en success: `pg_dump 18.6`, dump no vacío, cifrado age, checksum SHA-256, commit remoto `2b038bd`, push a la rama `main` del repositorio privado de backups y retención `deleted 0 file(s)`.
- **Par cifrado persistido según logs:** `daily/backup-2026-10-29T17-29-48Z.dump.age` y `.sha256`.
- **Restauración técnica real: VERIFICADA** en run [40955935124](https://github.com/BTF14/Micro-app/actions/runs/40955935124), tras checksum, descifrado y restauración en PostgreSQL 18 efímero. La prueba sintética automatizada es complementaria.
- Siguen pendientes la validación de datos comerciales poblados/conteos/relaciones, medición de RPO/RTO, alerta de fallo y evidencia del coste total $0.
- PR [#148](https://github.com/BTF14/Micro-app/pull/148) quedó fusionada el 2026-10-29; merge commit `0681aea75b555d5eb0b60dfec26c2706207fae45`. No está abierta y no debe reabrirse para este trabajo.
- **Plan de arquitectura:** [docs/ARCHITECTURE_EVOLUTION_PLAN.md](./ARCHITECTURE_EVOLUTION_PLAN.md). La restauración técnica está cerrada; continuar la auditoría de solo lectura de esquema, autorización, sucursales y capacidad antes de proponer cambios de código o migraciones.
- **Base de código auditada antes de esta actualización documental:** `70984baf7f6ac5a442e6c2364aaf6d7d4ebbc7d4`; PR [#151](https://github.com/BTF14/Micro-app/pull/151) está fusionada. No había PR abiertas en la consulta posterior; comprobar de nuevo antes de crear otra.
- **Capacidad:** sin medir; el proyecto Neon conectado informa `free_v3`, 10 ramas máximas y 3 existentes, incluido `restore-test-20261028`; límite lógico reportado de 512 MiB por rama y compute predeterminado 0.25 CU. El límite de empresas/sucursales sigue sin medir y Cloudflare no está verificado en vivo. Ver `docs/CAPACITY_AND_LIMITS.md`. La API expone autenticación y `GET /health`, sin endpoints comerciales HTTP aún. No se encontró tabla de sucursales en la migración inicial.
- **Seguridad a revisar:** `apps/api/src/google-auth.ts` recibe `bootstrap_token` en la URL. Es un riesgo potencial de exposición, no una filtración confirmada; revisar mitigación con POST/cuerpo y pruebas antes de cambiar el flujo.
- **Producción: NO lista.** Faltan handlers comerciales, matriz aprobada de permisos, autorización cross-tenant real, idempotencia/concurrencia, pruebas E2E, BCV/fiscalidad y validación completa de recuperación.
- Límites vigentes: no desplegar producción, no acceder a Neon `main`, no pedir ni imprimir claves privadas age, no borrar backups/recursos, y no declarar coste $0 sin evidencia.

> Estado prioritario de continuidad: la restauración técnica ya pasó y las PR #150/#151 están fusionadas. Las notas históricas posteriores se conservan, pero cualquier afirmación anterior de restauración pendiente o PR abierta está superada por este encabezado y por `docs/CURRENT_STATE.md`. No borrar el historial.

---

## REGLA PERMANENTE PARA EL SIGUIENTE CHAT — capacidad y límites (2026-10-29 UTC)

Antes de declarar listo para producción o aceptar un número de empresas, leer `docs/CAPACITY_AND_LIMITS.md` y `docs/ARCHITECTURE_EVOLUTION_PLAN.md`. El límite de organizaciones/sucursales está **sin medir**. Revisar Neon/PostgreSQL, Cloudflare Workers, Cloudflare Pages y servicios auxiliares; comprobar las cuotas vigentes y probar carga sintética en un entorno efímero/autorizado. Medir latencia, errores, CPU, conexiones, concurrencia, almacenamiento y crecimiento. Entregar capacidad demostrada, límite operativo conservador y umbrales de alerta; no inventar cifras.

No usar Neon `main`, datos reales, despliegues de producción ni servicios de pago para esta auditoría; no cambiar planes/secretos ni incurrir en costes sin autorización. Optimizar según evidencia y no introducir microservicios prematuramente.

### Estado del trabajo en curso
- Backup real: run [40955935124](https://github.com/BTF14/Micro-app/actions/runs/40955935124) verificó descarga, checksum, descifrado y restauración en PostgreSQL 18 efímero. No demuestra integridad de todos los datos comerciales ni RPO/RTO/alertas/coste $0.
- PR [#150](https://github.com/BTF14/Micro-app/pull/150) y PR [#151](https://github.com/BTF14/Micro-app/pull/151) están fusionadas. La #151 añadió `docs/CAPACITY_AND_LIMITS.md` y guardrails de capacidad; sus checks del SHA de cabeza pasaron antes de la fusión. Verificar siempre el estado vivo antes de asumir que una PR histórica sigue abierta.

## ESTADO OPERATIVO VIGENTE — respaldo cifrado (2026-10-29 UTC)

> Esta sección prevalece sobre notas históricas inferiores que todavía digan que el incidente de subida está pendiente. No borrar el historial: interpretar cada incidente según la evidencia posterior.

- **Subida del backup: VERIFICADA.** Run [40921815702](https://github.com/BTF14/Micro-app/actions/runs/40921815702) terminó en success: `pg_dump 18.6`, dump no vacío, cifrado age, checksum SHA-256, commit remoto `2b038bd`, push a la rama `main` del repositorio privado de backups y retención `deleted 0 file(s)`.
- **Par cifrado persistido según logs:** `daily/backup-2026-10-29T17-29-48Z.dump.age` y `.sha256`.
- **Pendiente:** ejecutar `.github/workflows/backup-real-restore.yml` manualmente tras configurar `AGE_PRIVATE_KEY` como secreto protegido. El workflow verifica checksum de los bytes descargados y restaura en PostgreSQL efímero, sin Neon ni recursos persistentes. También siguen pendientes RPO/RTO, alerta de fallo y evidencia de coste $0.
- La prueba sintética automatizada de restauración es complementaria; no sustituye la restauración del backup real.
- PR [#148](https://github.com/BTF14/Micro-app/pull/148) quedó fusionada el 2026-10-29; merge commit `0681aea75b555d5eb0b60dfec26c2706207fae45`. No está abierta y no debe reabrirse para este trabajo.
- **Plan de arquitectura:** [docs/ARCHITECTURE_EVOLUTION_PLAN.md](./ARCHITECTURE_EVOLUTION_PLAN.md). La auditoría comienza después de cerrar la restauración real del backup; primero lectura y diagnóstico, sin migraciones ni cambios productivos.
- Límites vigentes: no desplegar producción, no acceder a Neon `main`, no pedir ni imprimir claves privadas age, no borrar backups/recursos, y no declarar coste $0 sin evidencia.


---

## ESTADO VIVO PRIORITARIO — tras fusionar PR #137 (2026-10-29 UTC)

**Repositorio único:** https://github.com/BTF14/Micro-app  
**Main verificado:** `2f5fb9bb837cb6f75eaf691e0d7f8281113557c5` — merge de [PR #137](https://github.com/BTF14/Micro-app/pull/137). En la última búsqueda, no había PR abiertas; repetir la consulta antes de operar.  
**Autorización del propietario:** temporalmente autoriza a la IA a investigar, implementar, verificar y fusionar PRs con criterio. Calidad/seguridad por encima de rapidez. No inundar el repo de PRs ni dejar ramas/PRs de prueba olvidadas.

### Lo que realmente se hizo y lo que no

- PR #137 se fusionó. Añadió auditoría de versiones estables, plan de actualización, y `.github/workflows/daily-dependency-watch.yml`.
- **No se actualizaron dependencias en PR #137.** La actualización de paquetes sigue pendiente; no describir los majors propuestos como instalados.
- El monitor diario está en `main`, programado a las 08:15 UTC (04:15 Venezuela), con `workflow_dispatch`, permisos `contents: read`, `pnpm install --frozen-lockfile`, `pnpm outdated -r`, comprobación del último parche Node 24 LTS y `pnpm audit --audit-level high`. Es de solo lectura y no abre PR ni modifica dependencias.
- Se confirmó el run real [40829413589](https://github.com/BTF14/Micro-app/actions/runs/40829413589) en SHA `0763c70647ff11a8bcf91386a274d549246407ef`; instalación congelada y `pnpm audit --audit-level high` pasaron, con `No known vulnerabilities found`. La revisión de logs detectó que Bash ejecutó fragmentos entre backticks y que `pnpm outdated -r` no dejó un listado visible; por tanto, el run no validó bien el informe de actualizaciones. La corrección está en `fix/dependency-watch-report-20261029`; esperar CI y un nuevo run antes de declarar el monitor verificado.
- En la última consulta de checks de `2f5fb9bb837cb6f75eaf691e0d7f8281113557c5`: `verify`, Chromium auth, migración PostgreSQL, análisis estático y Trivy mostraban éxito; Workers, Pages y una instancia de scan de historial seguían en curso/duplicadas. Volver a consultar el estado del SHA exacto; no declarar todo verde hasta que termine.
- No se modificaron dependencias, lockfile, secretos, Neon `main`, datos reales ni se hizo despliegue manual en esta tarea. El check de Cloudflare puede generar su propia actividad automática; no equivale a que la IA hiciera un despliegue manual.

### Inventario declarado/resuelto que debe verificarse otra vez en main

- Node range `>=24.22.1 <25`; usar Node 24 LTS y actualizar al parche estable vigente tras comprobar compatibilidad.
- pnpm lockfile v9; no saltar automáticamente a otro major de pnpm.
- TypeScript `5.9.3` (raíz/API/web); TypeScript 7 no está aplicado.
- Hono `4.13.14`; Workers types `5.20261026.1`; Wrangler `4.152.0`.
- React/react-dom `19.3.1`; tipos React y React DOM `19.3.0`.
- Vite `7.3.7`; `@vitejs/plugin-react` `5.2.0`; jsdom `26.1.0`.
- Override crítico: `undici@7.30.1` en `package.json` y `pnpm-lock.yaml`. No aceptar que desaparezca el override o que el lockfile resuelva `undici@7.29.1`. Esto ya causó `ERR_PNPM_LOCKFILE_CONFIG_MISMATCH` y un hallazgo alto.
- PRs #117 (TypeScript 7), #118 (plugin-react 6), #119 (Vite 8) y #120 (jsdom 30) se cerraron sin merge. No asumir que esos upgrades se instalaron. Verificar releases estables/registry y compatibilidad actual antes de retomar.

### Siguiente trabajo obligatorio

1. Leer los documentos de arranque enumerados más abajo y verificar SHA de `main`, PRs abiertas, checks y workflows en vivo.
2. Confirmar que todos los checks post-merge de #137 terminaron y ejecutar el monitor diario manualmente; guardar URL del run, SHA, resultado y resumen.
3. Auditar versiones estables y advisories en el registry al momento de trabajar; priorizar vulnerabilidades explotables/alta severidad y parches compatibles, no solo números de versión.
4. Hacer una única PR coherente para la actualización técnica: primero parches/minors compatibles; migrar Vite 8 + plugin-react 6 + jsdom 30 y evaluar TypeScript 7 con revisión de engines, peer dependencies, breaking changes y pruebas. Separar cambios si mezclar majors impide aislar fallos, pero no abrir PR por paquete sin necesidad.
5. Generar el lockfile con la versión real de pnpm y mantener `pnpm install --frozen-lockfile` verde. Nunca editar resoluciones del lockfile a mano. Conservar el override de Undici o sustituirlo solo con evidencia de seguridad revisada.
6. Exigir checks verdes en el SHA exacto: verify, build/tests web y API, typecheck, migración PostgreSQL, Chromium auth, análisis estático, Dependency Review, Trivy, scan de secretos/historial y builds Pages/Workers. Diagnosticar logs y corregir causa raíz antes de fusionar.
7. Tras merge, comprobar versiones declaradas y resueltas, override, checks de main y ejecutar/documentar el monitor. Actualizar `CURRENT_STATE.md`, `HANDOFF_NEXT_CHAT.md`, `STATE_JOURNAL.md` y plan si cambia el estado.
8. Mantener los límites del proyecto: no cambiar secretos ni pedirlos, no tocar Neon `main` ni datos reales, no desplegar manualmente producción. Restauración integral con datos sintéticos sigue pendiente para la última fase. No borrar ramas/recursos a través de métodos alternativos si un control de seguridad bloquea la acción.

### Documentos que hay que leer antes de actuar

`AGENTS.md`, `docs/CONSTITUTION.md`, `docs/CURRENT_STATE.md`, `docs/HANDOFF_NEXT_CHAT.md`, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md`, `docs/SECURITY_ROADMAP.md`, `docs/BACKUP_AND_RECOVERY.md`. Las notas antiguas dentro de estos archivos son histórico; esta sección de estado vivo tiene prioridad, pero siempre revalidar contra GitHub.

---

## Prioridad del siguiente chat — auditoría de versiones y migración segura (2026-10-29)

**Repo:** https://github.com/BTF14/Micro-app  
**HEAD vivo conocido al iniciar esta nota:** 59ad394d6dc5035b114db5379b2e1680d1e7969f (merge PR #136). Antes de actuar, volver a consultar SHA de main, PRs abiertas y checks. Esta auditoría se está documentando en la rama docs/market-dependency-audit-20261029; revisar si su PR se abrió/fusionó antes de crear trabajo adicional.

### Qué quiere el propietario
Quiere versiones modernas y seguras del mercado por la evolución de amenazas y de la cadena de suministro de software. Tiene autorización temporal para que la IA revise, implemente, pruebe y fusione PRs con criterio. El propietario recalca: documentar exhaustivamente la continuidad para el siguiente chat/IA; calidad y seguridad por encima de rapidez; evitar inundar el repo con PRs de limpieza.

### Estado comprobado y corrección importante
- PR #136 solo actualizó documentación; no actualizó paquetes.
- En main: TypeScript 5.9.3, Vite ^8.3.8, @vitejs/plugin-react 5.2.0, jsdom 26.1.0, Wrangler 4.152.0, Hono 4.13.14, React/react-dom 19.3.1, tipos React 19.3.0, Workers types 5.20261026.1, override de undici 7.30.1.
- PR #117 (TypeScript 7.0.2), #118 (plugin-react 6.1.2), #119 (Vite 8.3.5), #120 (jsdom 30.1.3) están cerradas sin merge. No declarar que sus versiones están aplicadas.
- Dependabot anteriormente quitó el override undici@7.30.1 del lockfile y provocó ERR_PNPM_LOCKFILE_CONFIG_MISMATCH; Dependency Review encontró undici@7.29.1 con severidad alta. La PR #116 se fusionó tras preservar el override. Este guardrail es obligatorio.
- Última consulta de PRs: no se devolvieron PR abiertas; repetir búsqueda en vivo, porque el estado puede cambiar.

### Versiones publicadas observadas el 2026-10-29
- TypeScript 7.0.2 stable/latest: https://www.npmjs.com/package/typescript
- Toolchain vigente en main: Vite ^8.3.8. La comparación de versiones de este apunte histórico quedó superada.
- plugin-react 6.1.2 latest: https://www.npmjs.com/package/@vitejs/plugin-react
- jsdom 30.1.3: https://www.npmjs.com/package/jsdom
- Wrangler 4.154.0 latest: https://www.npmjs.com/package/wrangler
- Hono 4.13.14 estable; no migrar a 5.0.0-rc: https://www.npmjs.com/package/hono
- React/react-dom 19.3.1; tipos React 19.3.0.
- pnpm 12.16.1 latest observado, pero el repo usa lockfile v9: https://www.npmjs.com/package/pnpm
- Node 24.22.2 LTS publicado el 2026-10-28; Node 26.13.0 también aparece como LTS. Mantener línea Node 24 por ahora y probar parches.
- Las páginas indexadas de @cloudflare/workers-types no coinciden temporalmente entre sí; repo declara 5.20261026.1. Consultar registry en la ejecución real antes de afirmar que hay una versión superior; considerar wrangler types como proyecto de migración separado.

### Monitor diario de versiones y vulnerabilidades — PR #137

- Se añadió `.github/workflows/daily-dependency-watch.yml` en la rama de la PR #137; verificar que siga en esa PR y revisar checks del HEAD actual.
- Cron: 08:15 UTC diario (04:15 Venezuela), además de ejecución manual. Solo lectura: permisos `contents: read`, instalación congelada, `pnpm outdated -r`, consulta del parche Node 24 LTS e informe `pnpm audit --audit-level high`.
- La salida se guarda en el resumen de Actions. No abre PRs ni actualiza paquetes. Un audit con hallazgos high/critical hace fallar el workflow después de escribir el resumen; inspeccionar el log para separar advisories de errores de registry.
- Dependabot continúa semanal para npm y GitHub Actions. No cambiar a PRs diarias automáticas: se busca visibilidad diaria sin inundar el repositorio.
- Antes de fusionar, revisar YAML/diff y comprobar checks obligatorios del SHA exacto. Después del merge, verificar el primer run manual del workflow y dejar evidencia (run URL, SHA, resultado) en CURRENT_STATE y STATE_JOURNAL.
- No afirmar que el monitor ya corre diariamente hasta que esté fusionado y exista al menos una ejecución real. Mantener `undici@7.30.1` en ambos manifiestos de dependencia/lockfile; no editar el lockfile a mano.

### Qué hacer a continuación
1. Terminar la auditoría/documentación de esta rama y abrir una sola PR documental si no existe ya una equivalente.
2. Luego ejecutar una actualización de dependencias real en una rama aparte, generando el lockfile con pnpm real (no edición manual). Agrupar coherentemente Vite 8 + plugin-react 6 + jsdom 30; evaluar TypeScript 7 en la misma migración solo tras revisar compatibilidad. Wrangler patch/minor se puede incluir si pasa CI.
3. No tocar majors del gestor pnpm ni cambiar Node a 26 sin una prueba explícita.
4. Preservar overrides.undici = 7.30.1 en package.json y pnpm-lock.yaml; rechazar cualquier lockfile que elimine el bloque o resuelva 7.29.1.
5. Exigir checks obligatorios verdes en el HEAD exacto: verify, Chromium auth smoke tests, PostgreSQL migration, static analysis, Trivy, secret-history scan; además Dependency Review, Pages y Workers. Revisar logs si falla, arreglar causa real y evitar PRs pequeñas repetidas.
6. Después del merge, verificar manifests y lockfile en main, checks post-merge y documentar SHA, PR, versiones declaradas/resueltas, limitaciones y siguiente tarea.
7. No desplegar manualmente a producción, no cambiar secretos, no tocar Neon main ni datos reales. No realizar restore integral hasta la última fase sintética; el backup probado anteriormente tenía tablas comerciales vacías.
8. Antes de cualquier trabajo, leer AGENTS.md, docs/CONSTITUTION.md, docs/CURRENT_STATE.md, este archivo, docs/AI_COLLABORATION_AND_PR_POLICY.md, docs/PROJECT_PLAN.md, docs/STATE_JOURNAL.md, docs/RESOURCE_REGISTRY.md, docs/SECURITY_ROADMAP.md y docs/BACKUP_AND_RECOVERY.md.


---

## Arranque obligatorio — estado vivo tras PR #134 (2026-10-29 UTC)

Repositorio: https://github.com/BTF14/Micro-app. HEAD verificado de `main`: `764ed502d2a296136d311e05d081ca8e9f7cfeb9`, merge de PR #134 (reglas Dependabot/lockfile y continuidad). PR #116 y #131 también están fusionadas. En la última búsqueda no había PR abiertas; reconsultar SHA, PRs y checks en vivo antes de actuar. Leer primero `AGENTS.md`, `docs/CURRENT_STATE.md`, este handoff, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md`, `docs/SECURITY_ROADMAP.md` y `docs/BACKUP_AND_RECOVERY.md`.

### Inventario actual de versiones

- Node `>=24.22.1 <25`; pnpm lockfile v9.
- TypeScript `^5.9.3` (resuelto `5.9.3`) en raíz/API/web. TypeScript 7 NO se fusionó.
- API: Hono `^4.13.14` (resuelto `4.13.14`), `@cloudflare/workers-types ^5.20261026.1`, Wrangler `^4.152.0`.
- Web: React/React DOM `^19.1.1` (resueltos `19.3.1`), Vite `^7.1.7` (resuelto `7.3.7`), plugin React `^5.0.4` (resuelto `5.2.0`), jsdom `^26.1.0` (resuelto `26.1.0`).
- `undici@7.30.1` sigue fijado en el override y lockfile; no aceptar lockfiles que quiten el override o resuelvan `7.29.1`.
- PR #117 TypeScript 7, #118 plugin-react 6, #119 Vite 8 y #120 jsdom 30 cerradas sin merge. No presentarlas como actualizaciones aplicadas ni reintroducirlas sin plan de compatibilidad y CI verde.

### Dependabot — resultado y guardrails

- PR #116 (Hono, Cloudflare Workers types y Wrangler) está fusionada. HEAD final de PR: `5d3f2e373e75caf71af207cba61df3066b140a86`. Los checks de la PR pasaron, incluidos Dependency Review, `verify`, Chromium, migraciones, static analysis, Trivy, scan de historial de secretos y builds de Cloudflare.
- La causa de los fallos anteriores era que el lockfile generado por Dependabot eliminaba `overrides: undici: 7.30.1`, en desacuerdo con `package.json`, y resolvía `undici@7.29.1`. El arreglo de #116 preserva el override. En el `main` actual, `pnpm-lock.yaml` contiene el override y `undici@7.30.1`, y no contiene `undici@7.29.1`.
- PR #117 (TypeScript 7), #118 (plugin-react 6), #119 (Vite 8) y #120 (jsdom 30) están cerradas sin fusionar. No afirmar que sus versiones se aplicaron. No reabrir ni aplicar los upgrades sin revisar compatibilidad y plan de pruebas.
- Seguimiento post-merge completado: los checks consultados para `9f73f8ab0c1581145796f09a41f689fa4bdcf310` terminaron todos en `success`. El HEAD de documentación posterior `764ed502d2a296136d311e05d081ca8e9f7cfeb9` también tiene los checks consultados en `success`, incluidos `verify`, Chromium, migraciones, Trivy, scan de secretos/historial, análisis estático, Cloudflare Pages y Workers.

### Próximos pasos

1. **Completado:** todos los checks consultados del merge de PR #132 están en `success`.
2. Mantener `pnpm.overrides.undici = 7.30.1` coherente con el lockfile; exigir `pnpm install --frozen-lockfile` y Dependency Review verdes en toda actualización.
3. No fusionar PR solo porque sea de Dependabot: comprobar SHA exacto, diff, lockfile, seguridad y compatibilidad. Evitar múltiples PR para una causa común.
4. Continuar la hoja de ruta de seguridad; la prueba integral de restauración con datos sintéticos poblados sigue pendiente y debe quedar para la última fase.

PR #131 está fusionada y añade solo un resumen visible ante fallos de backup en Actions; no envía por sí mismo correo/push. No se tocaron Neon `main`, secretos, datos reales ni producción, y no se hizo despliegue manual.

---

## Arranque obligatorio — continuidad tras PR #130 (2026-10-29 UTC)

Repositorio: https://github.com/BTF14/Micro-app. Última referencia de `main` verificada al iniciar este trabajo: `3ce18e2aa5bcf2a8c555a47681998405a4f14509` (fusión de PR #130); reconsultar el SHA vivo antes de operar, pues cambiará al fusionarse la PR de monitorización. PR #129 corrigió la retención de 15 días y sus checks pasaron.

### Lee primero
`AGENTS.md`, `docs/CONSTITUTION.md`, `docs/CURRENT_STATE.md`, este archivo, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md`, `docs/SECURITY_ROADMAP.md` y `docs/BACKUP_AND_RECOVERY.md`. No asumir que notas históricas más abajo siguen describiendo el estado vivo.

### Secretos y rama Neon de prueba
- El propietario confirma que eliminó `RESTORE_TEST_AGE_KEY` y que `RESTORE_TEST_DB_URL` ya no aparece en la lista actual de Repository secrets; no se conoce la fecha exacta de eliminación. Nunca pedir valores ni imprimirlos.
- Los únicos secretos que el propietario reporta actualmente son `BACKUP_REPO_TOKEN` y `DATABASE_URL_BACKUP_RO`; conservarlos para el backup permanente.
- Neon todavía muestra la rama `restore-test-20261028`, ID `br-broad-dust-b7cvgjtv`, en el proyecto `ID_PROYECTO_NEON_REDACTADO`. El borrado vía herramienta fue bloqueado por controles de seguridad; no eludir el bloqueo. Si se necesita limpiar, indicar los pasos para borrarla manualmente desde la consola Neon y confirmar el ID para evitar `main`.

### Política de retención obligatoria para cualquier IA o chat
- Mantener la retención actual de **15 días**; el backup permanente se genera a diario y el workflow elimina solo los archivos cuyo timestamp UTC validado del nombre supera los 15 días, junto con su checksum.
- No borrar los backups anteriores cada vez que se crea uno nuevo. Si la ejecución nueva falla o no se valida, conservar la última copia válida y comprobar que exista una alerta visible.
- No reducir/aumentar la retención ni crear otro workflow sin revisar primero `docs/BACKUP_AND_RECOVERY.md`, coste objetivo $0 y riesgos de recuperación. Cualquier cambio debe ir en el flujo existente, con pruebas y documentación; evitar PRs fragmentadas.
- La retención automática no demuestra que un backup pueda restaurarse. La prueba aislada con datos sintéticos relacionados, el manifiesto comparativo, RPO/RTO y confirmación de notificaciones externas siguen pendientes. El workflow publica ahora un resumen visible en el run de Actions ante fallos, pero no envía por sí mismo un correo/push. La restauración se mantiene para la última fase.

### Backup permanente y siguiente trabajo
- PR #129 corrigió la retención: ahora se analiza el timestamp UTC validado del nombre `backup-YYYY-MM-DDTHH-MM-SSZ.dump.age`, y se elimina el checksum correspondiente cuando se elimina el backup vencido. CI incluye pruebas unitarias; todos los checks de ese HEAD pasaron.
- La restauración técnica del backup cifrado se verificó en PostgreSQL desechable en [run 40804665192](https://github.com/BTF14/Micro-app/actions/runs/40804665192), pero las tablas comerciales estaban vacías. El siguiente paso es preparar una única prueba aislada con datos sintéticos relacionados y manifiesto de conteos/relaciones, restaurar y comparar. Documentar RPO/RTO, alertas y coste $0.
- La restauración debe ser la última fase. No usar datos reales, Neon `main`, producción ni herramientas de pago. No recrear el workflow temporal de PR #127 y no abrir PRs fragmentadas.
- No declarar recuperación integral probada hasta que la prueba sintética poblada y las verificaciones operativas queden documentadas.

---

## Arranque obligatorio — continuidad después de PR #128 (2026-10-29 UTC)

Repositorio único: https://github.com/BTF14/Micro-app. SHA verificado de `main`: `9b4ee7d2ed704288cd0cf149c93569a698f46e1b`. PR [#128](https://github.com/BTF14/Micro-app/pull/128) está fusionada. Reconsultar el estado vivo antes de operar.

### Lee primero
`AGENTS.md`, `docs/CONSTITUTION.md`, `docs/CURRENT_STATE.md`, este archivo, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md`, `docs/SECURITY_ROADMAP.md`, `docs/BACKUP_AND_RECOVERY.md` y cualquier documento de decisión pertinente al siguiente trabajo. No asumir que un snapshot histórico sigue describiendo el estado vivo.

### Estado exacto de limpieza del restore
- PR #127 eliminó `.github/workflows/restore-test-20261028.yml` y actualizó documentación. No recrear ese workflow ni crear una PR duplicada para retirarlo.
- El propietario confirma que eliminó `RESTORE_TEST_AGE_KEY` y que `RESTORE_TEST_DB_URL` ya no aparece en la lista actual de Repository secrets; no se conoce la fecha exacta de eliminación. Nunca pedir valores ni imprimirlos.
- Los únicos secretos que el propietario reporta actualmente son `BACKUP_REPO_TOKEN` y `DATABASE_URL_BACKUP_RO`; conservarlos para el backup permanente.
- La rama Neon `restore-test-20261028` todavía existía en la última comprobación; el intento de borrado de la herramienta fue bloqueado por controles de seguridad. No afirmar que se borró ni intentar eludir el bloqueo. Si se requiere terminar la limpieza, indicar al propietario cómo verificar y borrar esa rama desde la consola Neon, comprobando el ID y evitando `main`.
- No se tocó Neon `main`, datos reales ni producción.

### Restore y opción D
Run [40804665192](https://github.com/BTF14/Micro-app/actions/runs/40804665192) fue exitoso: checksum, descifrado, `pg_restore`, 13 tablas, 186 constraints, 0 membresías huérfanas y exclusión de `auth_sessions`/`auth_rate_limits`. Las tablas comerciales/auditoría estaban vacías; esto no prueba la recuperación de un conjunto comercial poblado.
Inspección ya realizada: `.github/workflows/backup.yml` usa `pg_dump`, `age`, repositorio privado de backups y retención de 15 días. Se detectó que `find -mtime` no es fiable después de `git clone` porque los mtimes corresponden al checkout, no a la fecha del backup. La PR de corrección sustituye retención por timestamp UTC del nombre del backup y añade pruebas unitarias al CI. Tras comprobar los checks y resolver la revisión, continuar con una sola prueba aislada de datos sintéticos relacionados y manifiesto de conteos; comparar en PostgreSQL desechable y registrar límites, RPO/RTO, alertas y coste $0. No usar datos reales, Neon `main`, producción ni herramientas de pago.

### Disciplina de continuidad
Documentar en `CURRENT_STATE.md`, `STATE_JOURNAL.md`, este handoff y el documento técnico afectado. Mantener estado de cada tarea como verificado / pendiente / bloqueado y guardar SHA, PR, run IDs, causa raíz y siguiente paso. No declarar éxito si la herramienta bloqueó una operación. Una sola PR para un objetivo documental coherente, no inundar el repositorio.

---

## Continuidad verificada — restore de backup (2026-10-29 UTC)

- PR #126 fusionada. Run manual del workflow temporal: [40804665192](https://github.com/BTF14/Micro-app/actions/runs/40804665192), `success`; las cinco verificaciones terminaron en verde.
- Backup usado: `backup-2026-10-28T13-39-39Z.dump.age`. Confirmado checksum, descifrado, restauración en rama PostgreSQL desechable, 13 tablas esperadas, 186 constraints, cero membresías huérfanas y ausencia de `auth_sessions`/`auth_rate_limits`.
- Limitación: las tablas de negocio (`products`, `suppliers`, `exchange_rates`, `sales`, `sale_items`, `payments`, `inventory_movements`, `audit_logs`) estaban vacías en la copia. Se prueba la restauración técnica, no la recuperación de un conjunto comercial poblado ni la igualdad de conteos con origen.
- PR de limpieza por completar: eliminar `.github/workflows/restore-test-20261028.yml` y actualizar `BACKUP_AND_RECOVERY.md`, `SECURITY_ROADMAP.md`, este handoff, `CURRENT_STATE.md` y `STATE_JOURNAL.md`. No fusionar sin los checks requeridos.
- Después del merge, el propietario debe borrar manualmente los secretos de repositorio `RESTORE_TEST_AGE_KEY` y `RESTORE_TEST_DB_URL`, y eliminar la rama Neon desechable `restore-test-20261028`. No tocar Neon `main` ni revelar secretos en chat.
- El punto de backup de Nivel 1 sigue parcialmente pendiente: datos sintéticos poblados, manifiesto/conteos comparativos, RPO/RTO, alertas, retención y evidencia de coste $0. La aplicación no está lista para producción por los bloqueos restantes de seguridad.

---

## Checkpoint posterior a PR #114 — 2026-10-29 UTC

- PR #114 quedó fusionada por squash en `main`: [merge commit dc3fae80c485ec52c2e68c80da316df90c68ac83](https://github.com/BTF14/Micro-app/commit/dc3fae80c485ec52c2e68c80da316df90c68ac83). El HEAD revisado fue `780e057435fea4ebd6213fd973745599e71d2088`; GitHub confirmó `merged=true`.
- Los ocho workflows de PR y los dos checks externos de hosting del HEAD de PR fueron `success`. Esto no equivale a CI post-merge: en el merge SHA los estados hosting alternativo aparecen `pending` y el conector no devolvió workflows de Actions para ese SHA. Reconsultar antes de afirmar que pasó CI post-merge.
- Cloudflare Workers actualizó el estado a `Deployment successful!` y expuso URLs explícitas de preview de commit y rama: `[URL WORKER REDACTADA]` y `[URL WORKER REDACTADA]`. No se hizo despliegue manual.
- Esta actualización documental corrige la referencia obsoleta al estado abierto de PR #114 y al SHA anterior de `main`; conserva el historial previo sin reescribir decisiones antiguas.
- Siguen pendientes: restaurar el backup cifrado en PostgreSQL desechable; verificar headers CORS con HTTP real contra el Worker; decisión/aprobación de la matriz de permisos; aislamiento cross-tenant para rutas comerciales futuras. No declarar la app lista para producción. No tocar Neon `main`, secretos ni datos reales.

---

## Siguiente sesión — continuidad posterior a PR #113 (2026-10-28)

**SHA de referencia:** `4242bcef38f33a415f472fc9c04048e1eee3bdde`. Consultar HEAD/PR/Actions en vivo antes de actuar.

1. La PR #113 se fusionó: [commit](https://github.com/BTF14/Micro-app/commit/4242bcef38f33a415f472fc9c04048e1eee3bdde). La matriz de `docs/sdd/role-permission-decision-matrix.md` es una propuesta no aprobada; no implementar rutas de negocio hasta aprobación explícita o autorización nueva y concreta.
2. La revisión manual dejó en la PR tres advertencias: el descuento del 10 % es solo un ejemplo que requiere decisión; el alcance por sucursal/caja debe confirmarse; y la regla de último `owner` necesita serialización transaccional/pruebas concurrentes, no un CHECK ordinario.
3. Backup: run [40587638159](https://github.com/BTF14/Micro-app/actions/runs/40587638159) verificó cifrado, subida y checksum. Falta restauración a PostgreSQL desechable. La llave privada `age` está bajo custodia del propietario y no está en la sesión. No pedir que se pegue en el chat ni usar Neon `main`.
4. CORS de producción sigue sin prueba HTTP reciente de `OPTIONS` con origen permitido y atacante; no confundir tests del middleware con headers del Worker publicado. No usar automatización metered ni cambiar configuración Cloudflare a ciegas.
5. Issue #53: aislamiento cross-tenant de rutas comerciales todavía no se puede dar por cerrado porque esas rutas no están expuestas/probadas; issue #78: CORS/configuración efectiva sigue pendiente.
6. Auditoría de rama `security/secret-scan-current-main`: 1 ahead / 39 behind; checklist duplicado en `main`, workflow de rama usa checkout v4 mientras `main` usa v7, y su `.gitignore` omite la excepción de `apps/web/.env.production`. No fusionar ni eliminar sin revisión selectiva.
7. PR #113 tuvo workflows de PR exitosos en su HEAD exacto, pero Codex no completó la revisión por límite de uso; se hizo revisión manual. Los dos checks externos de hosting del commit de merge aparecen pendientes y no equivalen a CI posterior al merge. No declarar una segunda corrida.
8. Mantener coste $0, no crear PR duplicadas, no desplegar producción, no tocar secretos/Neon/datos reales y no marcar la app lista para producción. Priorizar tareas verificables sin saltarse las decisiones del propietario.

---

## Próximos pasos ejecutables — estado verificado 2026-10-28

1. **CORS de producción:** PR #103 está fusionada. Repetir `OPTIONS` al Worker productivo con el origin Pages autorizado y con `https://attacker.example`, guardando código HTTP y headers completos. En esta sesión el acceso web a los endpoints falló; no usar automatización metered ni cambiar variables Cloudflare a ciegas. Si no hay vía de red autorizada, continuar tareas independientes y dejar este control pendiente.
2. **Backup/restore:** run 40587638159 verificó cifrado, subida y checksum; restaura esa copia en PostgreSQL desechable y valida esquema, constraints, conteos/relaciones, duración y RPO/RTO conforme a la sección 6 de `docs/BACKUP_AND_RECOVERY.md`. La llave privada `age` está bajo custodia del propietario, no en el repositorio ni en esta sesión. No acceder ni escribir Neon `main`.
3. **Auth/tenant:** PR #111 está fusionada. El issue #53 sigue abierto: faltan rutas comerciales para demostrar aislamiento cross-tenant real y falta aprobación de la matriz de permisos por rol/organización. No declarar todo el issue resuelto.
4. **Dependabot:** el conector no permite leer alertas actuales. Mantener desconocido el recuento; no afirmar que el panel está limpio solo por el pin `undici@7.30.1` o Trivy.
5. **Adapter de Neon:** no fusionar `feat/neon-transaction-adapter` tal cual. Tiene 14 commits ahead y 124 behind; módulo database igual a main, pero pruebas más débiles y dependencias/workflow obsoletos. No borrar la rama ni PR antiguas hasta revisar si conservan cambios únicos.
6. **Inventario y protección:** al iniciar, verificar el SHA vivo de `main`, las PR abiertas y los checks de sus HEADs. La API de protección devuelve 403 y las fuentes documentales discrepan sobre el número de aprobaciones; confiar en los gates de GitHub y no sortearlos.

No presentar pruebas unitarias como prueba de producción. No hacer despliegues, cambios de secretos ni escrituras en Neon `main` sin el gate aplicable.

---




## Handoff vigente — 2026-10-28: PR #106 aisla Pages Preview de producción

- PR: https://github.com/BTF14/Micro-app/pull/106. Rama `fix/isolate-pages-preview-from-production-20261028`.
- HEAD verificado: `1d47a474351bb14f9f5e14283beec789356bafe3`; todos los checks consultados en ese SHA terminaron en success, incluido verify, Chromium auth smoke, JS/TS static analysis, dependency-review, postgres-migration, Trivy, secret-history scan, Cloudflare Pages y preview.
- Pruebas en sandbox: build de Preview pasó; bundle y CSP de salida no contienen el origen del Worker de producción; test dedicado de Preview pasó 1/1; suite web normal pasó 6/6 con el test de Preview omitido fuera de Preview; build de producción conserva la URL de API.
- HTTP real del branch Preview de Pages: HTTP 200 y CSP `connect-src 'self'`, sin permiso al Worker productivo.
- El frontend Preview no consulta sesión ni permite Google login. Esto evita que Preview use producción aunque todavía no haya API/DB de Preview aisladas. No ampliar CORS productivo ni configurar Preview con la DB real a ciegas.
- PR #106 ya fue fusionada mediante squash en `main` con commit `d5d99b3a5184d6aad36ffd9a44ff34a62346dc94`; Cloudflare Pages y Workers Builds reportaron éxito, y el endpoint público `/health` respondió `status: ok`. No se cambiaron secretos, variables/bindings de Cloudflare ni Neon. No se hizo despliegue manual.
- PR #103 permanece separada y abierta por la instrucción previa de revisión independiente. PR #105 no se debe fusionar con su override global de `undici >=7.30.1` que resuelve a 8.x.

---

## Handoff vigente — 2026-10-28: política de PR y continuidad entre agentes

- Documento normativo nuevo: `docs/AI_COLLABORATION_AND_PR_POLICY.md`. Leerlo junto con `AGENTS.md`; define alcance de PR, revisión alternativa cuando Claude/Codex no estén disponibles, verificación por SHA exacto, gates de merge/producción y continuidad entre chats.
- Se modificó `AGENTS.md` para incluir la política en la secuencia obligatoria de arranque. Estos cambios están en la rama documental `docs/ai-pr-policy-20261028`; comprobar en vivo si la PR correspondiente ya fue fusionada antes de asumir que la política está en `main`.
- Principio clave del propietario: priorizar que quede bien y seguro sobre la velocidad aparente; evitar PR redundantes y no inundar el repositorio. Reutilizar la misma PR para cambios del mismo objetivo; separar objetivos independientes.
- Claude y Codex son revisores adicionales, no bloqueo para continuar el trabajo técnico. Pero si el propietario pide explícitamente dejar una PR abierta hasta que estén disponibles, respetar esa instrucción.
- Estado CORS vigente: PR #103 (`fix/cors-preflight-coverage-20261028`) sigue abierta por instrucción del propietario hasta que Claude y Codex estén disponibles. El HEAD `a8e726e811e5b44b1561982be3b064059f505722` tuvo los workflows consultados en `success`, pero la verificación HTTP real de preflight del Worker y la estrategia segura de API/CORS para Preview siguen pendientes. No afirmar que CORS de producción está resuelto, no fusionar ni desplegar por adelantado.
- No mezclar la política general de PR con PR #103: esa PR es solo para cobertura de pruebas CORS. La política se tramita como cambio documental independiente.

---

## Handoff vigente — 2026-10-28: falta la prueba de restauración; confirmar que las alertas de Dependabot bajaron

1. **Único pendiente real del respaldo automático**: probar una restauración real (`pg_restore`) contra una base PostgreSQL desechable, con los datos actuales de Neon, y verificar conteos/relaciones — criterios de aceptación en `docs/BACKUP_AND_RECOVERY.md` sección 6. El respaldo en sí (generación + cifrado + subida) ya está verificado con una corrida real.
2. **Confirmar con el propietario** que `github.com/BTF14/Micro-app/security/dependabot` ya no muestra las 15 alertas de vitest/tinypool/undici/@vitest-mocker (se resolvieron en PR #96 subiendo vitest a 5.x) — esta IA no puede leer esa lista desde este entorno (403 de permisos), así que la confirmación tiene que venir del propietario mirando la página directamente.
3. **La IA puede fusionar sola** (aprobación obligatoria desactivada desde 2026-10-27, PR + 6 checks en verde siguen siendo obligatorios).
4. Leer `docs/COMPLIANCE_AND_ACCESSIBILITY.md` (checklist externo de cumplimiento, evaluado; la mayoría no aplica todavía al modelo actual del negocio — no reactivar esos puntos sin pedírselo antes al propietario).
5. No adelantar el negocio real (inventario, ventas, BCV) hasta: (a) cerrar la prueba de restauración del punto 1, y (b) que la matriz de permisos por rol (`docs/sdd/role-permission-decision-matrix.md`, Nivel 2 punto 5) esté aprobada — o recibir autorización explícita y nueva del propietario para avanzar en paralelo.
6. Pendiente sin resolver, no bloqueante: revisar `feat/neon-transaction-adapter` contra `main`; varios PRs viejos abiertos (#59, #67–70, #72, #73, #77, #79) sin revisar — se le ofreció al propietario hacer limpieza de esto, sin respuesta todavía.
7. Nota de entorno: `pnpm install`/`npm` siguen sin poder resolver `registry.npmjs.org` por DNS en este sandbox (reconfirmado 2026-10-28); para cualquier cambio de dependencias, usar el patrón de esta sesión (workflow de un solo uso en GitHub Actions que regenera el lockfile y lo empuja a una rama) en vez de reintentar localmente.

---

## Handoff vigente — 2026-10-27: respaldo implementado, falta 1 secreto; checklist de cumplimiento evaluado

1. **La IA puede volver a fusionar sola.** El propietario desactivó la aprobación obligatoria (prefiere eso mientras es el único con acceso de escritura); GitHub nunca deja que el autor de un PR se apruebe a sí mismo, así que con 1 aprobación requerida todo quedaba bloqueado. Sigue requiriéndose PR + los 6 checks en verde.
2. **Pendiente único y bloqueante del respaldo automático (`.github/workflows/backup.yml`):** el propietario debe agregar el secreto `DATABASE_URL_BACKUP_RO` en `github.com/BTF14/Micro-app/settings/secrets/actions` (valor ya entregado por chat, nunca commiteado, no reconstruirlo de memoria — si se perdió, regenerar el rol `backup_readonly` en Neon y pedir el valor de nuevo). Una vez agregado: correr el workflow manualmente (`workflow_dispatch`) para confirmar que corre de punta a punta, y luego hacer una prueba de restauración real en una base desechable antes de confiar en él para datos reales (criterios de aceptación en `docs/BACKUP_AND_RECOVERY.md` sección 6).
3. **Leer `docs/COMPLIANCE_AND_ACCESSIBILITY.md`** (ahora parte de la secuencia de arranque de `AGENTS.md`): evalúa un checklist externo de 20 puntos legal/privacidad/accesibilidad. La mayoría no aplica todavía (no hay pagos, cookies de analítica ni registro público) — no reactivar esos puntos sin pedírselo antes al propietario. Dos pendientes reales y baratos: foco atrapado en `HelpModal` (`apps/web/src/App.tsx`), y una auditoría de contraste de color con herramienta cuando exista una vista de negocio real que auditar.
4. **PR #91 y #92 fusionados**: decisión sobre el blueprint externo de Gemini (`docs/PRICING_CACHE_ARCHITECTURE.md`) y respaldo automático + gate de dependencias + checklist de cumplimiento.
5. No adelantar el negocio real (inventario, ventas, BCV) hasta cerrar Nivel 1 completo (ya solo falta el secreto del punto 2 y su verificación) o recibir autorización explícita y nueva del propietario para avanzar en paralelo.
6. Pendiente sin resolver, no bloqueante: revisar `feat/neon-transaction-adapter` contra `main`; varios PRs viejos abiertos (#59, #67–70, #72, #73, #77, #79) sin revisar.
7. Nota de entorno: `pnpm install`/`npm` siguen sin poder resolver `registry.npmjs.org` por DNS en este sandbox; verificar todo vía GitHub Actions en el SHA exacto. Escrituras a rutas administrativas de la API de GitHub (branch protection, secrets, creación de repositorios) siguen bloqueadas por el proxy del entorno — no reintentar, ya confirmado varias veces.

---

## Handoff vigente — 2026-10-26 (noche): main protegida (flujo cambia), decisión sobre backups pendiente del propietario

1. **`main` ya tiene branch protection activa, verificada en vivo.** A partir de ahora **todo cambio, incluidos los checkpoints de documentación, pasa por PR** — ya no se puede empujar directo a `main`. Abrir rama → PR → esperar CI en verde → **esperar que el propietario apruebe y fusione en GitHub** (la IA no puede autoaprobarse: `required_approving_review_count: 1` en vivo, aunque el propietario reportó haberlo dejado en 0 — ver la discrepancia documentada en `docs/SECURITY_ROADMAP.md` punto 1 y pedirle que la revise/confirme).
2. **PR #91 abierto, CI en verde, esperando aprobación del propietario:** evaluación del blueprint externo de Gemini (`docs/PRICING_CACHE_ARCHITECTURE.md`) — adopta el diseño del cron BCV y la caché KV, rechaza explícitamente el offline-first de ventas. No revertir ese rechazo sin autorización nueva y explícita del propietario.
3. **Respaldo automático (Nivel 1, punto 2): en progreso, no terminado.** Ya hecho: rol Neon de solo lectura `backup_readonly` y un par de llaves `age` (pública documentada en el roadmap; privada entregada una sola vez al propietario, no vive en este entorno). **Bloqueado en el destino:** R2 no está habilitado en la cuenta de Cloudflare y activarlo puede exigir tarjeta, lo que choca con la regla de $0 sin tarjetas del proyecto. Se le presentaron dos opciones al propietario (R2 con alerta de presupuesto en $0, o un repositorio privado de GitHub dedicado solo a los volcados ya cifrados). **No escribir el workflow de subida hasta que el propietario elija.**
4. Ya implementado y verificado antes de esta sesión: identidad, login, UI de acceso, centro de ayuda, Dependabot, cabeceras de seguridad. Sin pendientes conocidos ahí.
5. No adelantar el negocio real (inventario, ventas, BCV) hasta cerrar Nivel 1 completo o recibir autorización explícita y nueva del propietario para avanzar en paralelo.
6. Pendiente sin resolver, no bloqueante: revisar `feat/neon-transaction-adapter` contra `main`; varios PRs viejos abiertos (#59, #67–70, #72, #73, #77, #79) sin revisar.
7. Nota de entorno: `pnpm install`/`npm` siguen sin poder resolver `registry.npmjs.org` por DNS en este sandbox; verificar todo vía GitHub Actions en el SHA exacto. Confirmado de nuevo en esta sesión: cualquier escritura a rutas administrativas de la API de GitHub (branch protection, secrets) sigue bloqueada por el proxy del entorno (`403 ... not permitted through this proxy`) — no reintentar, es un callejón sin salida ya documentado dos veces.

---

## Handoff vigente — 2026-10-26 (tarde): hoja de ruta de seguridad adoptada, léela primero

1. **Leer `docs/SECURITY_ROADMAP.md` completo antes de hacer nada más.** El propietario pidió explícitamente priorizar seguridad/corrección sobre velocidad, pensando en que el proyecto puede escalar a varias personas. Ese documento ahora es lectura obligatoria según `AGENTS.md` y define en qué orden implementar cada cosa (Nivel 1 antes de seguir con negocio, Nivel 2 antes del primer empleado, Nivel 3 al crecer el equipo).
2. **Pendiente urgente que requiere al propietario, no a la IA:** activar la protección de la rama `main` en GitHub (instrucciones exactas en la sección 1 de la hoja de ruta). Confirmado técnicamente que este agente no puede hacerlo vía API (el proxy de red del sandbox lo rechaza con 403 aunque el token tenga permiso admin) — no reintentar eso, es un callejón sin salida ya documentado.
3. Pendiente de implementación por la IA: respaldo automático cifrado de Neon a un destino independiente (diseño en la sección 2 de la hoja de ruta — Cloudflare R2 + GitHub Action programada). No se ha empezado.
4. Ya implementado: Dependabot (`.github/dependabot.yml`) y cabeceras de seguridad (frontend `_headers` + middleware de la API). PR #85, merge `11d29b183490286a02195d7f86b94f44853d3c5c`.
5. Identidad, login, UI de acceso y centro de ayuda siguen cerrados y verificados de punta a punta (ver el checkpoint de 2026-10-26 más arriba en `docs/CURRENT_STATE.md`). No hay pendientes conocidos ahí.
6. Una vez resueltos los puntos 2 y 3 (o con confirmación explícita del propietario de que se puede avanzar sin ellos), recién ahí construir el negocio real: inventario, productos, tasa BCV, ventas. No adelantar esa parte saltándose la hoja de ruta de seguridad sin que el propietario lo autorice de nuevo.
7. Pendiente sin resolver, no bloqueante: revisar `feat/neon-transaction-adapter` contra `main`. También hay varios PRs viejos abiertos y aparentemente abandonados (#59, #67, #68, #69, #70, #72, #73, #77, #79) que valdría revisar y cerrar como supersedidos si corresponde — no se tocaron en esta sesión.
8. Nota de entorno: en el sandbox usado hasta ahora, `pnpm install`/`npm` no pudieron resolver `registry.npmjs.org` por DNS; verificar cambios de frontend/API vía los checks de GitHub Actions en el SHA exacto, no localmente.

---

## Handoff vigente — 2026-10-26: todo lo de identidad/acceso/ayuda cerrado — arrancar negocio de cero

1. Leer primero el checkpoint superior de `docs/CURRENT_STATE.md`.
2. **Estado confirmado end-to-end por el dueño en su teléfono real:** login con Google, organización "organización real del propietario", botón de logout alcanzable en móvil, enlace de WhatsApp en cualquier error de la app, y un centro de ayuda básico (FAQ + Privacidad) en el pie de página. PRs #80–#84, todas fusionadas y desplegadas. **No hay ningún pendiente conocido de identidad, acceso o UI básica.**
3. Recordatorio del bug ya resuelto que no debe repetirse: cualquier variable de entorno nueva no-secreta del Worker debe declararse también en `apps/api/wrangler.toml`, o `wrangler deploy` la borra en el siguiente despliegue (pasó dos veces el 2026-10-25).
4. **La prioridad total del siguiente chat es construir el negocio real**: inventario, productos con precio en USD, tasa BCV con conversión a VES, ventas/caja. No existe código de nada de esto todavía — todo lo hecho hasta ahora (varias sesiones) ha sido identidad e infraestructura.
5. Para agregar un usuario nuevo (más allá del primero), seguir el patrón SQL documentado en `docs/CURRENT_STATE.md` (inserciones manuales en Neon por ahora).
6. Pendiente sin resolver, no bloqueante: revisar `feat/neon-transaction-adapter` contra `main` antes de cualquier merge.
7. Nota de entorno: en el sandbox usado hasta ahora, `pnpm install`/`npm` no pudieron resolver `registry.npmjs.org` por DNS; verificar cambios de frontend vía los checks de GitHub Actions en el SHA exacto, no localmente.

---

## Handoff vigente — 2026-10-25 (noche): identidad/infraestructura terminada, ver el bug de wrangler.toml antes de tocar variables

1. Leer primero el checkpoint superior de `docs/CURRENT_STATE.md` (bloque "Estado vivo — 2026-10-25 (noche)"). Contiene el bug más importante a recordar para no repetirlo.
2. **Bug ya resuelto pero crítico de no repetir:** `wrangler deploy` borra en silencio cualquier variable del Worker que esté puesta a mano en el dashboard de Cloudflare pero no declarada en `apps/api/wrangler.toml` (solo afecta a las que NO son "Secreto"). Ya pasó dos veces en esta sesión y rompió producción ambas veces sin que el cambio desplegado tuviera nada que ver con `apps/api`. Si se agrega una variable nueva no-secreta al Worker, agregarla también a `[vars]` en `wrangler.toml` en el mismo cambio.
3. Login con Google verificado funcionando de extremo a extremo, confirmado visualmente por el usuario en su teléfono real: organización "organización real del propietario", owner `[CORREO REDACTADO]`. Botón de "Cerrar sesión" ahora también es alcanzable en móvil (PR #82, merge `f274d32a359dbba8e401897a41294fda1f33cbf8`).
4. **No queda ningún pendiente conocido de identidad/infraestructura/UI básica.** La prioridad pasa por completo a construir el negocio: inventario, productos con precio en USD, tasa BCV y conversión a VES, ventas. No existe código de esto todavía.
5. Para agregar un usuario nuevo (más allá del primero), seguir el patrón SQL documentado en `docs/CURRENT_STATE.md` — hoy requiere inserciones manuales en Neon; considerar diseñar un flujo de invitación real antes de que se necesite de verdad.
6. Pendiente sin resolver, no bloqueante: revisar `feat/neon-transaction-adapter` contra `main` antes de cualquier merge.
7. Nota de entorno: en el sandbox de esta sesión, `pnpm install`/`npm` no pudieron resolver `registry.npmjs.org` por DNS; los cambios de frontend se verificaron exclusivamente vía los checks de GitHub Actions en el SHA exacto antes de fusionar.

---

## Handoff vigente — 2026-10-25 (tarde): login real funcionando, siguiente fase es negocio

1. Leer primero el checkpoint superior de `docs/CURRENT_STATE.md` (el bloque que empieza "Estado vivo — 2026-10-25 (tarde)"). Contiene los IDs exactos de la organización/usuario creados, el estado sellado de `auth_bootstrap`, y el patrón SQL exacto para agregar más correos a `auth_allowlist`.
2. El login con Google ya funciona en producción de extremo a extremo. Primera organización real: "organización real del propietario" (`SLUG_ORGANIZACION_REDACTADO`), owner `[CORREO REDACTADO]`. El bootstrap de un solo uso ya se consumió y no se puede volver a usar — es por diseño, no un bug.
3. PR #81 fusionada (`441bdc463954aba1069cfeae9227bf75a562a53a`): se reemplazó el formulario de contraseña muerto por un botón real "Continuar con Google" y mensajes de error claros (`?auth_error=...`). Todos los checks pasaron en el head exacto `117cb1c` antes de fusionar, incluido Playwright, que hubo que reescribir porque probaba el formulario eliminado.
4. **No asumir que agregar un correo a `auth_allowlist` alcanza para que esa persona entre.** Solo el primer login (vía bootstrap, ya sellado) puede crear `app_users`/`organization_members`. Para un segundo usuario real hace falta, hoy, una inserción manual adicional en esas tablas o — mejor — diseñar e implementar un flujo de invitación antes de que haga falta de verdad.
5. Confirmar primero con el usuario que `https://HOST_PAGES_REDACTADO/` carga el panel autenticado tras el redeploy de Cloudflare Pages (se disparó automáticamente al fusionar PR #81, pero no se verificó visualmente en esta sesión más allá de los checks de CI).
6. Con identidad resuelta, la prioridad del proyecto pasa a construir la lógica de negocio: inventario, productos en USD, tasa BCV/conversión a VES, ventas. No existe código de esto todavía.
7. Pendiente sin resolver, no bloqueante: revisar `feat/neon-transaction-adapter` contra `main` antes de cualquier merge (arrastrado desde hace varias sesiones).
8. Nota de entorno: en el sandbox de esta sesión, `pnpm install`/`npm` no pudieron resolver `registry.npmjs.org` por DNS pese a estar en `no_proxy`; si vuelve a pasar, verificar cambios de frontend exclusivamente vía los checks de GitHub Actions en el SHA exacto antes de fusionar, como se hizo aquí.

---

## Handoff vigente — 2026-10-22

1. Leer primero el checkpoint superior de `docs/CURRENT_STATE.md`.
2. PR #76 está integrada en `main` (merge `5f33e82fc7a6d3e77b6b97d912034f2a2ee7c2b0`). El workflow de Gitleaks con historial completo pasó en el SHA final y reportó 613 commits, ~1.74 MB y cero leaks encontrados: https://github.com/BTF14/Micro-app/actions/runs/39862510779. Los ocho checks del SHA también pasaron.
3. PR #74 está cerrada como supersedida; no reabrirla. Los cambios vigentes son los de PR #76.
4. PR #71 está integrada. `resolveTenantContext` solo valida sesión/membresía activa; no aplica permisos por operación ni se conecta todavía a handlers comerciales.
5. Issue P0 #53 registra el riesgo actual: registro deshabilitado, pero login por contraseña sigue activo sin comprobar Google sign-in/allowlist. Resolver D1–D8 antes de declarar autenticación lista; no inventar allowlist, proveedor, bootstrap o política de vinculación, y no deshabilitar login sin evaluar cuentas existentes.
6. La matriz `docs/sdd/role-permission-decision-matrix.md` continúa pendiente de aprobación. No implementar permisos comerciales por intuición.
7. GitHub informó `main` sin protección; la conexión no pudo leer/editar reglas administrativas. El propietario debe activar branch protection, required checks y opciones disponibles de secret scanning/push protection en Settings.
8. Arquitectura: Cloudflare Pages + Cloudflare Workers/Hono + Neon Free. No producción deploy, no Neon `main`, no billing ni secretos.

---


## Verificación más reciente — 2026-10-22 21:58 UTC

- En PR #71, head verificado `ef86738991fbed58090d191ffbb865e4e8f18588`: CI, Playwright E2E, migración PostgreSQL, Trivy, Semgrep, dashboard, Cloudflare Pages preview y comentarios automáticos de preview del hosting terminaron success. Runs: CI https://github.com/BTF14/Micro-app/actions/runs/39861207434; E2E https://github.com/BTF14/Micro-app/actions/runs/39861207395; migration https://github.com/BTF14/Micro-app/actions/runs/39861207581; Trivy https://github.com/BTF14/Micro-app/actions/runs/39861207344; Semgrep https://github.com/BTF14/Micro-app/actions/runs/39861207331; dashboard https://github.com/BTF14/Micro-app/actions/runs/39861207369.
- El workflow E2E ejecutó `Run browser tests` y concluyó success. La corrección de CI de PR #75 está integrada en main.
- PR #71 sigue open/draft y sin merge. Revisar el alcance funcional/seguridad de `resolveTenantContext` antes de promoverla a revisión final. La función es actualmente una utilidad aislada; no aparece conectada a rutas en `apps/api/src/index.ts`.
- SHA anterior verificado: `ef86738991fbed58090d191ffbb865e4e8f18588`. Los commits documentales siguientes generan un nuevo head; consultar los checks del SHA vivo antes de cualquier decisión de merge.
- Límites: Cloudflare Pages + Cloudflare Workers/Hono + Neon Free; runtime de API alternativo auxiliar/no canónica; presupuesto $0; sin deploy de producción, sin cambios a Neon `main`, sin secretos expuestos.

---

## Handoff vivo — 2026-10-22: Playwright fix integrado; PR #71 pendiente de E2E

Leer primero el checkpoint más reciente al inicio de `docs/CURRENT_STATE.md`.

- PR #75 se fusionó en `main` por squash; commit `3a6d8211d21cc3fbbff2cd476d8fa80adb65cd3f`. Los seis workflows pasaron en `main`, incluido Playwright E2E.
- Se copió el workflow Playwright validado de `main` a `feat/tenant-context-resolver`, commit inicial `a3301896c2936ce6d50698a0d05ad920e656fe7a`, para que PR #71 ejecute la nueva configuración.
- En ese head, CI, migración, Trivy/security scan, Semgrep y dashboard pasan. Playwright [39861076113](https://github.com/BTF14/Micro-app/actions/runs/39861076113) pasó el paso de verificación de Chromium y seguía ejecutando los browser tests en la última consulta. Confirmar conclusión final antes de marcar E2E como verde.
- PR #71 sigue open/draft. No fusionar hasta revisar el resultado E2E y el diff final del resolver. La utilidad `resolveTenantContext` no aparece conectada a rutas en `apps/api/src/index.ts`; confirmar que esto concuerda con el alcance previsto y no añadir autorización implícita.
- No se identificó un séptimo workflow distinto: seis workflows Actions y dos contextos externos de hosting observados. No inventar un check faltante.
- Arquitectura canónica: Cloudflare Pages + Cloudflare Workers/Hono + Neon Free. runtime de API alternativo es auxiliar/no canónica. No deploy de producción, no tocar Neon `main`, sin billing ni secretos expuestos. Presupuesto $0.

---

## Handoff vivo — 2026-10-22: Playwright fix passed on PR #75

Leer el checkpoint más reciente al inicio de `docs/CURRENT_STATE.md`.

- GitHub Actions ya ejecuta jobs en runners tras hacer público el repositorio.
- PR #71 (`feat/tenant-context-resolver`) tiene CI, PostgreSQL migration, Semgrep, Trivy y progress dashboard pasados sobre el head anterior; Playwright falla en el workflow antiguo al instalar Chromium/dependencias. Los logs del job son inaccesibles (`404 BlobNotFound`), por lo que no se inventó causa raíz.
- Se creó PR draft #75 [ci: stabilize Playwright browser setup](https://github.com/BTF14/Micro-app/pull/75), solo workflow. Usa imagen oficial Playwright `v1.55.0-noble`, con browser y dependencias preinstalados. Todos sus seis workflows pasaron sobre SHA `09bc000d07672f731935d2bbc9e8b38f605eeb9d`, incluido Playwright E2E; enlace de E2E: https://github.com/BTF14/Micro-app/actions/runs/39859323412.
- Mantener #75 draft hasta revisión; no se ha fusionado. Tras integrar la corrección de workflow, volver a verificar los checks de #71 en su SHA final y solo entonces considerar sacar #71 de draft. No mezclar el cambio de CI dentro del resolver.
- No se identificó un séptimo workflow distinto: los raw check-runs de la revisión muestran seis workflows Actions relevantes y dos checks hosting alternativo exitosos. No inventar un séptimo nombre.
- Arquitectura canónica: Cloudflare Pages frontend + Cloudflare Workers/Hono API + Neon Free. runtime de API alternativo auxiliar/no canónica; no deploy de producción ni cambios a Neon `main`.
- Límites: coste $0, no exponer secretos, no migrar datos reales, no fusionar PRs sin revisar el estado de checks.

---
## Handoff vivo — 2026-10-22: GitHub Actions ejecuta jobs

Leer primero el checkpoint más reciente al inicio de `docs/CURRENT_STATE.md`. Repo público; runners ya ejecutan steps.

- En PR #71, SHA base de esta revisión `8d938ab5726d357bd9f9f79385af54bbd42c4f2f`: CI (build/typecheck/unit/auth integration), PostgreSQL migration validation, Semgrep, Trivy y project progress dashboard pasaron en reintentos reales. Links e IDs están en `CURRENT_STATE.md`.
- El único workflow relevante que permanece fallando es Playwright E2E run [39426320240](https://github.com/BTF14/Micro-app/actions/runs/39426320240), intento 3. Falla en `Install Chromium and OS dependencies`; los tests del navegador ni siquiera arrancan. Logs del job retornan 404 `BlobNotFound`, por lo que no se conoce la causa interna. No hacer reruns en bucle ni cambiar el workflow a ciegas. Próximo trabajo: recuperar salida del paso; si la API de logs sigue devolviendo 404, ajustar el entorno de browser de forma reproducible en una rama de CI separada y probarlo antes de mezclarlo con PR #71.
- La causa del histórico de siete errores no se inventa: raw check-runs en el SHA consultado muestran seis workflows Actions relevantes más dos contextos externos de hosting exitosos; un run viejo duplicado de Security scan falló, mientras el run PR más reciente pasó.
- Mantener PR #71 draft hasta resolver E2E y verificar checks en el head final. No fusionar sin revisión.
- Arquitectura aprobada: Cloudflare Pages frontend + Cloudflare Workers/Hono API + Neon Free. No existe un runtime de API alternativo soportado; no recuperar despliegues paralelos ni cambiar la arquitectura sin decisión explícita.
- Restricciones: $0, no deploy de producción, no tocar Neon `main`, no exponer secretos, no ejecutar migraciones con datos reales.

---
## Handoff actualizado — revisión viva 2026-10-20 08:56 EDT / 12:56 UTC

La evidencia detallada y la tabla de workflows están al inicio de `docs/CURRENT_STATE.md`. Se actualizó ese archivo en esta misma rama mediante commit `e2d9812e2406969f2e0bf6b32dbc6040f108b8e1`; el head de la rama ahora habrá avanzado, por lo que vuelve a consultarlo antes de actuar.

- Al comenzar la revisión, `main` seguía en `832c9d10b19846f89cc5d9e5ef51b7ef6eb5b21e`; PR #71 abierta/draft, head `f0f489fc6ac2f5ada84105610ae3eb0e1ff286e2` (ya no `a4806b6...`). PR #68 y #69 siguen abiertas no-draft; PR #70 sigue abierta draft. SHA exactos registrados en CURRENT_STATE.
- Sobre el head actual consultado, se recuperaron seis workflows fallidos: Project progress dashboard, Database migration validation, CI, Semgrep SAST, Security scan y Playwright E2E. Cada job expuesto reporta `steps: []`; las descargas de logs para los seis job IDs actuales devuelven 404 `BlobNotFound`. La causa de no inicio/asignación del runner no está demostrada. El usuario reporta siete errores, pero el conector no permitió identificar el séptimo; no adivinar. El combined status solo expone dos contextos externos de hosting en success, no los check-runs de Actions.
- El comentario de diagnóstico anterior sigue presente en PR #71; no se duplicó. No hacer más reruns sin evidencia nueva. Mantener la PR en draft hasta que los jobs ejecuten steps y exista CI real verificable.
- El diagnóstico histórico de un despliegue alternativo no forma parte del runtime soportado ni de las tareas vigentes. La configuración ejecutable del repositorio usa `apps/api/wrangler.toml` y Wrangler para Cloudflare Workers.
- El inventario actual no contiene manifiestos, dependencias, scripts ni workflows de un segundo proveedor de hosting. No se modificaron cuentas externas ni integraciones GitHub.
- No se cambió código de aplicación ni configuración de despliegue; solo se actualizó documentación. No se desplegó producción, no se alteró Neon `main`, no se ejecutaron migraciones ni se expusieron secretos.

### Siguiente secuencia

1. Verificar el nuevo head después de las actualizaciones documentales y volver a consultar runs/checks para ese SHA.
2. Recuperar el séptimo check mediante el listado raw de check-runs de GitHub (no disponible en el conector consultado). Si se comparte una URL/captura, registrar nombre y conclusión sin repetir comentarios innecesarios.
3. Obtener runner metadata/raw logs cuando estén disponibles; distinguir fallo de infraestructura de tests no ejecutados.
4. No modificar el resolver, OAuth/allowlist, permisos, Neon ni configuración de hosting alternativo para intentar ocultar checks. Ejecutar la suite real cuando haya un checkout/runner funcional.
5. Tratar runtime de API alternativo como auxiliar/no destino comercial hasta decisión arquitectónica explícita; la arquitectura documentada es Cloudflare Workers + Hono.

---
## Archivo histórico — 2026-10-20 (supersedido)

El diagnóstico de un runtime de hosting alternativo y el estado de PR #71 pertenecen a una etapa anterior. No son una tarea vigente ni justifican recuperar un segundo hosting. La arquitectura vigente y soportada es Cloudflare Pages + Cloudflare Workers/Hono + Neon. Consultar siempre el checkpoint superior y GitHub en vivo.

## Estado prioritario de continuidad — 2026-10-19, después de PR #64

- Repositorio canónico: https://github.com/BTF14/Micro-app.
- `main` incluye PR #64, merge SHA `f15e3b0da415b8f31641a81ed8a883deb7fcfc5f`; PR #63 merge SHA `b4b417ec5a85b8b0c48b606c718c341745af9055`.
- PR #63 tuvo siete workflows success en su head exacto; PR #64 tuvo seis workflows success en su head exacto: CI, Playwright E2E, Security scan, Semgrep SAST, migration validation y progress dashboard. No se ejecutaron tests locales.
- PR #60 se cerró como supersedida tras comparar el diff: sus reglas útiles de autonomía están en PR #62/#63; el bloque de handoff histórico no se reintrodujo porque sus SHA/estados eran obsoletos. No se hizo force-push ni merge directo.
- PR #64 añadió skills locales `.agents/skills/micro-app-auth-security/SKILL.md`, `micro-app-postgres-testing/SKILL.md`, `micro-app-stack-guidance/SKILL.md` y `micro-app-skill-curation/SKILL.md`; guía en `docs/AUTOSKILLS_ADOPTION.md`. Son skills propias del proyecto, no paquetes oficiales instalados desde AutoSkills.
- AutoSkills se investigó, pero la CLI no se ejecutó: el shell no pudo resolver `github.com` al intentar preparar un checkout. No afirmar que la instalación oficial ocurrió ni que existe un lockfile de hashes. Repetir `npx autoskills --dry-run` en un checkout con red y revisar cada skill antes de instalar.
- P0: Google OAuth + allowlist sigue sin implementar; D1–D8 y matriz de roles pendientes. Registro fail-closed; el login por contraseña aún existe y no debe suponerse protegido por allowlist.
- Límites: $0; sin producción, Neon `main`, datos reales, secretos, emails, billing ni Cantina-pos. La app no está lista para producción.

## Próximas acciones
1. Repetir AutoSkills dry-run cuando haya conectividad y seleccionar solo skills relevantes/licenciadas/hash-verificadas.
2. Continuar auth/sesión y aislamiento multiempresa con pruebas sintéticas; no inventar decisiones pendientes.
3. Revisar `feat/neon-transaction-adapter` contra `main` sin merge ciego.
4. Verificar cada PR/check sobre el SHA final y mantener el diario actualizado.

---

## Estado prioritario de continuidad — 2026-10-19, después de PR #62

- Repositorio canónico: https://github.com/BTF14/Micro-app.
- PR #61 fusionada; merge SHA reportado `1b8098ff00e0bb7482200b486710a5611f1e109d`.
- PR #62 fusionada; merge SHA `d107cfb2b80c4165ed39e3071f8256942898ffb7`; head final `9f288f68b6012f39b8ec7928b07a140b869e63cb`. Los siete workflows de ese head terminaron `success`: CI, Playwright E2E, SDD/agent docs, progress dashboard, Security scan, Semgrep SAST y migration validation. Cambio documental únicamente.
- PR #60 sigue abierta con conflicto (`mergeable=false`), head `af8479000e1e677bd84e0e11bf02cdb6d548315e`. No force-push ni merge directo. PR #62 integró los principios básicos de autonomía; esta PR #63 amplía los criterios operativos detallados que no se portaron íntegramente. No fusionar PR #60 original con conflictos.
- Codex no dejó hilos inline recuperables para PR #60 y la revisión de su SHA antiguo falló por cuota. PR #62 recibió una observación P2 de checkpoint obsoleto en su head inicial; se corrigió en el head final actualizando `CURRENT_STATE.md` y `HANDOFF_NEXT_CHAT.md`.
- P0: Google sign-in + allowlist sigue sin implementar; D1–D8 y matriz de permisos por rol siguen pendientes. `POST /auth/register` debe permanecer fail-closed. La ruta de login por contraseña continúa en código; no asumir que la política de allowlist ya la protege.
- No inventar correos, dominios, bootstrap de admin, proveedor OAuth ni política de vinculación. No tocar producción, Neon `main`, datos reales, secretos, emails, billing ni Cantina-pos. Presupuesto $0; aplicación no lista para producción.
- `feat/neon-transaction-adapter` sigue divergida y no debe fusionarse a ciegas. Strix está documentado, no instalado ni ejecutado.
- No se ejecutaron tests locales. Los workflows del head final de PR #62 fueron satisfactorios; no son prueba de readiness de producción.

## Próximos pasos
1. Comparar la PR #60 contra el contenido integrado por PR #62; si queda contenido útil, crear PR nueva desde `main` sin force-push.
2. Hacer análisis/test aislado de auth y sesión sin elegir decisiones pendientes.
3. Actualizar SHA y checks de continuidad tras cada cambio.

---

## Estado prioritario de continuidad — 2026-10-19 (revalidar antes de actuar)

- Repositorio canónico: https://github.com/BTF14/Micro-app.
- PR #61 está fusionada; merge SHA reportado: `1b8098ff00e0bb7482200b486710a5611f1e109d`. El cambio fue documental, no despliegue de producción.
- PR #60 (`docs/ai-autonomy-governance`) sigue abierta con head `af8479000e1e677bd84e0e11bf02cdb6d548315e`; `mergeable=false`. Se consultaron siete workflows del head exacto y todos terminaron `success`: CI, Security scan, Playwright E2E, Database migration validation, Project progress dashboard, Semgrep SAST y SDD/agent documentation validation. El comentario de Codex marca `failed` y cuota agotada para un SHA antiguo (`1b7f576c38aa869ca8c17b749c7c35d473404ef8`); no hay review threads ni reviews formales recuperados. No inferir cuáles eran los hallazgos.
- Para evitar force-push, se creó `docs/ai-autonomy-governance-rebased` desde `main` y se abrió la PR #62: https://github.com/BTF14/Micro-app/pull/62. La PR contiene seis cambios documentales re-aplicados sobre la base actual. El head `ff1d6926da478c2ad0c38e2aca7d29b8903fca76` tuvo siete workflows en `success` y `mergeable=true`; después se actualizó el checkpoint para registrar ese resultado, lo cual generó un nuevo head. Revalidar SHA, diff y los checks de ese nuevo head antes de integrar. No fusionar la #60 original con conflictos.
- P0: Google sign-in + allowlist sigue sin implementar; D1–D8 y matriz de permisos siguen pendientes de aprobación. `POST /auth/register` debe permanecer fail-closed. No inventar correos, dominios, bootstrap de admin, proveedor OAuth ni política de vinculación.
- La rama `feat/neon-transaction-adapter` sigue sin fusionarse a ciegas; solo rescatar cambios concretos tras comparación con el `main` vigente.
- Coste $0; no despliegues de producción, Neon `main`, datos reales, secretos, emails, billing ni mezcla con Cantina-pos. App no lista para producción. Strix está documentado, no instalado ni ejecutado.
- Próximo paso: revisar la nueva PR de gobernanza y sus checks; después hacer análisis/test aislado de auth/sesión sin escoger políticas pendientes y actualizar `CURRENT_STATE.md` con SHA real de `main` una vez obtenido por evidencia.

---

## Estado vivo — 2026-10-19 después de PR #57

Revalidar GitHub antes de actuar; este bloque prevalece sobre snapshots históricos inferiores.

- `main`: `cb4b9b09ad3ff0f1bacd34f23ee653a5477cddfe`.
- PR #57 fusionada: el registro público devuelve `503 REGISTRATION_DISABLED` después de validar Origin, antes de procesar credenciales o acceder a la base de datos. Tests unitarios e integración PostgreSQL verifican que no hay escrituras ni cookie y preservan login/sesión con fixtures sintéticos.
- Checks del head exacto de PR #57 `71d3e6d3ffe625b12807e9942ddd261e222cf093` en success, y checks consultados del merge SHA también en success. No se ejecutaron pruebas localmente.
- Preview reportada por Cloudflare: https://HOST_PAGES_REDACTADO; el check no acredita despliegue productivo.
- Issue P0 #53 sigue abierto hasta implementar Google sign-in + allowlist y resolver D1–D8. No reactivar el registro ni inventar identidad.
- `feat/neon-transaction-adapter`: divergida, 14 commits ahead / 76 behind; no fusionar a ciegas. Los únicos cambios aparentes son tests antiguos/script de test y documentación obsoleta; `database.ts` y security workflow ya son idénticos a main.
- Matriz de roles sigue pendiente; no crear endpoints comerciales que dependan de permisos no aprobados.
- App no lista para producción. Leer `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/CURRENT_STATE.md`, este handoff, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md` y documentos de dominio.
- Continuar autónomamente con cambios pequeños y reversibles. No secretos, emails, billing, datos reales, Neon main, despliegue productivo ni Cantina-pos. Strix documentado, no instalado/ejecutado. Coste $0.

---

## Estado vivo — 2026-10-19 después de PR #55

Este bloque prevalece sobre snapshots históricos inferiores. Revalidar GitHub en cada sesión.

- `main`: `b7117f8aeb868e25c49db86a524405511cd3c9be`; PR #55 fusionada.
- Head exacto probado de PR #55: `a4e51ec10bcbc0ac786bb3e518d50de9ec7eee28`; los 8 check-runs observados terminaron en success. Cloudflare Pages fue preview de rama; no producción. No se ejecutaron pruebas locales ni se verificó independientemente el merge SHA.
- No hay PR abiertas en la consulta actual.
- Issue P0 #53 está abierto: el registro público no tiene una política Google + allowlist demostrada y crea usuario, organización, membresía owner y sesión. No afirmar que ya esté bloqueado.
- D1–D8 de identidad y matriz de permisos pendientes de decisión humana. No inventar reglas.
- Continuar autónomamente con cambios seguros, pequeños, reversibles y verificables. Revisar AGENTS.md, docs/CONSTITUTION.md, docs/CURRENT_STATE.md, este handoff, docs/PROJECT_PLAN.md, docs/STATE_JOURNAL.md y documentos de dominio.
- Próximo trabajo: análisis estático y pruebas aisladas de auth/sesión/autorización que no seleccionen políticas pendientes; revisar la rama feat/neon-transaction-adapter contra main sin merge ciego.
- No producción, no mutar Neon main sin gates, no secretos, emails, billing, datos reales ni Cantina-pos. Strix documentado solamente. Presupuesto objetivo $0. La app no está lista para producción.
- Para continuar el bloqueado de identidad, el usuario debe aprobar las decisiones D1–D8 y la matriz de roles; pedirlas de forma concreta y con recomendaciones explícitas.

---

## Estado vivo — 2026-10-19 después de PR #51

Usa este bloque antes que snapshots históricos inferiores y revalida GitHub antes de actuar.

- `main`: `e18a3ec267f4c4d0e02678a4c0522dabf200ac98`. PR #50 y #51 fusionadas; PR #49 actualizó documentación tras #48.
- Los seis workflows pasaron en los heads exactos de PR #50 (`dcad8d6d1caf6db3aabbc95465e5983ad0014746`) y PR #51 (`92ea991d6333bcd1b05943f679fdd36777ab6a8f`). No se ejecutaron tests locales ni se verificaron workflows sobre merge SHA.
- Continuar autónomamente con cambios pequeños y reversibles. Leer `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/CURRENT_STATE.md`, este handoff, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md` y documentos de dominio.
- Próximo foco: autorización server-side y aislamiento tenant. Revisar handlers reales antes de añadir pruebas de negocio; no inventar endpoints inexistentes.
- No implementar OAuth/allowlist ni elegir D1–D8 o permisos por suposición. No desplegar producción ni mutar Neon `main`; no secretos, correos, billing, datos reales ni Cantina-pos. La app no está lista para producción.

---

## Estado vivo — 2026-10-19 después de PR #48

Usa este bloque antes que snapshots históricos inferiores y revalida GitHub antes de actuar.

- `main`: `420a64152103c90d2990d47c72fc19a744786fa6`. PR #48 y PR #47 fusionadas; PR #46 actualizó la continuidad.
- Los seis workflows pasaron en los heads exactos de PR #47 (`7939d11678cfd1a2bb8fac22664096663603c824`) y PR #48 (`6acb78018a47eb39f74dab079b53b51b4cacf11f`). No se ejecutaron tests locales ni se verificaron workflows en los merge SHA.
- Continuar autónomamente con cambios pequeños, reversibles y verificables. Leer `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/CURRENT_STATE.md`, este handoff, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md` y los documentos de dominio.
- Próximo foco: autorización server-side y aislamiento tenant. Inspeccionar handlers reales antes de añadir pruebas de negocio; no inventar endpoints inexistentes.
- No implementar OAuth/allowlist ni elegir políticas D1–D8 o permisos por suposición. No desplegar producción ni mutar Neon `main`; no secretos, correos, billing, datos reales ni Cantina-pos. La app no está lista para producción.

---

## Estado vivo — 2026-10-19 después de PR #45

Usa este bloque antes que snapshots históricos inferiores y revalida GitHub antes de actuar.

- `main`: `1c6ecf6a4586ab1252a43210672e123975f8941f`; PR #45 fusionada: https://github.com/BTF14/Micro-app/pull/45.
- Los seis workflows de Actions pasaron en el head exacto `cdce44a9643c5134311f9603abf1248c07970df3`; no se ejecutaron pruebas localmente ni se verificó el merge SHA con workflows.
- Continuar autónomamente con cambios pequeños y reversibles. Leer `AGENTS.md`, `docs/CONSTITUTION.md`, este handoff, `docs/CURRENT_STATE.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md` y documentos de dominio antes de modificar.
- Próximo foco: pruebas acotadas de auth/sesión y límites de autorización. Inspeccionar handlers reales antes de proponer pruebas de negocio; no inventar endpoints inexistentes.
- No implementar OAuth/allowlist ni elegir políticas D1–D8 o permisos por suposición. No desplegar producción ni mutar Neon `main`; no secretos, correos, billing, datos reales ni Cantina-pos. No declarar la app lista para producción.

---

# Checkpoint autoritativo — 2026-10-19, después de PR #41

- Repositorio: https://github.com/BTF14/Micro-app
- `main` verificado: `3313bf4276563c6cdac52aa7902fa9ea36558014` — https://github.com/BTF14/Micro-app/commit/3313bf4276563c6cdac52aa7902fa9ea36558014
- PR #41 fusionada: https://github.com/BTF14/Micro-app/pull/41. Cambio: prueba de regresión para que el endpoint de logout no borre la cookie de sesión si falla la revocación del lado del servidor.
- Head exacto probado por GitHub Actions: `0c55c180846e6286e72d35f51e502278200ee0de`. Los seis workflows fueron `success`: CI (39244454840), Playwright E2E (39244454807), Security scan (39244454911), Semgrep SAST (39244454934), Project progress dashboard (39244454952) y Database migration validation (39244456648).
- Merge SHA: `3313bf4276563c6cdac52aa7902fa9ea36558014`. La consulta de workflows asociada al merge SHA no devolvió runs porque el conector filtra a eventos de PR; no afirmar que los seis workflows del merge SHA estén verificados. No se ejecutaron pruebas locales.
- Cambio acotado: solo `apps/api/src/index.test.ts`, 24 líneas añadidas. Usa una URL de base de datos sintética inválida; no contacta ni modifica una base real.
- No se tocaron secretos, billing, datos reales, Neon `main`, producción ni Cantina-pos.
- Strix (`https://github.com/usestrix/strix.git`) continúa documentado, no instalado ni ejecutado.
- Estado del producto: **NO listo para producción**. Persisten endpoints comerciales incompletos, decisiones de identidad D1–D8 pendientes, matriz de permisos por aprobar, aislamiento multiempresa y flujos reales API+PostgreSQL por validar, idempotencia/concurrencia, requisitos fiscales y backup/restauración independiente por verificar.
- Rama `feat/neon-transaction-adapter`: divergida y desactualizada; no fusionar a ciegas. Recuperar solo cambios puntuales tras comparar con `main`.
- Siguiente paso: continuar con pruebas pequeñas de auth/sesión/autorización sin inventar políticas pendientes; mantener CI verificado por SHA exacto y coste objetivo $0. No desplegar producción ni mutar Neon `main` sin superar los gates documentados.

---

# Checkpoint autoritativo — 2026-10-19, después de PR #39

## Estado verificado en GitHub

- Repositorio: https://github.com/BTF14/Micro-app
- HEAD de `main`: `50c530084f8ce402d897962cbc7c4354c512e847` — https://github.com/BTF14/Micro-app/commit/50c530084f8ce402d897962cbc7c4354c512e847
- PR #39, prueba de que el error original de operación sobrevive cuando también falla el cierre del cliente: fusionada — https://github.com/BTF14/Micro-app/pull/39. Head probado: `134c9e14a5224d83c5f280dc501ae113d374c159`; merge SHA: `50c530084f8ce402d897962cbc7c4354c512e847`.
- Los seis workflows terminaron en `success` para el head exacto de PR #39 `134c9e14a5224d83c5f280dc501ae113d374c159`: CI (run 39243670711), Project progress dashboard (39243670742), Playwright E2E (39243670784), Database migration validation (39243670921), Semgrep SAST (39243670843) y Security scan (39243670950).
- PR #38 también está fusionada: https://github.com/BTF14/Micro-app/pull/38; merge SHA `bdf340a0e7157b6398b498fabedc3a8e2158b9c4`. Sus seis workflows fueron `success` en el head exacto `527dd7cc62bcceae891add8100875cc395dd5cfa`.
- No se ejecutaron pruebas locales. Los resultados indicados son de GitHub Actions sobre los head SHA especificados. No se han verificado aquí workflows para el merge SHA de PR #39; no afirmar que el merge SHA esté completamente verde.
- No se desplegó producción, no se modificó Neon `main`, no se tocaron datos reales, secretos, facturación ni Cantina-pos.
- Strix (`https://github.com/usestrix/strix.git`) sigue documentado solamente; no instalado ni ejecutado.
- Automatización diaria de continuidad creada previamente con ID `ID_AUTOMATIZACION_REDACTADO`; verificar su estado en la plataforma si se necesita afirmar que está activa/ejecutándose. No es un bucle continuo en tiempo real.

## Estado funcional y bloqueos

La aplicación **NO está lista para producción**. Continúan pendientes: rutas comerciales completas para catálogo/proveedores/inventario/ventas/pagos/devoluciones/reportes; Google OAuth, allowlist y verificación de correo según las decisiones D1–D8 aún no aprobadas; matriz de permisos por rol; aislamiento multiempresa validado en todos los endpoints; pruebas reales de API + PostgreSQL para flujos de negocio; idempotencia y concurrencia de ventas/stock; cumplimiento fiscal; backups independientes y restauración ensayada; preview aislada y aprobación de lanzamiento.

## Próximos pasos

1. Continuar con pruebas de auth/sesión de alcance acotado sin inventar políticas de identidad o roles.
2. Revisar la rama `feat/neon-transaction-adapter` contra el `main` actual antes de cualquier decisión; no fusionarla a ciegas.
3. Mantener cambios pequeños en ramas/PR; exigir CI exitoso para el head SHA exacto y revisar diffs/reviews antes de merge.
4. Mantener el presupuesto objetivo en $0. No desplegar producción ni mutar Neon `main` hasta satisfacer los gates de `AGENTS.md`, `docs/CONSTITUTION.md` y `docs/BACKUP_AND_RECOVERY.md`.
5. Corregir esta documentación al cerrar hitos; no usar snapshots históricos como evidencia del estado actual.

---

# Checkpoint de continuidad — 2026-10-19, después de PR #36

## Estado verificado

- Repositorio: https://github.com/BTF14/Micro-app
- HEAD de `main`: `c15c2364cd19e55ac10b2331300e7a9f4b89813f` — https://github.com/BTF14/Micro-app/commit/c15c2364cd19e55ac10b2331300e7a9f4b89813f
- PR #35, checkpoint documental tras PR #34: fusionada — https://github.com/BTF14/Micro-app/pull/35. Merge SHA: `f2fdd532fb67dd98f31eb02b99bbe326945cabb0`.
- PR #36, validación estricta de hashes PBKDF2: fusionada — https://github.com/BTF14/Micro-app/pull/36. Head SHA probado por CI: `cf432de6d5e8752181bc1105e9d0e91384d5936c`; merge SHA: `c15c2364cd19e55ac10b2331300e7a9f4b89813f`.
- PR #36 cambió `apps/api/src/auth.ts` para rechazar hashes con campos `$` adicionales y valores de iteraciones no canónicos; añadió regresiones en `apps/api/src/auth.test.ts`.
- Los seis workflows de PR #36 terminaron en `success` para el head exacto `cf432de6d5e8752181bc1105e9d0e91384d5936c`:
  - CI: https://github.com/BTF14/Micro-app/actions/runs/39241705903
  - Playwright E2E: https://github.com/BTF14/Micro-app/actions/runs/39241706090
  - Security scan: https://github.com/BTF14/Micro-app/actions/runs/39241705951
  - Semgrep SAST: https://github.com/BTF14/Micro-app/actions/runs/39241706070
  - Database migration validation: https://github.com/BTF14/Micro-app/actions/runs/39241705989
  - Project progress dashboard: https://github.com/BTF14/Micro-app/actions/runs/39241706068
- Los seis jobs consultados tras PR #34 (run IDs 39241150482, 39241150423, 39241150283, 39241150291, 39241150500 y 39241150556) reportaron `success`. La consulta disponible no devolvió metadatos suficientes para vincular cada run al SHA de merge `02c7cd61ef2e94545849746885dede12b2df7767`; no afirmar que ese SHA tiene checks confirmados hasta verificarlo por otro medio.
- No se ejecutaron pruebas locales en esta sesión. La evidencia de tests es GitHub Actions sobre el head de PR #36, no una ejecución local.
- No se desplegó producción ni se modificó Neon `main`; no se tocaron datos reales, secretos, billing ni Cantina-pos.

## Bloqueos de producto

- La aplicación NO está lista para producción: todavía no se ha verificado la implementación completa de rutas comerciales para catálogo, proveedores, inventario, ventas, pagos, devoluciones y reportes.
- Google OAuth, allowlist y verificación de correo no están implementados en el código revisado. Las decisiones D1–D8 siguen pendientes de aprobación; no inventar proveedor, política ni flujo de cuentas.
- La matriz de permisos por rol sigue pendiente de aprobación. No crear rutas comerciales asumiendo permisos.
- Playwright cubre smoke tests con API simulada; faltan pruebas E2E reales de API + PostgreSQL para flujos comerciales.
- Backups independientes y restauración real siguen sin verificarse. Revalidar protección de `main`; no asumir que está activada.
- Strix (`https://github.com/usestrix/strix.git`) sigue documentado solamente; no instalado ni ejecutado.

## Próximas acciones

1. Verificar los checks del SHA de merge `c15c2364cd19e55ac10b2331300e7a9f4b89813f` y registrar evidencia exacta si la plataforma la expone.
2. Continuar con pruebas de seguridad/auth de alcance pequeño, sin cambiar decisiones de identidad o permisos pendientes.
3. Mantener cambios en ramas + PR y esperar CI en el head SHA exacto antes de fusionar.
4. Actualizar este checkpoint y los documentos de estado tras cada cambio significativo.
5. Mantener coste objetivo $0. No desplegar producción ni mutar Neon `main` hasta satisfacer los gates y autorizaciones requeridos por `AGENTS.md`, `docs/CONSTITUTION.md` y `docs/BACKUP_AND_RECOVERY.md`.

# Checkpoint autoritativo — 2026-10-19, después de PR #31

> Revalidar GitHub en cada sesión antes de actuar; este bloque es un punto de partida, no sustituto de la verificación viva.

- Repositorio canónico: https://github.com/BTF14/Micro-app
- `main` verificado: `31d1a09a9ba9bf41a797fea7c442f5d9e2223c56` — https://github.com/BTF14/Micro-app/commit/31d1a09a9ba9bf41a797fea7c442f5d9e2223c56.
- PR #30 (matriz de decisiones de permisos por rol, todas pendientes de aprobación): https://github.com/BTF14/Micro-app/pull/30, fusionada.
- PR #31 (pruebas de sesiones/login cuando la organización está inactiva): https://github.com/BTF14/Micro-app/pull/31, fusionada; head de PR `cfb9f82a497b35aa5a27a4a9ea78476692cf254d`.
- Comprobación viva de Actions para el SHA exacto de main: 8 check-runs visibles: 6 success y 2 in_progress al momento de esta consulta; volver a verificar antes de declarar CI completamente verde.
  - Trivy filesystem and configuration scan: in_progress — https://github.com/BTF14/Micro-app/actions/runs/39176217202/job/117819320792
  - Cloudflare Pages: in_progress — https://github.com/BTF14/Micro-app/runs/117819318705
  - Chromium authentication smoke tests: success — https://github.com/BTF14/Micro-app/actions/runs/39175964317/job/117818569851
  - Trivy filesystem and configuration scan: success — https://github.com/BTF14/Micro-app/actions/runs/39175964296/job/117818569814
  - generate-progress: success — https://github.com/BTF14/Micro-app/actions/runs/39175964326/job/117818569804
  - postgres-migration: success — https://github.com/BTF14/Micro-app/actions/runs/39175964294/job/117818569740
  - JavaScript and TypeScript static analysis: success — https://github.com/BTF14/Micro-app/actions/runs/39175964287/job/117818569696
  - verify: success — https://github.com/BTF14/Micro-app/actions/runs/39175964298/job/117818569670
- PR #32 (esta actualización documental) está abierta: https://github.com/BTF14/Micro-app/pull/32; sus checks deben verificarse para el head SHA vigente antes de fusionar.
- No se ejecutaron pruebas locales en esta sesión. El estado de CI es evidencia de GitHub Actions, no certifica preparación comercial.
- Código verificado: `apps/api/src/index.ts` registra auth y health; aún no hay handlers HTTP comerciales para catálogo/productos, proveedores, compras, ventas, pagos ni movimientos de inventario.
- Autenticación: existen registro/login con contraseña, `/auth/me` y logout; Google OAuth, allowlist y verificación de correo no están implementados en el código revisado. Las decisiones D1–D8 siguen sin aprobar. No cambiar el modelo de registro ni inventar reglas de acceso.
- Permisos: `docs/sdd/role-permission-decision-matrix.md` está fusionado, pero cada celda sigue pendiente. No construir rutas comerciales asumiendo permisos por rol.
- La rama de Neon adapter no debe fusionarse ciegamente; la revisión anterior encontró 14 commits propios y 49 detrás de main, sin código único que justificara la fusión completa.
- Neon `main`: no se modificó. Backups independientes y restauración real: no verificados. Protección de branch main: estaba desactivada en la última comprobación; verificar de nuevo y no modificar sin necesidad/autoridad clara.
- Strix (`https://github.com/usestrix/strix.git`) solo está documentado; no instalado ni ejecutado.
- Límites: coste objetivo $0; no mezclar Cantina-pos; no secretos, correos, billing, datos reales, mutaciones en Neon main ni despliegues de producción sin superar los gates de `AGENTS.md`, `docs/CONSTITUTION.md` y `docs/BACKUP_AND_RECOVERY.md`.

## Instrucciones obligatorias para la siguiente IA

1. Leer primero `AGENTS.md`, luego este checkpoint, `docs/HANDOFF_NEXT_CHAT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md`, `docs/CONSTITUTION.md`, `docs/PRODUCTION_READINESS.md` y `docs/BACKUP_AND_RECOVERY.md`.
2. Antes de cualquier cambio, comprobar en vivo el SHA de main, PR abiertas, checks del SHA exacto y estado de ramas. No usar los SHA históricos como evidencia actual.
3. Continuar autónomamente con cambios pequeños, reversibles y útiles; no pedir al usuario permisos ya concedidos. Documentar hallazgos y pruebas reales, sin afirmar que algo se ejecutó si solo se leyó el código.
4. Próxima prioridad técnica: diseñar el primer endpoint comercial solo después de obtener aprobación explícita de la matriz de roles; hasta entonces, revisar fallos de seguridad concretos, ampliar pruebas de infraestructura/auth sin cambiar la política de identidad, y preparar contrato/criterios de aceptación sin exponer rutas inseguras.
5. D1–D8 de identidad y matriz de permisos necesitan decisión del propietario. No inventar proveedor OAuth, allowlist, email/domains, bootstrap admin, vinculación de cuentas, permisos de roles ni fiscalidad.
6. No desplegar producción ni modificar Neon main hasta cumplir gates y recibir aprobación específica cuando corresponda. Mantener presupuesto $0 y no tocar datos reales.
7. Si la conversación se acerca al límite, actualizar este archivo, `docs/CURRENT_STATE.md`, `docs/STATE_JOURNAL.md` y `docs/PROJECT_PLAN.md` en una rama/PR; incluir SHA, PR/merge, checks exactos, cambios, tests ejecutados/no ejecutados, riesgos y siguiente acción concreta. Abrir PR y esperar CI; no declarar merge sin evidencia.
8. No detener el trabajo solo por falta de una respuesta de “ok”. Detenerse únicamente ante decisión de producto necesaria, riesgo alto o bloqueo real; explicar la decisión mínima requerida.

---

# Checkpoint autoritativo — 2026-10-18, después de PR #27

> **Esta sección prevalece sobre los snapshots históricos más abajo.** Verificar de nuevo GitHub antes de usar este estado en una sesión futura.

- Repositorio: https://github.com/BTF14/Micro-app
- `main` verificado: `20c0dbda2a5c6b7de95e29efc1fee429de525b00` — https://github.com/BTF14/Micro-app/commit/20c0dbda2a5c6b7de95e29efc1fee429de525b00
- PR #27, [refresco del checkpoint después de PR #26](https://github.com/BTF14/Micro-app/pull/27), está fusionada. Head revisado: `29f899a52346d342067cf8e1b22850d35aa48a69`; los ocho check-runs visibles en ese head terminaron en `success`.
- Para el merge commit de `main`, los siete checks consultados terminaron en `success`: [Cloudflare Pages](https://github.com/BTF14/Micro-app/runs/117814356290), [panel de progreso](https://github.com/BTF14/Micro-app/actions/runs/39174497033), [smoke tests Chromium auth](https://github.com/BTF14/Micro-app/actions/runs/39174496914), [Trivy](https://github.com/BTF14/Micro-app/actions/runs/39174496816), [verify/CI](https://github.com/BTF14/Micro-app/actions/runs/39174496864), [análisis JS/TS](https://github.com/BTF14/Micro-app/actions/runs/39174496812) y [migraciones PostgreSQL](https://github.com/BTF14/Micro-app/actions/runs/39174496820).
- No había PR abiertas en la consulta posterior al merge. No se ejecutaron pruebas locales en esta sesión; la evidencia indicada es de GitHub Actions para los SHA exactos.
- Estado del producto: **no listo para producción**. La API aún no registra handlers HTTP comerciales para productos, proveedores, ventas, pagos ni movimientos de inventario. La matriz de aislamiento es un plan de aceptación, no evidencia de controles en rutas inexistentes.
- Bloqueos: Google OAuth + allowlist y decisiones D1–D8 siguen pendientes de aprobación; roles/permisos por operación deben definirse antes de añadir rutas de negocio; no se han verificado backups/restauración independiente; la protección de `main` estaba desactivada en la última comprobación.
- Límites mantenidos: presupuesto $0, proyecto independiente de Cantina-pos, sin secretos ni correos, sin cambios a Neon `main`, sin despliegue de producción. Strix sigue documentado, no instalado ni ejecutado.
- Próximo paso seguro: continuar la revisión del adaptador Neon sin merge ciego y preparar una matriz explícita de permisos por rol para que el primer endpoint comercial tenga pruebas positivas y negativas de aislamiento; no inventar políticas pendientes.

---

# Checkpoint autoritativo — 2026-10-18, después de PR #26

> **Esta sección prevalece sobre todos los snapshots históricos más abajo.** Los SHA, estados de PR y enlaces de Actions antiguos que aparezcan en el resto de este archivo no representan el estado vivo actual salvo que coincidan con una verificación nueva de GitHub.

- Repositorio: https://github.com/BTF14/Micro-app
- `main` verificado: `a3cc3ae7533510baf2502a3f553030c2c8505a4c` — https://github.com/BTF14/Micro-app/commit/a3cc3ae7533510baf2502a3f553030c2c8505a4c
- PR #24 (matriz de aislamiento tenant), PR #25 (refresco documental) y PR #26 (checkpoint documental) están fusionadas.
- PR #26: https://github.com/BTF14/Micro-app/pull/26; head `a5576ae3db9b606bbb69fa3c7f34006e6585934e`; sus siete workflows consultados terminaron en `success`.
- Para el SHA exacto de `main` `a3cc3ae7533510baf2502a3f553030c2c8505a4c`, los seis workflows consultados terminaron en `success`: [CI](https://github.com/BTF14/Micro-app/actions/runs/39133032751), [Playwright E2E](https://github.com/BTF14/Micro-app/actions/runs/39133032760), [Security scan](https://github.com/BTF14/Micro-app/actions/runs/39133032817), [Semgrep SAST](https://github.com/BTF14/Micro-app/actions/runs/39133032755), [validación de migraciones](https://github.com/BTF14/Micro-app/actions/runs/39133032686) y [panel de progreso](https://github.com/BTF14/Micro-app/actions/runs/39133032670).
- No hay PR abiertas en la consulta actual. No se desplegó producción ni se modificó Neon `main`.
- Estado de producto: **no listo para producción**. `apps/api/src/index.ts` todavía no registra handlers HTTP de negocio para catálogo/productos, proveedores, ventas, pagos o movimientos de inventario; la matriz de tenant define criterios futuros, no evidencia de endpoints ya protegidos.
- Bloqueos: Google OAuth + allowlist y decisiones D1–D8 pendientes de aprobación; backups/restauración independiente no verificados; protección de rama `main` desactivada en la última verificación; faltan flujos POS/inventario reales y pruebas de autorización completas.
- Límites: presupuesto $0, no mezclar con Cantina-pos, no secretos ni correos, no migraciones a Neon `main` sin superar el gate de `docs/CONSTITUTION.md`, no despliegue de producción sin aceptación explícita.
- Próximo trabajo seguro: abordar identidad solo tras resolver D1–D8; mientras tanto, ampliar cobertura de autorización y preparar endpoints de negocio en entorno aislado, sin inventar políticas de registro ni OAuth.

---


# Checkpoint más reciente — 2026-10-18

## Estado vivo después de fusionar PR #24

- `main` verificado en `69032a333b52ee10099c0347be3443e18f4dc4df`: [commit](https://github.com/BTF14/Micro-app/commit/69032a333b52ee10099c0347be3443e18f4dc4df).
- PR #24, [matriz de aceptación para aislamiento tenant](https://github.com/BTF14/Micro-app/pull/24), está fusionada. Los siete workflows para su head `e7856319321f1aa1047148fd782fcadb77f091c2` terminaron en `success`; los checks del merge commit son un conjunto separado y seguían parcialmente en ejecución en la última consulta.
- `apps/api/src/index.ts` registra health y auth; aún no existen handlers HTTP de negocio para productos, proveedores, ventas, pagos ni movimientos de inventario. La matriz no sustituye pruebas reales de aislamiento.
- Bloqueos vigentes: Google OAuth + allowlist y decisiones D1–D8 no aprobadas; backups/restauración independiente no verificados; protección de `main` desactivada en la última consulta; sin despliegue de producción ni mutaciones en Neon `main`.
- Antes de continuar, verificar de nuevo HEAD, PRs y Actions en vivo. No afirmar preparación de producción por tener CI verde.

## Política vigente de cambios en Neon `main`

Neon `main` ya no se considera permanentemente de solo lectura. La IA puede realizar cambios necesarios de bajo riesgo, compatibles y recuperables si confirma inequívocamente el destino, documenta la necesidad, prueba primero en entorno aislado cuando sea viable, revisa el SQL/migración, comprueba un camino de recuperación y valida después. Cambios destructivos, difíciles de revertir, masivos sobre datos financieros/inventario/usuarios, permisos/credenciales, indisponibilidad material o impacto incierto requieren aprobación explícita previa del usuario. Si el destino, respaldo o impacto no están claros, detenerse. Esta política autoriza cambios prudentes necesarios; no autoriza acciones innecesarias ni riesgos ilimitados. Detalles normativos en [Constitución](CONSTITUTION.md) y `AGENTS.md`.


> **Estado verificado:** `main` apunta a `b85305d11b59b138cd2b6a5e4c796d19ef2cff59`. En ese SHA terminaron en `success` CI, Playwright E2E, Semgrep SAST, panel de progreso, validación de migraciones y Security/Trivy. Enlaces: [CI](https://github.com/BTF14/Micro-app/actions/runs/39107481317), [Playwright](https://github.com/BTF14/Micro-app/actions/runs/39107481327), [Semgrep](https://github.com/BTF14/Micro-app/actions/runs/39107481311), [panel](https://github.com/BTF14/Micro-app/actions/runs/39107481301), [migraciones](https://github.com/BTF14/Micro-app/actions/runs/39107481282), [seguridad](https://github.com/BTF14/Micro-app/actions/runs/39107481281).
>
> PR #9 está fusionada: https://github.com/BTF14/Micro-app/pull/9. Su squash commit es `f1a38f5bc4b101f9d73ae4ca26c2acafb2b208f3`. No usar como estado actual los snapshots históricos de SHA que aparecen en secciones antiguas.
>
> **PR #10 fusionada:** panel de progreso reproducible; todos sus siete workflows terminaron en `success` en el HEAD `a8e726e811e5b44b1561982be3b064059f505722`. Merge commit: `b85305d11b59b138cd2b6a5e4c796d19ef2cff59`. [PR #10](https://github.com/BTF14/Micro-app/pull/10). Los checks del merge commit deben verificarse por separado.
>
> **Límites:** los tests Playwright actuales usan API simulada; no prueban la integración real API+DB. No se desplegó producción ni se mutó Neon `main`. Los perfiles `.github/agents/` son instrucciones versionadas, no prueba de subagentes activos. GGA/Ollama/Engram/Gentle-AI no están instalados ni conectados desde este chat.

# Protocolo de continuidad para IA/chat — Micro app

**Última actualización:** 2026-10-18  
**Repositorio:** https://github.com/BTF14/Micro-app  
**Rama:** `main`  
**SHA de referencia de `main` al actualizar este handoff:** `b85305d11b59b138cd2b6a5e4c796d19ef2cff59`. Verificar siempre el HEAD vivo antes de actuar.  
**Objetivo:** que una nueva IA retome el trabajo con evidencia, sin repetir solicitudes al usuario, perder decisiones ni inventar estados.

## Lectura obligatoria, en este orden

0. [Constitución del proyecto](CONSTITUTION.md) — reglas no negociables y jerarquía documental.
1. [Este handoff](HANDOFF_NEXT_CHAT.md).
2. [Plan maestro](PROJECT_PLAN.md).
3. [Diario de estado y decisiones](STATE_JOURNAL.md).
4. [Registro de recursos, herramientas y fuentes](RESOURCE_REGISTRY.md).
5. [Evaluación de Gentleman-Programming y adopción](GENTLEMAN_PROGRAMMING_EVALUATION.md).
6. [Modelo operativo de agentes](AGENT_OPERATING_MODEL.md) y perfiles en [`.github/agents/`](../.github/agents/).
7. Documentación de dominio: [API integration](API_INTEGRATION.md), [arquitectura/coste cero](ARCHITECTURE_AND_ZERO_COST.md), [esquema DB](DATABASE_SCHEMA.md), [revisión schema](SCHEMA_REVIEW.md), [inspiración](INSPIRATION.md), [seguridad](SECURITY_PLAN_2026.md), [cumplimiento](COMPLIANCE_REQUIREMENTS.md).

No asumir que un archivo está actualizado solo porque exista. Contrastar la sección de estado vigente con el código, GitHub y Actions.

## Estado histórico y verificación en vivo

- El SHA `d42daeba36d5f8027ab2ea5a417d64a873bc3a20` es histórico, no el HEAD actual de `main`.
- Referencia observada para `main` tras fusionar PR #10: `b85305d11b59b138cd2b6a5e4c796d19ef2cff59`. En PR #10, los siete workflows pasaron en su HEAD `a8e726e811e5b44b1561982be3b064059f505722`; los checks del merge SHA deben consultarse por separado.
- PR #11 (`docs/refresh-handoff-current-state`) está abierta mientras se actualiza este documento. En el HEAD previo `26808cc778489f7ad0867510e800cd2ac2d68bdd`, seis workflows observados finalizaron en `success`; el estado del PR y los checks del nuevo HEAD deben verificarse antes de integrar.
- PR #4 (autenticación inicial y sesiones revocables), PR #8 (panel), PR #9 (SDD) y PR #10 (reproducibilidad del panel) están fusionadas. Verificar PRs y ramas en vivo antes de rescatar trabajo.
- Rama `feat/neon-transaction-adapter` observada previamente en `7989a84e39536029819735a5202f3934a8eb12c3`; no fusionar a ciegas. Comparar contra `main`, separar cambios únicos y probar con PostgreSQL efímero.
- Las ramas listadas en el historial pueden haber avanzado o sido eliminadas; consultar GitHub antes de basarse en sus SHA.
- El frontend de registro/login se conectó a la API en un commit previo; inspeccionar el código actual antes de modificarlo.

## Bloqueos y tareas prioritarias

### P0 — identidad/autorización incompleta respecto al requisito

La revisión estática de `apps/api/src/auth.ts` encontró `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`; en ese archivo no se encontró Google OAuth, allowlist ni verificación de email. La prueba `apps/api/src/auth.integration.test.ts` no acredita toda la matriz de autorización. Esto es un hallazgo de revisión estática, no una ejecución de prueba adicional.

Próximo paso: estudiar el modelo de identidad y requisitos existentes, proponer una implementación segura de Google + allowlist, documentar opciones y pruebas, sin inventar proveedor/configuración ni enviar correos. No declarar identidad completa hasta que código y tests lo demuestren.

### Integración Neon

Revisar `feat/neon-transaction-adapter` frente a `main`, identificar commits/archivos únicos y cambios ya superados; separar lo rescatable, probar con PostgreSQL efímero y abrir PR solo después de revisión y CI.

### Herramientas y memoria

Leer [GENTLEMAN_PROGRAMMING_EVALUATION.md](GENTLEMAN_PROGRAMMING_EVALUATION.md). Se inspeccionaron los README de Gentle-AI, Engram, GGA, Gentle Shell y Playwright. **No se han instalado ni integrado las herramientas Gentleman**, y no hay evidencia de subagentes autónomos corriendo en segundo plano. Los perfiles locales son instrucciones reutilizables, no ejecución efectiva.

## Restricciones no negociables

- Proyecto independiente de Cantina-pos y de otros repositorios.
- Presupuesto total objetivo **$0**. No habilitar billing, tarjetas, suscripciones ni servicios con cobro automático.
- No ejecutar migraciones ni SQL mutante en Neon `main`; usar PostgreSQL efímero o rama aislada.
- No desplegar producción ni realizar cambios irreversibles sin aceptación del usuario.
- No versionar ni exponer secretos, credenciales, tokens ni URLs de conexión.
- No enviar correos: solo el usuario puede autorizar su envío.
- No pedir que repita permisos/conexiones si no se ha demostrado un bloqueo concreto.
- El usuario autorizó cambios/commits/push seguros de forma autónoma; mantener guardrails para acciones de alto riesgo.
- No declarar tests verdes sin verificar el SHA exacto, el workflow y su conclusión.
- No afirmar que una herramienta/agente/memoria está activa sin evidencia observable.

## Protocolo obligatorio para cada sesión

1. Consultar HEAD actual de `main`, ramas, PR abiertos y Actions relevantes; este handoff es un snapshot, no una fuente viva.
2. Leer el código y documentos directamente afectados. No hacer cambios basados únicamente en resúmenes antiguos.
3. Registrar hipótesis por separado de hechos confirmados. Si falta evidencia, escribir “no verificado”.
4. Elegir un cambio acotado, con criterio de aceptación y plan de reversión.
5. Ejecutar tests relevantes. Registrar comando, resultado, SHA y limitaciones; no inventar ejecución local si solo corrió CI.
6. Revisar seguridad, coste y posibles efectos secundarios.
7. Hacer commit/push si el cambio es seguro y autorizado; nunca force-push ni cambiar producción por comodidad.
8. Actualizar diario, plan y handoff antes de cerrar, incluyendo SHA nuevo y enlaces de Actions.
9. Si se descubre contradicción, resolverla con evidencia y añadir una nota de corrección; no dejar dos instrucciones vigentes en paralelo.

## Prompt copiable para el próximo chat

> Continúa el proyecto Micro app en https://github.com/BTF14/Micro-app. Antes de cambiar código, lee completos `docs/HANDOFF_NEXT_CHAT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md` y `docs/GENTLEMAN_PROGRAMMING_EVALUATION.md`; luego verifica en vivo el HEAD de main, ramas, PR y GitHub Actions. No confíes en snapshots viejos sin verificarlos. El requisito P0 es reconciliar autenticación Google + allowlist con el código actual; la rama feat/neon-transaction-adapter requiere diff completo, no merge ciego. Investiga Gentle-AI, Engram, Gentleman Guardian Angel, Gentle Shell y Playwright según la evaluación, pero no digas que están instalados o que hay subagentes corriendo si no hay evidencia. Haz cambios seguros, pruebas reales y push cuando proceda; actualiza documentación y registra SHA/resultados. Mantén el coste $0, no mezcles Cantina-pos, no mutar Neon `main` fuera del gate de `docs/CONSTITUTION.md`, no despliegues producción, no expongas secretos ni envíes correos. No me pidas repetir conexiones/permisos salvo bloqueo demostrado. Distingue hechos, hipótesis y tareas pendientes; no alucines estados.



## Implementación Gentleman-Programming — checkpoint 2026-10-18

- Commit de implementación: `ae0c189487b37d910184b0b5cfa058ddbb6919d4` ([ver en GitHub](https://github.com/BTF14/Micro-app/commit/ae0c189487b37d910184b0b5cfa058ddbb6919d4)).
- Se añadió `.gga` configurado para Ollama local, `docs/GENTLEMAN_IMPLEMENTATION.md` y un enlace desde README.
- Esto es una primera integración versionada, **no** una instalación activa: GGA, Ollama, el modelo, Engram y Gentle-AI no se han ejecutado en este entorno. No se activó un hook local ni se instaló software en el dispositivo del usuario.
- En el momento de registrar el checkpoint, CI, validación de migraciones y escaneo de seguridad estaban `in_progress` para el SHA de implementación. Comprobar sus conclusiones actuales en los enlaces: [CI](https://github.com/BTF14/Micro-app/actions/runs/39103745784), [migraciones](https://github.com/BTF14/Micro-app/actions/runs/39103745734), [seguridad](https://github.com/BTF14/Micro-app/actions/runs/39103745953). No reutilizar este estado como si fuera el resultado final.
- Siguiente paso: confirmar Actions del SHA exacto; después, validar instalación y prueba de GGA/Engram en un terminal local o entorno compatible y continuar Gentle-AI. Mantener $0, no activar proveedor de pago, y documentar cada comando/resultado observable.


## Checkpoint nuevo — herramientas de seguridad y E2E (2026-10-18)

Este bloque es más reciente que los snapshots históricos de arriba. PR [#6](https://github.com/BTF14/Micro-app/pull/6) contiene los cambios de la rama `feat/security-e2e-tooling`. Para el SHA `c0bab00aeaee21a4848d6efd5fcf5c5066a5b582`, CI, migración, Security scan, Semgrep y Playwright E2E terminaron en success; verificar el SHA más reciente si hubo commits posteriores:

- `apps/web/playwright.config.ts` + `apps/web/e2e/auth.spec.ts`: dos pruebas de navegador (login exitoso y error de registro) con API simulada.
- `.github/workflows/playwright-e2e.yml`: instala Chromium y ejecuta Playwright; runner `@playwright/test@1.55.0` se instala temporalmente para no editar el lockfile en esta operación. No es aún una dependencia versionada del workspace.
- `.github/workflows/semgrep.yml`: análisis estático JS/TS y reporte SARIF como artefacto; terminó en success para el SHA indicado, pero no bloquea merges.
- `docs/OWASP_ASVS_CHECKLIST.md`: controles P0/P1/P2 que deben seguir sin marcar hasta aportar evidencia.
- `docs/POS_REFERENCE_MATRIX.md`: traduce investigación de OSPOS/NexoPOS/Lakasir/POSNext en criterios de aceptación.

Después de la fusión, verificar los workflows del commit nuevo de main y actualizar este handoff con sus resultados. Próximo paso técnico: fijar Playwright en el workspace y actualizar `pnpm-lock.yaml` mediante pnpm 10 en un entorno ejecutable; luego ampliar E2E y cubrir auth/allowlist real. Google OAuth + allowlist siguen siendo P0. No migrar Neon main ni desplegar producción.


## Prompt de inicio para cualquier IA nueva

> Trabaja exclusivamente en `BTF14/Micro-app`. Antes de tocar código, lee `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/HANDOFF_NEXT_CHAT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md`, `docs/AI_CONTINUITY_PROTOCOL.md` y los documentos de dominio relevantes. Verifica en vivo el SHA de `main`, PRs, ramas y Actions para el SHA exacto. Sigue `docs/ODD_WORKFLOW.md`; para trabajo sustancial/crítico crea un único registro desde `odd/TASK_TEMPLATE.md`. Preserva coste $0; no mezcles Cantina-pos; no expongas secretos; seguir el gate de `docs/CONSTITUTION.md` para Neon `main` y no desplegar producción sin aceptación explícita. Los perfiles `.github/agents/` no prueban que existan subagentes activos. Distingue hechos, inferencias y pendientes. No pidas repetir permisos o contexto ya documentado salvo bloqueo concreto. Al terminar, actualiza plan, diario, handoff y registro de recursos según corresponda, y proporciona enlaces a commits/PR/checks.


## Checkpoint — política de respaldo y recuperación (2026-10-18)

- PR #13 fusionada: https://github.com/BTF14/Micro-app/pull/13; merge SHA `3d8b571f1d6ed3478bf3cf6182c412d3282db586`. Los siete workflows consultados para el HEAD exacto del PR `e03d224f8aded9534db375068f3ae5cac0db8a60` finalizaron en success: CI, Playwright E2E, Semgrep SAST, Security scan, validación de migraciones, validación SDD/documentación y dashboard. Esto valida ese HEAD del PR, no el merge SHA ni producción.
- La regla de Neon `main` se actualizó con gate de cambios necesarios y guardrails. No se ejecutó SQL, no se aplicó migración ni se modificó Neon.
- Nueva política: [BACKUP_AND_RECOVERY.md](BACKUP_AND_RECOVERY.md). El backup diario es el objetivo de automatización; la revisión de salud y recuperación será cada 15 días. No se ha habilitado aún backup automático.
- Fuente oficial Neon revisada el 2026-10-18: Free ofrece historial PITR de hasta 6 horas (máximo 1 GB) y una snapshot manual; los backups programados no están disponibles en Free. No considerar PITR como sustituto de un backup independiente.
- Bloqueo de backup: aún no se ha verificado un destino independiente, privado, cifrado y gratuito ni una restauración real. No almacenar dumps de producción en Git ni artefactos improvisados. Diseñar, probar en PostgreSQL desechable y confirmar coste/retención antes de activar.
- No desplegar producción ni declarar recuperación lista hasta que una restauración aislada se haya ejecutado y documentado.


## Checkpoint actual — 2026-10-18 (PR #14 y evaluación Drive)

Este bloque es más reciente que los snapshots históricos anteriores; si contradicen este bloque, verificar el estado vivo y aplicar la política vigente de `AGENTS.md` y `docs/CONSTITUTION.md`.

- PR [#14](https://github.com/BTF14/Micro-app/pull/14) está fusionada por squash en `main`, merge SHA `9480f84d8b7d28e830d0fd57212d29a75e44afbb`.
- Se verificaron siete workflows de PR #14 en el HEAD exacto `b421e74631db3c21addd032f2bfbd780b935585d`: CI, Playwright E2E, Semgrep SAST, Security scan, validación de migraciones, validación SDD/documentación y dashboard; todos terminaron en `success`. Esto valida el HEAD del PR, no sustituye la verificación de checks del merge SHA ni prueba backup/restore.
- La política de backups está documentada en [BACKUP_AND_RECOVERY.md](BACKUP_AND_RECOVERY.md); automatización y restauración siguen **no implementadas/no verificadas**.
- Google Drive se investigó como posible destino $0. Conclusión: candidato viable condicionado, no seleccionado ni configurado. Véase [GOOGLE_DRIVE_BACKUP_EVALUATION.md](GOOGLE_DRIVE_BACKUP_EVALUATION.md). Los 15 GB de una cuenta personal se comparten entre Gmail/Drive/Photos; OAuth persistente, espacio disponible y capacidad de restauración requieren validación. No habilitar facturación.
- No se accedió a la cuenta Google, no se generaron credenciales, no se descargó una base real y no se modificó Neon ni se desplegó producción.
- Próximo paso: crear una prueba automatizada con PostgreSQL desechable y datos sintéticos; validar cifrado, OAuth/upload/download, checksum, restore y alertas antes de activar cualquier copia real. Luego actualizar el handoff con SHA de main y resultados de Actions verificados.


## Continuidad vigente — respaldo pendiente y siguiente prioridad (2026-10-18)

- `main` observado después de integrar evaluación documental: `ed9c5d89f9475a6ab9ec98e991d967319f244ccb`.
- PR [#15](https://github.com/BTF14/Micro-app/pull/15) se fusionó con squash; merge SHA `ed9c5d89f9475a6ab9ec98e991d967319f244ccb`. La evaluación de Google Drive está versionada, pero Drive sigue siendo una opción pendiente, no un destino seleccionado ni configurado. No hay backup automático ni restauración verificada; no se accedió a Google, no se crearon credenciales, no se exportaron datos reales ni se modificó Neon.
- Para el HEAD de PR #15 `adc636732c24f74d3d6457a93af665647a00e097`, los workflows consultados (CI, Security scan, Semgrep, Playwright E2E, validación de migraciones y dashboard) finalizaron en success. Esta evidencia es del HEAD del PR, no demuestra backup/restauración real ni certifica por sí sola el merge SHA.
- Los workflows disparados para el merge SHA aún estaban ejecutándose en la última consulta; reconsultar antes de informar estado final.
- Siguiente prioridad de producto: cerrar revisión del requisito P0 Google Sign-In + allowlist sin inventar decisiones de política. PR [#12](https://github.com/BTF14/Micro-app/pull/12) es solo propuesta SDD y sigue abierto; D1–D8 continúan sin resolver, así que no iniciar implementación OAuth ni inventar allowlist/credenciales. Reconciliar primero estado del PR y la evidencia de CI.
- La rama `feat/neon-transaction-adapter` está divergida de `main`: 14 commits exclusivos y 31 commits detrás según comparación actual. `apps/api/src/database.ts` ya existe en `main` y su contenido coincide con el inspeccionado en la rama; no fusionar esa rama. Revisar únicamente archivos/cambios exclusivos restantes y rescatar de forma selectiva si aportan valor.
- Respaldo: continuar diseñando una prueba sintética/restauración aislada cuando haya entorno ejecutable. No usar datos reales, no almacenar dumps en Git/artefactos y no anunciar el backup como activo hasta probar destino, cifrado, checksum, alerta, retención y restore.
- Guardrails vigentes: presupuesto $0, no mezclar Cantina-pos, no revelar secretos, no desplegar producción, y para Neon `main` aplicar el gate de `docs/CONSTITUTION.md`; detenerse ante impacto/destino/respaldo incierto.


## Checkpoint verificado — PR #16 revisión de autenticación (2026-10-18)

- PR [#16](https://github.com/BTF14/Micro-app/pull/16) fusionada por squash. Merge SHA: `8f3a0316519dd39aded179bb234de316c83bb8ee`.
- El cambio añade `docs/reviews/AUTHENTICATION_AUTHORIZATION_GAP_REVIEW_2026-10-18.md`; es una revisión documental estática, no modifica código de aplicación, secretos, Neon ni producción.
- Para el HEAD exacto del PR `e52033d15c4f37ac862d44a5f06097642a95d75d`, estos seis workflows terminaron en `success`: [CI](https://github.com/BTF14/Micro-app/actions/runs/39110161670), [Playwright E2E](https://github.com/BTF14/Micro-app/actions/runs/39110161665), [migraciones](https://github.com/BTF14/Micro-app/actions/runs/39110161643), [Semgrep](https://github.com/BTF14/Micro-app/actions/runs/39110161698), [Security scan](https://github.com/BTF14/Micro-app/actions/runs/39110161635), [dashboard](https://github.com/BTF14/Micro-app/actions/runs/39110161660). Son resultados del HEAD del PR, no una prueba de producción ni de OAuth.
- Hallazgo P0 confirmado por inspección estática: el registro actual permite crear una organización y asignar rol `owner` sin verificar una allowlist; Google OAuth/allowlist no están implementados en `apps/api/src/auth.ts`. Corregir antes de usuarios/datos comerciales reales.
- PR [#12](https://github.com/BTF14/Micro-app/pull/12) ya está fusionada con diseño SDD para Google Sign-In + allowlist (merge SHA `a28bbc686c7b1cb9cbe615ef5bcb9c7ece45ede3`), pero decisiones D1–D8 siguen pendientes. No iniciar OAuth ni inventar reglas, credenciales, dominios o administradores.
- Siguiente: actualizar/reconciliar el estado vivo de main y Actions; resolver D1–D8 mediante evidencia del proyecto y decisiones explícitas necesarias; luego implementar con SDD, pruebas de allowlist, sesiones, roles y aislamiento tenant. Mantener backup externo y restauración como pendientes: no hay backup automático activo ni restore real probado.


## Checkpoint vigente — continuidad verificada 2026-10-18 (PR #16)

- HEAD verificado de `main`: `c092f0a68054dd8cb4c1d1d2d506e8c1bb66b614`. La rama principal ya contiene el merge de PR #16 y las actualizaciones del diario.
- PR [#16](https://github.com/BTF14/Micro-app/pull/16) está fusionada; merge SHA `8f3a0316519dd39aded179bb234de316c83bb8ee`. Su revisión documental es estática, no un pentest ni una ejecución de tests.
- Para el SHA exacto de `main` `c092f0a68054dd8cb4c1d1d2d506e8c1bb66b614`, GitHub Actions confirma al menos CI y Playwright E2E en `success`; verificar también los demás workflows asociados al mismo SHA antes de declarar la matriz completa de checks.
- La revisión AUTH-01 confirma por lectura que `POST /auth/register` crea usuario, organización, membresía `owner` y sesión sin consultar allowlist. No habilitar usuarios ni datos comerciales con ese flujo como si fuese acceso cerrado.
- La PR #12 era un diseño SDD para Google Sign-In + allowlist, no implementación. La búsqueda de PR abiertas en la última consulta no devolvió ninguna; comprobar su estado histórico y recuperar el documento de diseño antes de decidir el siguiente cambio. No asumir que D1–D8 fueron resueltas.
- Próximo trabajo: recuperar las decisiones D1–D8 del diseño, convertirlas en opciones explícitas y detectar cuáles se pueden cerrar usando requisitos ya documentados sin preguntar al usuario; mantener sin implementar OAuth/allowlist hasta que las decisiones de producto imprescindibles estén confirmadas.
- Respaldo: sigue sin existir evidencia de backup externo automatizado ni restauración probada. Mantenerlo como pendiente; coste total objetivo $0, no guardar dumps en Git ni Actions artifacts.
- No se modificó Neon, no se tocaron secretos ni se desplegó producción.


## Continuidad — Strix añadido al plan (2026-10-18)

- Documento: [STRIX_INTEGRATION.md](STRIX_INTEGRATION.md), enlazado también desde el plan maestro, registro de recursos y plan de seguridad.
- Estado: documentación únicamente. Strix no está instalado ni ejecutado; no hay informe de evaluación.
- Próximo paso condicionado: cerrar auth/allowlist P0 y disponer de API + PostgreSQL efímero; luego probar en laboratorio aislado con datos sintéticos y coste $0 comprobado. Nunca usar producción, Neon main o sistemas ajenos.
- Requiere Docker y proveedor LLM; no activar facturación ni integrar ejecución en CI sin revisar coste, permisos y alcance. Mantener informes sin secretos y revisar hallazgos manualmente.
- PR de Strix separada de PR #19; comprobar el estado de ambas en GitHub antes de integrar.


## Checkpoint de continuidad actualizado — 2026-10-18 (PR #19 y #20)

**HEAD vivo de `main` verificado:** `1228a43cb4bc5e1ef8aabb548b034a0af97ec253`. Este SHA es la referencia al momento de esta actualización; volver a consultar GitHub antes de actuar.

### Integraciones documentales recientes
- PR [#20](https://github.com/BTF14/Micro-app/pull/20), `docs: plan controlled Strix security testing`, fusionada. Merge SHA anterior: `c87361685ef1ce36e4cf6025124b09e70ffa0846`.
- PR [#19](https://github.com/BTF14/Micro-app/pull/19), `docs: make authentication policy decisions explicit`, también fusionada. Merge SHA: `1228a43cb4bc5e1ef8aabb548b034a0af97ec253`.
- En el SHA actual de `main` `1228a43cb4bc5e1ef8aabb548b034a0af97ec253`, GitHub Actions devolvió éxito para CI, Playwright E2E, validación de migraciones, Semgrep SAST, Security scan y panel de progreso. Enlaces: [CI](https://github.com/BTF14/Micro-app/actions/runs/39129579632), [E2E](https://github.com/BTF14/Micro-app/actions/runs/39129579599), [migraciones](https://github.com/BTF14/Micro-app/actions/runs/39129579656), [Semgrep](https://github.com/BTF14/Micro-app/actions/runs/39129579602), [seguridad](https://github.com/BTF14/Micro-app/actions/runs/39129579595), [panel](https://github.com/BTF14/Micro-app/actions/runs/39129579631). Esto no es prueba de producción ni de pentest dinámico.

### Strix: intención y límites
- La documentación de Strix existe en [STRIX_INTEGRATION.md](STRIX_INTEGRATION.md), enlazada desde plan, registro de recursos y plan de seguridad.
- El usuario pidió documentar e implementar conocimiento reutilizable para que otra IA/chat sepa **qué es Strix, cuándo conviene usarlo y cómo hacerlo con seguridad**; no pidió ejecutarlo de inmediato.
- Estado real: Strix **no está instalado ni ejecutado**, no se escaneó Micro app, no hay informe, no se conectó un proveedor LLM ni se creó un workflow de Strix en CI.
- Usarlo cuando API + PostgreSQL efímero/datos sintéticos estén disponibles, tras aclarar el bloqueo P0 de autenticación/allowlist. Antes de cualquier escaneo confirmar destino autorizado, aislamiento, Docker, proveedor LLM de coste $0 y redacción de informes. No usar producción, Neon main, datos reales ni sistemas de terceros. No añadir CI activa por defecto.

### Decisiones de autenticación
- PR #19 documenta opciones para decisiones D1–D8 como propuestas, **no política aprobada**. Leer el registro de decisiones en el repo antes de diseñar la implementación.
- Hallazgo estático P0 previamente documentado: `POST /auth/register` permite crear usuario/organización/membresía owner/sesión sin comprobación de allowlist; Google OAuth/allowlist no constaban en `apps/api/src/auth.ts`. Revalidar en código actual antes de tocarlo. No inventar correos admin, dominios permitidos, política de vinculación ni credenciales.

### Otras tareas y límites vigentes
1. Revisar el estado actual de ramas/PRs y comparar `feat/neon-transaction-adapter` selectivamente; nunca hacer merge ciego de una rama divergida.
2. Resolver requisitos de identidad y autorización con las decisiones de producto documentadas; después implementar con SDD y pruebas reales, incluida separación entre tenants.
3. Preparar PostgreSQL efímero para pruebas API+DB; Playwright actual usa API simulada y no demuestra integración real.
4. Diseñar y probar backup/restore con datos sintéticos y destino independiente gratuito; no hay backup automático ni restauración real verificada.
5. No declarar producción lista ni desplegar sin cumplir los gates del proyecto.

### Prompt de arranque para el próximo chat
> Continúa exclusivamente https://github.com/BTF14/Micro-app. El chat anterior alcanzó el límite de duración, por lo que este handoff es el traspaso de contexto. Lee primero `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/HANDOFF_NEXT_CHAT.md`, `docs/PROJECT_PLAN.md`, `docs/STATE_JOURNAL.md`, `docs/RESOURCE_REGISTRY.md`, el registro de decisiones de autenticación y `docs/STRIX_INTEGRATION.md`. Luego consulta en vivo HEAD de main, PRs, ramas y Actions; el SHA anotado aquí es solo un snapshot. PR #19 y #20 ya estaban fusionadas al actualizar este documento; verifica que siga siendo así. El usuario autorizó avanzar autónomamente con cambios seguros, documentación, pruebas, PR/merge y push cuando sea prudente; no pidas repetir permisos/conexiones sin bloqueo concreto. Mantén coste $0, no mezcles Cantina-pos, no expongas secretos, no envíes correos ni despliegues producción. No ejecutes Strix todavía: está documentado, no instalado ni ejecutado; usarlo más adelante solo en laboratorio autorizado, aislado y con datos sintéticos, tras confirmar proveedor LLM sin coste. No mutar Neon main fuera del gate de la Constitución. Prioriza auth/allowlist P0 y decisiones D1–D8 sin inventar políticas; PostgreSQL efímero y pruebas API+DB son necesarios. Backup/restore sigue sin estar activo/verificado. Distingue hechos de hipótesis, verifica checks contra SHA exacto y actualiza plan, diario, registro y handoff al cerrar trabajo.


## Verificación viva de continuidad — 2026-10-18 (sesión actual)

- Consultado GitHub API en vivo: `main` = `1228a43cb4bc5e1ef8aabb548b034a0af97ec253` (confirmado en `GET /repos/BTF14/Micro-app/branches/main`). La rama no tiene protección activa ni checks requeridos configurados (`protected=false`); registrar como riesgo de gobernanza, no cambiarlo sin evaluación.
- PR [#21](https://github.com/BTF14/Micro-app/pull/21) sigue **open**, `merged=false`, base `main`, head `fb9ab271cc8b1c72e92d7874672913698c59bfe7`. No declarar fusión por el campo `merge_commit_sha` que aparece en el objeto; el estado explícito es open/no merged.
- Para ese HEAD exacto, CI, Playwright E2E, Database migration validation, Semgrep SAST, Security scan y Project progress dashboard terminaron en `success`: [CI](https://github.com/BTF14/Micro-app/actions/runs/39129938686), [E2E](https://github.com/BTF14/Micro-app/actions/runs/39129938460), [migraciones](https://github.com/BTF14/Micro-app/actions/runs/39129938520), [Semgrep](https://github.com/BTF14/Micro-app/actions/runs/39129938702), [Security](https://github.com/BTF14/Micro-app/actions/runs/39129938471), [dashboard](https://github.com/BTF14/Micro-app/actions/runs/39129938467). Los status checks clásicos para ese SHA devolvieron cero; usar los workflows asociados al SHA como evidencia.
- El comentario de Codex informa revisión fallida/hallazgos sin resolver para `fb9ab271...`, pero no hay review formal ni comentarios inline recuperables y el bot indica límite de uso. Esto no prueba un defecto concreto ni permite ignorar el aviso: revisar manualmente el diff y no fusionar hasta aclarar/registrar la limitación. La preview de Cloudflare es solo preview de rama, no producción.
- El listado vivo de PR abiertas devuelve únicamente PR #21. Las ramas consultadas incluyen `main`, `docs/handoff-next-chat-2026-10-18`, `feat/neon-transaction-adapter`, `feat/auth-session-foundation`, `feat/frontend-auth-flow`, `feat/tenant-safe-schema`, `feat/security-e2e-tooling`, `sdd/google-signin-allowlist-design` y ramas documentales; los nombres/heads deben reconsultarse antes de usarlos.
- Revisión actual de `apps/api/src/auth.ts` en main (blob SHA `0735dbad34bd5c932852882da0bff6eebbab337a`): las rutas existentes incluyen registro por contraseña que crea usuario, organización, membresía `owner` y sesión en una transacción; no hay Google OAuth ni allowlist en ese archivo. `apps/api/src/auth.integration.test.ts` sí usa PostgreSQL real/efímero en CI para el flujo contraseña/sesión, pero solo cubre un escenario integrado y no prueba OAuth, allowlist ni aislamiento cross-tenant completo.
- D1–D8 permanecen propuestas no aprobadas en `docs/sdd/auth-policy-decision-record.md`; no se debe inventar email, dominio, bootstrap administrativo, política de organización ni vinculación de cuentas. Por tanto, el cambio OAuth/allowlist completo sigue bloqueado por decisiones de producto; la P0 no está resuelta.
- Strix permanece documentado únicamente; no instalado, ejecutado ni usado para escanear Micro app. No cambiar este estado sin evidencia de instalación/ejecución aislada y coste $0.
- Neon `main`, datos reales, credenciales y producción no se tocaron. No se envió correo ni se habilitó facturación.

## Estado posterior a la fusión — 2026-10-18

- PR [#21](https://github.com/BTF14/Micro-app/pull/21) se fusionó por squash tras autorización del usuario. Merge commit: `7491b97a2bde52555fe9b8a5d808ad81b829d90e`; GitHub confirmó `merged=true` y `state=closed`.
- La fusión solo incluye documentación: handoff, plan, diario y registro de recursos. No desplegó producción ni modificó Neon, secretos o datos reales.
- Los 7 workflows de Actions habían terminado en `success` para el HEAD de la PR `46d5a9a0ec40a699176dc4109943cd7f7bfa4ad1`. El aviso de revisión Codex fue una ejecución fallida sin detalle técnico recuperable; no equivale a aprobación formal.
- La verificación posterior confirmó que `main` avanzó un commit desde `1228a43cb4bc5e1ef8aabb548b034a0af97ec253` mediante la fusión indicada. Consultar GitHub en vivo antes de la siguiente operación.


## Continuidad viva — 2026-10-29 UTC: PR #140/#142 fusionadas

- PR [#140](https://github.com/BTF14/Micro-app/pull/140) fusionada por squash, commit `4fe2b00ed45cf5b779f44b65bcd00133745760e3`.
- PR [#142](https://github.com/BTF14/Micro-app/pull/142) fusionada por squash, commit/HEAD de `main` `c87893313534049463917af5ee17dfd36ba319c4`.
- Checks post-merge en ese SHA: verify/CI, Chromium authentication, migración PostgreSQL, análisis estático, Trivy, escaneo de historial, Semgrep, Playwright E2E, Cloudflare Pages y Workers: todos `success`. No equivale a validar recuperación de datos reales ni a probar endpoints comerciales aún inexistentes.
- La prueba sintética poblada pasó en [run 40849167225](https://github.com/BTF14/Micro-app/actions/runs/40849167225), SHA `caa8d224b0e9c939d033080432caa131b2c8e5bc`: checksum, cifrado/descifrado, 13 tablas, constraints, relaciones y exclusión de tablas efímeras. Siguen pendientes RPO/RTO de extremo a extremo, alerta de fallo y confirmación de coste $0; esto no equivale a restaurar una copia real.
- No abrir PR adicionales para documentar cada micro-paso; integrar test, workflow y continuidad en una sola PR coherente. Si el test falla, inspeccionar logs, corregir la causa en esta misma rama y repetir.


## Handoff vivo — 2026-10-29 UTC, después de PR #143

- Main: `5afe912fc53d7a7027c4ad95bf366ee2abbf6596`. PR [#140](https://github.com/BTF14/Micro-app/pull/140), [#142](https://github.com/BTF14/Micro-app/pull/142) y [#143](https://github.com/BTF14/Micro-app/pull/143) están fusionadas.
- Todos los checks post-merge de #143 en ese SHA terminaron en `success`: CI/verify, Playwright, PostgreSQL migration, análisis estático, Trivy, scan de historial, Cloudflare Pages y Workers.
- El smoke test sintético de recuperación [run 40849605695](https://github.com/BTF14/Micro-app/actions/runs/40849605695) pasó en el SHA de PR `11f4efe24d8ee94f57a068c28867f8cae0aed394`. Incluye PostgreSQL 17 efímero, fixture de venta/pago/inventario/auditoría, age efímero, checksum, restore, manifiesto de 13 tablas/constraints/relaciones y exclusión de tablas efímeras. No usa secretos, Neon ni datos reales.
- Pendientes reales de backup: medir RPO/RTO de extremo a extremo; validar alerta de fallo y el coste $0; la prueba sintética no sustituye restaurar una copia real poblada.
- Monitor diario: [run 40845877052](https://github.com/BTF14/Micro-app/actions/runs/40845877052) pasó en SHA anterior y el audit no encontró vulnerabilidades conocidas. Detectó versiones mayores pendientes (Vite 8, plugin React 6, jsdom 30, TypeScript 7); no actualizarlas a ciegas. Las versiones compatibles Wrangler 4.155.0 y workers-types 5.20261029.1 ya se fusionaron en #142. La rama `fix/dependency-watch-report-20261029` es redundante (0 ahead, 4 behind; workflow idéntico a main); no abrir PR desde ella.
- Próxima prioridad: cuando haya evidencia y compatibilidad suficientes, evaluar el conjunto de upgrades mayores en una rama coherente. Antes, revalidar registry/advisories y compatibilidad con Node 24, Vite, Vitest, React plugin y lockfile; conservar `undici@7.30.1`. No cambiar pnpm major ni introducir pre-releases sin autorización.


## Immediate continuation — fix failed encrypted backup (2026-10-29)

1. PR branch `fix/backup-workflow-path-20261029` contains the minimal workflow fix: use absolute checked-out script path `$GITHUB_WORKSPACE/scripts/prune_backups.py` after changing into the backup clone, and pin runner to `ubuntu-24.04` for a stable, known runner image.
2. Failure evidence: [run 40916692763](https://github.com/BTF14/Micro-app/actions/runs/40916692763). Dump, age encryption and checksum succeeded; a commit was made only in the ephemeral clone. The path error happened before push; no new backup was persisted and retention did not run.
3. Inspect diff and PR checks at exact head SHA. Do not merge if required checks fail or are unverified. Then merge only if repository policy/gates allow it.
4. After merge, manually dispatch the backup workflow once. Verify run conclusion `success`, a new timestamped encrypted file and matching checksum in private repository `BTF14/micro-app-backups/daily/`, and retention output. Never share tokens or the age private key. Existing backups must remain intact if any step fails.
5. Continue pending backup work only after this is verified: failure-alert validation, RPO/RTO measurement, and cost-$0 confirmation. Synthetic restore CI does not prove a fresh production backup was uploaded.


## Immediate continuation — pg_dump PostgreSQL 18 mismatch (2026-10-29)

- Run [40918687069](https://github.com/BTF14/Micro-app/actions/runs/40918687069) failed before dump creation: Neon is PostgreSQL 18.6; command resolved to pg_dump 16.15. Encryption/upload/retention did not run; remote backups were untouched.
- Corrective branch `fix/backup-pg-dump-v18-20261029` installs `postgresql-client-18`, calls `/usr/lib/postgresql/18/bin/pg_dump` explicitly and asserts the major version is 18.
- Inspect exact diff and required PR checks; do not merge with failing or unverified required checks. After merge, dispatch backup workflow and verify dump generation, age encryption, SHA-256, remote file/checksum in private repo, retention output and final success. Never share secrets or private age key.


## Immediate continuation — backup run #7 missing checkout (2026-10-29)

- Run [40920403909](https://github.com/BTF14/Micro-app/actions/runs/40920403909) used pg_dump 18.6 successfully, created the dump, encrypted it and generated SHA-256, then failed because `$GITHUB_WORKSPACE/scripts/prune_backups.py` was absent.
- Root cause: workflow did not use `actions/checkout`; the script exists in repository `main`, but runner workspace was not populated. Fix on branch `fix/backup-checkout-repository-20261029` adds `actions/checkout@v4` before installing/running backup steps.
- Verify diff and required checks; after merge, manually run backup once. Confirm success, remote encrypted file + checksum in private repo, and retention output. Do not share secrets or age private key, and do not delete existing backups during troubleshooting.


## Backup success verified — 2026-10-29

- Run [40921815702](https://github.com/BTF14/Micro-app/actions/runs/40921815702) completed `success`. Logs explicitly show `pg_dump 18.6`, successful dump and age encryption, SHA-256 sidecar, remote backup commit `2b038bd` pushed to `BTF14/Micro-app-backups` (GitHub notes canonical repository URL is now `BTF14/Micro-App-backups`), and retention deleted zero files.
- Persisted pair: `daily/backup-2026-10-29T17-29-48Z.dump.age` and `daily/backup-2026-10-29T17-29-48Z.dump.age.sha256`.
- Do not ask user to rerun backup immediately. Next work should be planned: safely verify remote file and checksum, validate backup failure alerting, assess restore procedure using a disposable target and secure age private key without sharing it, then measure RPO/RTO and confirm cost. Do not claim production restore was tested by the synthetic CI test.


## Continuidad prioritaria — main posterior a PR #155 (2026-10-29 UTC)

- Main: `5a9bdc5a18a54c3c68639f52125d913d4e725b91`.
- PR #155 fusionada; la corrección HTTPS de Google OAuth está en main. Ocho workflows del SHA `824e4d02fe4aa56a92c8e6493e65989d4325eaa9` terminaron success (CI, E2E, migraciones, SAST, security, dependency review, secret scan, dashboard). CI incluye build/typecheck, unit y PostgreSQL auth integration tests. Codex review falló por límite de uso; no declarar revisión independiente.
- Cloudflare generó previews de Pages y Workers; no es producción. No despliegue manual.
- PR #154 sigue abierta pero stale/no mergeable. PR #156 reconcilia documentación y plan; no crear otra PR para los mismos cambios.
- Antes de programar productos/inventario/ventas: terminar inventario del esquema, consultas, FKs, índices y rutas; diseñar organización → sucursales → membresías/permisos; decidir catálogo compartido y stock/caja por sucursal; obtener aprobación explícita de la matriz de roles.
- No implementar permisos de negocio a partir de la matriz no aprobada. No añadir branch_id aislado.
- No tocar Neon main, secretos, datos reales ni producción. No activar recursos de pago. Capacidad por tenants aún no medida; comprobar cuotas Neon/Cloudflare y pruebas sintéticas antes de fijar límites.
- Producción continúa NO lista; faltan rutas comerciales, autorización por operación, aislamiento cross-tenant probado, integridad/idempotencia/concurrencia, BCV/fiscalidad y recuperación operativa completa.

---

## Continuidad 2026-10-30 — políticas comerciales configurables por organización

- Leer `docs/sdd/ORGANIZATION_COMMERCIAL_POLICY_CONFIGURATION.md` antes de continuar el diseño de ventas.
- Cada organización decide sus propias políticas comerciales, incluidos descuentos, límites y aprobaciones. Micro app no debe imponer porcentajes ni importes universales.
- La plataforma aporta configuración segura, versionado, aplicación server-side, aislamiento por organización y snapshots/auditoría por operación.
- La matriz `docs/sdd/role-permission-decision-matrix.md` sigue NO APROBADA; no implementar permisos comerciales ni asumir quién puede administrar políticas hasta resolverla.
- La rama `docs/org-policy-architecture-20261030` parte de main `4ab229296d8858c8c553e00a633a762b9c26a81b`. Verificar el HEAD y el estado vivo de la PR antes de actuar.
- Siguiente secuencia: (1) revisar diff y checks de esta PR; (2) consolidar ERD organización→sucursal→almacén/caja/turno con FKs tenant-scoped; (3) resolver la matriz de roles; (4) diseñar integridad/idempotencia/auditoría; (5) solo después preparar una PR de código/migraciones/tests con PostgreSQL efímero.
- No ejecutar migraciones en Neon main ni desplegar producción.


# Reanudación inmediata — 2026-10-30 UTC — branch scope

**Rama:** `feat/branch-scope-context-20261030`  
**Base:** `ce8b0e491fe8b9f6154380cc8b0eea0a19fe8114`.  
**PR:** [#165](https://github.com/BTF14/Micro-app/pull/165), abierta; revalidar estado y HEAD en vivo.

- #164 está fusionada. Cualquier bloque histórico que la describa como abierta queda supersedido por el estado vivo de GitHub y el checkpoint de esta sección.
- Alcance autorizado: owner/admin organización-wide; cashier/inventory solo sucursales con asignación activa. No se aprobaron permisos comerciales sensibles ni excepciones.
- Archivos: `apps/api/migrations/0003_branch_scope.sql`, `0003_branch_scope.assertions.sql`, `apps/api/src/branch-context.ts`, `branch-context.test.ts`, `.github/workflows/migration-check.yml` y `docs/sdd/BRANCH_SCOPE_CONTEXT_IMPLEMENTATION.md`.
- `resolveBranchContext` requiere un TenantContext previamente validado en servidor; verifica sucursal activa dentro del tenant y asignación activa para cashier/inventory. No está conectado a handlers y no autoriza operaciones.
- HEAD de implementación verificado `c3ae1192f0841090ee1b3dea71ed803f1d3c1d8b`: todos los checks (incluidos CI, PostgreSQL branch integration, postgres-migration, Chromium, Semgrep, Trivy, secret-history, dependency review, backup smoke, Pages y Workers preview) success; PR mergeable/clean. Revalidar el SHA actual después de la sincronización documental y comprobar reviews/threads antes de integrar. Codex review falló por cuota agotada; no reintentar. No hay review humana ni threads; usar revisión manual completa como fallback.
- La migración solo se ejecuta en PostgreSQL 18 efímero de CI. No ejecutar en Neon main ni sobre datos reales.
- Próximo trabajo: cerrar decisiones de caja/turnos y matriz de permisos por operación; después diseño de stock por almacén y reconciliación. No crear rutas comerciales hasta cerrar gates.
- Para continuar: leer AGENTS.md, WORK_CHECKPOINT.md, CURRENT_STATE.md, HANDOFF_NEXT_CHAT.md, PROJECT_PLAN.md y STATE_JOURNAL.md; revalidar main/PR/Actions en vivo.

- CI aplica 0003 a PostgreSQL efímero y ejecuta el test de integración del resolver; el workflow separado `postgres-migration` también aplica 0003 y sus assertions SQL. Comprobar ambos en el HEAD final.

- Endurecimiento adicional de la rama: el resolver ahora vuelve a validar organización, usuario y membresía activos y exige que el rol DB coincida con el TenantContext; integración cubre revocación y cambio de rol. La evidencia de checks del HEAD anterior queda supersedida; verificar el HEAD vivo actual.


## 2026-11-08 17:51 UTC — Neon pinned rehearsal #4: bootstrap-and-migrate SUCCESS

- Ejecución verificada directamente en GitHub Actions: [run #42507066215](https://github.com/BTF14/Micro-app/actions/runs/42507066215), workflow `.github/workflows/neon-pinned-migration-rehearsal.yml`, event `workflow_dispatch`, branch `main`, checkout/head SHA `37bf673895a035c84c4c18f837c12694f182a96b`, run #4, conclusión `success`; job único `rehearsal` y todos sus pasos completados SUCCESS.
- Operación registrada en el job: `bootstrap-and-migrate`. SOURCE_SHA inmutable validado: `6227a3a8497f6be94d675b64da5da61530c200fc`. Destino verificado por el workflow: proyecto `ID_PROYECTO_NEON_REDACTADO`, branch `br-curly-poetry-b7dxsddm`, database `microapp_rehearsal`, login `microapp_migrator`. No se usó `neondb`, la rama primaria ni producción.
- Preflight confirmó target vacío antes de bootstrap y validó la confirmación exacta de escritura. Baseline 0001–0002 aplicado por el runner; fingerprint canónico 0002 comparado y verificado (`BASELINE_0002_FINGERPRINT_VERIFIED`). Luego el runner aplicó el conjunto fijado 0001–0019; 0001–0002 se reconocieron como ya aplicadas al iniciar el segundo tramo.
- Assertions SQL post-migración 0017, 0018 y 0019 ejecutadas explícitamente; cada una terminó con `MIGRATION_ASSERTIONS_PASSED`. Verificación final comprobó 19 filas únicas en `public.schema_migrations`, versión máxima 0019, todos los estados `applied`, y ownership de tablas/relaciones y funciones públicas por `microapp_migrator`. Resultado final: `PINNED_REHEARSAL_MIGRATIONS_0001_0019_VERIFIED`.
- Preflight de roles validó atributos restrictivos de `microapp_migrator` y `microapp_runtime`, grants de conexión/schema esperados y que runtime no es miembro de migrator. No se imprimieron ni se copiaron secretos/URLs.
- La migración 0019 ejecutó su `DROP TABLE` previsto para `public.inventory_balance_ledger_intents`; el SQL de esa migración exige que la tabla heredada exista en el estado esperado y esté vacía antes de eliminarla. La ejecución completa y las assertions posteriores finalizaron SUCCESS.
- Alcance: este fue un ensayo real de escritura/DDL únicamente en la base Neon aislada `microapp_rehearsal`, autorizado expresamente por el propietario. No se tocó Neon main, `neondb` parent-data clone, secretos, Cloudflare, DNS, billing ni despliegues productivos.
- Warning no bloqueante: deprecación de Node.js 20 en `actions/checkout@v4`; el runner lo fuerza a Node.js 24 y el job finalizó SUCCESS. Registrar actualización de actions como mantenimiento, no como fallo de migración.
- Dictamen: **migraciones 0001–0019 demostradas en Neon rehearsal con pin inmutable y assertions 0017–0019 satisfactorias**. Esto eleva la confianza en la ruta de migración, pero no equivale a certificación de producción: siguen pendientes validación funcional integrada sobre la DB resultante, smoke tests autenticados, revisión final de permisos/RLS y gates operativos/producto. No promover automáticamente a producción.

## Continuidad técnica #287 — integración BCV + checkout

La integración aislada permanece en [PR #287](https://github.com/BTF14/Micro-app/pull/287), OPEN/Draft. Su HEAD de código previamente validado fue `254ebb6e741f7c1b147fbd4880bc188f17204807` (15/15 check-runs y 11/11 workflows SUCCESS); la sincronización de esta rama con main crea un HEAD nuevo y exige revalidación exact-SHA. Leer `docs/HANDOFF_NEXT_CHAT_2026-11-09_BCV-checkout-integration.md` para migración 0021, Cron, pruebas, corrección de concurrencia y gates P1. No reutilizar checks de SHAs anteriores.


## Handoff vigente — 2026-11-10 14:16 UTC — PR #287

**Rama activa:** `integration/bcv-checkout-rehearsal-20261109` / **PR:** #287 (OPEN/Draft). Último HEAD de código con validación completa: `20a3801d6a9c27cae0b12098c3bfa9cf82d83d59`; 11/11 workflows pull_request SUCCESS. Los commits documentales posteriores de esta reconciliación cambian el HEAD; comprobar CI exact-HEAD antes de cualquier otra decisión.

### Trabajo recién terminado
- Se corrigió el valor por defecto del Worker BCV: `apps/api/wrangler.bcv.toml` usa `BCV_SYNC_ENABLED=false`. El Cron sigue declarado, pero permanece inerte salvo habilitación explícita. No desplegar ni activar.
- Se añadió test que protege el valor por defecto del TOML; CI exact-HEAD de código lo validó junto con migration 0022, PostgreSQL runtime/producer integration, checkout y Playwright.
- Se actualizó el ADR de last-success para que las notas antiguas de permisos 0021 no contradigan la separación vigente de migration 0022.
- CURRENT_STATE y STATE_JOURNAL registran evidencia, límites y riesgos. El presente handoff añade la secuencia inmediata.

### Estado y bloqueos que no deben darse por cerrados
- #287 sigue Draft y no tiene review formal ni threads. Comparación contra main `c5373564413ba086690552c6b7deeab08d7b4a89`: 178 ahead / 1 behind, diverged; no force-push ni sincronización automática.
- `microapp_bcv_sync` y su secreto no están provisionados; el Worker dedicado no está desplegado. Migration 0022 solo está probada en PostgreSQL desechable.
- Issue #53 continúa OPEN/P0. En Neon main, `backup_readonly` hereda `neon_superuser`/`pg_write_all_data` y tiene UPDATE/DELETE efectivos; no se ha demostrado qué principal utiliza `DATABASE_URL_BACKUP`. No cambiar roles/grants ni leer secretos desde esta tarea.
- La UI aún muestra Caja y ventas, Inventario y Reportes como “Pronto”; checkout API no es una jornada POS completa desde UI. La aceptación aprobada de un local, 1.000 productos y jornada completa está en PR #298 Draft, no en main.
- Producción NOT READY. La fecha límite de entrega **2026-12-01 es inamovible**.

### Próxima secuencia sénior
1. Revalidar branch, HEAD, main, PR #287, workflows y reviews exactos; mantener Draft y no mezclar la rama con main mientras no exista revisión independiente.
2. Priorizar Seguridad Nivel 1 / issue #53: documentar y probar en PostgreSQL desechable el modelo least-privilege de backup/runtime; identificar el principal real del backup sin revelar ni pedir secretos. No mutar Neon main.
3. Verificar la próxima ejecución programada de backup y el RPO de 24 h; el último éxito documentado era run `42659924075` (`2026-11-09T16:57:34Z`), por lo que esa evidencia ya requiere revalidación temporal. No ejecutar backup manual ni cambiar secretos.
4. Revisar #301 como cambio preexistente de lectura de inventario, pero no fusionar por CI verde ni iniciar más superficies comerciales antes de cerrar gates de seguridad.
5. Después de los gates, completar UI P0: apertura/cierre de turno, catálogo de 1.000 productos, carrito, checkout/pagos BCV, recibo interno, inventario/Kardex, conteo y recuperación de reintentos; E2E de jornada completa desde UI.
6. Mantener la política de fuentes `docs/EXTERNAL_SOURCE_RELIABILITY_BCV_SUDEBAN.md`: BCV/SUDEBAN son inestables; usar terceros trazables cuando haga falta, sin llamarlos oficiales. El calendario 2026 aportado por el propietario es SECUNDARIO_PROVISIONAL / NO OFICIAL; no volver a pedirlo ni insistir con una búsqueda 2027 improductiva.

### Restricciones
No `main`, Neon main, datos reales, secretos, Cloudflare manual, DNS, billing, despliegue manual ni activación Cron. No pedir Build IDs, capturas, terminal, CLI, TinyFish, reconexiones ni datos ya documentados. Si surge un bloqueo real que requiera al propietario, preguntar una sola vez y aceptar respuesta textual.
## Continuidad vigente — 2026-11-10 14:38 UTC — ACL BCV endurecidas

**Rama:** `integration/bcv-checkout-rehearsal-20261109`, PR #287 OPEN/Draft. Último HEAD con cambios de código y validación completa: `24bcf66c0c570ec76566de03a70b2443e64fc69f` (11/11 workflows SUCCESS). Los commits posteriores son solo documentación (ODD, ADR, CURRENT_STATE, STATE_JOURNAL y este handoff); consultar HEAD vivo en GitHub y validar workflows de esa punta antes de cualquier acción.

### Resultado nuevo
- Migration 0022 ya no asume ACL vacía: elimina privilegios table-level y column-level del producer preexistente y ACLs PUBLIC en las dos tablas BCV. Reotorga permisos column-level estrictamente necesarios.
- Runtime tiene SELECT para checkout/lectura y ningún INSERT/UPDATE efectivo en tablas/columnas BCV. Producer tiene SELECT/INSERT/UPDATE column-level limitado; no table-level SELECT/INSERT/UPDATE, DELETE, TRUNCATE, REFERENCES ni TRIGGER.
- El preflight exige USAGE y rechaza CREATE en schema `public`; no intenta revocar permisos de schema que no controla el migrator.
- La migration-check siembra grants deliberadamente amplios al productor y PUBLIC, verifica que 0022 los elimina y prueba el fallo cerrado ante schema CREATE. Las assertions inspeccionan ACLs `relacl`/`attacl` y privilegios efectivos por columna.
- El test de integración ahora separa producer/runtime/admin. El primer intento falló porque un test ejecutaba una lectura runtime con el producer; se corrigió la conexión del test, sin relajar permisos. Se verifica que runtime no puede persistir (SQLSTATE 42501).
- CI final de código `24bcf66...`: 11/11 SUCCESS. Runs: CI `42834223332`; DB migration `42834223191`; migration runner `42834223048`; Playwright `42834223393`; backup smoke `42834223426`; Security `42834223440`; Secret history `42834223064`; Semgrep `42834223348`; ODD `42834223489`; Dependency review `42834223323`; dashboard `42834223080`.

### Estado de merge y bloqueos
- PR #287 sin reviews formales ni threads. En el HEAD de código comparado contra main `c537356...`: 199 ahead / 1 behind, diverged, merge base `03442951...`. No force-push, no sincronización automática y no merge por CI verde.
- `microapp_bcv_sync`/secreto remoto no provisionados; Worker no desplegado; Cron no activado. Migration probada solo en PostgreSQL disposable.
- Issue #53 sigue OPEN/P0. `backup_readonly` conserva privilegios efectivos de escritura por memberships en Neon main; principal real de `DATABASE_URL_BACKUP_RO` aún no demostrado.
- UI no completa jornada POS: Caja y ventas, Inventario y Reportes siguen deshabilitados en `App.tsx`. Checkout API no satisface aceptación desde UI. PR #298 Draft contiene la aceptación de un local/1.000 productos/jornada completa.
- Producción NOT READY. Fecha de entrega **2026-12-01 inamovible**.

### Próximos pasos, en orden
1. Verificar HEAD documental vivo, PR #287 Draft, compare con main, workflows exactos y reviews; mantener sin merge.
2. Continuar issue #53 / Seguridad Nivel 1: auditar backup_readonly y verificar el principal de backup sin exponer ni solicitar secretos; solo PostgreSQL disposable para pruebas. No mutar Neon main.
3. Verificar el siguiente backup programado y RPO de 24 h; último éxito documentado `42659924075` (`2026-11-09T16:57:34Z`) requiere revalidación.
4. Revisar #301 como cambio preexistente de lectura de inventario; no fusionar por CI verde ni abrir nuevas superficies comerciales antes de cerrar gates.
5. Tras seguridad/backup, cerrar UI P0 desde jornada completa: turno, 1.000 productos, carrito, checkout/pagos BCV, recibo, Kardex/inventario, conteo y reintentos; E2E desde UI.
6. Mantener política BCV/SUDEBAN: sitios oficiales inestables, usar terceros trazables cuando sea necesario sin llamarlos oficiales; calendario 2026 aportado por el propietario es SECUNDARIO_PROVISIONAL / NO OFICIAL. No re-pedir calendario ni insistir con búsqueda 2027 improductiva.

### Restricciones
No main, Neon main, datos reales, secretos, Cloudflare manual, DNS, billing, despliegue manual ni activación Cron. No pedir Build IDs, capturas, terminal, CLI, TinyFish, reconexiones ni datos ya documentados. Si aparece un bloqueo real que requiere al propietario, preguntar una sola vez y aceptar respuesta textual.

## Handoff vigente — 2026-11-10 14:35:49 UTC

**Estado GitHub revalidado:** PR #287 OPEN/Draft. El HEAD documental anterior `225dba37812112f3669af3dffa79b04ec6a8762f` quedó con 11/11 workflows `pull_request` SUCCESS, incluido PostgreSQL migration runner `42834658189` SUCCESS. Los commits documentales añadidos después avanzan la punta y no heredan esos checks: verificar el SHA vivo y sus ejecuciones exactas antes de afirmar CI. No reviews formales ni review threads. Mantener Draft; no merge ni sync automático.

**P0 backup/RPO — atención inmediata:**
- `.github/workflows/backup.yml` declara cron diario 07:00 UTC.
- Último backup programado localizado: run `42659924075`, SUCCESS, iniciado 2026-11-09 16:57:34Z; artefacto timestamp 16:57:53Z. No aparece otra ejecución posterior ni la ejecución programada del 10-nov a las 07:00Z.
- En la última consulta (2026-11-10 14:35:49Z), el umbral de 24h del artefacto todavía no se había alcanzado; faltaban ~2h22m. **No afirmar breach todavía.** Revalidar después de 16:57:53Z y comprobar run programado y metadatos/checksum del artefacto sin leer su contenido.
- RPO 24h sostenido sigue NO DEMOSTRADO por gaps históricos; último restore real documentado 2026-10-29. El smoke test sintético no lo sustituye.
- El principal efectivo de `DATABASE_URL_BACKUP_RO` no está demostrado. No asumir que sea `backup_readonly`, que hereda `neon_superuser`/`pg_write_all_data` y no es read-only.
- No lanzar backup manual, no leer secretos/dumps, no modificar roles/grants, cron, Neon main, main branch ni producción.

**Orden de continuación:**
1. Después del umbral 16:57:53Z, consultar nuevamente ejecuciones del workflow y confirmar nueva copia exitosa con checksum/metadatos. Si no existe, registrar el incumplimiento sin intentar ocultarlo ni lanzar una copia manual.
2. Mantener #53 OPEN/P0 hasta demostrar principal efectivo y privilegios least-privilege del backup, RPO/RTO y restore real controlado fuera de producción.
3. Mantener PR #287 Draft; no confundir 11/11 CI con revisión independiente o readiness productiva.
4. No iniciar nuevas superficies comerciales hasta cerrar los gates de Seguridad Nivel 1; luego completar UI POS y E2E de jornada completa.

Fecha límite de MVP: **1 de diciembre de 2026 — INAMOVIBLE**. Producción **NOT READY**.

## Handoff — corrección backup/RPO (2026-11-10 11:43 UTC−4)

**Estado más reciente del backup:** el workflow diario ejecutó run `42842855127` (schedule, SUCCESS; 2026-11-10T15:17:48Z–15:18:19Z). En `BTF14/Micro-app-backups` están `daily/backup-2026-11-10T15-18-11Z.dump.age` (42,708 bytes) y sidecar `.sha256` (103 bytes). Hash declarado por el sidecar: `68bf4409fea85aac11a3671f9ef966079bacd49bfbab052d7a1a5c819ce1a1c5`. El sidecar se leyó; el dump no se descargó ni se abrió, por lo que no se recalculó el hash sobre sus bytes.

Intervalo entre artefactos: ~22h20m18s, inferior a 24h. El ciclo actual NO incumplió el umbral. La observación anterior (10:35 UTC−4) de que aún no aparecía la ejecución quedó superada por el run posterior. No declarar RPO sostenido: gaps históricos, restore real, y principal efectivo de `DATABASE_URL_BACKUP_RO` siguen sin quedar resueltos. `backup_readonly` continúa cuestionado por grants heredados. Issue #53 OPEN/P0.

**Próximo trabajo:** continuar auditoría del principal efectivo y permisos del backup de forma segura, sin leer secretos ni operar Neon main. Revalidar la siguiente ejecución programada y preparar prueba de restauración controlada fuera de producción. No hacer workflow_dispatch/manual, no tocar roles/grants, secretos, Cron ni producción. Producción NOT READY.

Fecha límite de MVP: **1 de diciembre de 2026 — INAMOVIBLE**.

## Continuidad — auditoría P0 del workflow de backup (2026-11-10)

Hallazgo de código en .github/workflows/backup.yml de main (blob 5df408788b9053709261ada3aa22dd73b85d5691), registrado en issue #53 comentario 6772087455:

- El preflight solo comprueba que DATABASE_URL_BACKUP_RO no esté vacío. El mismo secreto se pasa a pg_dump; no hay comprobación SQL de current_user, superuser, bypass RLS, memberships ni privilegios efectivos. Un backup SUCCESS no demuestra qué principal conectó ni que sea read-only.
- El comentario “solo tablas de negocio” no está respaldado por una allowlist: pg_dump solo excluye auth_sessions, auth_rate_limits y auth_bootstrap_attempts, sin allowlist --schema/--table. No se afirma que hoy haya otra tabla sensible; falta hacer cumplir el alcance de forma explícita.
- No modificar todavía workflow/grants. Primero inventariar todas las tablas necesarias para restauración, definir allowlist que preserve integridad y diseñar aserción fail-closed del principal/privilegios sin imprimir secretos ni DSN. No lanzar workflow manual, no leer secretos, no tocar Neon main ni datos reales.
- El run programado 42842855127 y su artefacto del 10-nov siguen siendo evidencia de ejecución/subida; no demuestran identidad least-privilege, hash recalculado sobre bytes, RPO sostenido ni restore reciente.
- backup_readonly conserva el hallazgo de membresías con privilegios efectivos de escritura; no asumir que DATABASE_URL_BACKUP_RO usa ese rol.

PR #287: OPEN/Draft, HEAD documental conocido 515f85260d9ae0381eb4c4de64cd0f87ac6201da, 11/11 workflows pull_request SUCCESS en ese SHA; combined legacy status sin contexts. No reviews formales ni review threads. Revalidar HEAD/checks antes de continuar si hay nuevos commits. Mantener #53 OPEN/P0, producción NOT READY y no fusionar.

Fecha límite del MVP: 1 de diciembre de 2026 — INAMOVIBLE.

## Reconciliación de CI después de la auditoría backup — 2026-11-10

La punta verificada inmediatamente antes de esta corrección fue `7500ac66c17b193c053c075bd694d57370cab03b`, 216 ahead / 1 behind de main, merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. En ese SHA exacto GitHub devolvió 0 workflow runs pull_request y 0 status contexts. No reutilizar 11/11 SUCCESS del padre `515f85260d9ae0381eb4c4de64cd0f87ac6201da`. Esta corrección es documental; la punta que produzca debe validarse en su SHA exacto antes de cualquier promoción. PR #287 OPEN/Draft, sin reviews formales ni review threads; issue #53 OPEN/P0; producción NOT READY.

Fecha límite del MVP: **1 de diciembre de 2026 — INAMOVIBLE**.

 
## Handoff — PR #287 backup/restore projection + BCV (2026-11-10)

Continuar desde `integration/bcv-checkout-rehearsal-20261109`. Código validado en SHA `7746e86140cdf3a98911665f6955e57a256bfd4b`, 11/11 workflows exact-HEAD SUCCESS. PR #287 OPEN/Draft, 224 ahead / 1 behind main, mergeable=true, 0 reviews y 0 threads. No merge ni base sync.

Se agregó `scripts/backup_restore_fixture_bcv.sql`, `scripts/test_backup_restore_schema_bcv.sh`, y el workflow ahora ejecuta el perfil completo más la regresión histórica. El fixture respeta migration 0019: no muta balances directamente; los movimientos los proyectan. Incluye la tasa BCV sintética con fecha exacta, estado latest-success, venta completada y payment allocation; compara ACL/privilegios efectivos por columna del producer. Job `42872318369` SUCCESS; 22 migraciones, 3 s, age/checksum/restore y auth ephemeral exclusions PASS. ODD: `odd/tasks/backup-restore-pr287-projection-profile.md`.

### Próximos pasos

1. Revalidar HEAD y CI exact-HEAD después de los commits documentales; no reutilizar 11/11 del SHA anterior.
2. Revisar el diff completo del perfil #287 y los logs exactos; mantener Draft.
3. Resolver la diferencia entre el test sintético (pg_dump/restore default, preserva owners/ACL) y el workflow productivo (`--no-owner --no-privileges`). Diseñar un bootstrap de recuperación explícito antes de afirmar restauración operativa.
4. Mantener #53 OPEN/P0. No leer secretos ni inferir identidad del principal `DATABASE_URL_BACKUP_RO`; no ejecutar workflow_dispatch ni backup manual.
5. Separar perfil #303 main 0001–0016 (ledger intents) del perfil #287 0001–0022 (ledger projection + BCV). Nunca combinar fixtures/modelos.

#303: código validado en SHA `f0dc1f90043eff4270d86f461a2dfc07187aa814`; HEAD documental `afe0a94005854843ead2526b3a5ea18a183f127a` terminó 11/11 workflows SUCCESS, 73 ahead / 0 behind, OPEN/Draft, 0 status contexts, 0 reviews y 0 threads. #287 HEAD antes de esta actualización documental: `802a6d09a9f9681ccb79e727ed64714ef9ab1a48`, 11/11 workflows SUCCESS, 232 ahead / 1 behind, OPEN/Draft, mergeable=true, 0 status contexts, 0 reviews y 0 threads. Este commit documental cambiará el HEAD; revalidar el SHA resultante antes de afirmar CI exact-HEAD.

Issue #53 OPEN/P0, producción NOT READY. Sin main, merge, deploy, Neon writes, secretos, Cron, DNS/billing ni datos reales. Deadline 2026-12-01.


## Reconciliación viva — PR #287/#303 y compatibilidad de perfiles (2026-11-10)

### Estado exact-SHA comprobado antes de este bloque documental

- **PR #287** OPEN/Draft, HEAD de código `f33254856e5130acad1cb20423d913e4354e0fc1`, base main actual `c5373564413ba086690552c6b7deeab08d7b4a89`; mergeable=true. Comparación: diverged, 234 commits ahead / 1 behind; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. El único commit que avanzó main desde ese merge base modifica `docs/BACKLOG_RECOVERY_LEDGER.md`, sin cambio de esquema observado. En ese HEAD exacto, 11/11 workflow runs `pull_request` SUCCESS. Backup/restore run `42874207740`, job `130033078108`: 22 migraciones por runner oficial; cifrado age/checksum/restore; ownership, ACL, RLS/policies, role contract y search_path preservados; grafo BCV/checkout/projection-ledger PASS; auth efímero excluido; regresión legacy PASS. Playwright E2E SUCCESS. 0 reviews formales y 0 review threads.
- **PR #303** OPEN/Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main `c5373564413ba086690552c6b7deeab08d7b4a89`; 73 ahead / 0 behind, mergeable=true. 11/11 workflow runs `pull_request` SUCCESS exact-HEAD; 0 legacy status contexts, 0 reviews y 0 threads.
- Estos datos describen los SHAs previos a este bloque documental. Cada commit nuevo exige revalidar el SHA final; no heredar CI. Ambos PR siguen Draft.

### Riesgo de integración detectado — no fusionar a ciegas

Ambas PR modifican `.github/workflows/backup-restore-smoke.yml` y `docs/BACKUP_AND_RECOVERY.md`. Los perfiles representan estados incompatibles del ledger:

- #303 valida baseline main 0001–0016 y el ledger paired-intent de migration 0010; su fixture `scripts/backup_restore_fixture_main.sql` utiliza `inventory_balance_ledger_intents`.
- #287 valida 0001–0022; migration 0019 elimina `inventory_balance_ledger_intents` y proyecta balances desde `warehouse_inventory_movements`. Su fixture es `scripts/backup_restore_fixture_bcv.sql` y su runner `scripts/test_backup_restore_schema_bcv.sh`.
- El script de #303 detecta tabla-intents vs función de proyección, pero su fixture main contiene operaciones/aserciones sobre intents y no debe ejecutarse sin adaptación sobre 0017–0022. No ejecutar ambos perfiles sobre una misma DB ni asumir que el workflow de una rama reemplaza al otro.

**Decisión de integración:** mantener ambas PR Draft y separadas hasta preparar perfiles explícitos en bases desechables independientes o una fixture adaptativa validada para ambos estados. Resolver el solapamiento de workflow/documentación, confirmar la secuencia de migraciones del destino y ejecutar los tests exactos del HEAD final antes de cualquier merge. No retarget, rebase ni merge automático en este checkpoint.

### Gates abiertos

La cobertura sintética no restaura el artefacto remoto real ni prueba Neon/producción, identidad efectiva de `DATABASE_URL_BACKUP_RO`, least privilege real, RPO/RTO sostenidos, alertas externas o coste total USD 0. Issue #53 OPEN/P0; producción NOT READY. No leer secretos, ejecutar backup manual, modificar Cron, Neon main, roles/grants, Cloudflare, DNS, billing ni datos reales. Deadline MVP: 2026-12-01.


## CHECKPOINT VIGENTE — 2026-11-10 — PR #287/#303 y continuidad entre chats

Este bloque supersede los snapshots anteriores de #287/#303 que mencionen HEADs `f332548...`, `afe0a940...` u otros SHAs previos. GitHub fue consultado en vivo; volver a verificar antes de actuar.

### Estado exact-SHA verificado

- **PR #287** OPEN / Draft / mergeable=true, rama `integration/bcv-checkout-rehearsal-20261109`, base `main`; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; base SHA `c5373564413ba086690552c6b7deeab08d7b4a89`. Comparación main...HEAD: `diverged`, 238 ahead / 1 behind; merge-base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. 11/11 workflow runs `pull_request` SUCCESS en ese HEAD: ODD docs, Dependency review, dashboard, Secret history, Security, Backup restore, Semgrep, PostgreSQL migration runner, Database migration validation, CI y Playwright E2E. 0 reviews formales y 0 review threads.
- **PR #303** OPEN / Draft / mergeable=true, rama `security/backup-restore-schema-coverage-20261110`, base `main`; HEAD `a8e726e811e5b44b1561982be3b064059f505722`; base SHA `c5373564413ba086690552c6b7deeab08d7b4a89`. Comparación main...HEAD: `ahead`, 77 ahead / 0 behind; merge-base igual a main. 11/11 workflow runs `pull_request` SUCCESS en ese HEAD. 0 reviews formales y 0 review threads.
- Ambos PR permanecen Draft. Los workflows son runs de GitHub Actions; no inferir aprobación humana ni status contexts/branch protection a partir de ellos. Revalidar los SHA antes de toda acción.

### Decisión de integración — no mezclar fixtures ni fusionar a ciegas

Ambas ramas cambian `.github/workflows/backup-restore-smoke.yml` y `docs/BACKUP_AND_RECOVERY.md`, pero prueban estados de esquema incompatibles:

- #303 representa el baseline de main con migraciones 0001–0016 y ledger paired-intent (`inventory_balance_ledger_intents`); usa `scripts/backup_restore_fixture_main.sql` y `scripts/test_backup_restore_schema.sh`.
- #287 representa la cadena 0001–0022, donde migration 0019 sustituye/elimina el ledger intents por proyección desde `warehouse_inventory_movements`; usa `scripts/backup_restore_fixture_bcv.sql` y `scripts/test_backup_restore_schema_bcv.sh`.
- En HEAD #287, el workflow ejecuta el perfil BCV/projection y la regresión legacy. En HEAD #303, ejecuta el perfil main/paired-intent y la regresión legacy. No ejecutar ambos fixtures contra la misma DB ni copiar un workflow sobre el otro sin diseñar dos bases/targets aislados o un harness explícito que aplique cada cadena de migración por separado.
- El perfil #287 añade reintentos acotados a la descarga de la llave PostgreSQL. Su CI exact-HEAD pasa. El test sintético conserva owners/ACL mediante pg_dump/pg_restore por defecto; el backup productivo usa `--no-owner --no-privileges`. El bootstrap de ownership/grants y restore operacional con esos flags aún no está demostrado.

### Prioridades y límites

1. No retarget, rebase, sync de base, merge ni cerrar PRs todavía. Primero inspeccionar diffs completos, confirmar dependencias de migraciones y diseñar una estrategia de coexistencia de perfiles de backup en DBs efímeras separadas. Mantener ambas Draft.
2. Resolver el hallazgo P0 de issue #53: principal efectivo de `DATABASE_URL_BACKUP_RO`, privilegios reales/least privilege, allowlist explícita del dump, restore de artefacto remoto reciente, RPO/RTO sostenidos y alerta externa. No leer secretos ni dumps, no lanzar workflow_dispatch/backup manual, no tocar roles/grants ni Neon.
3. La prueba sintética CI no equivale a restore operacional de backup remoto reciente ni prueba producción. Producción **NOT READY**.
4. No mutar Neon `main`, datos reales, secretos, roles/grants, Cron, Cloudflare manual, DNS, billing ni despliegues manuales. Presupuesto USD 0. No pedir Build IDs, capturas, terminal, CLI, TinyFish ni reconexiones; usar GitHub/docs y aceptar texto si un bloqueo real requiere al propietario.
5. Tras resolver gates de seguridad Nivel 1, continuar la UI POS P0 de jornada completa y E2E real; no abrir superficies comerciales nuevas antes de cumplir la política del repositorio.
6. Deadline del MVP: **2026-12-01 — INAMOVIBLE**.

### Próxima acción reproducible

Releer `AGENTS.md`, `docs/CONSTITUTION.md`, este checkpoint, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/ODD_WORKFLOW.md`, `docs/BACKUP_AND_RECOVERY.md`, `docs/SECURITY_ROADMAP.md` y `odd/tasks/backup-restore-pr287-projection-profile.md`. Consultar GitHub en vivo; inspeccionar el diff completo de #287 y #303, incluyendo workflow, fixtures, scripts y documentación; crear una matriz de compatibilidad de perfiles y propuesta de secuencia. No tocar main ni producción. Después de cualquier commit, validar todos los checks en el SHA exacto nuevo.


## Checkpoint — 2026-11-11: dual restore profiles

- Branch: `integration/bcv-checkout-rehearsal-20261109`; PR #287 OPEN/Draft; final HEAD `a8e726e811e5b44b1561982be3b064059f505722`; base ref `main`, PR base SHA `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. Compare against main baseline `c5373564413ba086690552c6b7deeab08d7b4a89`: 248 ahead / 1 behind; merge base remains `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. PR API reports mergeable=true / clean at this observation; it remains Draft and is not eligible for merge solely from CI.
- PR #287 exact-HEAD workflows: 11/11 SUCCESS. Backup restore run `42983608139`: BCV projection job SUCCESS (runner + legacy regression) and main paired-intent job SUCCESS, each in its own PostgreSQL 18 service. CI `42983607801`, Playwright `42983607747`, DB migration validation `42983607700`, migration runner `42983608098`, Security scan `42983607882`, dashboard `42983607995`, ODD validation `42983608036`, dependency review `42983607658`, secret history `42983607805`, Semgrep `42983607768`: SUCCESS.
- PR #303 remains OPEN/Draft at `d527ae79cd566945cd9bdb3e1475d53b31d3923a`, base `c5373564413ba086690552c6b7deeab08d7b4a89`, 11/11 exact-HEAD workflows SUCCESS; no formal reviews or review threads observed on either PR.
- Implementation on #287 branch: separate main (0001–0016 paired-intent) and BCV (0001–0022 projection) restore jobs with independent PostgreSQL services; main fixture + runner imported; main migration bundle pinned to immutable baseline `c5373564413ba086690552c6b7deeab08d7b4a89` via `git archive` and runner `MIGRATIONS_DIR`; BCV runner remains checked-out-ref; legacy 13-table regression retained once. Path filters cover both profiles and migration runner. Added ODD design task and reconciled backup docs/task history.
- Validation: exact-HEAD workflow is green after final workflow shell-continuation correction. Main profile verifies 16-migration manifest and paired-intent-vs-projection exclusivity; BCV profile verifies 22-migration projection schema and BCV producer; both restore jobs ran separately. No local execution claimed.
- Open risks: synthetic restore does not prove remote scheduled artifact recovery, actual identity/least privilege of `DATABASE_URL_BACKUP_RO`, restore bootstrap with `--no-owner --no-privileges`, operational RPO/RTO, alert delivery, or total $0 cost. Issue #53 remains OPEN/P0. Production remains NOT READY. Do not merge #287/#303 or change base until full combined diff, security gates, and integration sequence are independently reviewed.
- Next action: audit both restore scripts and workflow semantics for hidden assumptions; verify #53 status and security evidence; then assess whether the dual-profile design has complete independent restore assertions. Keep max two active fronts. No production/Neon/secrets/roles/grants/Cron/deploy/billing/manual backup/real data.

## Reconciliación de continuidad — 2026-11-11 (backup restore y P0)

- **HEAD de código y workflows validado:** `f08be467d73954ca00df4314dcc18f53637da723` en `integration/bcv-checkout-rehearsal-20261109` / PR #287. GitHub: 11/11 workflows SUCCESS exact-SHA; backup restore run `42986231217`: main paired-intent job `130407943736` SUCCESS y BCV projection job `130407944272` SUCCESS, ambos con PostgreSQL 18 independiente. CI `42986231101`, DB migrations `42986231023`, migration runner `42986231220`, Playwright `42986231140`, Semgrep `42986231572`, Security `42986231107`, secret history `42986231372`, dependency review `42986231402`, ODD validation `42986231125`, dashboard `42986231038`: SUCCESS.
- **PR #287:** OPEN/Draft, head `f08be467d73954ca00df4314dcc18f53637da723`, base SHA `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`, 269 ahead / 1 behind, merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`, mergeable=true/clean en la consulta. No merge: sigue Draft y sin reviews formales/threads observados.
- **PR #303:** OPEN/Draft, head `d527ae79cd566945cd9bdb3e1475d53b31d3923a`, base `c5373564413ba086690552c6b7deeab08d7b4a89`, 11/11 workflows SUCCESS exact-SHA; sin reviews formales/threads observados. No fusionar ni combinar a ciegas.
- **Perfiles restore:** jobs separados main 0001–0016 paired-intent y BCV 0001–0022 projection; ambos conservan sus fixtures/manifiestos/ACL/RLS/roles y cifrado/checksum/restore; regresión legacy también pasa.
- **Corrección crítica auth efímera:** production `.github/workflows/backup.yml` y tres smoke runners usan `--exclude-table-data`, no `--exclude-table`. El esquema de `auth_sessions`, `auth_rate_limits`, `auth_bootstrap_attempts` se conserva; sus filas no. Main, BCV y legacy ahora verifican tablas presentes y vacías tras restore. ODD task: `odd/tasks/backup-ephemeral-auth-schema-retention.md`.
- **Identidad backup:** workflow añade diagnóstico read-only no bloqueante que publica solo booleanos (identidad esperada `backup_readonly`, atributos, membresías, DML, secuencias y CREATE). No imprime DSN, host, usuario real, secretos ni filas. Falta observar el próximo run programado natural; no hacer workflow_dispatch/manual backup ni modificar roles/grants. ODD task: `odd/tasks/backup-principal-least-privilege-audit.md`.
- **Issue #53:** permanece OPEN/P0. Pendientes: confirmar el principal real y least privilege en ejecución programada, bootstrap de ownership/grants bajo `--no-owner --no-privileges`, restauración operativa de artefacto remoto, RPO/RTO, alerta externa y coste $0; además de gates comerciales/autorización aún abiertos. Producción NOT READY.
- No se tocó Neon, datos reales, secretos, roles/grants remotos, Cron, DNS, Cloudflare sensible, billing, ni se ejecutó backup manual o despliegue.

## Handoff — siguiente frente de backup/restore — 2026-11-11

**Implementación validada:** `0ddd0da742b474b7256675b9c32292d7750fc2b0`. Los runners main 0001–0016 y BCV 0001–0022 prueban ahora el modo real de dump `--no-owner --no-privileges`, restaurando como LOGIN directo `microapp_migrator` y reconstituyendo los ACL mediante replay ordenado de comandos ACL top-level de las migraciones exactas. No repiten DDL ni datos. El replay completo evita reintroducir privilegios que una migración posterior revocó. Backup restore run `42989180384`: main `130417569364` SUCCESS; BCV `130417569035` SUCCESS y legacy regression SUCCESS. CI `42989180406` SUCCESS; 11/11 workflows pull_request SUCCESS.

**Continuar sin rehacer:** revisar el helper y los manifests, mantener main y BCV en bases desechables independientes, y convertir el aprovisionamiento de target/roles en un runbook provider-specific sin gestionar credenciales desde el dump. Esperar el siguiente backup programado natural para evaluar los seis booleanos del diagnóstico de `DATABASE_URL_BACKUP_RO`; no dispatch manual.

**Gates abiertos:** restore real del artefacto remoto y llave age; bootstrap seguro de roles LOGIN en target; identidad/least privilege real del backup; RPO/RTO; alerta externa; coste $0. Issue #53 OPEN/P0. PR #287 OPEN/Draft; #303 OPEN/Draft. No merge, deploy, Neon writes, cambios de roles/grants remotos, secretos, Cron, DNS, billing, backup manual ni datos reales. Producción NOT READY.

Ver `odd/tasks/backup-restore-no-owner-no-privileges.md`.

## Handoff — remote restore con roles de aplicación — 2026-11-11

**Nuevo runner:** `scripts/db/restore_remote_backup_ephemeral.sh`; workflow `.github/workflows/backup-real-restore.yml` actualizado para restaurar en PG18 desechable como LOGIN `microapp_migrator`, no admin. Selecciona perfil main 0001–0016 / BCV 0001–0022 por ledger; valida filenames y SHA-256 exactos antes de replay ACL; comprueba ownership, roles, auth efímero vacío y logins runtime/producer. El main bundle está fijado al commit `c5373564413ba086690552c6b7deeab08d7b4a89`.

**Evidencia sintética:** run `42991705366`: main job `130425902535` SUCCESS; BCV job `130425902488` SUCCESS y legacy regression SUCCESS. Playwright `42991705336` SUCCESS; migrator validation `42991705483` SUCCESS; DB validation `42991705628` SUCCESS; Semgrep `42991705476` SUCCESS. Revisar workflows restantes exact-HEAD tras los commits docs.

**No hacer:** no ejecutar workflow_dispatch remoto ni backup manual; no usar llave age real, tocar Neon/roles/grants remotos, secretos, Cron, DNS, Cloudflare sensible, billing, deploy ni datos reales. El diagnóstico `DATABASE_URL_BACKUP_RO` sigue pendiente porque el workflow aún no está en main. Issue #53 OPEN/P0; PR #287 Draft; producción NOT READY.

### Último estado verificado — runtime probe — 2026-11-11

Implementación HEAD `a8e726e811e5b44b1561982be3b064059f505722`. Backup restore run `42992354071`: main `130428038679` SUCCESS, BCV `130428038320` SUCCESS y legacy regression SUCCESS. El script prueba conexión runtime/producer y ejecuta SELECT real de `public.organizations` bajo runtime, comprobando ausencia de CREATE en schema public. En esa lectura los otros 10 workflows pull_request estaban SUCCESS y CI `42992353978` pending. No ejecutar restore remoto manual ni backup dispatch; no se accedió a artefacto real ni a llave age.

## Addendum — actual producer write probe, rollback-only — 2026-11-11

A second review identified that checking only the producer LOGIN was weaker than the claim "producer permissions usable". The restore runner now performs an effective write-path probe **only for the BCV 0001–0022 profile**, where migration 0022 defines the dedicated producer contract:
- verifies the singleton `bcv_sync_state` row is readable;
- updates only the granted producer columns (`attempt_id`, timestamps, `last_outcome`, `updated_at`);
- inserts a uniquely tagged synthetic `exchange_rates` row using only the granted insert columns and reads its returned UUID using the permitted `id` column privilege;
- updates only `validation_status`;
- rolls the entire transaction back unconditionally.

The main 0001–0016 paired-intent profile predates migrations 0021/0022 and therefore intentionally does **not** run the BCV table write probe; it verifies only the synthetic producer LOGIN exists, not that it has BCV grants. This prevents incorrectly applying the later profile's permission contract to the historical schema.

The probe was corrected after inspection found an indented heredoc terminator in the first draft; the corrected shell block is what the passing workflow exercised. The complete main + BCV smoke run at HEAD `a8e726e811e5b44b1561982be3b064059f505722` is `42993480715`: main job `130431717359` SUCCESS; BCV job `130431717962` SUCCESS, including the legacy regression. All 11 PR workflows at that exact HEAD passed: CI `42993480688`, migration validation `42993480726`, PostgreSQL migration runner `42993480716`, backup restore `42993480715`, Playwright `42993480670`, dependency review `42993480700`, ODD docs `42993480705`, Semgrep `42993480727`, security scan `42993480720`, secret history `42993480721`, project dashboard `42993480717`.

This remains synthetic evidence only. The remote artifact workflow was not dispatched and no remote backup/age key was accessed.

## Addendum — final-profile ACL oracle and hardened ledger parsing — 2026-11-11

The restore grant helper now rejects migration-ledger filenames unless they are safe numbered SQL basenames matching the contiguous version, and rejects checksums unless they are 64-character lowercase SHA-256 digests. It still verifies each exact file's checksum before replaying ACL statements.

A strict post-restore check initially reused migration 0012's historical assertion file after all 16 migrations had been replayed. That test failed because migrations 0013 and 0015 legitimately grant the runtime role access to BCV rates and checkout sales/payments; those are final-profile permissions, not security regressions. The historical migration assertion is valid at migration 0012's point in time, not as the final 0016 oracle. It was not weakened. Instead, added `scripts/db/restore_role_assertions_main.sql`, which validates the final main 0001–0016 runtime contract: required checkout/rate access is present; intent-table access, branch/warehouse mutations, audit reads/mutations and unsafe default ACLs remain absent. The BCV 0001–0022 profile continues to run migration 0022's full producer/runtime effective-privilege assertions.

The BCV restore probe also performs the producer's permitted state update, synthetic rate insert and validation-status update in a single transaction that is rolled back. It is intentionally not run for the main 0001–0016 profile, which predates migrations 0021/0022. The synthetic restore workflow now also runs on pushes to the integration branch, in addition to PR path-filtered runs, so this profile gate cannot silently remain unexecuted on an integration-only update.

**Validated exact HEAD:** `99ed19bd4b0f13503dc875215532e3c83941d168`. PR workflow runs 11/11 SUCCESS: CI `42995277583`; database migration validation `42995277784`; PostgreSQL migration runner `42995277586`; backup restore smoke `42995277769`; Playwright `42995277707`; dependency review `42995277737`; ODD docs `42995278007`; Semgrep `42995277801`; security scan `42995277685`; secret history `42995277589`; project dashboard `42995278070`. Independent push backup smoke `42995267480` also SUCCESS: main job `130437669142`, BCV job `130437668885`, legacy regression included.

The earlier failed run `42994254096` is a retained test-oracle failure, not hidden: it caught that the historical 0012 assertion was being applied at the final schema point. The profile-specific final assertion replaced it and the corrected main + BCV restore passed.

No remote backup artifact or age key was accessed; `.github/workflows/backup-real-restore.yml` remains manual and was not dispatched. No production, Neon, remote role/grant, secrets, Cron, DNS, Cloudflare sensitive setting, billing or deployment was changed.

## Snapshot de HEAD y validación para continuidad — 2026-11-11

- HEAD de rama al escribir este snapshot: `2db970c88eca2fb599ca3ad48860c140f9da46bb`; los commits posteriores a la implementación `99ed19bd4b0f13503dc875215532e3c83941d168` son solo documentación.
- En el HEAD `a8e726e811e5b44b1561982be3b064059f505722`, los 11 workflows de PR terminaron SUCCESS: CI `42995670374`; DB migration `42995670345`; PostgreSQL migration runner `42995670226`; backup restore `42995670206`; Playwright `42995670377`; dependency `42995670690`; ODD docs `42995670385`; Semgrep `42995670143`; security `42995670133`; secret history `42995670458`; dashboard `42995670122`.
- El restore sintético independiente por push `42995267480` también SUCCESS: main `130437669142`, BCV `130437668885`, incluyendo regresión legacy.
- PR #287 OPEN/Draft; issue #53 OPEN/P0; PR #303 OPEN/Draft. No merge. No declarar producción lista.
- El workflow remoto real sigue manual y no se ejecutó. No leer backups reales ni usar la llave age real. Esperar el backup programado natural para el diagnóstico real de `DATABASE_URL_BACKUP_RO`, una vez que el workflow correspondiente llegue a main.
- Próximo paso: reconsultar el HEAD actual y workflows exact-HEAD antes de cualquier decisión; continuar con gates operativos de #53 (principal efectivo, provisioning seguro, integridad/restore remoto, alertas, RPO/RTO y coste $0). No repetir las investigaciones de roles/ACL ya documentadas.

## Superseding continuity snapshot — 2026-11-11

After the 11/11 exact-HEAD validation above, only continuity documentation changed. Latest branch HEAD before this note: `8c6e2033905a2aa64b9cea244571ce4a62992fbc`; implementation/code SHA remains `99ed19bd4b0f13503dc875215532e3c83941d168`. All 10 workflows triggered by the documentation-only HEAD `a8e726e811e5b44b1561982be3b064059f505722` are SUCCESS: ODD `42996086874`, dependency `42996087280`, dashboard `42996086826`, PostgreSQL migration runner `42996086864`, database migration validation `42996086857`, security `42996086881`, Playwright `42996086918`, CI `42996087022`, Semgrep `42996087229`, secret history `42996087085`. The backup restore smoke is intentionally path-filtered and did not rerun for these docs-only files; it passed at code HEAD `a8e726e811e5b44b1561982be3b064059f505722` in PR run `42995277769` and push run `42995267480`, both main + BCV + legacy success. No code changed after that tested code SHA.

Always re-read live branch HEAD and exact-HEAD workflow runs before acting. PR #287 remains OPEN/Draft, issue #53 OPEN/P0, and production NOT READY.

### Handoff addendum — effective role probes — 2026-11-11

Latest exact-HEAD validation at `f6c453d928ffaef4ab15efc5733bd3c7001089e3`: PR workflows 13/13 SUCCESS; backup restore smoke `42997279023`, Playwright `42997278934`, CI `42997279209` SUCCESS; push backup smoke `42997267912` SUCCESS. Runner additionally proves runtime organization read + no schema CREATE, and BCV producer's narrow state/rate write path inside ROLLBACK. No actual remote archive workflow_dispatch. PR #287 and #303 remain Draft; issue #53 OPEN/P0; production NOT READY.

## Handoff addendum — operational recovery runbook — 2026-11-11

Live branch HEAD before this documentation addendum: e0236c93b7deecaac118992734428db105377801. At that exact SHA, 11/11 pull_request workflows SUCCESS and two push security workflows SUCCESS (run IDs listed in the current session evidence). PR #287 OPEN/Draft at that HEAD; PR #303 OPEN/Draft; issue #53 OPEN/P0.

Added odd/tasks/backup-operational-recovery-runbook.md. It distinguishes isolated Neon PITR/branch inspection from encrypted-artifact recovery; documents checksum/age handling, disposable PG18 restore, no production cutover, provider-plan verification, RPO/RTO timestamp methodology, alerting and $0 constraints. Official Neon branching/PITR reference: https://neon.com/docs/introduction/branching.

No new RPO/RTO SLA is declared. Next safe action: validate the latest doc-only HEAD and checks; then wait for a naturally scheduled backup after the backup-principal diagnostic reaches default branch. Do not manually dispatch backup/restore, inspect secrets, access remote artifact/key, mutate Neon roles/grants, promote a branch, or deploy. The actual remote restore remains a separately gated operator rehearsal. Production NOT READY.

### Live check — scheduled backup principal diagnostic not yet on default branch — 2026-11-11

main HEAD remains c5373564413ba086690552c6b7deeab08d7b4a89. Its .github/workflows/backup.yml blob 5df408788b9053709261ada3aa22dd73b85d5691 does not yet include the six-boolean identity/least-privilege diagnostic present on the integration PR branch. Latest main scheduled runs are 42842855127 (2026-11-10 SUCCESS) and 42659924075 (2026-11-09 SUCCESS); both predate the diagnostic and cannot prove the real principal. Wait for a natural scheduled run only after the diagnostic reaches main. Do not dispatch manually. Real identity and least privilege remain UNVERIFIED.



## Cambio de chat — snapshot vivo definitivo — 2026-11-11

**Fuente de verdad:** GitHub live, no snapshots antiguos. Reconsultado en esta sesión.

- Rama de trabajo: `integration/bcv-checkout-rehearsal-20261109`; HEAD exacto `3e00d2c1512e1d0c3c0acc84bcdf4663e4976296` (commit documental `docs(backup): clarify main backup diagnostic rollout gate`, 2026-11-11 09:53:05Z).
- PR #287: OPEN, Draft, base main `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`, HEAD exacto anterior, mergeable=true / mergeable_state=clean. Sin reviews formales ni review comments registrados. No mergear mientras siga Draft y falten gates operativos P0.
- PR #303: OPEN, Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base `c5373564413ba086690552c6b7deeab08d7b4a89`, mergeable=true / clean. Sin reviews formales ni review comments registrados. Mantener separada; no asumir que sus checks o perfil reemplazan los de #287.
- Issue #53: OPEN, etiquetas security/P0. No cerrar ni degradar.
- Validación exact-HEAD #287 en `3e00d2c1512e1d0c3c0acc84bcdf4663e4976296`: 13/13 workflow runs pull_request SUCCESS (CI `42998923532`; DB migration `42998923348`; PostgreSQL migration runner `42998923501`; backup restore smoke `42998923541`; Playwright `42998924730`; dependency review `42998923563`; ODD docs `42998923507`; Semgrep `42998923333`; security scan `42998923382`; secret history `42998923575`; dashboard `42998923725`) y 2/2 workflow runs push SUCCESS (security `42998916654`, secret history `42998916430`). Check-runs: 16/16 SUCCESS. Ambos perfiles sintéticos de restore (main 0001–0016 y BCV 0001–0022) pasaron; Chromium, migraciones, SAST, Trivy, Pages/Workers builds y validación ODD pasaron.
- No hay review formal aunque CI está verde. GitHub muestra rama no protegida; no confundir mergeable/clean con aprobación o readiness.
- Hallazgo operativo sigue abierto: main HEAD `a8e726e811e5b44b1561982be3b064059f505722`; `.github/workflows/backup.yml` blob `5df408788b9053709261ada3aa22dd73b85d5691` no contiene diagnóstico de seis booleanos. Runs schedule main `42842855127` y `42659924075` preceden al diagnóstico. Identidad efectiva y least privilege del principal de backup NO VERIFICADOS. No dispatch manual; esperar run schedule natural después de integrar de forma segura el diagnóstico.
- No se ejecutó restore remoto real, no se accedió a artefacto real ni llave age, no se midió RPO/RTO real, no se validó alerta externa. Synthetic restore no equivale a recuperación operativa.
- Producción: NOT READY. Sin merge, deploy, Neon main writes, roles/grants remotos, secretos, DNS, Cloudflare sensible, Cron, billing ni datos reales.

### Instrucción para el siguiente chat

Actúa como responsable técnico sénior de BTF14/Micro-app. Continúa desde este snapshot y desde los documentos obligatorios del repo; no reinicies trabajo ni pidas al propietario datos ya documentados. Primero vuelve a leer `AGENTS.md`, `docs/CONSTITUTION.md`, `docs/AI_COLLABORATION_AND_PR_POLICY.md`, `docs/ODD_WORKFLOW.md`, `docs/BACKUP_AND_RECOVERY.md`, `docs/SECURITY_ROADMAP.md`, `docs/CURRENT_STATE.md`, `docs/WORK_CHECKPOINT.md`, `docs/HANDOFF_NEXT_CHAT.md`, `docs/STATE_JOURNAL.md` y `odd/tasks/backup-operational-recovery-runbook.md`; comprueba la rama y HEAD vivos antes de operar.

Prioridad inmediata: revisar el diff completo de #287 y compatibilidad de #303 con enfoque independiente; confirmar que la nueva evidencia 16/16 check-runs + 13/13 PR workflows exact-HEAD no deja fallos ocultos; distinguir workflow runs, check-runs, status contexts, formal reviews y review threads. No hacer merge solo por CI verde ni quitar Draft sin haber cerrado la revisión de seguridad/alcance. Después, resolver de forma segura cómo llevar el diagnóstico del principal backup a main y esperar un schedule natural. Mantén #53 OPEN/P0 hasta verificar principal real, artefacto remoto cifrado, restore aislado completo, bootstrap/provisioning, alertas entregadas, RPO/RTO medidos y coste $0.

Preserva todas las prohibiciones y la política de máximo dos frentes activos. No repitas preguntas de Build IDs, capturas, terminal, CLI, TinyFish, reconexiones ni pidas screenshots si la evidencia está en GitHub/docs. Si un dato esencial realmente falta, pregunta una sola vez y acepta respuesta textual. El propietario trabaja desde teléfono. No solicites acciones manuales salvo que sean imprescindibles y no puedas ejecutarlas de forma segura.

**Orden de trabajo:** (1) revisar y reconciliar documentación/estado; (2) revisión técnica independiente de PR #287/#303 y riesgos de combinación de workflows/migraciones; (3) gates de seguridad P0 #53; (4) volver al MVP POS funcional antes del 1 de diciembre de 2026 sin degradar seguridad. No introducir alcance nuevo ni gastar dinero.



### Última sincronización documental — 2026-11-11

Después del snapshot principal se sincronizaron también `docs/WORK_CHECKPOINT.md`, `docs/CURRENT_STATE.md` y `docs/STATE_JOURNAL.md`. El HEAD de rama inmediatamente anterior a esta última actualización fue `a59cdb9144f38af61252d31458d4407a8fe52a9d`. Los checks disparados por esa sincronización documental estaban todavía abiertos al cierre: check-runs 3 (2 queued: Scan tracked files/reachable history y Trivy; 1 in_progress: Cloudflare Pages); workflows push Security scan y Secret history scan pending. No atribuirles resultado. Reconsultar branch HEAD y exact-HEAD checks al abrir el siguiente chat; no reutilizar la validación completa de `3e00d2c1512e1d0c3c0acc84bcdf4663e4976296` como si fuera del nuevo HEAD. Los cambios desde ese SHA son solo documentación, pero deben validarse en el HEAD exacto.


## Reconciliación viva — 2026-11-11 — HEAD `a8e726e811e5b44b1561982be3b064059f505722`

- #287: OPEN/Draft, mergeable=true, 377 ahead / 1 behind main; el único commit detrás es documental (`docs/BACKLOG_RECOVERY_LEDGER.md`, +15 líneas). No hay reviews formales ni review threads.
- Exact SHA: 11/11 workflows PR SUCCESS, 3/3 workflows push SUCCESS, 18/18 check-runs SUCCESS; 0 status contexts legacy. CI, migration validation, migration runner, Playwright, backup restore, Semgrep, Security, Secret history, dependency, ODD y dashboard pasaron.
- El smoke exacto ejecutó main 0001–0016 y BCV 0001–0022, regresión legacy, guard de destino y validador de artefactos. Runs: PR backup smoke `43002919167`; push backup smoke `43002910346`.
- #303 permanece OPEN/Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 77 ahead / 0 behind, 11/11 workflows y 17/17 checks SUCCESS, sin reviews/threads. Su fixture main ya está incorporado y ampliado en #287; no fusionar #303 por separado.
- Se endureció el runner remoto para aceptar solo URLs de loopback explícitas y mismas sesiones/DB; se añadieron tests negativos. Se añadió validación estricta de filename/sidecar SHA-256 y se eliminó la interpolación de filename no confiable en shell. El diagnóstico del backup oculta stderr de psql.
- Main sigue en `c5373564413ba086690552c6b7deeab08d7b4a89`; no contiene el diagnóstico ni la exclusión solo de datos. Último schedule observado `42842855127` (2026-11-10 SUCCESS), anterior a ambos cambios. No hay run natural posterior observado; no dispatch manual.
- Los artefactos antiguos no satisfacen el contrato nuevo porque carecen del esquema de auth efímera que ahora se conserva vacío. Esperar backup natural posterior a la integración antes de cualquier ensayo remoto.
- Issue #53 OPEN/P0; producción NOT READY. Pendientes: principal efectivo/least privilege real, restore remoto real aislado, provisioning provider-specific, simulacro de aplicación, alerta externa, RPO/RTO medidos y coste $0.
- No Neon main, datos reales, secretos/age, grants remotos, Cloudflare/DNS sensibles, deploy, Cron, billing, force-push ni merge de Draft.

---

# Handoff vivo — 2026-11-11

**Deadline inamovible: 2026-12-01.** Objetivo: un comercio piloto, un local, hasta 1.000 productos y jornada completa desde UI. Sin descuentos ni promociones.

## Última ejecución
- Rama #287 `integration/bcv-checkout-rehearsal-20261109`; código validado en SHA `efb7f8a0b8731fd1805beedd8b8a5af10261d271`.
- Exact SHA: 11/11 workflows PR SUCCESS. CI `43004836986` SUCCESS; `Test backup Git askpass contract` SUCCESS. Status contexts legacy: 0.
- Se portó a #287 el fix askpass de la PR #302. El backup usa helper temporal con modo 700, URL sin credenciales, `credential.helper=` en clone/push, token solo en procesos Git y limpieza mediante trap. Tests shell + HTTP loopback pasan.
- Un matcher estático intermedio falló por buscar el texto antiguo de `git clone`; se corrigió y se reejecutó todo en el SHA final. Conservar este antecedente; no afirmar que todos los intentos pasaron.
- #287 permanece OPEN/Draft. La corrección no está en main; main todavía contiene la URL antigua con token. #302 queda OPEN/Draft como procedencia, no fusionar por separado.
- #303 sigue OPEN/Draft como procedencia del restore main-only. #301 está OPEN/no Draft pero su cuerpo bloquea integración hasta cerrar Seguridad Nivel 1. Issue #53 OPEN/P0.

## Límites no superados
- No se ejecutó backup manual, workflow real de restore, ni descarga/descifrado de artefactos reales. No se leyeron secretos ni se tocó repositorio privado de backups, Neon, datos reales, roles/grants remotos, Cloudflare sensible, DNS, billing o Cron.
- El fix askpass es solo branch-level; no atribuirlo a main ni a producción.
- Producción NOT READY. No declarar RPO/RTO, alertas externas, identidad real de backup/Worker ni coste total $0 como verificados.

## Siguiente trabajo
1. Consultar GitHub en vivo y validar el SHA exacto después de la actualización documental.
2. Completar revisión de seguridad Nivel 1 y gates de backup sin repetir investigaciones ya documentadas.
3. Priorizar la aceptación P0 funcional: la UI actual marca Caja/ventas e Inventario como pendientes; no existe aún jornada de checkout completa desde navegador ni rutas HTTP para abrir/cerrar turnos.
4. No inventar política de pagos: cash/card/transfer/mobile_payment/other están codificados en el handler, pero el contrato comercial de parciales, sobrepago/cambio, recibos y devoluciones/anulaciones sigue sin aprobación explícita en SDD.
5. Diseñar e implementar turnos, carrito/checkout UI y E2E solo después de cerrar los contratos bloqueantes, manteniendo aislamiento tenant/branch/role e idempotencia.
6. No rebajar el GO/NO-GO: si cualquier gate crítico permanece abierto el 30 de noviembre, NO-GO para producción.

---

# Handoff vivo — 2026-11-11: API de turnos implementada

**Rama:** `integration/bcv-checkout-rehearsal-20261109` / PR #287 OPEN/Draft.
**Código exacto validado:** `0ca91ff51ec545278ceb8eabd3929083aae9022e` (11/11 workflows PR SUCCESS; CI `43009163637`). Cuatro commits documentales después de ese código no cambian fuentes; el siguiente chat debe revalidar el HEAD actual exacto.

## Trabajo nuevo
- Migración 0023 añade `open_register_shift` y `close_register_shift` como SECURITY DEFINER, propiedad de `microapp_migrator`, `search_path=pg_catalog, public`; PUBLIC revocado, runtime EXECUTE únicamente y sin INSERT/UPDATE/DELETE/TRUNCATE directo en `register_shifts`.
- `apps/api/src/register-shifts.ts` expone GET cajas, GET turno actual, POST apertura y POST cierre. La identidad viene de `microapp_session`, nunca de `user_id` del body. Owner/Admin/Cashier con branch membership activa, solo turno propio; Inventory denegado.
- Apertura y cierre registran auditoría append-only en la misma transacción. Replay idéntico de cierre no duplica evento; cierre diferente después del cierre se rechaza.
- Pruebas PostgreSQL 18 con runtime login directo pasaron 4/4. La concurrencia se serializa en los triggers con lock order canónico; handler usa `authorizeBranchOperation(..., lockRows=false)` para no provocar lock upgrades.
- Backup restore smoke: perfil main 0001–0016 y BCV 0001–0023 SUCCESS. Restore runner y ACL reapplication actualizados para 23 migraciones.

## Incidentes intermedios conocidos
- `SECURITY DEFINER` con `search_path=pg_catalog` inicialmente no resolvía tablas usadas por triggers existentes; se corrigió con `pg_catalog, public` y assertion de no-CREATE para runtime/PUBLIC.
- Primera concurrencia API tuvo deadlock por lock-upgrade; se quitó el prelock en autorización y el trigger quedó como autoridad final del lock. Test concurrente posterior SUCCESS.
- Primer CI de la API reportó 503; no se debe presentar ese intento como exitoso. El test final de 4/4 pasó tras los cambios.

## Restricciones
- No se hizo merge ni deploy. La implementación es solo #287 Draft; `main` sigue en `c537356...` y no tiene estas rutas/migración.
- No se usó backup remoto real, secrets/age, Neon main, datos reales, roles/grants remotos, Cloudflare sensible, DNS, billing o Cron.
- Issue #53 sigue OPEN/P0. Producción NOT READY.
- La UI aún no tiene panel de turnos, carrito, pagos, recibos ni jornada POS completa. El contrato de pagos sigue pendiente; no inventar parciales, cambio, recibos, devoluciones o anulaciones.

## Siguiente acción
1. Reconciliar PR #287, main, checks exact-SHA, PR #301/#302/#303 y issue #53.
2. Implementar panel UI de selección de sucursal/caja, apertura y cierre del turno usando las rutas nuevas; añadir Playwright E2E.
3. Obtener/definir el contrato comercial de pagos antes de completar checkout; no añadir métodos/reglas por suposición.
4. Completar jornada E2E y Seguridad Nivel 1; mantener Draft hasta revisión formal.


---

# Handoff UI de turnos — 2026-11-11

La rama #287 incorpora ahora una UI básica de turnos:
- `apps/web/src/RegisterShiftsPanel.tsx` y `register-shifts.css`; navegación **Caja y turnos** solo para owner/admin/cashier.
- Lista sucursales asignadas, detecta el turno propio abierto en cualquier sucursal, lista cajas activas, abre con fondo USD/VES y cierra con conteos físicos USD/VES. El selector queda bloqueado con turno abierto; conteos finales vacíos y confirmación explícita evitan cierres accidentales o copiar apertura como cierre.
- Test de componente cubre flujo apertura/revisión/cierre y 403. El CI en SHA `8da81f1...` detectó import `Root` sin uso; corregido en `a8148f94...`. Reconciliar runs exact-SHA del HEAD más reciente, no reutilizar el resultado del SHA anterior.
- No es un POS completo: no hay UI de ventas, carrito, checkout, cobros, recibos, arqueo, expected cash, diferencias, retiros, devoluciones o anulaciones. No inventar reglas de pago.
- Mantener PR #287 OPEN/Draft hasta validación exact-SHA, revisión formal y cierre de Seguridad Nivel 1. No merge/deploy/producción; issue #53 OPEN/P0.

- Follow-up CI detail: on SHA `9f1f0b981fe2149ddbbc8b8e73ab5a763fddedaa`, TypeScript build passed; both new component tests failed because the helper did not wait for nested requests. Updated helper to wait eight event-loop turns in `30d7368c05055c543171cadf7d4d103d650536d5`. Verify exact-HEAD CI and fix any remaining failures before calling this complete.


### Corrección del diagnóstico de test — 2026-11-11

La hipótesis anterior de que el helper de espera era la causa no era correcta. El log completo mostró que el mock de `fetch` construía `new URL()` sin base, pero el API base del test puede ser una ruta relativa; eso lanzaba antes de evaluar el endpoint y producía el estado de error/carga observado. Se corrigió el mock usando una base de test explícita (`https://micro-app.test`) en `apps/web/src/RegisterShiftsPanel.test.tsx`, commit `98b24eca568dd148b50da70e0d558e996a2739a0`. La espera ampliada se mantiene inocua. Este diagnóstico reemplaza la explicación anterior; exigir CI exact-SHA para verificar el arreglo.


## Validación final UI turnos — 2026-11-11

- Código final de la UI/test: `98b24eca568dd148b50da70e0d558e996a2739a0`. HEAD documental exacto probado en GitHub: `f33f423116f2e88be6927745dd119e253025f827` (posterior al código, solo docs).
- CI `43014361783` SUCCESS: Build/typecheck SUCCESS, suite web 88/88 tests SUCCESS, API 198/198 SUCCESS, Playwright Chromium SUCCESS. PostgreSQL own register-shift API integration: 4/4 tests SUCCESS en el mismo job.
- Backup restore smoke `43014361711` SUCCESS: main 0001–0016 y BCV 0001–0023. PostgreSQL migration runner `43014361883` SUCCESS. ODD docs, Secret History, Security, Semgrep, Dependency Review y Project dashboard SUCCESS.
- Excepción pendiente: workflow `Database migration validation` run `43014361738` permanece `pending` y su consulta de jobs devuelve lista vacía; no contarlo como SUCCESS ni como fallo. Reconciliarlo antes de marcar el conjunto total como completo. No hay status contexts adicionales (`combined status` vacío).
- El CI inicial que falló en test UI se corrigió: el mock de fetch ahora resuelve URLs relativas con base `https://micro-app.test`. El CI posterior del HEAD documental f33 valida la corrección. La explicación anterior de que solo era un problema de espera fue corregida en este documento.



## Handoff vivo — 2026-11-11 14:07 UTC (10:07 UTC−4)

### Estado GitHub reconciliado
- PR #287 OPEN/Draft, rama `integration/bcv-checkout-rehearsal-20261109`, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 482 commits y 113 archivos; mergeable=true. Base main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`; comparación diverged, 482 ahead / 1 behind.
- El único commit exclusivo de main es `c537356...`, solo `docs/BACKLOG_RECOVERY_LEDGER.md` (+15 líneas). No sincronizar/rebasear automáticamente; no cambia código y no justifica riesgo de integración.
- Exact HEAD #287: 11/11 workflow runs `pull_request` SUCCESS y 2/2 workflow runs `push` SUCCESS; 16/16 check-runs SUCCESS. Incluyen Cloudflare Pages/Workers preview, CI, Playwright, migraciones, security/Semgrep/Trivy, dependency, ODD, secret history y backup smoke. Combined legacy status: 0 status contexts (endpoint devuelve state pending con total_count=0; no hay contextos individuales). Reviews formales 0; review threads 0.
- Logs CI exactos: build/typecheck SUCCESS; 88/88 tests web y 198/198 tests API; Playwright 5/5, incluida apertura/cierre de turno propio. Backup smoke sintético: main 0001–0016 y BCV 0001–0023 SUCCESS. Esto no es jornada POS completa ni restore de artefacto remoto.
- PR #303 OPEN/Draft HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 11 workflow runs SUCCESS y 17/17 check-runs SUCCESS; 0 reviews/threads. Su script `test_backup_restore_schema.sh` y fixture principal coinciden por blob SHA con #287; el smoke de #287 ya ejecuta ambos perfiles. Mantener abierta hasta terminar reconciliación de todos sus archivos/documentos.
- PR #302 OPEN/Draft HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 10 workflow runs SUCCESS y 14/14 check-runs SUCCESS; 0 reviews/threads. `backup_git_askpass.sh` y `test_backup_git_askpass_http.py` tienen blob SHA idéntico en #287. Workflow y test contract difieren; no cerrar ni fusionar sin revisar esos cambios restantes.
- PR #301 OPEN/no Draft HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 15/15 check-runs SUCCESS; 0 reviews/threads. Codex review previo falló por límite de uso en SHA anterior `fd3a4d5...`; no es aprobación ni revisión completa. Aporta listado de sucursales y panel inventory read-only, independiente de #287.
- Hallazgo de revisión manual #301: endpoint branch-list fija `MAX_BRANCHES=100` y no devuelve cursor; si una organización supera 100 sucursales activas, la UI recibe una lista truncada sin indicación. No existe límite de negocio documentado que justifique ese tope. Corregir con paginación o justificar/probar el máximo antes de integrar.
- Issue #53 permanece OPEN/P0.

### Backup y Seguridad Nivel 1
- `main` sigue en `c537356...`; `.github/workflows/backup.yml` de main conserva clone con token embebido en URL y no incluye diagnóstico de seis booleanos.
- #287 sí contiene helper askpass temporal (700, URL sin credenciales, `credential.helper=`, token solo en invocaciones Git, trap cleanup) y diagnóstico no sensible de seis booleanos no bloqueante.
- Último backup programado observado: run `42842855127`, 2026-11-10 15:17:48 UTC, SUCCESS sobre SHA main `c537356...`; precede al diagnóstico y no demuestra identidad/least privilege. No dispatch manual.
- Identidad efectiva de `DATABASE_URL_BACKUP_RO`, membresías/grants reales y principal de backup siguen NO VERIFICADOS. No usar un backup exitoso como prueba de identidad.
- Restore main/BCV en CI es sintético. No se accedió a backup remoto reciente ni a llave privada age; no se ejecutó workflow manual de restore. Pendientes: backup natural posterior a integración segura en main, restore remoto aislado expresamente autorizado, provisioning seguro, simulacro de aplicación, alertas efectivas, RPO/RTO medidos y coste total USD 0.
- Issue #53 sigue OPEN/P0; producción NOT READY.

### Decisión y siguiente trabajo
1. Mantener #287 y #303 Draft; no merge por CI verde. No sincronizar main ni rebasear.
2. Continuar revisión estática de #287: aislamiento tenant/branch/role, migraciones 0017–0023 y dependencias, checkout/ledger y runner restore. Distinguir hallazgos confirmados de pruebas sintéticas.
3. Completar auditoría de #302 y #303 para rescatar cambios únicos; mantener PRs abiertas mientras haya incertidumbre.
4. No ampliar lógica comercial. La matriz de permisos está aprobada documentalmente, pero Seguridad Nivel 1 sigue abierta y falta validación integrada completa.
5. PR #301 queda bloqueada por revisión independiente y límite de 100 sucursales sin paginación.
6. No Neon main, datos reales, secretos/age, grants remotos, Cloudflare/DNS sensibles, deploy manual, Cron, billing, force-push ni restore remoto. Fecha MVP 2026-12-01; GO/NO-GO 2026-11-30, cualquier gate crítico abierto implica NO-GO.



## Handoff vivo — 2026-11-11 14:49 UTC

### Estado reconciliado en GitHub
- PR #287 OPEN/Draft, rama `integration/bcv-checkout-rehearsal-20261109`. Código revisado hasta HEAD `a8e726e811e5b44b1561982be3b064059f505722`; PR tiene 496 commits ahead / 1 behind, 113 archivos, mergeable=true. Main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. El único commit exclusivo de main es documental (+15 líneas en `docs/BACKLOG_RECOVERY_LEDGER.md`). No sincronizar, rebasear ni fusionar automáticamente.
- Esta actualización es documental y avanza el tip de la rama; al reanudar, consultar PR #287 en vivo y no reutilizar `b7079224e3469900170994a2dacdd889b342c171` como HEAD si GitHub ya muestra el commit de documentación posterior.
- En el SHA de código `b7079224e3469900170994a2dacdd889b342c171`: 11 workflow runs pull_request = 8 SUCCESS / 3 FAILURE; 2 workflow runs push = 2 SUCCESS. 16 check-runs = 12 SUCCESS / 4 FAILURE. Legacy status contexts = 0 (combined state pending, total_count=0). PR #287 tiene 0 reviews formales y 0 review threads.
- SUCCESS exactos: Database migration validation (run 43041250138), Playwright E2E (43041250586), ODD docs, Semgrep, Security scan, Dependency review, Secret history y Project progress dashboard; también los 2 push scans.
- Los 4 check-runs fallidos pertenecen a CI, migration runner y los dos perfiles de Backup restore smoke. Los logs demuestran fallo previo a las pruebas en `sudo apt-get update/install`, por resolución DNS fallida de `archive.ubuntu.com`, `security.ubuntu.com` y `azure.archive.ubuntu.com`. No se ejecutaron los pasos de pruebas que dependen de esos paquetes. No clasificarlo como fallo funcional del código ni como SUCCESS. El HEAD exacto no está verde.
- La migración-validation exact-HEAD sí pasó: ejecutó el contrato 0021 inmediatamente después de aplicarlo, comprobó que el LOGIN runtime no puede actualizar `bcv_sync_state`, probó rollback de 0022 con fixture PUBLIC deliberadamente sucio y verificó que no se agregan grants UPDATE directos al runtime; después completó assertions de 0022.
- PR #303 OPEN/Draft: 11 workflows y 17 checks SUCCESS, sin reviews/threads; fixture principal y script full-schema restore están portados a #287. No fusionar independientemente.
- PR #302 OPEN/Draft: 10 workflows y 14 checks SUCCESS, sin reviews/threads; helper askpass y prueba HTTP son idénticos en #287, pero workflow/test contract aún difieren. Mantener abierta.
- PR #301 OPEN/no Draft: 15 checks SUCCESS, sin reviews/threads. La revisión Codex previa falló por límite de uso; no es aprobación. Hallazgo manual: endpoint de sucursales limita a 100 sin cursor; posible truncamiento en organizaciones mayores. No integrar sin paginación o máximo de negocio aprobado.
- Issue #53 sigue OPEN/P0.

### Corrección BCV aplicada en #287
- ODD actualizado antes de la corrección.
- `0021_bcv_sync_state.sql`: `microapp_runtime` recibe SELECT, no INSERT/UPDATE sobre el singleton de sincronización.
- `0021_bcv_sync_state.assertions.sql`: valida ausencia de escrituras table-level y column-level para runtime.
- `migration-check.yml`: prueba assertions y UPDATE real con LOGIN runtime inmediatamente después de 0021; en el fixture sucio de rollback distingue PUBLIC grants deliberados de grants directos al runtime.
- El Worker BCV es aislado y tiene su propio `DATABASE_URL` en `apps/api/wrangler.bcv.toml`; el secreto no se mezcla con el Worker API. Su sincronización permanece deshabilitada por defecto. No activar Cron ni desplegar.
- El test migration-check pasó en el SHA de código `b7079224e3469900170994a2dacdd889b342c171`; AC-1 a AC-4 y AC-7 del addendum ODD están cumplidos. AC-5 (integración completa con LOGIN producer) y AC-6 (todos los workflows exact-HEAD) siguen pendientes.
- `main` no contiene esta corrección, askpass ni diagnóstico de seis booleanos. No atribuir controles de #287 a main.

### Backup / recuperación
- Último backup programado observado: run `42842855127`, 2026-11-10 15:17:48 UTC, SUCCESS en main SHA `c537356...`; anterior a los diagnósticos de #287. No demuestra identidad efectiva ni least privilege.
- `main` mantiene el clone Git con token en URL; #287 incorpora askpass temporal, URL limpia, helper explícito vacío y limpieza trap.
- El diagnóstico de seis booleanos aún no se ha observado en un backup natural posterior en main. No ejecutar workflow manual.
- Limitación detectada: el booleano `has_membership` del diagnóstico solo detecta cuando el principal es miembro de otros roles; no detecta otros roles que sean miembros de `backup_readonly` y puedan hacer SET ROLE. Por ello todavía no demuestra ausencia simétrica de memberships. Mantener el gate de least privilege abierto.
- Identidad real de `DATABASE_URL_BACKUP_RO`, memberships/grants efectivos, restore remoto cifrado aislado, provisioning, simulacro de aplicación, alertas efectivas, RPO/RTO y coste total USD 0 siguen NO VERIFICADOS. Restore CI es sintético.

### Otros contratos pendientes
- `docs/sdd/SALES_CHECKOUT_MODEL.md` no aprueba todavía pagos parciales, sobrepagos, cambio, pagos mixtos, descuentos, promociones, devoluciones ni anulaciones. El checkout actual exige liquidación exacta y una sola moneda; no habilitarlo en producción sin aprobación explícita.
- Hallazgo P2 de precisión: parser VES admite hasta 12 dígitos enteros (14,2), pero `payments.amount` es NUMERIC(14,4), con máximo 10 enteros. Alinear validación con el esquema y probar límites antes de activar checkout.
- No expandir operaciones comerciales hasta cerrar Seguridad Nivel 1 y aprobar contratos.

### Siguiente ejecución
1. Esperar recuperación DNS de GitHub Actions y reintentar únicamente los jobs apt-dependientes fallidos; no hacer workflow_dispatch de backup ni restore remoto.
2. Completar auditoría estática de aislamiento tenant/branch/role y migraciones 0017–0023; revisar checkout/ledger y runner restore.
3. Cerrar evidencia del principal de backup y corregir cobertura simétrica de memberships antes de declarar least privilege.
4. Mantener #287/#303 Draft y #301/#302 abiertas; sin merge, force-push ni sincronización.
5. Issue #53 P0 abierto; producción NOT READY. MVP 2026-12-01; GO/NO-GO 2026-11-30. Cualquier gate crítico pendiente = NO-GO.



## Handoff vivo — 2026-11-11 (posterior a la corrección de membresías)

- Último SHA de código: `373dbc177fc6d9876112eb57cedc21db8dd31dd7`; PR #287 OPEN/Draft, 499 ahead / 1 behind main, 114 archivos, mergeable=true. Main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. No rebase/sync automático.
- En ese SHA: PR workflows 8 SUCCESS / 3 IN_PROGRESS; push 2/2 SUCCESS; check-runs 12 SUCCESS / 4 IN_PROGRESS / 0 FAILURE. Pendientes: CI `43044532860`, migration runner `43044532931`, backup restore `43044532854` (dos jobs), todos en apt install PostgreSQL client/age. No marcar verde ni inventar fallo funcional.
- Migration validation `43044533159` SUCCESS, incluye prueba nueva de membresía bidireccional y toda la suite de migraciones 0001–0023. Playwright `43044533360` SUCCESS. Nueva corrección: el diagnóstico de backup comprueba ambos lados de `pg_auth_members`; prueba SQL desechable valida cada orientación y ausencia de membresías.
- Backup natural 11/11 `43041961402` en main falló antes de conectarse a DB por DNS al instalar age. No secret check, pg_dump, cifrado, upload ni diagnóstico. No hay artefacto. Main sigue sin askpass/diagnóstico; no ejecutar workflow_dispatch.
- PR #301 no Draft, 15/15 checks y 10/10 workflows, sin reviews; MAX_BRANCHES=100 sin cursor documentado como limitación, pendiente aceptación formal o paginación. #302 Draft 14/14 checks, #303 Draft 17/17; ambos sin reviews/threads. #53 OPEN/P0.

### Próximos pasos
1. Consultar finalización de los 3 workflows pendientes del SHA actual; si fallan, revisar logs y clasificar infraestructura vs pruebas omitidas. No reutilizar SHA anterior.
2. No re-run manual ni dispatch de backup. Observar próximo schedule natural, después de que el workflow actualizado llegue a main mediante proceso seguro.
3. Continuar auditoría estática de SECURITY DEFINER, ownership/grants, callers y aislamiento tenant/branch/role; máximo dos frentes.
4. Mantener #287 Draft; #301 no integrar sin gate P0 y decisión de límite 100; conservar #302/#303 sin fusionar por separado.
5. Issue #53 OPEN/P0; producción NOT READY / NO-GO con cualquier gate crítico pendiente.

Restricciones: no Neon main, datos reales, secretos/age, grants remotos, deploy manual, Cron, Cloudflare sensible, DNS, billing, force-push ni rebase/sync automático. No pedir terminal, CLI, capturas, Build IDs ni TinyFish.


## Handoff vigente — 2026-11-11 (HEAD 5389425)

- Reanudar desde `integration/bcv-checkout-rehearsal-20261109`, PR #287 OPEN/Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`. Main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`; 503 ahead / 1 behind; 114 archivos; mergeable=true. No rebase/sync automático.
- Exact HEAD: 16 checks = 12 SUCCESS / 4 IN_PROGRESS / 0 FAILURE. Los cuatro pendientes: CI `43047172608`, migration runner `43047173013`, restore smoke `43047172753` con dos perfiles. Todos estaban detenidos en instalación apt de PostgreSQL client/age. Revisar logs y distinguir infraestructura de pruebas no ejecutadas; no usar SHA anterior.
- Migration validation `43047173060` SUCCESS en el HEAD exacto. Incluye regresión de membership bidirectional, 0021 runtime SELECT-only, UPDATE denegado mediante LOGIN runtime, fixture de grants excesivos incluidos REFERENCES column-level para runtime/producer/PUBLIC, rollback de 0022 y assertions finales. Playwright, Semgrep, Security, ODD, dependency review, secret history, dashboard y Cloudflare SUCCESS.
- Backup natural 11/11 `43041961402` en main falló instalando age por DNS; no conexión a PostgreSQL, secret check, pg_dump, cifrado, upload, diagnóstico ni artefacto. Último schedule SUCCESS `42842855127` del 10/11. No workflow_dispatch.
- Código de #287 ya corrige membership predicate en ambas direcciones y normaliza REFERENCES ACLs. Migration validation pasó; CI integral y restore siguen sin cerrar. Mantener #287 Draft y no merge.
- #301 OPEN/no Draft 15/15 checks, sin reviews; límite 100 sin cursor sigue pendiente. #302 OPEN/Draft 14/14; #303 OPEN/Draft 17/17. #53 OPEN/P0.

### Próximas acciones
1. Reconsultar los cuatro checks pendientes del SHA 5389425 y descargar logs si fallan; no reutilizar resultados de SHA anteriores.
2. Continuar frente de recuperación: principal efectivo/least privilege, próximo backup natural tras integración, restore remoto real aislado, simulacro, alertas y RPO/RTO. No fabricar evidencia.
3. Continuar auditoría de aislamiento tenant/branch/role y migraciones 0017–0023, manteniendo máximo dos frentes.
4. Preservar PR #287 Draft; no fusionar PRs incompletas ni #302/#303 independientemente. Issue #53 sigue OPEN/P0.

Restricciones: no Neon main, datos reales, secretos/age, roles/grants remotos, despliegues manuales, Cron, DNS/Cloudflare sensible, billing, restore remoto sin gates, force-push, rebase/sync automático. No pedir terminal, CLI, capturas, Build IDs ni TinyFish.


## Actualización de evidencia — 2026-11-11, SHA `8fdc2e668bf3995d3c202b3023c59bc83ab9e0da`

- Reconsulta final exact-HEAD: 16 check-runs = 12 SUCCESS / 4 FAILURE; ya no hay pendientes. PR #287 continúa OPEN/Draft, mergeable=true; sin reviews ni review threads. No merge ni rebase.
- Las cuatro fallas son de infraestructura en la instalación de dependencias, no fallos de assertions: CI `43048869588` job `130620377176` y PostgreSQL migration runner `43048869251` job `130620375849` fallaron instalando `postgresql-client`; backup restore smoke `43048869891` jobs `130620211411` y `130620211753` fallaron instalando `age`/PostgreSQL 18 client. Los logs muestran `Temporary failure resolving` para `azure.archive.ubuntu.com`, `archive.ubuntu.com` y `security.ubuntu.com`, terminando apt con exit code 100.
- Por lo anterior, en CI y migration-runner no se ejecutaron pasos posteriores a la instalación; en ambos perfiles de restore no se ejecutó la restauración ni los guards posteriores. No describir esos suites como pasados. No hay evidencia de un fallo de lógica de aplicación en estos cuatro jobs.
- En el mismo SHA, Database migration validation `43048869994` SUCCESS; Secret history `43048870732` SUCCESS; ODD/docs `43048869895` SUCCESS; Security `43048869156` SUCCESS; Dependency review `43048869639` SUCCESS; dashboard `43048869221` SUCCESS; Semgrep `43048869247` SUCCESS; Playwright `43048869269` SUCCESS.
- Próximo trabajo prioritario: resolver la fragilidad de dependencias apt en CI con estrategia reproducible, pinning y verificación de procedencia (p.ej. imágenes/containers con herramientas ya instaladas o setup action confiable y versionada), sin saltarse tests ni descargar binarios sin validar. Luego reejecutar los jobs afectados en un nuevo SHA y verificar todos los pasos reales. Mantener #287 Draft hasta cierre integral.
- Issue #53 sigue OPEN/P0. Producción NOT READY. No Neon main, secretos, roles/grants remotos, deploy, restore real, Cron, billing, force-push ni rebase/sync automático. MVP 01/12/2026; GO/NO-GO 30/11/2026.


## Continuidad más reciente — Turno 16 / PR \`#318\` (2026-11-12 UTC)

Continuar directamente en \`security/issue-53-neon-role-matrix-20261112\`; no volver a pedir datos ya documentados ni solicitar Build IDs, terminal, CLI, TinyFish o reconexiones.

- \`main\`: \`a0d6d801128b3e3aa6543796436abf348c645e8f\`.
- Rama sincronizada con main mediante commit de dos padres; 0 detrás.
- PR \`#318\` OPEN / Draft. No fusionar hasta verificar todos los checks exactos del HEAD final, diff completo y gates.
- P1 resuelto en código: \`SELECT\` en secuencias para preservar estado de pg_dump; nunca conceder \`USAGE\` (permite \`nextval\`) ni \`UPDATE\`.
- P2 implementado: auditoría de \`routine_privileges\`, ACLs efectivas de rutinas, grants de tablas/vistas, secuencias, ownership con \`pg_shdepend\`, y \`pg_default_acl\` acotado a \`public\`.
- Test integrado en el perfil PostgreSQL 18: provisioning real con contraseña sintética por variable de entorno de CI, audit con el LOGIN backup, DML/DDL/nextval/setval/EXECUTE denegados, \`pg_dump\` custom y cifrado/restore age del harness.
- El primer intento falló solo por un escape en el guard Bash de \`SOURCE_URL\`; corregido. El siguiente HEAD \`071b7c599f602034b7b5b353573cc65e6b8ddadf\` pasó el perfil legado completo. No reutilizar el resto de checks de SHA anteriores.
- Antes de merge: revalidar exact-HEAD CI completo y PR review state; conservar \`PRODUCTION: NOT READY\`, Issue #53 OPEN, USD 0 y cero operaciones en Neon.
- Después de un merge válido, crear PR \`#319\` para \`docs/NEON_LEAST_PRIVILEGE_AUDIT_RUNBOOK.md\`; no crearla antes.


## Continuidad más reciente — Turno 16 / después del merge #318

- PR #318 está MERGED por squash. Main SHA: 3ac66a180fcf23421b546140a419a45062e633dd.
- Exact-HEAD pre-merge 1b27478fc1fe4a0584b8d5622e6c48acc87a6a95: 15/15 workflow runs y 19/19 check-runs SUCCESS; el perfil backup/restore PostgreSQL 18 también SUCCESS.
- La rama de #318 fue sincronizada con main sin force-push; compare final 0 behind.
- Próximo objetivo: crear/terminar PR #319 con docs/NEON_LEAST_PRIVILEGE_AUDIT_RUNBOOK.md y actualizar ADR/continuidad. Runbook debe explicar identidad efectiva, owner-specific default ACLs, secuencias SELECT-only (no USAGE), workflow heredado que espera backup_readonly, rotación coordinada del secreto y verificación del siguiente backup natural.
- Issue #53 sigue OPEN/P0; no está verificado el principal real de DATABASE_URL_BACKUP_RO, no se ha ejecutado el runbook en Neon. **PRODUCTION: NOT READY**.
- No solicitar datos ya documentados ni Build IDs, terminal, CLI, TinyFish o reconexiones. No ejecutar cambios remotos. Presupuesto USD 0.


Post-merge CI del SHA 3ac66a180fcf23421b546140a419a45062e633dd ya fue verificado: 11/11 workflows y 13/13 check-runs SUCCESS. PR #319 sigue siendo documental y no autoriza operaciones en Neon.


## Continuidad vigente — Turno 35 / PR #338 (2026-11-12)

- Reanudar desde PR #338, rama `fix/backup-owner-admin-membership-20261112`, creada desde main exacto `3b0b8d0ce24ab823ff41b84cd56a48b36dedae88` (PR #337 squash-merged).
- Objetivo: `backup.yml` permite únicamente la arista entrante ADMIN-only del database owner directo; rechaza salientes, miembros entrantes ajenos, ADMIN ausente, INHERIT/SET true y USAGE/SET efectivos del owner no-superuser. `scripts/audit_database_roles.sql` aplica el mismo contrato.
- Test PostgreSQL 18 en `.github/scripts/test-backup-principal-membership.sql`: owner no-superuser CREATEROLE; positivo para owner ADMIN-only (`has_membership=f`); negativos outgoing, rogue incoming, owner SET, owner INHERIT y ADMIN=false (`t`). `migration-check.yml` ejecuta el test en PostgreSQL efímero.
- Revisar diff completo, comprobar sintaxis PostgreSQL 18 y esperar todos los workflows/check-runs del HEAD exacto, incluidos contextos Cloudflare Pages/Workers; squash merge solo con gates completos y SHA esperado. Verificar checks post-merge en main.
- **Fase 3A / secreto:** el propietario confirma 23/23 migraciones, roles/default privileges, audit PASS, assertions rollback PASS, 11/11 filas, snapshot preservado y `backup_readonly` temporal. Confirma rotación de `DATABASE_URL_BACKUP_RO` a `microapp_backup` directo sin pooler, y presencia de `AGE_PRIVATE_KEY`/`BACKUP_REPO_TOKEN`. No volver a pedir esos datos ni inspeccionar secretos.
- Después del merge, observar el próximo backup natural de 07:00 UTC; nunca `workflow_dispatch`. Verificar los seis booleanos esperados, artefacto `daily/*.dump.age` + sidecar `.sha256`, y readback remoto SHA-256. Después, y solo con gates, proceder al restore real cifrado aislado y Fase 3B.
- No Neon (main, snapshot ni ramas), no Secrets, Cloudflare manual, backup dispatch, datos reales, billing, DNS ni deploy manual. PRs #193/#314/#315/#316 e Issue #53 intactas. Issue #53 OPEN/P0; **PRODUCTION: NOT READY**.


## Turno 40 — Cierre same-origin y próximo gate (2026-11-13)

- PR #339 integrada en main: `f635c01aacbe148030b3fd1d7e46851ae318f951`. Evidencia final live del propietario: `/api/health` HTTP/2 200; `/api/auth/me` anónimo HTTP/2 401 + cookie de sesión expirada; `/api/auth/google` HTTP/2 302 con callback Pages same-origin y cookies OAuth seguras; CSP `connect-src 'self'`; bundle `index-qsP0OldD.js` sin `workers.dev`; preview aislado devuelve 503 `PREVIEW_API_DISABLED`; login/navegación/recarga/logout completados con Brave Shields activado.
- La URI OAuth antigua `workers.dev` puede ser retirada por el propietario; no se hizo desde GitHub.
- Paso 3 sigue pendiente: no se ha demostrado un staging/DB aislado gratuito y ejecutable para el flujo Cashier completo. Antes de autorizarlo, inventariar Pages preview + Worker preview aislado y Neon branch/compute free; no crear recursos hasta verificar cuota/coste/credenciales y teardown. No usar Neon main ni mocks como sustituto.
- Paso 4: medir RPO como diferencia entre timestamp del último backup recuperable y timestamp del punto de corte/fallo de referencia; medir RTO operacional desde declaración de recuperación hasta servicio restaurado y smoke de aceptación, separando aprovisionamiento, restore, validación y retorno. El workflow de 43 s no es RTO. Alertas: provocar evento controlado hacia Watch/All Activity, confirmar notificación entregada en canal/dispositivo y ACK humano explícito registrado; Watch no prueba recepción ni ACK.
- Issue #53 OPEN/P0; PRODUCTION NOT READY. Sin mutaciones Neon main, gasto ni deploy manual.


## Estado de integración documental — PR #343 (2026-11-13)

- La evidencia same-origin/Brave del propietario se incorporó a CURRENT_STATE, HANDOFF, STATE_JOURNAL y PRODUCTION_SIGN_OFF_CHECKLIST en la rama `docs/postmerge-same-origin-20261113`.
- HEAD documental resultante en esta actualización: `cda916ecbfa4429db20bc4028722db490d3156ee`; PR #343 abierta, base main `f635c01aacbe148030b3fd1d7e46851ae318f951`, 10 commits ahead / 0 behind, 7 archivos documentales, mergeable=true, sin reviews ni review threads.
- El 15/15 comunicado previamente correspondía al HEAD anterior `d7c23e8943395f7d0a1606f2981af45745537b24`. Para el HEAD nuevo no se devolvieron workflow runs asociados ni status contexts; NO fusionar hasta tener checks exact-HEAD satisfactorios. No hay merge SHA.
- La revisión del Paso 3 encontró que CI ya ofrece PostgreSQL 18 efímero y suites separadas de OAuth mock, autorización/turnos Cashier, checkout y Playwright. Falta una prueba integrada única que reutilice una misma sesión Cashier y tenant/sucursal sintéticos desde login hasta checkout, cierre, persistencia, conciliación y auditoría. Usar runner CI controlado; no Neon main ni Pages Preview (API preview está deshabilitada).
- Paso 4: no confundir workflow duration ni RTO sintético con RTO operacional; definir marcas T0/Tready, snapshot timestamp y ACK humano. Watch All Activity por sí solo no acredita entrega/ack de una alerta de Actions. Consultar Notification settings > System > Actions y demostrar una notificación fallida entregada + ACK registrado.
- Mantener PR #193 y #314–#316 abiertas sin cambios hasta triaje/compatibilidad; Issue #53 OPEN/P0; PRODUCTION NOT READY.


## Paso 4 — restore timing y alert canary (2026-11-13)

Branch `ops/restore-timing-alert-canary-20261113`: instrumenta `.github/workflows/backup-real-restore.yml` con tiempos UTC/duración de download+SHA-256, AGE decrypt, `pg_restore --list`, restore DB + assertions 0022/0023 + runtime/BCV login checks, y ventana total desde después de apt hasta T1. Summary separa queue/apt del trabajo de recuperación. Edad del backup al T0 = freshness proxy (no RPO); duración del helper = restore aislado DB (no RTO operacional). RPO real requiere timestamp del snapshot consistente y cutoff/incident time. Añade `.github/workflows/alert-canary.yml`: workflow_dispatch con boolean confirm, `permissions: {}`, sin checkout/secrets/DB/Neon; confirm=true provoca fallo deliberado. Owner configura Notifications → Actions → Email/GitHub, ejecuta el canario, confirma entrega y registra ACK UTC + URL run en Issue #53. No modificar `backup.yml`. PR #345 integrada con 11/11 workflows exact-HEAD SUCCESS. Pendiente ejecutar restore instrumentado y canario con ACK humano; no confundir proxy de frescura con RPO.

## Paso 3 — Suite Cashier integrada (2026-11-13)

Branch `test/cashier-full-lifecycle-20261113`: añade `apps/api/src/cashier-full-lifecycle.integration.test.ts` y un step a `.github/workflows/ci.yml`. Escenario integrado: OAuth simulado real contra rutas Google OAuth y DB runtime, cookie Secure/HttpOnly/SameSite=Lax, /auth/me, health/headers, authorization tenant/branch, inventory read, open shift, checkout USD con tasa BCV sintética, verificación admin de sale/payment/movement/balance/audit actor, close/cash reconciliation, cross-tenant/cross-branch/foreign-shift denial, logout + 401. Test exige localhost `/microapp_test` y roles `microapp_runtime`, `microapp`, `microapp_bcv_sync`; fail-closed en CI. No Neon main, Pages Preview ni credenciales Google. Esto es validación backend/DB PostgreSQL 18 efímero, no staging remoto. Esperar CI y corregir cualquier error; no mergear antes de exact-HEAD SUCCESS.



## Paso 3 — smoke backend Cashier completado (2026-11-13)

PR #346 integrada: `c6a9ad611111fbc32da8b13329481458c933ec21`. CI exact-HEAD `4fdd39b33d8a1c007678fd30a8cf70b460e80cbd` completó 10/10 workflow runs SUCCESS. El test PostgreSQL 18 aislado recorrió OAuth simulado, cookie y /auth/me, health/security headers, tenant/branch, inventario, open shift, checkout BCV sintético, persistencia de sale/payment/movement/balance/audit actor, cierre/conciliación, denegaciones y logout/401. Runtime `microapp_runtime`, admin setup/assertions, BCV producer login validado. Cero Neon main y cero credenciales reales. Scope: backend/API + DB efímera; no staging remoto ni UI con Google real. Paso 3 técnico completado según aprobación; Paso 4 pendiente.


## Continuidad — Paso 4 después del restore real y ACK humano (2026-11-13 UTC)

### Evidencia ya completada (no volver a pedirla)

1. Restore real instrumentado: [Run #4](https://github.com/BTF14/Micro-app/actions/runs/43507963015), commit main `64bfce5a42837c8d87fcf3ff5df9a1798ad50ba7`, SUCCESS. Artefacto `backup-2026-11-13T18-41-49Z.dump.age`; download+SHA-256 375 ms; AGE decrypt 6 ms; `pg_restore --list` 9 ms; DB restore + assertions + runtime/producer login checks 1561 ms; ventana total medida 1999 ms, excluyendo queue/apt; edad del artefacto al T0 8825 s.
2. Canario de alerta: [Run #1](https://github.com/BTF14/Micro-app/actions/runs/43508458992), mismo SHA, FAILURE intencional controlado. El propietario confirma correo recibido en <1 minuto y ACK publicado en [Issue #53 comment 6865119890](https://github.com/BTF14/Micro-app/issues/53#issuecomment-6865119890).
3. Coste recurrente actual USD 0 confirmado por el propietario.
4. Commit `5a93c9c5fbc9eb2064cc3d3f4df1a2d5708a9f3e` de `.github/workflows/backup.yml`: autor `BTF14` (committer `web-flow`).

### Lectura correcta de las métricas

- 1999 ms es ventana de recuperación del artefacto en PostgreSQL aislado; NO es RTO de servicio/producción.
- 8825 s es edad del backup al T0; NO es RPO operacional porque no se fijó un instante de incidente/cutoff independiente.
- La entrega de correo y ACK humano sí están confirmados. El canario FAILURE es el resultado deliberado esperado.

### Único bloque de cierre humano/documental pendiente

Solicitar/registrar decisión explícita del propietario sobre el RPO objetivo diario (~24 h) y el RTO que acepta a partir de la restauración aislada (sin presentar 1.999 s como RTO operacional); completar revisión legal/fiscal/contable; y mantener separada esta evidencia de backup/identidad de los módulos comerciales POS todavía pendientes. No autorizar uso comercial real hasta que dichos módulos y sus controles se implementen, prueben y acepten.

No pedir nuevamente Build IDs, capturas, terminal, CLI, TinyFish, reconexiones ni evidencia ya documentada. Si falta un dato realmente nuevo, formular una sola pregunta concreta y aceptar respuesta en texto.

**No cambiar:** Issue #53 OPEN/P0; PRODUCTION: NOT READY. No tocar Neon main, secretos, datos reales, DNS, billing ni deploy productivo para esta tarea documental.


## Continuación — PR #350 estructura organizacional Owner-only (2026-11-13)

**Estado:** PR #350 OPEN / no-Draft / mergeable=true / no fusionada.

- URL: https://github.com/BTF14/Micro-app/pull/350
- HEAD exacto: `61cd674c47cdba4595e21bd9e6b8f4ecd0f25431`; base main `25c0f842c7ecc8a7320b33d33abfb12402476e32`; ahead 85 / behind 0.
- 25/25 check-runs SUCCESS: 11/11 workflows pull_request y 6/6 workflows push SUCCESS.
- PR checks: CI 43526664663; migration-runner 43526664836; database migration 43526664807; backup restore 43526664677; Playwright E2E 43526664613; Semgrep 43526664620; Dependency Review 43526664608; ODD docs 43526664703; project dashboard 43526664657; security 43526664628; secret-history 43526664647.
- Push checks: CI 43526348692; migration-runner 43526348672; database migration 43526348641; backup restore 43526348677; security 43526348837; secret-history 43526348720.
- Todos los tests PostgreSQL 18, React/Vitest, API, build/typecheck, migration/rollback, restore 16/23/24, Playwright, Chromium, Semgrep, Trivy, secret scan y Cloudflare Pages/Workers SUCCESS.
- Sin reviews formales ni review threads. Codex no completó el code review por límite de uso; no interpretar como aprobación ni como finding. Revisión del Tech Lead pendiente.
- El perfil BCV 0023 permanece soportado como `bcv`; nuevo perfil 0024 como `bcv-0024`; main 0016 intacto.
- Issue #53 OPEN/P0; PRODUCTION: NOT READY; USD 0. No Neon main, no datos reales, no secretos, no BCV activation/sync changes, no cambios a PR #193/#314/#315/#316.

**Siguiente paso:** revisión del Tech Lead de PR #350. No fusionar desde este agente. No pedir Build IDs, capturas, terminal, CLI, TinyFish ni reconexiones; toda la evidencia exacta está en la PR y los runs enlazados.


Nota de continuidad: el SHA anterior indicado es el último HEAD completamente validado (25/25 check-runs SUCCESS). Este commit solo actualiza documentación; verificar el nuevo HEAD vivo y sus checks exactos antes de cualquier merge. PR #350 sigue OPEN/no-Draft y no se debe fusionar.


## Handoff vigente — PR #383 BCV 0027 (2026-11-19)

### Punto de continuación

Continuar exclusivamente en PR #383, rama `feat/bcv-0027-nonbusiness-day-effective-date-20261118`. Mantenerla OPEN / Draft, sin merge ni auto-merge. No volver a pedir información ya documentada ni repetir capturas/Build IDs/terminal/CLI/TinyFish/reconexiones.

### Código implementado y evidencia

Último SHA de código validado antes de la documentación: `af422a0f08dcc9b3a1b4228cd76fbf958b4040e5`.

- GitHub Check Runs API: 22/22 completed / success para ese SHA.
- Associated workflow runs: 13/13 completed / success.
- CI run `44625145706`, job `verify`: SUCCESS. Pasaron PostgreSQL 18 BCV 0027 matrix, build/typecheck, unit tests, PostgreSQL atomic sales checkout integration, FX contingency PG-01..PG-30, Cashier full lifecycle y runtime-role API integration.
- Playwright E2E run `44625146088`: Real full-stack commerce E2E (PostgreSQL 18) y Chromium authentication smoke tests SUCCESS.
- Cloudflare Pages y Workers Builds: SUCCESS como previews/builds de rama; no equivalen a deploy productivo.
- También SUCCESS: PostgreSQL migration validation, PostgreSQL migration runner, backup restore smoke, Semgrep, Trivy/security, secret-history, dependency review, BCV source connectivity y ODD docs.
- Test de turno cerrado: reabre el turno en `finally` y asigna el nuevo `shiftId`. El test paralelo reutiliza el turno restaurado; no insertar un segundo turno abierto para la misma caja.
- Pruebas de medianoche: `2026-11-07T03:59:59.000Z` = viernes 23:59:59 VET; `2026-11-07T04:00:00.000Z` = sábado 00:00:00 VET. Cubierto en BCV policy, checkout, latest-rate y PostgreSQL 18 selector. La integración SQL inspecciona bloqueo compartido antes de captura de reloj y ambas fechas derivadas del mismo `operation_at`.

### Documentación reconciliada

En este bloque se actualizan:
- `odd/tasks/bcv-0027-nonbusiness-day-effective-date.md`
- `docs/PROJECT_PLAN.md`
- `docs/CURRENT_STATE.md`
- `docs/HANDOFF_NEXT_CHAT.md`
- `docs/STATE_JOURNAL.md`

La reconciliación documental tiene sus propios commits y, por tanto, su propio SHA final. **No usar los 22/22 del SHA de código como evidencia del SHA documental.** Esperar el HEAD final de PR y verificar 22/22 check-runs completed / success sobre ese SHA exacto antes de entregar informe final.

### Límites y gates que no se negocian

- AC-6 permanece OPEN; `FX_CONTINGENCY_ENABLED=false`.
- Issue #53 permanece OPEN/P0.
- Freeze v1.1 sigue activo.
- Neon `main` permanece en 0025; no se accedió ni se modificó.
- `PRODUCTION: NOT READY`.
- No merge/auto-merge, no producción, no datos reales, no secretos, no cambios manuales Cloudflare.

### Próximo paso único

El SHA documental padre `3cf583d8a156503f88c0468e119934bc8c6202f9` se verificó 22/22 completed / success. Este commit es la reconciliación documental final: consultar el HEAD vivo de PR #383, esperar todos los workflows y comprobar 22/22 sobre el SHA resultante de este commit. Si algún check falla, corregir únicamente en esta rama y revalidar el nuevo SHA. No cerrar gates ni fusionar; entregar el informe para revisión humana.


## Handoff — PR #438 BCV sync reliability (2026-12-11)

Continue only in `BTF14/Micro-app` PR #438, branch `fix/bcv-applicability-guard-20261211`. Keep OPEN / Draft; no merge or auto-merge.

- Key design: preflight checks next target date after 16:00 VET; postcondition checks current Caracas operation date using `get_bcv_current_applicable_rate_for_sync`. The authoritative checkout selector remains unchanged.
- Retries are phase-isolated; postcondition read retry must not repeat the BCV fetch. PostgreSQL integration test injects a transient postcondition failure and asserts one HTTP fetch.
- Verify all CI/workflows/check-runs against the live final HEAD before handoff. At the time of this note, exact-HEAD CI is still running; do not reuse previous SHA results.
- Migration 0035 has not been applied to Neon. No production, Cloudflare, secrets, billing, data, Cron or manual deploy changes.
- Next: inspect CI failures (if any), repair narrowly, revalidate exact HEAD, reconcile docs, and request independent Google Studio IA review. Do not ask the user to run local commands.
