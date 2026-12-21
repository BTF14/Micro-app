# Estado operativo vigente — 2026-12-21 — reconciliación de integraciones y operación

**Corte:** `BTF14/Micro-app`, `main` = `f31013899c46832e8784d76db5fc221f7e638bf5`. Verificación GitHub en vivo: **15/15 check-runs completed/success** y **9/9 workflow runs completed/success** sobre este SHA. La rama documental parte exactamente de este commit.

- **Producción:** `PRODUCTION: READY` solo para operación comercial interna bajo comprobante `FISC-01`; no es factura fiscal SENIAT. SENIAT y uso público/terceros siguen `BLOCKED / NOT READY`.
- **Issue #53:** CLOSED (`completed`). **AC-6:** aprobado únicamente para alcance interno FISC-01.
- **FX:** se conserva sin cambios el estado documental del corte 2026-12-14: propietario confirmó `FX_CONTINGENCY_ENABLED="true"` en `micro-app-api`, con `FX_PIN_PEPPER` y `FX_PIN_RATE_LIMIT_PEPPER` activos. No se releen ni modifican secretos/Cloudflare.
- **BCV:** `BCV_SYNC_ENABLED="false"` permanece en Worker `micro-app-bcv-sync`; sync oficial en `.github/workflows/bcv-sync.yml`. Run #96 schedule, 2026-12-20 16:11:01Z, SUCCESS sobre `1cb79f3d`.
- **Backups:** `backup.yml` #67 schedule, 2026-12-20 12:56:33Z, SUCCESS sobre `1cb79f3d`. El run confirma backup, no restore integral ni RPO/RTO.
- **Restore:** `backup-real-restore.yml` #9 workflow_dispatch, 2026-12-14 16:30:06Z, SUCCESS sobre `1c4bcd5f`; no sustituye simulacro integral ni medición RTO.
- **Neon PostgreSQL 18 main:** migraciones `0001–0036`, **36 applied / 0 pending**; `neon-main-migrations.yml` #25 migrate SUCCESS, 2026-12-14 13:19:54Z, sobre `667845a1`. No hubo migraciones desde 0036.
- **Presupuesto:** USD $0.

## Integraciones #452–#457

Las seis PR están MERGED. HEADs finales, merge SHAs y check-runs verificados en vivo sobre el HEAD final de cada PR:

| PR | HEAD final | Merge SHA | Check-runs |
|---|---|---|---:|
| #452 | `c97f6a31063b6da4c2ed3e94c3cde9e88b97410f` | `b646d0d5452de97dceb939b8ac37a0f7cd8707c1` | 15/15 SUCCESS |
| #453 | `57163edbc55275286ab28ad61960dfcf6fa18943` | `a76d931697abc12954f60375b27763fc2f3e200d` | 17/17 SUCCESS |
| #454 | `c8196aebc7e6a67d64be2c7a8398b4ca32f60994` | `1cb79f3d6847b72c55ccdb3f3bc7cd3ee06d4afb` | 17/17 SUCCESS |
| #456 | `7556462df69507b6247a8483f4091e65f162a245` | `a55279b22af977612055ffde169124c3e482aa82` | 15/15 SUCCESS |
| #455 | `c75f18542fa80758984606db725610363b9c6e33` | `89342d75b7849db5f25cfcdcc0c21ae51a49f72c` | 17/17 SUCCESS |
| #457 | `7e79d9e5e8d6f941e9826f6613f4f61546e7bec7` | `f31013899c46832e8784d76db5fc221f7e638bf5` | 17/17 SUCCESS |

- #452: invitaciones pasan por `apiRequest`; reportes conservan filtros de sucursal/turnos y estado de selección.
- #453: conteos físicos CSV protegidos por snapshot firmado; replay/idempotencia se resuelve antes de catálogo/snapshot; conteos obsoletos se rechazan.
- #454: endurecimiento de precios positivos en catálogo/CSV/POS, validación de inventario/FX y comparación en tiempo constante de tokens bootstrap.
- #456: fechas de integración BCV dinámicas para evitar fixtures dependientes del calendario.
- #455: corrección del predicado SQL de paginación keyset de búsquedas recientes, incluido desempate por id.
- #457: decodificación base64url estricta y round-trip canónico de las firmas de snapshot.

## Workflows operativos verificados

| Workflow | Run | Evento / fecha UTC | SHA | Resultado |
|---|---:|---|---|---|
| `bcv-sync.yml` | #96 | schedule · 2026-12-20 16:11:01Z | `1cb79f3d6847b72c55ccdb3f3bc7cd3ee06d4afb` | SUCCESS |
| `backup.yml` | #67 | schedule · 2026-12-20 12:56:33Z | `1cb79f3d6847b72c55ccdb3f3bc7cd3ee06d4afb` | SUCCESS |
| `backup-real-restore.yml` | #9 | workflow_dispatch · 2026-12-14 16:30:06Z | `1c4bcd5f68e1f83afe836e6afacddb3479f29137` | SUCCESS |
| `neon-main-migrations.yml` | #25 | workflow_dispatch · 2026-12-14 13:19:54Z | `667845a192b1f6485fde533624c77d9c5f3317bd` | SUCCESS · 36/0 |

## PR abierta y próximos pasos

- Única PR abierta: #450, Dependabot devDeps; HEAD `6f2160d3a129c6fba3bb84d1b7b8e0d6b32ac5ad`, base `1c4bcd5f68e1f83afe836e6afacddb3479f29137`. Revisar y actualizarla contra main vigente antes de decidir.
1. Vigilar BCV y backups automáticos sobre el nuevo `main` `f31013899c46832e8784d76db5fc221f7e638bf5`, incluyendo ACK de alertas.
2. Ejecutar simulacro de restore efímero con smoke API/UI y medir RTO aproximado; nunca restaurar sobre Neon main. RPO/RTO integrales siguen sin medirse.
3. Revisar y actualizar #450; mantenerla separada y verificar sus dependencias/checks exactos.
4. Priorizar backlog menor y backlog v1.2 en workstreams separados, dentro de USD $0.

Esta reconciliación es documental. No modifica aplicación, SQL/migraciones, workflows, Neon, secretos, Cloudflare ni infraestructura.
---

## Snapshot histórico supersedido — corte 2026-12-01 — `main` `bcb562e6f1605ee280b5ce1fc6823cac82b2ddfb`

El estado y los gates de este snapshot fueron supersedidos por el addendum vigente del 2026-12-12; se conserva solo como registro histórico.

## Snapshot histórico — corte 2026-12-01 (supersedido por el corte 2026-12-12) — main `bcb562e6f1605ee280b5ce1fc6823cac82b2ddfb`

**Estado:** **`PRODUCTION: READY` exclusivamente para operación comercial interna bajo el comprobante `FISC-01`**. No es factura fiscal ni autorización de facturación SENIAT. El propietario cerró **Issue #53** como `completed` y aprobó explícitamente GO el 2026-12-01. Presupuesto total: **USD $0**.

**Evidencia integrada:** PR #402/#403 (Reportes y exportaciones CSV); PR #429 (PWA instalable, cache solo del shell estático, `/api/*` y `/auth/*` Network-Only, impresión de FISC-01 y footer limpio); invitaciones seguras `PendingInvitations` y controles de platform admin (#427); vista condicional **Plataforma** (10 vistas cuando accede platform admin; 9 para los demás perfiles); migraciones `0001–0034` aplicadas en Neon `main`, `neon-main-migrations.yml` Run #21 (**34 applied / 0 pending**, assertions `0019–0034`); Vite `^8.3.8` y `ws@8.23.1`.

**Operación verificada:** Android WebAPK instalada y probada; Google OAuth same-origin con Brave Shields; escáner móvil; E2E CI; tasa BCV oficial en estado `current` en vivo; `bcv-sync.yml` Runs #26–#31 SUCCESS. Backups fail-closed `backup.yml` #42–#46 SUCCESS y restore aislado `backup-real-restore.yml` #7 SUCCESS (3451 ms sobre PostgreSQL 18 efímero; no equivale a simulacro de caída total). El propietario confirmó recepción en tiempo real de correos de fallo de GitHub Actions y alertas de seguridad del repositorio.

**Gates que permanecen congelados:** `AC-6 OPEN`; `FX_CONTINGENCY_ENABLED=false` (contingencia manual deshabilitada y bloqueada hasta revisión legal/contable); `BCV_SYNC_ENABLED=false` en Cloudflare Worker `micro-app-bcv-sync` (la sincronización oficial corre exclusivamente en `.github/workflows/bcv-sync.yml`). FISC-01 sigue siendo control interno, no factura fiscal SENIAT. Capacidades fuera de alcance o bloqueadas por AC-6 no quedan habilitadas por este GO. Mantener presupuesto **$0**.

---

## Próximos pasos post-lanzamiento
1. Monitoreo rutinario de BCV, backups/restore, CI, correo de alertas y operación FISC-01.
2. Rotación opcional de credenciales hacia GitHub Environment secrets, mediante cambio separado y autorizado; no es gate pendiente para el alcance aprobado.
3. Priorizar capacidades v1.2: devoluciones/reversos, transferencias/proveedores, accesibilidad formal y fixture raw BCV/calendario SUDEBAN.
4. Mantener AC-6 OPEN; no activar contingencia manual ni facturación SENIAT hasta revisión legal/contable documentada.

## Snapshot histórico supersedido — corte post-PR #417 — 2026-11-25
El contenido histórico que sigue se conserva como registro, no como estado vigente.

---
---



- **Repositorio/base exacta:** `BTF14/Micro-app`; `main` = `e7186ae3d86873c577ce4fc8f922c364e3298919` (merge commit de PR #417, verificado en GitHub).
- **Integración:** PR #417 MERGED. No hay PRs funcionales abiertas en el repositorio al momento de este corte; el trabajo integrado de producto/UI v1.1 está en `main`.
- **Capacidades vigentes:** nueve vistas; importador CSV; escáner móvil; cierres, Reportes y exportación CSV; `quantity_mode` y snapshots; paginación alfabética `sort=name` de 25; borrador persistente/recuperable en Ventas; migraciones versionadas `0001–0030`. Este inventario describe GitHub `main`; no implica que Neon `main` haya aplicado automáticamente todas las migraciones.
- **Siguiente paso único:** cierre independiente **Pre-prod Audit → `ve-fx-compliance-review` → AC-6 → Issue #53**. La CI verde no cierra estos gates.
- **Gates congelados e intactos:** AC-6 OPEN; AC-7 CLOSED para el alcance técnico de PR 1 (Contingencia Manual BCV); Issue #53 OPEN/P0; `BCV_SYNC_ENABLED=false`; `FX_CONTINGENCY_ENABLED=false`; freeze v1.1; **`PRODUCTION: NOT READY`**; presupuesto **`$0`**.
- **Alcance de esta sincronización:** solo documentación. No se modifican `apps/**`, `packages/**`, `functions/**`, `scripts/**`, workflows, migraciones SQL, `docs/PRODUCTION_READINESS.md` ni `docs/progress/*`.

---

# Estado vigente — Micro-PR 6 Paquete Final Visual y Manual — 2026-11-22

- **Base exacta:** `main` = `012653ed9b8d72967580aa5a6dde0ef914ff656d`.
- **Integración confirmada:** PR #403 (Micro-PR 4B) MERGED en `main` mediante `97b092ea8089207352ed6b30254464ed53d08592`; PR #405 (Micro-PR 5) MERGED en `main` mediante `012653ed9b8d72967580aa5a6dde0ef914ff656d`.
- **PR #406 (Micro-PR 6):** `https://github.com/BTF14/Micro-app/pull/406`; rama `feat/final-visual-manual-micro-pr-6-20261122`; OPEN / Draft contra `main`; sin merge ni auto-merge. Mantener todos los gates congelados e intactos.
- **Entregables:** favicon SVG corporativo; Tour Visual E2E Playwright de las nueve vistas en 390×844 y 1280×800, 18 PNG temporales y artefacto de siete días; Manual de Usuario en español; ODD task y continuidad reconciliada.
- **Límites:** USD 0; sin `apps/api/**`, SQL/migraciones, `package.json`, lockfile ni dependencias. CSP se conserva (`img-src 'self' data:`, `script-src 'self'`). No secretos, datos reales, servicios pagos, Neon, producción ni deploy.
- **Gates congelados e intactos:** AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; presupuesto USD 0.
- **Validación:** sin checkout local/terminal; no declarar tests, build, typecheck, Playwright ni validador local ejecutados. Exigir 100 % de check-runs y workflow runs reales sobre el SHA final exacto; confirmar artefacto y 18 PNG antes de declarar tour completado.
- **Siguiente paso único tras el merge:** cierre independiente `Pre-prod Audit` → `ve-fx-compliance-review` → `AC-6` → `Issue #53`. Los gates no se cierran por CI verde.

---

# Estado vigente — Micro-PR 5 Scanner móvil / Vuelto / Criterio de evidencia — 2026-11-21

- **Base verificada:** main = 97b092ea8089207352ed6b30254464ed53d08592.
- **Rama:** feat/mobile-scanner-cash-change-evidence-criterion-20261121; [PR #405 OPEN / Draft](https://github.com/BTF14/Micro-app/pull/405); sin merge ni auto-merge.
- **Alcance:** escáner compartido en Productos/Inventario/Catálogo; calculadora opcional de vuelto exacto en Ventas; copy honesto de turnos; skill de criterio basado en evidencia.
- **Restricciones:** 0 backend, 0 SQL/migraciones, 0 package/dependencias, 0 workflows; sin favicon, Tour Visual ni USER_MANUAL en esta PR.
- **Gates invariables:** AC-6 OPEN; FX_CONTINGENCY_ENABLED=false; BCV_SYNC_ENABLED=false; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; presupuesto USD 0.
- **Validación:** sin checkout local; no afirmar ejecución local. Exigir 100 % de check-runs y workflows reales sobre el SHA final exacto.
- **Siguiente paso único:** favicon.svg + Tour Visual E2E de las 9 vistas en 390×844 y 1280×800 + docs/USER_MANUAL.md; después Pre-prod Audit → ve-fx-compliance-review → AC-6 → Issue #53.

---

# Estado vigente — Micro-PR 4B UI Cierres/Reportes/CSV — 2026-11-21

- **main:** `37cab712cb2ced5c08cbf9f762a7e05c935fe422`, merge commit de PR #402.
- **PR #402 / 4A:** MERGED; backend de cierres, reportes, CSV y valoración Owner-only integrado.
- **Micro-PR 4B:** [PR #403 OPEN / Draft](https://github.com/BTF14/Micro-app/pull/403), rama `feat/reports-shift-closure-4b-ui-20261121`; UI, descarga CSV, FISC-01 y E2E. No merge ni auto-merge.
- **Alcance:** exactamente 14 archivos; sin API, SQL/migraciones, packages, workflows ni dependencias.
- **Gates invariables:** AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; PRODUCTION: NOT READY; presupuesto USD 0.
- **Validación:** sin checkout local; no declarar ejecución local. Exigir todos los checks/workflows sobre el SHA final exacto.

## Próximos pasos en orden
1. **Expansión final del escáner móvil** a Productos → Nuevo/Editar producto, Inventario y buscador de Catálogo.
2. **Pulido final:** `favicon.svg` + Tour Visual E2E de las 9 vistas en 390×844 y 1280×800 + Manual de usuario (`docs/USER_MANUAL.md`).
3. **Pre-prod Audit → `ve-fx-compliance-review` → AC-6 → Issue #53**, manteniendo gates abiertos hasta evidencia y aprobación independiente.

---

# Corte vigente — Micro-PR 4A Cierres/Reportes/CSV backend — 2026-11-21

- **Base exacta verificada:** `main` = `10d24105c49f7d5c240ef298c353b782f0cca255`, merge commit post-PR #401.
- **PR #401 — Escáner móvil 3B:** integrado en main; el SHA base contiene el merge commit de #401. Las referencias históricas que la describían como Draft están supersedidas.
- **Micro-PR 4A:** rama `feat/reports-shift-closure-4a-20261121`, **PR #402 OPEN / Draft** (https://github.com/BTF14/Micro-app/pull/402); backend de lista de turnos, resumen de cierre, reportes y CSV; RBAC Owner-only para valoración. Sin merge ni auto-merge.
- **Alcance previsto:** exactamente 11 archivos autorizados. Sin migraciones, grants, `apps/web/**`, `packages/**`, workflows, dependencias ni `package.json`.
- **Diseño:** `register_shifts` sigue siendo una sesión `opened_at` → `closed_at`, sin corte automático a medianoche. Reportes Caracas usan intervalos semiabiertos UTC-4; `completed_at` selecciona ventas completadas; montos/snapshots FX son históricos y exactos.
- **Siguiente:** Micro-PR 4B UI Cierres/Reportes/CSV + leyenda FISC-01 + E2E → Tour Visual + `favicon.svg` + `docs/USER_MANUAL.md` → gates finales.
- **Gates intactos:** AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; **PRODUCTION: NOT READY**; USD 0.
- **Validación:** sin checkout local; no declarar ejecución local de verify/Vitest/PG18/validador. Requerir 100 % de checks/workflows en SHA final exacto.

---

# Corte vigente — Micro-PR 3B Escáner móvil — 2026-11-21

- **Base exacta verificada:** `main` = `9ffe177f077ecb7bc40f47f03b5269658eb66cc4`; GitHub compare: `identical`.
- **PR #398 — Importador CSV 7D:** MERGED en `04a6c325f87d0a854ffccc0a962704c7cf11b878`; Paso 7 integrado.
- **PR #399 — Micro-PR 3A:** MERGED en `841145efb7da16e61e742bf331eda5ad04adb3b6`; SDD, ODD y helpers puros del escáner.
- **PR #400 — Hotfix BCV fin de semana:** MERGED en `9ffe177f077ecb7bc40f47f03b5269658eb66cc4`; crons vespertinos/fin de semana, captura de tasa futura lunes y fixtures fuera de ventana 0027. El cuerpo histórico Draft está supersedido por el estado real.
- **Micro-PR 3B:** visor de cámara local, `camera=(self)`, integración QuickProductLookup en Consultar precio y Ventas, tests jsdom y E2E móvil 390×844 contra API/PostgreSQL 18. Rama `feat/mobile-barcode-scanner-3b-20261121`; **PR #401 OPEN / Draft**, sin merge/auto-merge: https://github.com/BTF14/Micro-app/pull/401.
- **Privacidad:** frames/video permanecen en el dispositivo; solo el texto normalizado se entrega a la búsqueda existente. Sin automatizar selección, carrito, venta ni checkout.
- **Alcance:** exactamente once archivos; sin SQL/migraciones, API/backend, packages, workflows, package.json ni nuevas dependencias.
- **Gates intactos:** AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; **PRODUCTION: NOT READY**; USD 0.
- **Validación:** implementación SHA `e1b4a739a3fa7d11d77b33c3cb9bdc852c94ab22`: 17/17 check-runs y 13/13 workflows GitHub Actions exitosos. La reconciliación documental final debe validarse otra vez sobre el HEAD vivo de PR #401. Sin ejecución local declarada.
- **Siguiente:** PR 4 — Cierres/Reportes/Exportación CSV → Tour Visual E2E (9 vistas, 390×844 y 1280×800) → Pre-prod Audit → `ve-fx-compliance-review` → AC-6 → Issue #53.

---

# Corte vigente — Paso 7D UI CSV + E2E — 2026-11-20

- **Base exacta verificada:** `main` = `f1aeea6d71cfe674ba2c7e879fe3cf0653f6c28a`, merge commit de PR #397.
- **7A:** PR #393 MERGED, `e0801e29e093a17bcc9e4c7116e8081a8d12c41b`.
- **7B:** PR #396, `03d872bdba0c70bb1cf52cba75e5193d662d48c1`; migración aditiva 0029 y Neon `main` reportado migrado por el propietario. Esta ejecución no accedió a Neon.
- **7C:** PR #397 MERGED, `f1aeea6d71cfe674ba2c7e879fe3cf0653f6c28a`; endpoints preview/apply e idempotencia.
- **7D:** PR #398 OPEN / Draft, rama `feat/csv-importer-7d-ui-e2e-closure-20261120`;  UI, validación UTF-8/256 KiB, preview/detalle, clave idempotente, tests jsdom y E2E PostgreSQL 18. SHA final tras commit; no afirmar merge.
- **Estado Paso 7:** implementación 7A–7D preparada; cierre formal condicionado a CI exact-SHA, revisión, merge autorizado y verificación post-merge.
- **Siguiente roadmap:** **PR 3 — Scanner móvil / Carril B2** tras integrar 7D; luego PR 4 — Cierres/Reportes/Exportación.
- **Tour Visual E2E ($0):** se conserva como auditoría integral posterior a CSV 7D, PR 3 y PR 4, antes de Pre-prod Audit; nueve secciones, 390×844 y 1280×800, screenshots temporales y revisión visual.
- **Gates intactos:** AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 OPEN/P0; freeze v1.1; **PRODUCTION: NOT READY**; presupuesto objetivo USD 0.
- **Entorno:** sin checkout local/terminal; no se afirma ejecución local de tests, build, typecheck, Playwright ni `python3 tools/validate-agent-docs.py`. Exigir 100 % de check-runs/workflows reales en el SHA final exacto. Sin Neon, deploy, secretos, DNS ni cambios de infraestructura.

---

# Corte vigente — post-PR #394 + roadmap CSV 7B y Tour Visual E2E — 2026-11-20

- **main verificado:** `e87385141943195e1d884f31233f84a87eae8dac` (merge commit de PR #394); GitHub confirmó que la rama `main` apunta a este mismo SHA.
- **PR #392 — MERGED** (`019997f797c0e7357f05a11d3d8043899f8d5244`): cierre del Paso 6 / Micro-PR 6B, cobertura de `GET /sales/:saleId` y sincronización documental.
- **PR #393 — MERGED** (`e0801e29e093a17bcc9e4c7116e8081a8d12c41b`): Paso 7 / Micro-PR 7A; SDD CSV reconciliado, ODD `odd/tasks/catalog-csv-importer.md`, parser puro `catalog-csv.ts` y 31 unit tests.
- **PR #394 — MERGED** (`e87385141943195e1d884f31233f84a87eae8dac`): hotfix UI de `FxContingencyPanel`; lectura de contrato BCV 0027 (`status`, `effective_date`, `rate`), copy comercial sin exponer `AC-6` ni permisos internos, y alineación/tamaño del checkbox.
- **Neon main:** migración 0028 reportada por el propietario. Esta tarea no accede ni escribe Neon.
- **Gates globales intactos:** `AC-6 OPEN`; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false`; Issue #53 `OPEN/P0`; freeze v1.1; **PRODUCTION: NOT READY**; presupuesto objetivo USD 0.
- **Siguiente trabajo:** Paso 7B — migración aditiva 0029 para importaciones CSV. Después 7C, 7D, PR 3 Scanner/Carril B2, PR 4 Cierres/Reportes/Exportación y Tour Visual E2E preproducción.
- **Alcance de esta actualización:** solo `docs/CURRENT_STATE.md`, `docs/HANDOFF_NEXT_CHAT.md` y `docs/PROJECT_PLAN.md`; no modificar código, migraciones, workflows, SDD, ODD, infraestructura ni gates.
- **Validación local:** no hay checkout local/terminal en esta ejecución; no se afirma ejecución de `python3 tools/validate-agent-docs.py`. Validar los checks reales de GitHub Actions sobre el SHA documental final exacto.

---

# Corte vigente — Cierre Paso 6 Hardening B1 + 0027 — 2026-11-20

- **Base main verificada:** c2fa2fe453af0c3dbb7dd95e8b79a59eed828234, posterior a PR #390 (0028), PR #391 (Hardening 6A), PR #385 y PR #386; 0 PRs antiguas pendientes en esta base.
- **Neon main:** el propietario confirmó migración a 0028; el propietario verificó HTTP 200 en /health y /api/exchange-rates/latest. Esta ejecución no accedió ni modificó Neon.
- **Paso 5 — Carril B1 / 0028:** CERRADO Y MIGRADO. PR #390 MERGED.
- **Paso 6 — Hardening B1 + 0027: CERRADO** entre PR #391 (6A, MERGED) y esta PR #392 (6B, OPEN / Draft), desbloqueando el Paso 7. PR #392 permanece Draft, sin merge ni auto-merge, hasta completar CI exact-SHA y revisión humana.
- **Siguiente paso:** Paso 7 — PR 2: Importador CSV, una vez integrada la PR #392.
- **Gates globales invariables:** AC-6 OPEN; FX_CONTINGENCY_ENABLED=false; Issue #53 OPEN/P0; freeze v1.1; BCV_SYNC_ENABLED=false; PRODUCTION: NOT READY; presupuesto objetivo USD 0.
- **Límites:** seis archivos autorizados; sin código productivo, migraciones, Neon, secretos, DNS, Cloudflare, despliegues ni cambios de gates. No se afirman pruebas locales.

---

# Corte vigente — Paso 5 Carril B1 / PR #390 — 2026-11-20

- **GitHub main verificado:** `5b9bbec69b7fcd006dcbfa9dd4a9a7bd1ac80061`, post-merge PR #388 y #389.
- **PR #388:** MERGED; el inventory-accounting-review, modelo Python, pruebas de mutación y harness PostgreSQL 18 quedaron integrados.
- **PR #389:** MERGED; pruebas históricas de sincronización BCV con reloj determinista.
- **PR #390:** https://github.com/BTF14/Micro-app/pull/390; rama `feat/carril-b1-quantity-mode-snapshots-20261120`; OPEN / Draft, sin merge ni auto-merge. Consultar siempre su HEAD exacto en GitHub; no heredar checks de SHA anterior.
- **Migración B1:** `0028_carril_b1_quantity_mode_and_sale_snapshots.sql` + assertions, aditivas; no se modificaron 0001–0027. Backfill conservador a fractional para unidades métricas/granel, mínimos, saldos, ledger, conteos, recepciones y líneas de venta fraccionarios.
- **Defensas SQL:** snapshots de unidad/modo verificados contra producto al insertar; guards de cantidades enteras en `inventory_count_lines` y `inventory_receipt_lines`; cambio fractional→integer bloqueado con saldo fraccionario o conteo fraccionario pendiente; runtime solo recibe UPDATE de la columna `quantity_mode`.
- **API/POS:** modo expuesto en catálogo/inventario; POST/PATCH de productos; checkout, conteos y recepciones validan integer/fractional; GET de detalle de venta devuelve snapshots sin costes; frontend usa etiquetas, autocompletado de unidades métricas, pasos y teclado según modo.
- **QA:** modelo Python y SQL TEMP incorporan mutantes de 0.500, 1.250, snapshot falso, cambio de unidad y transición con saldo fraccionario; se añadieron tests de integración PostgreSQL 18 para checkout/conteos/recepciones/cambio de modo y snapshots históricos. Ejecución CI exact-SHA pendiente.
- **Neon main:** el estado de partida aportado por el propietario es 0027; no se consultó ni modificó Neon en esta ejecución.
- **Entorno:** no hay checkout local ni instancia PostgreSQL local disponible. No se afirma ejecución local de `validate-agent-docs.py`, unittest, pruebas de app, typecheck o build.
- **PR #385/#386:** permanecen OPEN y fuera de alcance; no modificadas.
- **Gates globales:** AC-6 OPEN; FX_CONTINGENCY_ENABLED=false; Issue #53 OPEN/P0; freeze v1.1; Worker BCV_SYNC_ENABLED=false; PRODUCTION: NOT READY; presupuesto objetivo USD 0.

Los cortes inferiores son snapshots históricos. Prevalecen este corte y los datos vivos de GitHub/Neon para sus respectivos dominios.

---

# Corte vigente — Nivel 1 cerrado/reconciliado; Paso 3B desbloqueado (2026-11-18)

- **Main exacto auditado:** 25dbf6e40a99e011c951ab55338de6d4b98332ad (post-merge PR #381). PR documental [#382](https://github.com/BTF14/Micro-app/pull/382) permanece OPEN/Draft, sin merge ni auto-merge.
- **Nivel 1: CERRADO / RECONCILIADO para desbloquear Paso 3B (0027).** Main protegido (protected=true) con seis checks requeridos; 403 del endpoint detallado es permiso insuficiente del token de integración, no ausencia de protección.
- **Backup/DR:** backup diario cifrado [#44342447079](https://github.com/BTF14/Micro-app/actions/runs/44342447079) SUCCESS; restore real cifrado de hoy [#44366607906](https://github.com/BTF14/Micro-app/actions/runs/44366607906) SUCCESS, perfil 0025/25 migraciones/29 tablas, 1.996ms ventana técnica y freshness proxy 7.706s. Smoke sintético [ #44371526287](https://github.com/BTF14/Micro-app/actions/runs/44371526287) SUCCESS, perfil 0026/26 migraciones/34 objetos, fixture poblada 0025/0026, manifiestos source/restored iguales, round-trip 5s y DR drill 5.098s.
- **Alertas:** canary [#44366308621](https://github.com/BTF14/Micro-app/actions/runs/44366308621) falló de forma controlada; propietario confirma correo recibido con captura y ACK explícito.
- **CORS/bundle:** [bundle #44367872780](https://github.com/BTF14/Micro-app/actions/runs/44367872780) y [CORS #44367813536](https://github.com/BTF14/Micro-app/actions/runs/44367813536) SUCCESS hoy sobre main exacto; Pages usa /api, CORS permite origen Pages y no emite ACAO para attacker.example.
- **Coste:** propietario confirma cuentas GitHub, Cloudflare y Neon Free ($0), sin tarjeta, R2 ni billing activo. La IA no inspeccionó paneles privados de billing/consumo vía API.
- **GHSA-fc5q-39xc-vjpf:** picomatch@4.0.7 HIGH en tooling dev/build (vite/tinyglobby/fdir/vitest), patched versions <0.0.0; no forma parte del runtime Worker ni bundle Pages. Monitoreado por daily dependency watch; no bloquea 0027. Remediar al existir versión compatible.
- **Neon:** main sigue intencionalmente en 0025. Restore real post-0026 se hará cuando el propietario autorice migrar 0026+0027 a Neon.
- **Paso 3B:** DESBLOQUEADO para implementación aditiva 0027, en rama separada desde main; esta actualización no implementa 0027 ni modifica SQL.
- **Gates globales intactos:** AC-6 ABIERTO y FX_CONTINGENCY_ENABLED apagado/no configurado; freeze v1.1; Issue #53 OPEN/P0; RPO/RTO operativos completos no certificados; **PRODUCTION: NOT READY**.
- **Límites:** no se tocó apps/**, migraciones SQL, Neon, secretos, Cloudflare manual, datos reales, billing ni despliegue. AGENTS.md sigue intacto.

---

---


# Corte vigente — post-merge PR #377 y roadmap BCV no hábil (2026-11-17)

- **Main exacto vigente:** `89a478c0315fa9d3b51062858198d357b0738084` (merge de PR #379). PR #377 fue mergeada en `25e37dc5dcfb18349a6b7f384d109e493a581c3d`; PR #379 (`fix/sales-panel-test-deterministic-clock`) fue mergeada en `89a478c0315fa9d3b51062858198d357b0738084`.
- **PR #377 / Contingencia Manual BCV:** mergeada técnicamente; 16/16 check-runs y 11/11 workflow runs SUCCESS en el merge SHA. **AC-7 CERRADO** para su alcance. **AC-6 ABIERTO**; contingencia manual apagada/no configurada y sin autorización de activación comercial. El merge no equivale a validación fiscal ni a GO de producción.
- **Freeze v1.1:** vigente. Issue #53 OPEN/P0; **PRODUCTION: NOT READY**.
- **Decisión nueva del propietario (2026-11-17):** preparar spec aditiva 0027 para permitir ventas en fines de semana/feriados usando la fecha efectiva futura publicada por BCV, sin calendario SUDEBAN anual manual. Prioridad: tasa válida de hoy; si no existe, futura más próxima dentro de 5 días solo bajo condiciones diferenciadas de sábado/domingo y feriado entre semana, con sync saludable / sync exitoso del día respectivamente. Si no se demuestra, 409 BCV_RATE_NOT_CURRENT. Conservar operation_date y effective_date por separado. Detalle vinculante: ADR docs/decisions/ADR-20261117-bcv-nonbusiness-day-effective-date.md.
- **Paso 1 actual:** [PR #378](https://github.com/BTF14/Micro-app/pull/378) OPEN/Draft, rama `docs/reconcile-state-and-skill-registry`, actualizada para incluir `main` `89a478c0315fa9d3b51062858198d357b0738084`; verificar HEAD exacto y checks vivos. Sin cambios de app ni SQL.
- **Orden vigente:** Paso 1 Docs/Tooling → Carril A (0 SQL) + spec 0027 → cierre/reconciliación Nivel 1 + 0027 antes de Carril B1 (0028+) → inventory-accounting-review → B1 → Hardening → PR2 CSV → PR3 Scanner/B2 → PR4 cierres/reportes → AC-6/ve-fx-compliance-review + pre-prod.
- **Nivel 1:** sigue siendo gate obligatorio. No dar por cerrados RPO/RTO medidos, entrega/ACK de alertas, coste total USD 0 ni restore poblado/GO-NO-GO sin evidencia específica. Ver SECURITY_ROADMAP.md.
- No se modificaron apps/**, workflows, SQL/migraciones, Neon, Cloudflare, secretos, datos reales, billing ni producción.

---

> **HISTORIAL SUPERSEDIDO:** los snapshots anteriores se conservan como evidencia histórica. Prevalece este corte y el estado vivo de GitHub.

---

# Corte vigente — PR 1 Contingencia Manual BCV — AC-7 cerrado (2026-11-17)

- **Main/base exacta:** `04d3679189edaab17221f1e8cd425cc68fa53155` (base de PR #377).
- **PR 1:** [#377](https://github.com/BTF14/Micro-app/pull/377), OPEN / Draft deliberado; rama `feat/fx-contingency-pr1-20261117`; hardening de código en SHA `08bb9353fad340cc26ada74b82d34dc0f789bffd`; consultar GitHub para el HEAD documental vivo.
- **Hardening final AC-7:** sin SELECT directo runtime sobre `fx_user_pin_credentials`; lectura solo mediante `lock_fx_user_pin_credential()` SECURITY DEFINER; validación IP estricta compartida; auditoría PIN sin evento duplicado.
- **Verificación exacta del código:** **21/21 check-runs SUCCESS** en `08bb9353fad340cc26ada74b82d34dc0f789bffd`, sin pendientes ni fallidos. El cierre documental posterior requiere y recibe su propia verificación exact-HEAD; no se heredan checks entre SHAs. CI [#44190827905](https://github.com/BTF14/Micro-app/actions/runs/44190827905), migration runner [#44190827919](https://github.com/BTF14/Micro-app/actions/runs/44190827919), migration validation [#44190827775](https://github.com/BTF14/Micro-app/actions/runs/44190827775), Playwright E2E [#44190827978](https://github.com/BTF14/Micro-app/actions/runs/44190827978), backup/restore [#44190827917](https://github.com/BTF14/Micro-app/actions/runs/44190827917).
- **AC-7: CERRADO** para el alcance técnico de PR 1: revisión independiente completada sobre el HEAD previo, correcciones de endurecimiento aplicadas y revalidación integral exact-SHA satisfactoria. Evidencia y detalle en `odd/tasks/fx-contingency-management.md`.
- **AC-6: ABIERTO e intacto:** pendiente validación escrita del asesor contable/legal sobre el comprobante. `FX_CONTINGENCY_ENABLED` permanece ausente/false; contingencia comercial apagada. No añadir secretos ni configuración productiva.
- **Estado de entrega:** PR #377 permanece OPEN / Draft; no merge ni auto-merge. A la espera de autorización final del propietario para sacar Draft y fusionar. No se tocó `main`, Neon, Cloudflare manual, datos reales ni secretos.
- Se conserva el alcance exclusivo PR 1; Carril A, Carril B1 y Hardening transversal no se mezclaron. Issue #53 permanece OPEN y `PRODUCTION: NOT READY`.

---

> **SNAPSHOT HISTÓRICO SUPERSEDIDO:** los cortes inferiores describen estados anteriores de main, PRs y BCV. Prevalece este encabezado y la referencia viva de GitHub.

---

# Corte vigente — reconciliación posterior a PR #375 (2026-11-17)

- **Main exacto:** `d6760bf3da0e0c080c2f4ead3d518ce4e30bc589`; PR #374 y #375 MERGED.
- **Productor BCV temporal:** `.github/workflows/bcv-sync.yml`, Node 24.22.2, TLS estricto, Sectigo DV R36 pineada y credencial dedicada `DATABASE_URL_BCV_SYNC`. Worker `micro-app-bcv-sync`: triggers conservados, pausado con `BCV_SYNC_ENABLED=false`.
- **Primera ejecución:** [BCV Node TLS sync #1](https://github.com/BTF14/Micro-app/actions/runs/43977544849), SUCCESS, `outcome=inserted`; observación propietaria 23:17:15Z: `effectiveDate=2026-11-17`, `status=scheduled`. No consta aún transición a `current`, estabilidad posterior ni ejecución automática puntual.
- **Roadmap oficial v1.1:** PR1 Contingencia Manual BCV; PR2 Importador CSV; PR3 Escáner móvil; PR4 Cierre/reportes/exportación CSV. AC-6 legal/contable y AC-7 seguridad son gates previos. Freeze comercial activo.
- **Estado:** Issue #53 OPEN/P0; PRODUCTION: NOT READY; no GO/NO-GO.
- **Siguiente control read-only:** transición a `current` desde 00:00 VET 2026-11-17; próxima ejecución schedule Node; inactividad inocua continuada del Worker pausado.



---

> **SNAPSHOT HISTÓRICO SUPERSEDIDO — 2026-11-17.** Prevalece el corte vigente de este encabezado; las menciones inferiores a Worker Cloudflare activo, primera tasa BCV pendiente, Neon WebSocket pendiente o PR #287 pendiente son archivo histórico.

---

# Corte vigente — cierre de Fase 1 BCV (2026-11-16)

- **Main:** `98e249778a52e9306a193e838edea4503e0343e6` (merge de PR #374).
- **PR #374:** MERGED; HEAD de implementación `c38a77b9aef4a390f45417cb660c5e8cf44b448c`.
- **Check-runs post-merge:** 16/16 SUCCESS sobre el SHA exacto `98e249778a52e9306a193e838edea4503e0343e6`; incluye Workers Builds `micro-app-bcv-sync`, Cloudflare Pages, `micro-app-api`, validación ODD y regeneración del progreso.
- **Primera ejecución real:** [BCV Node TLS sync #1](https://github.com/BTF14/Micro-app/actions/runs/43977544849), run #1, `workflow_dispatch`, `force_sync=false`, completed / success. Certificado Sectigo DV R36 validado; Node 24.22.2 + `@neondatabase/serverless`; salida `BCV_NODE_SYNC_COMPLETED`, `outcome: inserted`.
- **Persistencia/API:** el propietario observó en vivo a 2026-11-16T23:17:15Z history HTTP 200, fuente `BCV_OFFICIAL_HTML_V1`, `effectiveDate: 2026-11-17`, `fetchedAt: 2026-11-16T23:14:50.014Z`, `status: scheduled`, y panel de sync exitoso. Latest HTTP 503 `BCV_RATE_UNAVAILABLE` antes de medianoche VET es fail-closed esperado. La respuesta API/panel es evidencia aportada por el propietario; GitHub run/log evidencia la ejecución y outcome.
- **Fase 1:** implementación, despliegue de configuración pausada y primer transporte Neon productivo completados. ODD `bcv-node-tls-producer-migration-20261116.md` cerrado AC-1..AC-11.
- **Pendiente operativo:** observar transición a `current` desde 2026-11-17 00:00 VET, la próxima ejecución programada automática en `main` y la inactividad inocua continuada del Worker Cloudflare pausado.
- **Fase 2:** comenzar AC-6 legal/contable y AC-7 seguridad para Contingencia Manual BCV, Prioridad #1, conforme al ADR v1.1. No comenzar implementación hasta cerrar esos gates.
- **Issue #53:** permanece `OPEN/P0`. **PRODUCTION: NOT READY**. Freeze comercial no se levanta por este cierre.
- **Límites:** no se modificaron `apps/**`, `.github/**`, SQL/migraciones, Neon, Cloudflare, secretos ni datos reales en esta tarea documental.

---

# Actualización BCV — 2026-11-16 — PR de remediación TLS

- `main` verificado al inicio: `e375e2d4bffb2f6cb083c0d37f0d47a4c87bab0f`. Rama de trabajo: `fix/bcv-github-actions-node-tls-20261116`.
- Fase 1 traslada temporalmente la ingestión desde Cloudflare Worker a `.github/workflows/bcv-sync.yml` en Node 24.22.2, con certificado Sectigo DV R36 pineado, `NODE_EXTRA_CA_CERTS` limitado al paso runner y validación TLS normal.
- `apps/api/wrangler.bcv.toml`: `BCV_SYNC_ENABLED=false`; se conservan los triggers por reversibilidad. Workers Builds debe demostrar despliegue de esta configuración; el merge por sí solo no acredita el despliegue.
- El preflight utiliza exclusivamente los grants de 0022: `bcv_sync_state(singleton,last_outcome)` y `exchange_rates(id,validation_status)`; source exacto `BCV_OFFICIAL_HTML_V1`. No consulta columnas revocadas ni cambia 0021/0022.
- GitHub Actions schedule `17 11 * * MON-FRI` es best-effort; no se presupone puntualidad. `workflow_dispatch` admite `force_sync`. Tras éxito + fila válida de hoy, la ejecución normal omite sin mutar `bcv_sync_state`.
- PostgreSQL 18 con `pg` inyectado prueba la lógica/ACL; no prueba Neon WebSocket. El primer dispatch real desde main tras merge y verificación del secreto por el propietario será la prueba de transporte Neon.
- Sin cambios en Neon main, Secrets, migraciones 0021/0022 ni activación comercial. `PRODUCTION: NOT READY`; Issue #53 `OPEN/P0`. Tras la primera tasa real en Neon main, iniciar Fase 2: AC-6 + AC-7 y Contingencia Manual BCV Prioridad #1.

---


- **main verificado:** `d8ec2808a22d696a291c3454679381e5364e225a` (merge PR #372). Rama documental creada desde ese SHA exacto.
- **Alcance:** solo documentación, SDD/ADR, ODD, tablero, cierre de PR #193 y comentario Issue #53. Sin cambios de apps, workflows, SQL/migraciones, Neon, Cloudflare, secretos, datos reales, billing o deploy manual.
- **Backup:** restore cifrado #5 SUCCESS; ventana técnica aislada 1.753 ms sobre 29 tablas PostgreSQL 18.7. RTO de plataforma <=4 h (Tier $0 best-effort) aceptado; no es simulacro cronometrado de caída total. RPO diario ~24 h aceptado; segunda corrida diaria ~11:00/12:00 UTC queda como mejora futura, no tocar workflows durante freeze.
- **BCV:** connectivity strict TLS #19 SUCCESS con Node/OpenSSL, HTTP 200 y parser compatible; no prueba workerd ni persistencia. Cron 11:00 y 22:00 UTC, lunes-viernes; watchdog read-only minuto 17 de cada hora.
- **Contingencia:** AC-5 resuelto; AC-6 legal/contable y AC-7 seguridad siguen pendientes. Si BCV funciona: PR1 CSV → PR2 contingencia → PR3 escáner → PR4 reportes; si falla el lunes, contingencia prioridad #1 inmediata. Freeze no se levanta automáticamente.
- **PR #193:** Fase C preservada en `docs/sdd/PHASE_C_INTERBRANCH_TRANSFERS.md`; cierre sin merge. **Issue #53 OPEN/P0. PRODUCTION: NOT READY.**

## Próximo paso exacto — lunes 2026-11-16 (read-only)

1. Después de **11:05 UTC (07:05 VET)**: observar ejecución real del Cron BCV matutino, outcome, effective date, fila persistida y estado de sincronización; no escribir en Neon.
2. Seguir a las **22:00 UTC (18:00 VET)**: observar segundo ciclo, estabilidad y persistencia; distinguir invocation/build/HTTP connectivity de persistencia real en workerd.
3. Mantener freeze v1.1 hasta evidencia de persistencia y estabilidad real y decisión GO/NO-GO del propietario. No abrir PR comercial antes del gate.
4. Mantener Issue #53 OPEN/P0 y PRODUCTION NOT READY hasta cerrar criterios y obtener aceptación explícita.

---

## Turno 52 — Reconciliación de readiness y evidencia BCV visible (2026-11-15 UTC)

- Base exacta de esta rama documental: `main` = `f4461ea689c7283c19788724e51385537f23d217`.
- Post-merge de ese SHA: 16/16 check-runs SUCCESS y 11/11 workflow runs SUCCESS, incluyendo Cloudflare Pages, Workers Builds `micro-app-api` y `micro-app-bcv-sync`.
- Evidencia visual read-only (2026-11-15): `micro-app-bcv-sync` muestra activos `0 11 * * MON-FRI` (11:00 UTC / 07:00 VET) y `0 22 * * MON-FRI` (22:00 UTC / 18:00 VET), próximos disparos lunes 2026-11-16 a 11:00 y 22:00 UTC. Se ven APP_ENV production, BCV_SYNC_ENABLED true, secret DATABASE_URL_BCV_SYNC configurado sin leer su valor y Observability Logs activos.
- GET `/api/api/exchange-rates/latest` devolvió 503 el domingo 2026-11-15, antes de la primera ventana hábil; no prueba una ejecución ni persistencia.
- Confirmaciones owner-confirmed no volver a pedir: smoke autenticado con Brave Shields ACTIVADO, OAuth same-origin /api, sesión persistente móvil/escritorio, lectura de Neon main y logout 401; URI legacy workers.dev retirada; presupuesto $0 / Workers Free sin método de pago; alertas de GitHub Workflows por correo y seguimiento BCV por panel + logs gratuitos; RPO diario ~24 h aceptado; FISC-01 interno.
- Primera comprobación BCV read-only: lunes 2026-11-16 después de 11:05 UTC (07:05 VET). Verificar outcome y persistencia; si la ventana matutina no resuelve, observar también 22:00 UTC. Seguir estabilidad posterior. No mutar Neon main ni cambiar Cloudflare, secrets o código.
- PR #193 sigue OPEN/intacta, HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`; Issue #53 OPEN/P0. **PRODUCTION: NOT READY**; freeze/roadmap v1.1 siguen.
- Alcance de esta PR: solo los siete artefactos docs autorizados. Sin cambios de código, workflows, SQL/migraciones, ODD cerrados, Neon, Cloudflare manual, secretos, datos reales, billing ni deploy manual.

---

## Turno 51 — Ventana matutina BCV integrada (2026-11-15 UTC)

- Base al iniciar: `main` = `73fdb54fdccc3ce1c19a92e7907a3d0840341814`.
- PR #370 (`feat(bcv): add weekday 07:00 VET sync window`) MERGED por Squash and Merge. Merge SHA y HEAD de `main`: `6a7a5d8ecd3ff6dfc4bb462e6ff389ad05e062ac`.
- Worker aislado `micro-app-bcv-sync`: Cron `0 11 * * MON-FRI` (07:00 VET) añadido y `0 22 * * MON-FRI` (18:00 VET) conservado. No se añade reintento opcional 23:00 UTC.
- Handler reconoce solo ambas expresiones exactas mediante allowlist cerrada. Se preservan `APP_ENV === "production"`, `BCV_SYNC_ENABLED === "true"`, `DATABASE_URL_BCV_SYNC` obligatorio y ningún fallback a `DATABASE_URL`. El watchdog runtime `17 * * * *` permanece intacto.
- Tests unitarios cubren ambos horarios, ambos gates fail-closed, credencial dedicada y negativos numéricos `0 11 * * 1-5` y `0 22 * * 1-5`. La integración PostgreSQL existente cubre el handler por 22:00; no lee el array de crons Wrangler y no necesitó modificación.
- Pre-merge HEAD `56bb61906a7db941286370ef7e9b08998a9f3cca`: 10/10 workflow runs SUCCESS; CI verify 52 pasos SUCCESS incluyendo Unit tests y PostgreSQL BCV effective-date integration tests; Playwright full-stack PostgreSQL 18 y Chromium auth SUCCESS; migraciones, migration runner, Semgrep, Trivy/security, secret scan, Dependency Review, ODD validation y progress dashboard SUCCESS.
- Post-merge main SHA `6a7a5d8ecd3ff6dfc4bb462e6ff389ad05e062ac`: 9/9 workflow runs SUCCESS. Cloudflare check-runs `Cloudflare Pages`, `Workers Builds: micro-app-api` y **`Workers Builds: micro-app-bcv-sync`** terminaron SUCCESS.
- ODD task `odd/tasks/bcv-morning-cron-window.md` cerrada en la PR documental de continuidad #371.
- PR #193 sigue OPEN e intacta, HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`; Issue #53 sigue OPEN/P0.
- Límites preservados: no Neon `main`, SQL/migraciones, secretos, configuración manual Cloudflare, Issue #53 ni PR #193. No hubo deploy manual.
- `PRODUCTION: NOT READY`; roadmap v1.1 y freeze permanecen. La build exitosa no demuestra que el Cron se haya ejecutado: falta observar la primera invocación real a las 11:00 UTC del lunes 2026-11-16 y verificar persistencia/estabilidad BCV read-only.

---

## Turno 50 — ADR v1.1 y roadmap aprobado (2026-11-14 UTC)

- Base main verificada al iniciar: fac1e87d4cd9569b92cfc5fbaa41706f99b72430.
- PR documental única: #369, rama docs/adr-v11-roadmap-owner-confirmations-20261114, base main. HEAD inicial al abrir: 3831981721fb874c96442b747e32dba57b9585a3; volver a leer el HEAD vivo y validar todos los checks en ese SHA final antes de integrar.
- ADR aceptado: docs/decisions/ADR-20261114-v11-product-scope-and-roadmap.md. Fija uso PC/teléfono, terminal bancario Android independiente, comprobante interno FISC-01 y roadmap v1.1: PR1 importador CSV, PR2 escáner móvil, PR3 cierre/reportes/exportación CSV.
- Freeze comercial: no iniciar esas PR hasta observar la primera tasa BCV real persistida en Neon main el lunes 2026-11-16 a las 22:00 UTC (18:00 VET) y estabilidad posterior.
- Confirmaciones owner-confirmed: presupuesto $0 / Workers Free sin método de pago; correo de GitHub Workflows verificado por el propietario y seguimiento BCV por panel/logs gratuitos; RPO diario ~24 h aceptado; FISC-01 exclusivamente interno. RTO queda pendiente de medición/aceptación si se hace restauración formal. No volver a pedir estas confirmaciones.
- Correcciones documentales aplicadas: COMPLIANCE_REQUIREMENTS, DATABASE_SCHEMA, CONSTITUTION §4 y SAAS_ARCHITECTURE_DECISIONS. Los snapshots de 2026-10-30/11-08 quedan marcados como históricos.
- PR #193 permanece OPEN, HEAD ac57ab4f3415f82279b8a49c0befe09f8e3aec68, sin cambios por esta tarea. Issue #53 permanece OPEN/P0, sin cambios.
- PRODUCTION: NOT READY. Gates abiertos: primera tasa BCV real, estabilidad posterior, Issue #53 y aprobación final de lanzamiento.
- Alcance de PR #369: solo docs/** y odd/**. Sin código, scripts, workflows, migraciones, Neon, secretos, datos reales, configuración de Cloudflare, billing ni despliegues manuales.

---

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

## Turno 48 — P1 validado en CI; PR #367 pendiente de cierre (2026-11-14 UTC)

**`main` actual verificada:** `366334ae75c966e4fada13afed964a7f4b557954`.

### PR #366 — cierre previo confirmado
- PR #366 MERGED; HEAD exacto `b078a02608b807a2ecdd0b59e95d8017ecd2f553`: 16/16 check-runs SUCCESS y 12/12 workflow runs SUCCESS.
- Merge SHA y `main`: `366334ae75c966e4fada13afed964a7f4b557954`. Snapshot al integrar: 14/14 check-runs SUCCESS y 9/9 workflow runs SUCCESS.
- Relectura posterior del mismo SHA: 17 registros de check-run (16 SUCCESS, 1 CANCELLED) y 12 workflow runs (11 SUCCESS, 1 CANCELLED). La ejecución cancelada es una duplicación posterior de validación de base de datos; la ejecución anterior equivalente terminó SUCCESS. La lista ampliada no se presenta como totalmente verde.
- PR #193 sigue OPEN e intacta, HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`. Issue #53 sigue OPEN/P0.

### PR #367 — implementación P1 y evidencia CI
- PR #367 OPEN, rama `feat/p1-mobile-a11y-stock-log-safety-20261114`, contra `main` `366334ae75c966e4fada13afed964a7f4b557954`.
- HEAD de implementación validado: `4285d183a53ba43c4f471ca242102389c8697080`. En ese SHA exacto: **17/17 check-runs SUCCESS y 13/13 workflow runs SUCCESS**. CI `verify`: 52/52 pasos SUCCESS; ODD docs, migraciones, SAST, seguridad, secretos y dependency review SUCCESS.
- Playwright E2E: autenticación Chromium SUCCESS; el flujo full-stack real Hono + PostgreSQL 18 efímero pasó **1/1 test** en 9.6 segundos bajo el proyecto móvil 390×844.
- El test de stock insuficiente crea una condición de stock obsoleto entre dos pestañas, exige API 409 `INSUFFICIENT_STOCK`, comprueba la alerta accesible y compara el balance y el ledger antes/después del rechazo. No usa `page.route`, mocks de API ni endpoints de test en runtime.
- Las comprobaciones móviles verifican ausencia de overflow horizontal bloqueante en catálogo, recepción, POS y recibo; controles accesibles; navegación Tab/Enter en login/módulos/checkout; foco visible y restaurado del diálogo; regiones de error/estado.
- La auditoría identificó diez llamadas productivas `console.*` en tres archivos de `apps/api/src`. Todas usan eventos/códigos allowlisted y metadatos acotados; no se encontraron tokens, secretos, cookies, payloads externos ni IPs crudas. La prueba estática deny-by-default pasó dentro de CI.
- Los check-runs incluyen 17 entradas y 13 workflows, contando las ejecuciones push y pull_request del mismo SHA; todas terminaron SUCCESS. Los fallos anteriores en SHA previos a las correcciones son diagnósticos y no se reutilizan.
- Esta reconciliación documental avanza la punta de PR #367 desde el HEAD de implementación validado. El HEAD final que incluya estos documentos debe volver a pasar todos los checks antes de merge.

### Límites de producción
- La parte P1 descrita arriba está validada en CI contra infraestructura efímera. No demuestra comportamiento con datos reales ni certifica producción.
- Permanecen abiertos: primera tasa BCV real persistida en Neon `main` durante `MON-FRI 22:00 UTC`; entrega externa de alertas; aceptación humana de RPO/RTO; asesoría/aprobación legal y fiscal; cierre formal de Issue #53.
- No se modificó Neon `main`, secretos, configuración manual de proveedores ni despliegues. No se modificó PR #193 ni se cerró Issue #53.

**Estado:** PR #367 OPEN; PR #193 OPEN; Issue #53 OPEN/P0; **PRODUCTION: NOT READY**.

### Próximo control obligatorio
Verificar en vivo el HEAD actual de PR #367 después de esta actualización documental. Exigir todos los check-runs y workflow runs SUCCESS en ese SHA exacto, revisar el diff completo, reviews y threads; después hacer Squash and Merge conforme a `AGENTS.md` y verificar todos los checks post-merge en el nuevo `main`. No reutilizar resultados de SHA anteriores.

## Turno 47 — PR #366 integrada; cierre P1 verificable en preparación (2026-11-14 UTC)

**`main` actual verificada:** `366334ae75c966e4fada13afed964a7f4b557954`.

### PR #366 — cierre confirmado
- PR #366 está MERGED desde 2026-11-14 22:45:01 UTC.
- HEAD exacto de PR: `b078a02608b807a2ecdd0b59e95d8017ecd2f553`; 16/16 check-runs SUCCESS y 12/12 workflow runs SUCCESS. CI `verify`: 52/52 pasos SUCCESS; job PostgreSQL 18 full-stack: 20/20 pasos ejecutados SUCCESS; pruebas de autenticación del navegador SUCCESS.
- Merge SHA y `main`: `366334ae75c966e4fada13afed964a7f4b557954`. Snapshot registrado inmediatamente después de integrar: 14/14 check-runs SUCCESS y 9/9 workflow runs SUCCESS.
- Relectura posterior del mismo SHA mediante GitHub REST: 17 registros de check-run (16 SUCCESS, 1 CANCELLED) y 12 workflow runs (11 SUCCESS, 1 CANCELLED). El registro cancelado corresponde a una ejecución posterior duplicada de validación de base de datos; existe una ejecución anterior del mismo workflow con SUCCESS. No se contabiliza la lista ampliada como totalmente verde.
- PR #193 sigue OPEN, sin cambios: HEAD `ac57ab4f3415f82279b8a49c0befe09f8e3aec68`. Issue #53 sigue OPEN con prioridad P0.

### Nueva rama P1 — alcance y estado
- Rama aislada: `feat/p1-mobile-a11y-stock-log-safety-20261114`. El documento ODD de la tarea P1 se creó como primer cambio antes de tocar código.
- Se amplió la suite full-stack para probar el rechazo real por stock insuficiente con dos sesiones de navegador, respuesta API 409, alerta accesible y comparación antes/después del balance y ledger en PostgreSQL efímero.
- Se añadió el proyecto Playwright móvil de 390×844, comprobaciones de desbordamiento horizontal, navegación por teclado en login/módulos/checkout y manejo de foco del diálogo.
- La búsqueda de código identificó diez llamadas `console.*` en tres archivos productivos de `apps/api/src`; sus argumentos actuales son códigos/eventos allowlisted y metadatos acotados, no tokens, secretos, cookies, payloads externos ni IPs crudas. Se añadió una prueba estática deny-by-default. La ejecución CI de esta nueva cobertura está pendiente; no se declara validada todavía.
- El último commit de código verificado antes de esta reconciliación documental fue `b156f79b407cdcefa157e5e512c79a46eefbbfec`. Los commits de continuidad posteriores cambian la punta de PR #367; consultar su HEAD vivo y ejecutar/verificar CI en ese SHA exacto antes de cualquier decisión.

### Límites de producción
- La E2E ya integrada valida en CI el flujo comercial real sobre Hono y PostgreSQL 18 efímero: alta/lectura, recepción, ventas USD/VES, recibos, balance persistido, cierre de turno y rechazo por turno cerrado. No demuestra producción real.
- Los nuevos casos P1 de stock insuficiente, viewport móvil, teclado/foco y regresión de logs permanecen pendientes de CI.
- Los gates de producción que continúan abiertos: primera tasa BCV real persistida en Neon `main` durante la ventana `MON-FRI 22:00 UTC`; entrega externa de alertas; aceptación humana de RPO/RTO; asesoría y aprobación legal/fiscal; cierre formal de Issue #53.
- No se modificó Neon `main`, secretos, configuración manual de proveedores ni despliegues. No se modificó PR #193 ni se cerró Issue #53.

**Estado:** Issue #53 OPEN/P0; PR #193 OPEN; **PRODUCTION: NOT READY**.

### Próximo control obligatorio
Completar validación local/CI de la rama P1, corregir solo fallos demostrados, actualizar continuidad con resultados exactos, abrir una sola PR y revisar su diff completo, check-runs, workflow runs, reviews y threads sobre el HEAD final. No fusionar con checks pendientes/cancelados ni reutilizar resultados de un SHA anterior. Mantener los límites de producción anteriores.

## Turno 46 — PR #365 integrada y E2E comercial full-stack validada en CI (2026-11-14 UTC)

**Base `main` verificada al iniciar PR #366:** `5e80770e73d3ed65fa92083ea5f4478d0d9f71d9` (Squash and Merge de PR #365).

### PR #365 — cierre documental anterior
- PR #365 quedó integrada en `main` mediante Squash and Merge con SHA `5e80770e73d3ed65fa92083ea5f4478d0d9f71d9`.
- La verificación post-merge registrada para ese commit fue 13/13 check-runs SUCCESS y 9/9 workflow runs SUCCESS.
- PR #361 (Cron BCV `MON-FRI 22:00 UTC` y TLS CI), PR #363 (rate limiting runtime) y PR #364 (watchdog BCV read-only) ya estaban integradas. No duplicar esas implementaciones.

### PR #366 — evidencia de implementación full-stack
- PR #366, rama `test/real-fullstack-commerce-e2e-20261114`; HEAD de implementación validado: `3329562d15f40ce744de67a088400935d9d3566a`.
- En ese HEAD exacto: 16/16 check-runs SUCCESS y 12/12 workflow runs SUCCESS; CI `verify` 52/52 pasos SUCCESS.
- Job full-stack PostgreSQL 18: 20/20 pasos ejecutados SUCCESS; job Chromium authentication smoke tests SUCCESS. La suite full-stack ejecuta el frontend compilado/servido, el proxy same-origin real `/api` y `/auth`, los handlers reales de Hono y una base PostgreSQL 18 efímera.
- Migraciones canónicas 0001–0025 aplicadas y ledger completo verificado. Los logins PostgreSQL `microapp_runtime` y `microapp_bcv_sync` se usan con privilegios separados; se comprueba que runtime no puede escribir `bcv_sync_state`.
- El harness crea dos identidades sintéticas persistidas: Owner para catálogo/recepción y Cashier para caja/ventas. Ambas tienen sesión con hash real, allowlist, membresía organizacional y sucursal; la sucursal tiene almacén y caja asignados. La separación respeta el trigger SQL que exige rol organizacional `cashier` para abrir turno.
- Se prepara una tasa BCV sintética válida para la fecha local de `America/Caracas` y un `bcv_sync_state` válido mediante el rol productor dedicado; esto es fixture efímero, no una tasa real de producción.
- Chromium completa creación/lectura de producto, recepción de inventario, apertura de turno, checkout USD y VES, recibos visibles, descuento de stock comprobado mediante API/DB, cierre de turno, recarga real y rechazo HTTP 409 `OPEN_SHIFT_REQUIRED` al intentar vender con el turno cerrado; el stock permanece intacto tras el rechazo.
- No se usa `page.route`, interceptación de `/api/*`, ni respuestas HTTP simuladas. El único adaptador de transporte de base de datos está dentro del harness de test: vincula el cliente Neon de la aplicación al driver `pg` para conectar los mismos handlers Hono al PostgreSQL efímero. No cambia módulos de runtime ni añade endpoints de test.
- Las pruebas Chromium de autenticación existentes permanecen y pasan. Los checks de Cloudflare Pages y Worker son validaciones CI/preview; no hubo despliegue manual.

### Límites de lo demostrado
- Esta evidencia demuestra el flujo full-stack en CI contra PostgreSQL 18 efímero. **No demuestra** persistencia de la primera tasa BCV real en Neon `main`, entrega externa de alertas, RPO/RTO humano, ni cumplimiento legal/fiscal.
- PR #193 permanece OPEN e intacta. Issue #53 permanece OPEN/P0. **PRODUCTION: NOT READY**.
- No se accedió ni mutó Neon `main`, datos reales o secretos; no se cambió configuración manual de Cloudflare/Google Cloud ni se ejecutaron despliegues manuales.
- El HEAD `3329562d15f40ce744de67a088400935d9d3566a` es el HEAD de implementación antes de la reconciliación documental incluida en esta misma PR. El commit documental genera un nuevo HEAD: sus check-runs y workflow runs deben verificarse de nuevo en ese SHA exacto; no reutilizar CI de un SHA anterior.

### Próximo control obligatorio
Leer el diff completo de PR #366 y verificar todos los check-runs, workflow runs, reviews y threads sobre el HEAD final posterior a la reconciliación documental. Solo con todos los gates aplicables en verde procede Squash and Merge bajo la autorización de `AGENTS.md`; después verificar los checks del nuevo `main`. Mantener PR #193 e Issue #53 abiertas.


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

## Nota de continuidad — #193 y alcance

La PR #193 sigue abierta y sin cambios. Su base registrada quedó 140 commits detrás del main actual en la comparación consultada; cualquier decisión de retarget/rebase/cierre requiere instrucción separada del propietario y revisión del contenido de transferencias. Issue #53 no se modifica y permanece OPEN/P0.

## Turno 41 — Paso 2: higiene senior y readiness reconciliada (2026-11-14 UTC)

- Base de trabajo: `b469e05ec9d687f8f4fc98c3bdbf945ce7982370`; rama documental `docs/reconcile-production-readiness-20261114`. No se cambió main.
- Triage read-only: #314 HEAD `c19282f5227eaf05ee38c8672666f0731ffd5a0d`, 14/14 check-runs SUCCESS y 10/10 workflow runs SUCCESS exact-HEAD; su `.node-version` es 24.22.2 y `apps/web/package.json` fija Vitest 5.1.0 + jsdom 31.0.0. La rama está 48 commits detrás de la base solicitada; requiere actualización y revalidación exact-SHA antes de merge.
- #315 HEAD `e45eb4e16306d14a55a034fca26983ab9a4fb94`; Vite 8.3.7, Vitest 5.1.0 y Node 24.22.2 constan en sus archivos; GitHub muestra 15/15 check-runs SUCCESS exact-HEAD. La consulta de status contexts y del wrapper de workflow runs PR-triggered no devolvió entradas, pero eso no invalida los 15 check-runs observados. Está 19 commits detrás y requiere actualización/revalidación exact-SHA.
- #316 HEAD `d31ebd8f6d52c890e15779e85f517c8475a59898`; 14 check-runs exact-HEAD con 3 FAILURE: Cloudflare Pages, verify/CI y Chromium authentication smoke; los otros 11 SUCCESS. El log confirma incompatibilidad plugin-react 6.2.1 con Vite 7.3.7 (`vite/internal` no exportado). Mantener sin merge; después de integrar #315, solicitar `@dependabot rebase` y revalidar.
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


## Turno 32 — contrato de membresías Neon para runtime/BCV (2026-11-12 UTC)

- PR #337 autorizada quirúrgicamente desde main base `908a01fd891a83bfd8c2d605a37ba91fa62e3db0`; rama `fix/neon-compatible-bcv-and-runtime-role-membership-20261112`.
- Hallazgo Turno 31: PostgreSQL 18/Neon generó una arista entrante `microapp_bcv_sync <- neondb_owner` con ADMIN OPTION, INHERIT=false, SET=false. El preflight antiguo rechazaba cualquier arista y detenía 0022. No se modificó Neon main.
- Hallazgo adicional en la base: 0022 assertions y `scripts/db/restore_role_assertions_main.sql` también rechazaban toda membresía sin distinguir dirección ni database owner.
- Corrección en esta PR: outgoing siempre prohibidas; incoming solo `pg_database.datdba`, ADMIN OPTION=true, INHERIT=false, SET=false; `pg_has_role(...,'USAGE'/'SET')` bloquea capacidades efectivas del owner no-superuser. El bypass inherente de superuser se documenta para evitar falsos positivos en pruebas cuyo owner sea superuser.
- Añadido job PostgreSQL 18 aislado con dos perfiles separados: BCV ejecuta adopt-baseline + migraciones 0001–0023 + assertions 0022; main ejecuta adopt-baseline + migraciones 0001–0016 + restore_role_assertions_main. En ambos, runtime/producer se crean como propietario no-superuser CREATEROLE y se prueban los casos negativos de outgoing/incoming rogue/owner SET/INHERIT. La separación conserva los grants propios de cada perfil.
- **Estado:** PR #337 abierta (HEAD `a8e726e811e5b44b1561982be3b064059f505722`); checks exact-HEAD en ejecución; merge pendiente. No afirmar CI aprobado hasta observar SHA final.
- Sin Neon, Secrets, Cloudflare, despliegue manual, PRs #193/#314/#315/#316 ni Issue #53. Issue #53 OPEN/P0; **PRODUCTION: NOT READY**.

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

**Estado vigente — post-merge PR #330 / Turno 21 / 2026-11-12.** GitHub confirma `main` en `3a955763f5d259fbedbf4d714a048b04b9a69a8a`, commit de squash de PR #330. La base pre-merge `01a1b178e041128cfc1a98ab4955132368387523` tenía 11/11 check-runs SUCCESS; esa evidencia pertenece a la base, no al SHA de merge. Para `3a955763f5d259fbedbf4d714a048b04b9a69a8a`, el conector consultado no devuelve status contexts ni workflow runs PR-triggered; no se afirma CI post-merge ni se atribuyen checks no observados. La integración documental no certifica producción ni sustituye los gates de Issue #53.

**Censo vivo de PR abiertas (4):**
- #193 — documentación de alcance Fase B de inventario por sucursal; OPEN / Ready. HEAD ac57ab4f3415f82279b8a49c0befe09f8e3aec68; preservar intacta.
- #314 — Dependabot jsdom 26.1.0 → 31.0.0; OPEN.
- #315 — Dependabot Vite 7.3.7 → 8.3.6; OPEN.
- #316 — Dependabot @vitejs/plugin-react 5.2.0 → 6.2.1; OPEN.
Los cuatro PR tienen bases registradas anteriores al main actual; revalidar compare, checks exact-HEAD y reviews antes de integrar. No fusionar automáticamente actualizaciones major ni alterar #193.

**Gobernanza:** CLAUDE.md importa AGENTS.md; la Constitución es autoridad normativa; política PR y contrato ODD/continuidad complementan sin crear sistema paralelo. Los 11 perfiles .github/agents/*.agent.md son descripciones de roles, no evidencia de ejecución. Afirmar delegación solo cuando el runtime confirme lanzamiento. Propietario puede usar texto normal en tareas sencillas y Markdown en directivas extensas; agentes responden Markdown conciso proporcional al riesgo.

**Issue #53:** OPEN / P0. **PRODUCTION: NOT READY.** DR PR #326: restauración sintética PostgreSQL 18, 23 migraciones, RTO sintético medido **3.953 s**, dump cifrado SHA-256 y manifiestos coincidentes. No mide RPO operativo ni RTO real. CI/fixtures de permisos y aislamiento no certifican roles efectivos Neon. Pendiente: principal/grants/ownership backup/runtime, backup natural reciente y restore real, RPO/RTO operativos, entrega/ack de alertas, smoke autenticado staging, coste total USD 0 y aprobación legal/fiscal/contable.

**Restricciones:** USD 0; cero DDL/DML remoto en Neon main en este bloque; no leer/cambiar secretos; no deploy manual, Cloudflare/DNS, billing ni datos reales. La autorización permanente de merge no concede permiso Neon ni firma readiness.

**Siguiente punto:** ejecutar docs/PRODUCTION_SIGN_OFF_CHECKLIST.md con operador; mantener #53 OPEN/P0 hasta evidencia y aceptación humana.
---

**Snapshot histórico — Turno 20 / 2026-11-12 (superseded by Turno 21):** PR #326 squash-merged en `c061a888e882b96a9691d8a77c3ed9c03d59122d`. Base verificada: `0ff826673f779c53ec2dd16bbd083d8fd6f2d2e0`. PR #326 HEAD exacto `92401163501846b704626878961a22980c150224`: **19/19 check-runs y 15/15 workflow runs SUCCESS**; sin reviews ni threads. CI post-merge en el merge SHA: **13/13 check-runs y 11/11 workflow runs SUCCESS**.

**Fase 5A — simulacro DR sintético:** tarea `odd/tasks/security-dr-drill-and-smoke.md`, wrapper `scripts/dr_drill_simulation.sh`, exportación de evidencia en `scripts/test_backup_restore_schema_bcv.sh`, fixture de cierre de caja en `scripts/backup_restore_fixture_bcv.sql`. Run PostgreSQL 18: https://github.com/BTF14/Micro-app/actions/runs/43248087845. RTO sintético medido **3.953 s** (<900 s); dump cifrado SHA-256 `7dc22baa65d8fab9122135e4794c23540ea926c2f8b0506bfad63ea50fdf6a97`; manifiestos source/restore coincidentes `eefbe43d3ee45151d3fea53b1363641c49f557264ce351eb616a3b77f54cdb58`. [Artefacto de informe](https://github.com/BTF14/Micro-app/actions/runs/43247681064/artifacts/13957401778). El RPO de 0 s es solo la antigüedad del fixture sintético; **RPO operativo y RTO real no medidos**.

**Fase 5B — smoke de autenticación/autorización:** `apps/api/src/smoke-readiness.test.ts` valida health/security headers y fail-closed de login/registro por contraseña. `apps/api/src/auth.integration.test.ts` verifica login de cajero vía Google OAuth simulado después de bootstrap, identidad inválida y sesiones expiradas/revocadas; suites existentes de register-shift verifican cashier y aislamiento cross-branch. Chromium authentication smoke E2E SUCCESS. No se usaron credenciales reales ni staging.

**Issue #53 permanece OPEN/P0; PRODUCTION: NOT READY.** Pendiente: identidad/grants efectivos en Neon por operador, backup natural reciente y disponibilidad real, RPO operativo, DR real, entrega/acknowledgement de alertas, smoke autenticado en preproducción y revisión legal/fiscal/contable. No Neon `main`, datos reales, secretos, backup dispatch manual, deploy manual, DNS ni billing. Presupuesto USD 0.

PRs abiertas preservadas: #314, #315, #316 (Dependabot major) y #193 (Fase B intacta).

---

**Estado vigente — Turno 19 / 2026-11-12:** PR #323 y PR #324 squash-merged. Main actual: `9238f73462c9b2685465e33ed7081a1ff37757a8`. PR #323 se integró en `22d71ef03cce2e629137dbc2f83c48ee2c99e640`; su HEAD real fue `ddaf52a0ab8035be82440e138e4cf3fb2d8f30ce` (14/14 check-runs SUCCESS; el SHA distinto copiado en la directiva no existía). PR #324 HEAD exacto `eade8fb44f4da3eaf9807c491e3725bec88d14d4`: **19/19 check-runs y 12/12 workflow runs SUCCESS**; merge SHA `9238f73462c9b2685465e33ed7081a1ff37757a8`.

**Fase 4 — alertas de backup:** integrada tarea ODD `odd/tasks/security-backup-alerting.md`, helper `scripts/backup_failure_alert.sh`, test sintético `scripts/test_backup_failure_alert.sh` y cambios en `.github/workflows/backup.yml` / `.github/workflows/backup-workflow-contract.yml`. El workflow usa `GITHUB_TOKEN` efímero con `issues: write` + `contents: read`, step `if: failure()` y `continue-on-error: true`. En fallo, asegura label `P0: Backup Failure`, crea un issue abierto o comenta el existente; incluye Run ID, hora America/Caracas, categoría genérica y URL directa. CI contract verificó no-op en éxito, create/update y cableado estático. No se indujo fallo real ni se probó notificación humana; GitHub issue es alerta interna, no pager externo.

**Gate Issue #53 OPEN/P0 — PRODUCTION: NOT READY:**
1. Identidad efectiva del backup y 2. grants/ownership reales: código/matriz listos; verificación operator-run en Neon sigue pendiente.
3. Aislamiento tenant/sesiones: hardening de API y CI integrados; no afirmar RLS; no acceso a Neon.
4. Backup cifrado + checksum SHA-256 de readback Git y anti-tamper sintético implementados; el destino actual sigue siendo repo Git privado. Backup natural reciente/disponibilidad operativa aún requieren evidencia.
5. Runbook DR y restore PostgreSQL 18 sintético integrados; DR drill real, reconciliación de datos y RPO/RTO medidos pendientes.
6. Alerta de fallo GitHub issue implementada y probada sintéticamente; fallo real/entrega/acknowledgement pendiente.
7. Playwright smoke en CI; smoke autenticado contra staging/preproducción sigue pendiente.
8. Revisión legal/fiscal/contable final sigue pendiente.
USD 0. Sin Neon `main`, secrets, datos reales, DDL/DML remoto, backup dispatch, billing ni despliegue manual. No cerrar Issue #53 ni declarar producción lista.

PRs abiertas que deben conservarse: #314, #315, #316 (Dependabot major, aisladas) y #193 (preservar intacta).

---

**Estado vigente — Turno 18 / 2026-11-12:** PR #322 squash-merged; main `a44fe44bd72b1e72cc461c4edb92b2b9c1f20724`. PR #322 HEAD exacto `944711e4a3d95b542d846cc76dc3002a016de290`: 16/16 workflow runs y 20/20 check-runs SUCCESS; tres perfiles de restore PostgreSQL 18, test de readback SHA-256/tamper, backup contract tests, CI, Playwright, Semgrep, Trivy, migraciones y Pages/Workers SUCCESS. CI post-merge verificado en SHA `a44fe44bd72b1e72cc461c4edb92b2b9c1f20724`: 11/11 workflow runs y 13/13 check-runs SUCCESS, incluidos CI, Playwright, migraciones, seguridad y Pages/Workers.

**Fase 3 backup/DR:** integrado `docs/DISASTER_RECOVERY_RUNBOOK.md`, tarea ODD `odd/tasks/security-remote-backup-and-dr.md`, verificación local/remota de SHA-256 con reintentos de transporte acotados y test sintético anti-tamper. Destino activo sigue siendo `BTF14/micro-app-backups`; R2/S3 es solo contrato condicional, no activado. Los perfiles CI prueban restauración sintética en PostgreSQL 18; no demuestran DR real, RPO/RTO ni disponibilidad actual de backup remoto.

Issue #53 OPEN/P0. Pendiente: identidad/grants reales del backup y runbook operador Neon, verificación de backup remoto reciente, simulacro DR real, RPO/RTO medidos, alertas y confirmación de coste total $0. **PRODUCTION: NOT READY**. USD 0; no Neon, secrets, datos reales, DDL/DML remoto, billing ni despliegue manual.

---

---

---

**Estado vigente — 2026-11-12:** PR #318 MERGED por squash; main `3ac66a180fcf23421b546140a419a45062e633dd`. Pre-merge exact HEAD 19/19 check-runs SUCCESS; post-merge main 13/13 check-runs SUCCESS. PR #319 OPEN / Draft, runbook en revisión documental. Issue #53 OPEN/P0; principal efectivo de DATABASE_URL_BACKUP_RO aún no verificado. PRODUCTION: NOT READY; no Neon writes; USD 0.



## Snapshot histórico — Turno 14 / auditoría de roles Neon (superseded by Turno 16) (2026-11-12 UTC)

**main:** `a0d6d801128b3e3aa6543796436abf348c645e8f` tras PR #313 (squash), precedida por #317. **PR #317:** MERGED; HEAD exact-SHA `870a35ac4a0190b80f31c0cf0590a759195f60dc`, 14/14 check-runs SUCCESS; merge SHA `bd9af0cc5b92858fd5063b3d8d102dbc327469ac`.

**PR #313:** MERGED por squash; HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 14/14 check-runs SUCCESS exact-HEAD; merge SHA `a0d6d801128b3e3aa6543796436abf348c645e8f`. PR #314–#316 siguen abiertas; mantener los majors en espera. #193 permanece abierta e intacta.

**Issue #53 / Turno 14:** rama `security/issue-53-neon-role-matrix-20261112` creada desde el main anterior a este trabajo. Se añadieron la tarea ODD, ADR propuesto, auditoría SQL read-only del principal conectado y plantilla de aprovisionamiento operator-run; la matriz sintética existente ahora invoca la auditoría y prueba rechazos de SUPERUSER/CREATEDB/CREATEROLE/BYPASSRLS. No se ha ejecutado CI todavía. La auditoría usa `current_user` y `session_user`; no se presume que coincidan con el nombre del secreto.

**Hallazgo previo crítico:** `docs/SECURITY_ROADMAP.md` documenta una consulta SELECT-only histórica en Neon donde el rol `backup_readonly` tenía atributos administrativos, membresías privilegiadas y grants de escritura. No está demostrado que ese rol sea el usado por `DATABASE_URL_BACKUP_RO`. No se consultaron secretos ni se realizaron consultas nuevas a Neon en este turno.

**Decisión técnica pendiente:** el dump completo necesita SELECT de lectura sobre secuencias para preservar su estado; el contrato sintético #303/#305 concede SELECT y niega USAGE/UPDATE. Esto contradice la exigencia literal de cero permisos de secuencia. La propuesta documenta la incompatibilidad y mantiene SELECT-only; no se afirma equivalencia con cero privilegios. Default privileges deben inventariarse por cada owner real.

**PRODUCTION: NOT READY.** Issue #53 OPEN/P0. USD 0. Sin DDL/DML ni conexión operativa a Neon main, sin lectura de secretos, cambios remotos de roles/grants, datos reales, despliegues manuales ni billing.

---

## Estado vigente — Turno 13 / cierre de #312 (2026-11-12 UTC)

**main:** `dbeb21d97a5c738043f61629d3f0e3d25a4ea772` (squash merge de PR #312). **PR #312:** MERGED; HEAD validado `bf5919e3ec80523a0d9d2c40602c3e5749fde05e`; 14/14 check-runs SUCCESS exact-SHA. Merge commit: `dbeb21d97a5c738043f61629d3f0e3d25a4ea772`. La integración incorpora los artefactos de autorización administrativa/PIN y contingencia FX/calendario bancario rescatados de #296. La revisión automática Codex no se completó por cuota; se hizo inspección manual del diff documental. No equivale a aprobación de code owner.

**Censo vivo:** 6 PR abiertas al corte: #193 (propuesta Fase B, conservar intacta), #313–#316 (cuatro actualizaciones Dependabot) y #317 (este checkpoint documental). Importante: el número #313 ya está ocupado por una PR Dependabot; por eso el checkpoint de Turno 13 se abrió como PR #317, no #313. Las cinco PR consultadas están OPEN y no Draft; GitHub reportó `mergeable=false` al momento de la consulta. Revalidar antes de cualquier integración. No se consideran “cero PR pendientes” mientras existan estas PR abiertas.

**Issue #53:** OPEN / P0. Pruebas sintéticas de backup/restore y mínimo privilegio integradas, pero siguen pendientes identidad efectiva de `DATABASE_URL_BACKUP_RO`/principal runtime en Neon, grants reales, aislamiento tenant/sesiones, restore remoto, RPO/RTO y alertas. **PRODUCTION: NOT READY.** Presupuesto USD 0. Sin escrituras/DDL en Neon `main`, sin cambios de secretos, roles/grants remotos, datos reales, billing ni despliegues manuales. El check/deployment de Cloudflare en la PR #312 fue preview asociado al HEAD, no certificación de producción.

---

## Estado vigente — Turno 12 / rescate documental #296 (2026-11-12 UTC)

**main:** `dae88d14b69f274b0aac6c3dbd9de960ea0feb62` (#311 merged). **PR #312:** OPEN / Ready; rescata los cinco artefactos de diseño de #296 sobre main sin importar snapshots históricos. Solo dos archivos aparecen como nuevos en el diff porque los otros tres ya están presentes en main. **PR #296:** pendiente de cierre tras confirmar #312. **PR #193:** OPEN / Ready; conservar intacta. **Issue #53:** OPEN / P0. **PRODUCTION: NOT READY**; falta certificación del principal efectivo/roles en Neon, aislamiento tenant/sesiones y recuperación real. Presupuesto USD 0; cero escrituras en Neon main, sin despliegues manuales.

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

# Estado vivo — Turno 10 / PR #303 lista para revisión

**Corte verificado:** 2026-11-11 UTC. **main:** `d2761437fa624e8eed70023ded0fd7533569e96e` (squash merge #309). Los snapshots que siguen debajo son históricos; este bloque es el estado vigente.

- **#309 MERGED:** squash commit = main `d2761437fa624e8eed70023ded0fd7533569e96e`.
- **#308 MERGED:** `90b0bdd9c856e92c05141b19b48ac5d1bd7f2eec`.
- **#307 MERGED:** `98998cf4c13a7d13a1941b776911cc8f2df1b2db`.
- **#299 MERGED:** `7d79621926dd256542e43dc08ec20539ad91cf03`; validado 16/16 checks + 12/12 workflows en HEAD exacto.
- **#300 CLOSED / ABSORBED:** permiso `sales.price.override` ya está retirado en main; prueba negativa y tarea ODD presentes. Rama histórica conservada.
- **#298 CLOSED / SUPERSEDED:** snapshots absorbidos/reconciliados por #306/#307/#308. Rama histórica conservada.
- **#303 OPEN / Ready for review:** HEAD `a8e726e811e5b44b1561982be3b064059f505722`; base main `d2761437fa624e8eed70023ded0fd7533569e96e`; compare 83 ahead / 0 behind; diff neto 3 archivos. Exact-HEAD: **19/19 check-runs SUCCESS y 11/11 pull_request workflows SUCCESS**; los tres perfiles de restore pasaron. Review COMMENT `5867016714` anclado al HEAD actual, no formal code-owner APPROVE.
- **Censo de backlog:** 3 PR abiertas (#303 Ready, #296 Draft, #193 Ready). La PR documental #310 es un checkpoint administrativo adicional mientras permanezca abierta.
- **#303:** usa fixture BCV 0001–0023 y `microapp_backup` sintético; concede temporalmente CONNECT/USAGE/SELECT para pg_dump y revoca grants al terminar. `--exclude-table-data` conserva DDL auth y omite filas. No prueba identidad efectiva del secreto productivo.
- **Issue #53 OPEN/P0. PRODUCTION: NOT READY.** Falta identidad efectiva de backup en runtime/Neon, privilegios reales, restauración del artefacto remoto, RPO/RTO, alertas y evidencia operativa de coste $0.
- Presupuesto USD 0. No Neon main, secretos, datos reales, grants remotos, backup remoto, Cron, Cloudflare manual, DNS, billing ni deploy manual.

**Siguiente gate:** revisión formal independiente/code owner de #303; no fusionar solo por CI verde. Después, abordar #296 y #193 según alcance y base actual.

---

# Estado vivo — cierre de PR #299 / inicio de triage #303

**Checkpoint vivo — 2026-11-11 UTC**
**main:** `7d79621926dd256542e43dc08ec20539ad91cf03` (squash merge de PR #299).
**PR #307:** MERGED; squash commit `98998cf4c13a7d13a1941b776911cc8f2df1b2db`.
**PR #299:** MERGED; validated HEAD `a8e726e811e5b44b1561982be3b064059f505722`; squash commit `7d79621926dd256542e43dc08ec20539ad91cf03`. Antes del merge: 16/16 check-runs SUCCESS y 12/12 workflow runs SUCCESS, todos en el HEAD exacto; el smoke de backup pasó en los tres perfiles PostgreSQL 18 (BCV 0001–0023, paired-intent 0001–0016 y legacy backup contract). Review COMMENT `5866699291` (no formal code-owner APPROVE). La rama se sincronizó sin force-push; diff neto 1 archivo.
**PR abiertas:** 6 en total: cinco PR de backlog (#303, #300, #298, #296, #193) más esta PR documental #308. Censo de backlog: #303 Draft; #300 Draft; #298 Draft; #296 Draft; #193 Ready for review. #308 es docs-only, Ready; validar su HEAD/checks exactos antes de merge.
**PR #303:** HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 77 ahead / 7 behind de main. No sincronizar a ciegas: el script usa `--exclude-table` (elimina DDL, no solo filas), hace dump con conexión admin en vez de `microapp_backup`, y su fixture/documentación todavía presupone 0001–0016 mientras main contiene 0001–0023. Debe adaptarse antes de promover.
**Post-merge CI de main:** reconsulta completada; 12/12 check-runs SUCCESS y 10/10 workflow runs SUCCESS en el SHA `7d79621926dd256542e43dc08ec20539ad91cf03`. Sin fallos ni pendientes en esa consulta.
**Issue #53:** OPEN/P0. **Producción: NOT READY.** No se ha verificado la identidad efectiva del backup en runtime/Neon, backup remoto ni recuperación real.
**Límites respetados:** cero acceso/escritura a Neon main, secretos, datos reales, roles/grants remotos, despliegue manual, Cloudflare manual, DNS o billing. Presupuesto $0.

## Siguiente prioridad

Adaptar #303 a main 0001–0023: revisar contrato de migraciones/fixture checkout-BCV, cambiar exclusión a `--exclude-table-data` y verificar que se conserven las definiciones DDL; ejecutar pg_dump con el principal sintético `microapp_backup` con permisos mínimos, probar denegaciones de escritura y mantener el destino PostgreSQL desechable. No cerrar Issue #53 ni declarar producción lista.

---

# Reconciliación de checkout/BCV — 2026-11-11 UTC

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

# Reconciliación viva — 2026-11-11 — P0 principal de backup

# Hallazgo P0 — rol backup_readonly con privilegios excesivos (2026-11-11)

> Verificación SELECT-only de catálogos PostgreSQL. No se consultaron filas comerciales ni secretos. No se modificó Neon.

- Proyecto Neon `micro-app-db` (`ID_PROYECTO_NEON_REDACTADO`), branch primary/default `main` (`br-summer-math-b7297a60`), database `neondb`.
- El rol LOGIN `backup_readonly` tiene `rolsuper=false`, `rolinherit=true`, pero **`rolcreaterole=true`, `rolcreatedb=true`, `rolreplication=true`, `rolbypassrls=true`**.
- `pg_auth_members`: miembro directo de `neon_superuser`; `pg_has_role` confirma membresía efectiva en `pg_write_all_data` y `pg_read_all_data`.
- `has_table_privilege('backup_readonly','public.products',...)`: SELECT, INSERT, UPDATE y DELETE = true; TRUNCATE = false.
- `has_database_privilege(...,'CREATE')=true`; `has_schema_privilege(...,'public','CREATE')=false`.
- **Conclusión:** el rol llamado `backup_readonly` no es de solo lectura. Si `DATABASE_URL_BACKUP_RO` utiliza este principal, su privilegio efectivo viola mínimo privilegio.
- **Límite:** no se leyó el secreto ni se conoce el usuario efectivo que resuelve. No afirmar que el workflow lo utiliza hasta observar el diagnóstico de seis booleanos en un backup natural de main posterior a integrar el cambio.
- **Prohibido sin autorización específica:** revocar membresías, cambiar atributos/grants, rotar contraseñas/secreto o alterar workflows productivos. La remediación requiere un plan revisado que preserve continuidad de backup y valide `pg_dump` en entorno aislado.
- Issue #53 permanece OPEN/P0; producción NOT READY. Comentario con evidencia: `6802571142`.

---

- HEAD de código validado de PR #287: `f0d9f9ad6ad995dc837a4e6cef6564fc9947676d`; 11/11 workflows PR, 2/2 push y 16/16 check-runs SUCCESS. PR #287 OPEN/Draft, mergeable clean, sin reviews formales ni threads.
- main GitHub `c5373564413ba086690552c6b7deeab08d7b4a89`; rama 513 ahead / 1 behind, merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`.
- La identidad efectiva de `DATABASE_URL_BACKUP_RO` sigue desconocida; no se leyó el secreto. El diagnóstico de backup está solo en la rama y requiere ejecución programada natural posterior a integrarlo en main; no hacer workflow_dispatch.
- La identidad efectiva del Worker `DATABASE_URL`, CORS, alertas externas, RPO/RTO y coste total USD 0 también siguen pendientes.
- No se cambió Neon, roles, membresías, grants, contraseñas, secretos, datos reales, Cron, DNS, billing ni producción. Todas las consultas Neon fueron SELECT sobre catálogos/privilegios.
- Próximo: mantener #287 Draft; diseñar remediación con mínimo privilegio y continuidad, pero no aplicar cambios remotos sin autorización específica.

---

# Reconciliación viva — 2026-11-11 — autorización de lectura Cashier

> Prevalece sobre snapshots históricos. HEAD de código validado: `f0d9f9ad6ad995dc837a4e6cef6564fc9947676d`. El commit documental posterior no cambia código y requiere validación exact-HEAD propia.

- Repo `BTF14/Micro-app`; rama `integration/bcv-checkout-rehearsal-20261109`.
- PR #287 OPEN/Draft, mergeable=true, mergeable_state=clean en el SHA indicado. Reviews formales 0; review threads 0.
- main `c5373564413ba086690552c6b7deeab08d7b4a89`; rama 512 ahead / 1 behind; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. No se sincronizó ni rebasó.
- Exact HEAD: 11/11 workflows pull_request SUCCESS; 2/2 push SUCCESS; 16/16 check-runs SUCCESS. CI `43066606680`; database migration validation `43066606555`; migration runner `43066606549`; backup restore `43066606479`; Playwright `43066606528`; Semgrep `43066606667`; Security `43066606526`; secret history `43066606635`; Dependency Review `43066606338`; ODD `43066606425`; dashboard `43066606463`. Push: Security `43066594523`, secret history `43066594363`.
- P1 corregido en `f0d9f9a`: GET movimientos usa `inventory.read`, alineado con la matriz aprobada. Cashier puede leer movimientos de sucursal asignada, sin `unit_cost_usd`; warehouse/count management sigue usando `inventory.management.read` y permanece denegado a Cashier.
- PostgreSQL inventory read integration test: Cashier 200 en sucursal asignada; sin costo; warehouse/count GET 403; sucursal sin membership 403; otra organización 401. Sin nuevo permiso, migración, grant, rol ni writer.
- OAuth Google rate limiting existe en `google-auth.ts`/`auth-rate-limit.ts`; los helpers centrales tienen callsites en catálogo, inventario, conteos, turnos y checkout. Issue #53 recibió comentario de reconciliación `6802473182`; esos puntos del body del 5/11 son históricos, no estado actual de la rama.
- Issue #53 sigue OPEN/P0: identidad efectiva de backup/Worker, ownership/memberships/grants remotos, CORS efectivo, alertas externas, RPO/RTO y coste USD 0 no demostrados. Diagnóstico backup branch-only; no se ha observado en un backup natural de main.
- Producción NOT READY. No merge, Neon writes, datos reales, secretos, roles/grants remotos, Cron, DNS, billing ni deploy manual.
- `docs/WORK_CHECKPOINT.md` es canónico según `AGENTS.md`; el archivo raíz `WORK_CHECKPOINT.md` no existe. No crear duplicado.
- Próximo paso: mantener #287 Draft y continuar gates P0 de identidad/operación; revalidar siempre el HEAD vivo.

---

# Reconciliación viva — 2026-11-11 17:08 UTC — CI package install

> Este bloque prevalece sobre los snapshots históricos inferiores. El estado de código se validó en el SHA exacto indicado; el commit documental posterior no cambia código y debe tener su propia ejecución exact-HEAD antes de reutilizar sus checks.

- Repositorio: `BTF14/Micro-app`.
- `main`: `c5373564413ba086690552c6b7deeab08d7b4a89`.
- Rama #287: `integration/bcv-checkout-rehearsal-20261109`.
- PR #287: OPEN / Draft / `mergeable=true`; base registrada `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`.
- **Último HEAD de código validado:** `5ef21974725b91649705ed1bf6e9ae3019ca8e85`.
- Comparación del HEAD de código contra main vivo: **509 ahead / 1 behind**, merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. No se sincronizó ni rebasó la rama.
- **Validación exacta de 5ef2197:** 11/11 workflows `pull_request` SUCCESS; 3/3 workflows `push` SUCCESS; 18/18 check-runs SUCCESS. Combined legacy status contexts: 0.
- Runs PR: CI `43065209868`, database migration validation `43065209826`, PostgreSQL migration runner `43065209778`, backup restore smoke `43065209708`, Playwright `43065209886`, Semgrep `43065209696`, Security `43065209724`, Secret history `43065209885`, Dependency Review `43065210237`, ODD docs `43065209813`, dashboard `43065209825`.
- Runs push: backup restore `43065198737`, Secret history `43065198895`, Security `43065198707`; todos SUCCESS en el mismo SHA.
- El CI principal ejecutó unit tests, auth/rate-limit, BCV effective-date, branch scope, register shifts, cashier open-shift, catálogo, inventario, checkout atómico y runtime-role API integration. Todos los pasos terminaron SUCCESS.
- Backup restore smoke ejecutó ambos perfiles: main 0001–0016 y BCV 0001–0023; ambos SUCCESS. La prueba de membresías del principal de backup en PostgreSQL desechable pasó ambas orientaciones y el baseline vacío.
- **Causa de fallos del HEAD anterior** `9bdb6aff8358409a715b8b440b30c3577b16dc32`: los tres workflows fallaron antes de ejecutar pruebas por resolución DNS temporal de `azure.archive.ubuntu.com`, `archive.ubuntu.com` y `security.ubuntu.com` durante APT. No fueron fallos funcionales demostrados; tampoco se atribuyeron tests no ejecutados como aprobados.
- **Corrección persistida:** commit `5ef21974725b91649705ed1bf6e9ae3019ca8e85`; helper `scripts/ci/apt-retry.sh`, test `.github/scripts/test-apt-retry.sh`, integración en CI, migration-runner y backup-restore-smoke. Reintentos acotados, timeouts, update estricto y fallo no-cero ante error persistente. Prueba local de simulación y CI exact-HEAD SUCCESS.
- Cloudflare Workers Builds y Pages publicaron checks SUCCESS asociados a la rama; son validaciones/builds de rama, no evidencia de promoción a producción.
- Reviews formales: 0. Review threads: 0. No hay aprobación formal de #287.
- Issue #53 sigue OPEN/P0. La identidad efectiva del secreto `DATABASE_URL_BACKUP_RO` y sus privilegios reales no están verificados. El diagnóstico de seis booleanos está solo en la rama; no se ha ejecutado en un backup natural de main posterior a su integración. No se ejecutó `workflow_dispatch`.
- **Producción: NOT READY.** No merge, no Neon writes, no datos reales, no cambios remotos de roles/grants, secretos, Cron, DNS, billing ni despliegue manual.
- Continuidad: `docs/WORK_CHECKPOINT.md` es el checkpoint canónico según `AGENTS.md`. El archivo raíz `WORK_CHECKPOINT.md` solicitado en algunos handoffs no existe; no crear una copia duplicada.
- Próximo paso: mantener #287 Draft; continuar auditoría Nivel 1/P0 y revisar los gates de identidad backup/runtime. No iniciar nueva lógica comercial hasta cerrar los controles críticos. Revalidar siempre el HEAD vivo antes de actuar.

---

# Estado vivo — 2026-11-11: API de turnos y restore profile 23

- `main`: `c5373564413ba086690552c6b7deeab08d7b4a89`, sin cambios.
- PR #287: OPEN/Draft, rama `integration/bcv-checkout-rehearsal-20261109`. Código validado en `0ca91ff51ec545278ceb8eabd3929083aae9022e`; después se añadieron cuatro commits exclusivamente documentales (`odd/tasks/register-shift-api-slice.md`, `docs/sdd/REGISTER_SHIFT_MODEL.md`, contrato runtime y `BACKUP_AND_RECOVERY.md`). Revalidar el HEAD documental exacto antes de considerar CI vigente.
- Exact code SHA: 11/11 workflows PR SUCCESS; CI `43009163637` SUCCESS. La prueba API PostgreSQL runtime-login pasó 4/4; migration validation/runner, SAST, Security, Secret History, Playwright, ODD y restore smoke también pasaron.
- Se añadió migración 0023 con `open_register_shift`/`close_register_shift` SECURITY DEFINER, propietario `microapp_migrator`, `search_path=pg_catalog, public`, EXECUTE solo para runtime y sin grants directos de escritura sobre `register_shifts`.
- API `apps/api/src/register-shifts.ts`: GET cajas activas, GET turno propio, POST apertura y POST cierre. Owner/Admin/Cashier, siempre con branch membership activa, solo pueden operar su turno propio. Inventory y scopes ajenos se deniegan.
- Apertura/cierre registran `register_shift.opened` y `register_shift.closed` en `audit_logs` atómicamente. Reintento de cierre idéntico devuelve replay sin duplicar auditoría; distinto conteo no altera el turno cerrado.
- El primer test de concurrencia detectó deadlock por lock-upgrade entre el preflight de autorización y triggers de apertura. Se corrigió: preflight `lockRows=false`; trigger de BD conserva el bloqueo exclusivo y validación final. La prueba concurrente quedó verde. No ocultar ese fallo intermedio.
- Restore runner BCV se amplió de 22 a 23 migraciones; perfil main permanece inmutable 0001–0016. Smoke restore sintético PostgreSQL 18 main 0001–0016 y BCV 0001–0023 SUCCESS. No se probó artefacto remoto real.
- El fix GIT_ASKPASS de backup sigue solo en #287; `main` aún conserva el patrón anterior con token en URL. No se ejecutó backup manual ni se leyeron secretos/age.
- Issue #53 permanece OPEN/P0. PR #303 y #302 OPEN/Draft; #301 OPEN/no Draft pero condicionado a cerrar Seguridad Nivel 1. No fusionar por CI verde.
- Producción NOT READY. No se ejecutó merge, deploy, Neon, datos reales, grants remotos, Cloudflare sensible, DNS, billing ni Cron.
- **Bloqueo funcional restante:** la UI sigue sin jornada de caja/ventas. Esta entrega añade API de turnos, no panel de apertura/cierre, carrito, cobros, recibos ni checkout desde navegador. El contrato de pagos (parciales, cambio/sobrepago, recibos, devoluciones/anulaciones) sigue sin aprobación explícita.
- Mantener MVP 2026-12-01: un comercio piloto, un local, hasta 1.000 productos, sin descuentos/promociones. Siguiente frente: UI de sucursal/turno y E2E; después cerrar contrato de pagos y jornada completa.

---
# Reconciliación viva — 2026-11-11

- `main`: `c5373564413ba086690552c6b7deeab08d7b4a89` (sin cambios).
- PR #287: OPEN/Draft, base `main`, rama `integration/bcv-checkout-rehearsal-20261109`; último HEAD de código validado `efb7f8a0b8731fd1805beedd8b8a5af10261d271`.
- CI exact-HEAD del SHA de código: 11/11 workflows `pull_request` SUCCESS; CI run `43004836986` y `Test backup Git askpass contract` SUCCESS. Combined legacy status contexts: 0.
- Se integró en #287 el endurecimiento de autenticación Git del backup procedente de #302: helper temporal GIT_ASKPASS, remote limpio, helpers heredados desactivados, token no exportado globalmente y entregado solo a procesos Git; pruebas shell + HTTP loopback.
- La primera prueba estática falló porque esperaba el texto antiguo de `git clone`; se corrigió el matcher, y el nuevo HEAD exacto `efb7f8a...` pasó. No ocultar el intento fallido intermedio.
- La mejora permanece solo en #287 Draft. `main` sigue con la URL antigua con token en `.github/workflows/backup.yml`; no declarar que producción ya está corregida.
- PR #303 continúa OPEN/Draft como procedencia del restore smoke main; no fusionar por separado. #301 OPEN/no Draft, pero su gate de integración documenta que Seguridad Nivel 1 debe cerrarse antes. #302 sigue OPEN/Draft como origen del askpass.
- Issue #53 continúa OPEN/P0. Producción NOT READY.
- No se ejecutó backup manual ni restore remoto real; no se leyeron secretos, no se accedió al repositorio privado de backups, Neon, datos reales, Cloudflare sensible, DNS ni billing.
- El siguiente foco funcional P0 está claro: el frontend todavía marca Caja/ventas e Inventario como pendientes y solo expone catálogo/BCV; no hay UI de carrito/checkout/recibo ni endpoints HTTP de apertura/cierre de turnos. El backend checkout y sus pruebas PostgreSQL no equivalen a jornada desde UI.
- No inventar métodos ni reglas de pago: el modelo permite cash/card/transfer/mobile_payment/other en el handler, pero SDD deja sin aprobar el contrato comercial completo de pagos, parciales, sobrepago/cambio, recibos y devoluciones/anulaciones.
- Mantener fecha límite 2026-12-01 y el criterio P0 de un comercio, un local y hasta 1.000 productos. Antes de implementar UI, cerrar explícitamente los contratos bloqueantes sin rebajar controles.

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

## Revalidación viva de integración — 2026-11-08 UTC

**Precedencia:** este bloque es la lectura más reciente antes del commit documental que lo contiene. Los snapshots inferiores son historial y no deben usarse como estado vivo. Main observado: `594382f6f191f2ea0b55d913683841e51c210e5d`; post-merge CI: 13/13 check-runs y 11/11 workflow runs `push` SUCCESS.

### PRs abiertas relevantes
- **#286 — reconciliación documental:** OPEN/Draft, docs-only. Snapshot validado antes de este commit: HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 25 ahead / 0 behind, GitHub `mergeable=true`; 14/14 check-runs SUCCESS y 12/12 workflow runs SUCCESS (10 `pull_request` + 2 `push`). Sin reviews formales ni threads inline. Este commit cambia la punta de la rama: reconsultar HEAD y ejecutar/validar checks exactos antes de cualquier decisión. Mantener Draft.
- **#269 — checkout + ledger:** OPEN/Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`; base registrada `9c6b30281ed59726e532da840568fc9e80b528f7`. Contra main `594382f...`: 27 ahead / 3 behind; GitHub informa `mergeable=true`. En el HEAD exacto: 16/16 check-runs SUCCESS y 14/14 workflow runs SUCCESS (11 `pull_request` + 3 `push`). Reviews: tres COMMENTED, cero APPROVED; hilo inline de sucursal inactiva RESOLVED. Mantener Draft por contrato comercial checkout aún no aprobado y decisión pendiente sobre dependencia BCV para ventas USD-only.
- **#255 — BCV:** OPEN/Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`; base registrada `9c6b30281ed59726e532da840568fc9e80b528f7`. Contra main `594382f...`: 54 ahead / 3 behind; GitHub informa `mergeable=true`. En el HEAD exacto: 15/15 check-runs SUCCESS y 13/13 workflow runs SUCCESS (10 `pull_request` + 3 `push`). Mantener Draft por política de anomalías/freshness, persistencia de último intento/éxito y alerta externa, fixture HTML oficial y calendario de feriados.
- **#233:** CLOSED como superseded por #269, no merged; conservar rama y commits históricos. **#193:** mantener intacta.

### Neon y producción
El ensayo #42507066215 aplicó y verificó 0001–0019 únicamente en `microapp_rehearsal`. No repetir escrituras ni migraciones remotas. Esto no certifica identidad del Worker productivo ni preparación comercial. Neon main, parent clone `neondb`, secretos, Cloudflare manual, DNS, billing y datos reales permanecen fuera de alcance. **Producción: NOT READY.**

## Actualización posterior a PR #285 y cierre de #233 — 2026-11-08 UTC

Esta corrección parte de main `594382f6f191f2ea0b55d913683841e51c210e5d`, merge SHA de PR #285. No etiquetar ese SHA como punta posterior a la integración de esta PR; consultar GitHub tras el merge para la punta nueva.

### Estado reconciliado
- PR #285 MERGED por squash en `594382f6f191f2ea0b55d913683841e51c210e5d`. Su HEAD exacto `8d7acfa3325f59c79e8c98cebf6e9e60ac0c4500` pasó 14/14 check-runs y 12/12 workflow runs. En el SHA de main `594382f...`, post-merge CI terminó SUCCESS: 13/13 check-runs y 11/11 workflow runs `push` SUCCESS; incluye CI, Playwright, PostgreSQL migration runner, database migration validation, seguridad, secret-history, ODD y SAST.
- **PR #286 — reconciliación documental:** OPEN/Draft, docs-only, el HEAD validado en el snapshot inicial de esta actualización fue `86ad02e426c328cd2bb4a8436d0910b0f06ecd2b`; el siguiente snapshot registró `9071c4921b38343f934a747bec77841791cfd2d6`, base `594382f6f191f2ea0b55d913683841e51c210e5d`, 21 ahead / 0 behind. En ese SHA: 13/13 check-runs SUCCESS y 10/10 workflow runs SUCCESS; los seis checks requeridos por la protección de `main` (`verify`, `Chromium authentication smoke tests`, `JavaScript and TypeScript static analysis`, `Scan tracked files and reachable Git history`, `Trivy filesystem and configuration scan`, `postgres-migration`) están SUCCESS. La rama `main` aparece protegida; el resumen de branch API expone esos seis checks, pero el endpoint de configuración detallada devuelve 403. Sin reviews formales ni threads inline. Mantener Draft: CI verde no equivale a aprobación independiente ni autoriza merge automático. Este documento se actualizó desde el SHA `9071c492...`; el commit documental resultante cambia la punta. Consultar GitHub para el HEAD posterior y no reutilizar CI de SHAs anteriores.
- **PR #233 ya está CLOSED como superseded por #269, no merged.** La revisión semántica confirmó que sus 18/18 paths existen en #269; 5 son byte-idénticos y 13 fueron evolucionados. La migración 0015 y sus assertions fueron endurecidas; el endpoint/tests se ampliaron con rate limiting, BCV de fin de semana, allocation_position, ledger 0019, protección de DB desechable y regresiones. La expectativa antigua de descuentos se reemplazó por rechazo explícito acorde con el alcance vigente. El index heredado no se copió: la ruta checkout se conserva sobre el index actualizado de main. La rama y los 83 commits históricos de #233 se conservan; no borrar.
- **#269:** OPEN/Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base registrada `9c6b30281ed59726e532da840568fc9e80b528f7`; frente a main `594382f...`: 26 ahead / 3 behind, diverged y `mergeable=false`. En su HEAD exacto: 16/16 check-runs y 14/14 workflows SUCCESS. Estos resultados validan ese SHA, no resuelven divergencia ni gates de producto.
- **#255:** OPEN/Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base registrada `9c6b30281ed59726e532da840568fc9e80b528f7`; frente a main `594382f...`: 54 ahead / 3 behind, diverged y `mergeable=false`. En su HEAD exacto: 15/15 check-runs y 13/13 workflows SUCCESS. Mantener Draft por anomalías/freshness BCV, último intento/éxito y alerta, fixture oficial y calendario de feriados.
- PR #258/#262 siguen cerradas como superseded; #193 permanece intacta.
- #269 sigue bloqueada por aprobación del contrato comercial checkout y decisión USD-only/BCV. No inventar decisiones ni force-push. Las dos ramas requieren sincronización no destructiva y CI nuevo en HEAD resultante antes de cualquier merge.

### Límites invariables
No repetir escrituras Neon ni migraciones remotas. No modificar Neon main/`neondb`, secretos, Cloudflare, DNS, billing o producción. Producción **NOT READY**. La rama `main` aparece protegida y su resumen API expone seis checks requeridos; el endpoint de configuración detallada devuelve HTTP 403, por lo que no se afirman otros requisitos de protección.

**Precedencia:** este bloque es más reciente que los snapshots inferiores; estos se conservan como historial, no como estado vivo.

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

# Estado vivo del repositorio — 2026-11-08 UTC (posterior a PR #281)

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

## Reconciliación viva — 2026-11-08 08:25 UTC (GitHub, fuente de verdad)

- **main:** `d28b80edc6b2a63019ded100e46bb4b11e81153a` (#263 integrado). La rama está protegida; no se ha ejecutado ningún merge en esta sesión.
- **PR abiertas:** 7 (#193, #233, #251, #255, #258, #261, #262). Las siete continúan abiertas; las siete son Draft salvo #193, que está Open/no Draft.
- **Reviews formales:** ninguna de las siete tiene una review registrada; tampoco hay review threads abiertos en las consultas actuales. Checks verdes no equivalen a aprobación.

| PR | HEAD actual | Base actual de PR | Checks exact-HEAD | Estado y bloqueo principal |
|---|---|---|---:|---|
| #258 checkout | `ebccf88bd87ee47c413158e6cf3417115d5f5235` | main `0a9e2f7c0d8b4d68b1efe6b372c10c107b160d67` | 15/15 SUCCESS | Draft; 30 commits ahead y 1 detrás de main vivo; sin review formal; depende de BCV #255 y de aprobación funcional del modelo de pago |
| #262 ledger | `dc6d9228224c484a38ac332311cba3c64f876ab7` | #258 `df1ba996babb859a83da09d72cdec63a69b3965c` | 8/8 SUCCESS | Draft; apilada correctamente sobre un ancestro de #258, pero #258 avanzó 1 commit desde esa base; sin review formal; comentario de seguridad P1 registrado (issue comment 6719238384) |
| #251 retención auth | `30ec0cedafbb8281c7b5ea56572581ddc022a180` | main `0a9e2f7c0d8b4d68b1efe6b372c10c107b160d67` | 15/15 SUCCESS | Draft; base 1 commit detrás de main vivo; sin review formal; Cron no activar hasta rehearsal protegido y verificación runtime/ownership/grants |
| #255 BCV | `f49fb402f9bd5a40591970c9efe3665a5e212ebb` | #251 `30ec0cedafbb8281c7b5ea56572581ddc022a180` | 15/15 SUCCESS | Draft; dependencia #251 conservada; sin review formal; no activar Cron productivo ni integrar antes de cerrar la cadena de rehearsal |
| #261 continuidad | rama `docs/live-state-reconcile-20261108` (HEAD de esta misma reconciliación; consultar GitHub en vivo para el SHA final) | main `0a9e2f7c0d8b4d68b1efe6b372c10c107b160d67` | checks del HEAD final pendientes de completar | Draft; su snapshot 06:45 UTC quedó obsoleto por #263 y cambios posteriores; esta reconciliación actualiza los documentos canónicos |
| #233 checkout histórico | `07a13c7eb68e0e933f93f35a1ecd9a22f19bf2d0` | rama documental `docs/sales-checkout-design-gates-20261105` (`4d12b4e8d2907c41758ff6dfe1d8d66ed3dc16f8`) | 9/9 SUCCESS | Draft; fuente histórica divergida; no fusionar. Comparar y preservar cualquier contribución única después de integrar/verificar #258 |
| #193 inventario Fase B | `ac57ab4f3415f82279b8a49c0befe09f8e3aec68` | main antiguo `705d3db3220894c7d3baca8dc7e7a6b623dfbb94` | 12/12 SUCCESS | Open/no Draft; 5 commits ahead y 24 detrás del main vivo; el único archivo diferencial es `docs/sdd/PHASE_B_BRANCH_INVENTORY_SCOPE.md` (543 líneas). Preservar y revisar; no cerrar por antigüedad |

### Hallazgos y límites verificados

1. #258: 15 check-runs del HEAD exacto SUCCESS; no hay status contexts combinados reportados ni review formal. El compare con main vivo indica 1 commit de atraso (el merge de #263); no reutilizar checks de SHA anteriores.
2. #262: 8 check-runs exact-HEAD SUCCESS; no hay review formal. El PR conserva el permiso runtime INSERT sobre el ledger. La validación actual deja pasar cualquier tipo no vinculado a conteo si `count_id IS NULL`; un caller runtime puede por tanto crear movimientos de compra/transferencia/devolución/reversión sin documento fuente y proyectar balances. Hallazgo P1 documentado en #262, comentario 6719238384. Antes de exponer esos tipos, restringirlos o validar fuente/actor/estado en DB con pruebas runtime.
3. #258 mantiene pendiente la aprobación funcional de una sola moneda de liquidación por venta, pago exacto y prohibición de pago parcial/sobrepago. El historial disponible no contiene aprobación explícita del propietario; no inferirla de la autorización técnica general.
4. #251/#255: ambos HEADs tienen 15/15 checks SUCCESS; no hay reviews formales. #255 depende exactamente del HEAD actual de #251. No activar Cron ni fusionar antes de validar runner protegido, identidad de login runtime, ownership y grants mínimos.
5. #261: su snapshot anterior registraba main `0a9e2f7...`; main vivo ya es `d28b80e...`. Este bloque prevalece sobre snapshots históricos inferiores.
6. #193: compare contra main vivo = 5 commits ahead / 24 behind, un solo documento nuevo de 543 líneas. No modificar su rama ni descartar el documento.
7. No se hicieron cambios en Neon, datos reales, secretos, Cloudflare manual, DNS, billing ni despliegues manuales. Los checks Cloudflare de PR son checks/previews, no prueba de producción.
8. **Producción: NOT READY.** Faltan review independiente, gates de producto, rehearsal/roles Neon, integración BCV, UI/E2E operativo y cierre de la autorización de movimientos de inventario.

### Próxima secuencia operativa

1. Completar revisión de #258/#262 y resolver el hallazgo P1 de autorización de movimientos antes de habilitar tipos no cubiertos.
2. Resolver el gate funcional del modelo de pago de #258; no asumir una decisión de producto.
3. Revisar #251 como raíz de #255 y confirmar el runner protegido/runtime roles antes de cualquier merge que active Cron.
4. Actualizar #258/#262 sobre las bases vivas después de integrar la raíz; checks nuevos en SHA final.
5. Mantener #261 como reconciliación documental, preservar #193 y #233 hasta comprobar sus contribuciones únicas.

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

---
## Estado vivo posterior a #257 — 2026-11-08 UTC

- `main` actual al iniciar esta reconciliación: `912e4d269de3b7ac2d43632c9bfcdb10041dbae8`.
- **PR #259** fusionada por squash en `07b146a3f2b7830bbd328a585535084e57e43c4e`: serializa la batería de integración runtime-role que comparte PostgreSQL con `--no-file-parallelism`.
- **PR #257** fusionada en este `main`: reconciliación documental de 30 archivos; preserva los contratos ODD, las ocho decisiones aprobadas de inventario y el informe histórico de autenticación.
- **PR #258** sigue Draft, base main. HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 15/15 check-runs y 13/13 workflows SUCCESS; 141 unitarias, 85 runtime-role PostgreSQL y 16 checkout PostgreSQL integration tests. Migration 0017 en esta rama añade selección BCV weekday/weekend y guard SQL de aritmética por línea. No está en main ni aplicada en Neon.
- **PR #251** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 15/15 check-runs y 13/13 workflows SUCCESS; sin review formal.
- **PR #255** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base #251: 15/15 check-runs y 13/13 workflows SUCCESS; sin review formal. Productor/API/Cron BCV aún no integrado.
- **PR #193** permanece sin cambios por la restricción previa; brechas de privilegios/snapshot/referencias documentadas en SECURITY_ROADMAP.
- **PR #233** permanece como fuente histórica Draft; su handler/tests fueron recuperados en #258. No fusionar la rama antigua.
- PRs abiertas en este snapshot: #193, #233, #251, #255 y #258. #257 y #259 ya están fusionadas.
- **Producción NOT READY:** falta integrar la ingesta BCV; confirmar política comercial de pagos; validar asignación USD individual por pago en DB; resolver escritura runtime directa en `inventory_balances`; decidir calendario de feriados entre semana; implementar UI checkout. La protección SQL por línea está solo en PR #258.
- Sin DDL/DML en Neon main, cambios de secretos, configuración Cloudflare manual, DNS, billing ni despliegue manual. Los checks Cloudflare de PR son builds/checks y no prueban por sí solos el estado de producción.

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

## Estado vivo actualizado — 2026-11-08 UTC — checkout recuperado y CI estabilizado

- `main`: `96e2e2d9f76bc8fcc3bab2fa9503e480545c8869`.
- **PR #251** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 15/15 check-runs y 13/13 workflows SUCCESS. Sin review formal; no activar Cron hasta cerrar el gate Neon.
- **PR #255** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base #251: 15/15 check-runs y 13/13 workflows SUCCESS. Productor/parser/API/UI/Cron BCV, sin review formal; aún no integrado en main.
- **PR #258** Draft, rama `feat/sales-checkout-recovered-main-20261108`, base main `07b146a3f2b7830bbd328a585535084e57e43c4e`. Recupera handler/tests de #233 y añade migration 0017 weekday/weekend, sin reemplazar 0015. SHA de implementación `d9ae6cd7f65c99126e7c4e45faa20a1dadaf3cdb` pasó 15/15 checks, 13/13 workflows, 141 unitarias, 85 runtime-role integration y 15 checkout PostgreSQL tests. HEAD tras sincronizar main y actualizar el modelo `433a1fa1212f610cbb543597e620219bd91327a4`: 13/15 check-runs y 12/13 workflows SUCCESS; verify, Cloudflare Pages y CI siguen pendientes, sin fallos.
- **PR #259** fusionada a main por squash como `07b146a3f2b7830bbd328a585535084e57e43c4e`. Serializa la batería runtime-role PostgreSQL con `--no-file-parallelism` y corrige la carrera DDL/DML sobre triggers temporales de audit_logs.
- **PR #257** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main `07b146a3f2b7830bbd328a585535084e57e43c4e`: 12/12 check-runs SUCCESS, 10/13 workflows SUCCESS y tres workflows aún pendientes al tomar este snapshot. Sin fallos; #259 ya está integrado. Este refresh documental genera un SHA nuevo y exige revalidación.
- PR #233 sigue Draft como fuente histórica, 408 commits ahead / 18 behind y base cerrada antigua. No fusionar su rama; recuperación en #258.
- PRs abiertas: #193, #233, #251, #255, #257 y #258. #259 ya está fusionada en main; #202 y #211 están cerradas tras preservar su contenido/hallazgos.
- Neon main no recibió DDL/DML ni migraciones; no hubo cambios de secretos, Cloudflare manual, DNS, billing ni despliegue productivo.
- **Producción NOT READY:** #255 aún debe proveer la tasa BCV; falta decisión explícita del propietario sobre el contrato comercial de pagos; falta defensa SQL de cálculo por línea/asignación por pago; sigue abierta la brecha P1 de escritura runtime directa en `inventory_balances`; no existe UI checkout. Migration 0017 solo está en PR #258, no en Neon.

## Estado vivo autoritativo — 2026-11-08 UTC

> Este bloque reemplaza los snapshots anteriores de estado. GitHub y Neon son las fuentes de verdad; las secciones inferiores son historial y no deben prevalecer sobre este bloque.

### GitHub y PRs

- Repositorio: `BTF14/Micro-app`. `main` verificado en `96e2e2d9f76bc8fcc3bab2fa9503e480545c8869`.
- **PR #251 — auth retention:** abierta, Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base `main` en `96e2e2d9f76bc8fcc3bab2fa9503e480545c8869`, cero commits detrás, 15/15 check-runs SUCCESS en el SHA exacto. Implementa limpieza horaria limitada a 500 filas por tabla, retención 48 h y `FOR UPDATE SKIP LOCKED`. No hay revisión formal ni hilos. No fusionar ni activar Cron hasta cerrar el gate Neon.
- **PR #255 — BCV oficial USD/VES:** abierta, Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base #251 en `5dec5d5a9025de16b19d0cb7cfeac6585e2ad5d6`, cero commits detrás. 13 workflow runs (10 pull_request + 3 push) y 15/15 check-runs SUCCESS en el SHA exacto. Incluye parser oficial limitado a 2 MB, persistencia idempotente NUMERIC(18,8), latest/history, selección por fecha efectiva, conversión decimal, Cron laborable 18:00 Caracas, validación exacta de límite con BigInt, respuestas latest no-store y revalidación UI al cambiar la fecha de Caracas. No hay revisión formal ni hilos. Una nota manual antigua apunta a otro SHA y no cuenta como revisión del HEAD actual.
- **PR #257 — recuperación documental ODD/locking:** abierta, Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main `96e2e2d9f76bc8fcc3bab2fa9503e480545c8869`, 10/10 check-runs SUCCESS en ese HEAD. Conserva contrato de locking, modelo de turnos y ODDs de inventario/auditoría. Esta rama se amplía con la reconciliación documental actual.
- Otras PR abiertas que aún requieren reconciliación: #193 (inventario/documentación, base antigua y mergeable=false), #202 (19 archivos documentales, base antigua; contiene addenda útiles de 2026-11-05), #211 (auditoría auth histórica; conserva hallazgo de TTL de sesión de 7 días), #233 (handler/tests únicos de checkout, todavía apilada sobre una base antigua).
- PRs cerradas por supersesión verificada, sin merge: #200, #204, #205, #207, #208, #209, #210, #227, #228, #229, #230, #231 y #232. Sus funcionalidades están en main o recuperadas en #255; ODDs de inventario se preservan en #257. #250 y #254 ya estaban cerradas como supersedida/duplicada. #247/#248 y #253 están fusionadas.
- Cerrar una PR antigua no equivale a descartar su trabajo: cada cierre tiene comentario con evidencia de sustitución y las recuperaciones documentales siguen en #257.

### BCV y ventas

- El parser no utiliza `Number()` para el límite máximo: la comparación de entero/fracción es exacta y tiene prueba de regresión.
- El último endpoint BCV y el cliente web usan `no-store`; el dashboard revalida al cambiar la fecha local de Caracas, al volver a la pestaña y descarta respuestas iniciadas bajo una fecha anterior.
- En sábado/domingo se selecciona la fecha futura más próxima publicada para el siguiente día hábil. No hay calendario bancario oficial para feriados entre semana; la API falla cerrado y el catálogo deshabilita conversión si falta la fecha exacta.
- La migración 0015 canónica del checkout sigue comprobando `effective_date = hoy`, incompatible con la tasa de siguiente día hábil durante fines de semana. #233 conserva handler/tests únicos, pero su migración 0015 antigua es inferior y no debe copiarse. La recuperación futura debe portar solo el handler/tests a una rama nueva basada en #255 y crear migración 0017 para alinear el trigger. No activar checkout hasta la aprobación funcional explícita del modelo de pagos (una moneda, pago exacto completo; sin parcial ni cambio).

### Neon — evidencia viva, solo lectura

- Proyecto `micro-app-db` (`ID_PROYECTO_NEON_REDACTADO`), base `neondb`.
- Neon main `br-summer-math-b7297a60`: no existen `microapp_runtime`, `microapp_migrator`, `app_schema_migrations`/`schema_migrations`, `auth_bootstrap_attempts`, `branches`, `warehouses`, `inventory_balances` ni `register_shifts`. `exchange_rates.rate` sigue en precisión 14,6.
- Ensayo `rehearsal-baseline-20261107` (`br-curly-poetry-b7dxsddm`): ambos logins conectan y no tienen membresías. `public` concede a PUBLIC solo USAGE; migrator tiene USAGE+CREATE y runtime solo USAGE. Los objetos existentes son propiedad de migrator. Runtime no tiene grants de tabla SELECT/INSERT/UPDATE/DELETE en las tablas examinadas. No existe `app_schema_migrations` ni se han aplicado 0003–0016.
- El workflow `.github/workflows/migration-runner.yml` valida el runner en PostgreSQL 18 desechable; no es un workflow de release hacia Neon. El plan documenta que falta el secreto de ensayo `NEON_REHEARSAL_DATABASE_URL` y un runner protegido que invoque `adopt-baseline.sh`/ `migrate.sh`. No pegar migraciones en el SQL tool ni ejecutar DDL manualmente.
- No se escribió en Neon main, no se aplicaron migraciones en rehearsal durante esta sesión y no se modificaron secretos. Para ejecutar el runner real en rehearsal hace falta autorización específica para crear/usar el secreto y el workflow protegido. Neon main y el secreto de producción siguen fuera de autorización.

### Estado de producción

**NOT READY.** No se han fusionado #251/#255, no se han ejecutado migraciones en Neon main, no se cambiaron secretos/DNS/billing/Cloudflare production y no se hizo despliegue manual. Check-runs verdes de PR no equivalen a revisión formal ni a prueba de producción.

## Estado vivo — reconciliación posterior a #252 — 2026-11-07 UTC

- **Main actual:** `a38463ea00415c7601d716132e70a29e381a2e34`. PR #249 y #252 están fusionadas. #252 incorporó la regresión de bootstrap oversized sin Content-Length y su documentación.
- **Backlog vivo:** 20 PR abiertas en consulta GitHub directa. No reutilizar conteos 19/28 anteriores.
- **PR #251 — retención auth:** Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base main registrada `fc332946a9128e92ce39a3eb1ef1ee7ebd261598`, compare 22 ahead/3 behind, mergeable. 11/11 workflows PR SUCCESS y 2/2 push security scans SUCCESS. Implementa Cron horario de cleanup con límite 500 filas por tabla, `FOR UPDATE SKIP LOCKED`, retención 48 h, preview skip y PostgreSQL integration bajo `microapp_runtime`. No mergear ni activar hasta que Neon main tenga `auth_bootstrap_attempts` y login/runtime grants verificados.
- **PR #255 — recuperación BCV:** Draft, HEAD actual `c45c8ec050ddf96381968535cb6bddfd24ac1feb`, base #251 `7c6df0016834e2e6f2ca4b4d062c94995e756662`, mergeable. 10/10 workflows pull_request y 3/3 runs push terminaron SUCCESS en este SHA exacto; logs confirman 2/2 pruebas PostgreSQL BCV con admin y microapp_runtime. Recupera API/UI/cron de #227 y el fix de persistencia de #250, sin duplicar migration 0013. Incluye parser streaming 2 MB, fechas BCV en español, decimal `NUMERIC(18,8)`, idempotencia, latest/history, conversión exacta y pruebas admin/runtime.
- **Regla BCV:** días hábiles seleccionan la fecha efectiva de hoy; sábado/domingo usan la fecha futura más próxima publicada para el siguiente día hábil. Un registro futuro no bloquea insertar una fecha anterior faltante; un registro futuro stale bloquea selección de fechas posteriores. Las fechas futuras se limitan a 7 días. No existe aún calendario bancario oficial para feriados entre semana: la API falla cerrado y el catálogo suspende conversión si falta la fecha exacta. No usar tasa aproximada ni terceros.
- **PRs fuente BCV:** #227 fue reabierta como ancla temporal de dependencia/procedencia porque #228–#233 aún apuntan a su familia de ramas; sigue Draft y no es merge-ready. #250 está cerrada como supersedida; su corrección mañana→hoy está preservada en #255. #254 también está cerrada como duplicado. #254 fue cerrada como duplicado recuperado por #255.
- **PRs supersedidas:** #218–#226 fueron cerradas tras recuperar o verificar sus cambios únicos. El cleanup útil de #218 quedó preservado en #251. #254 está cerrada sin merge; su implementación se copió a #255.
- **Checkout stack audit:** #229–#231 están mayormente supersedidas por money engine/CatalogPanel/ProductForm ya presentes en main; migration 0014 de #228 es idéntica a la canónica. #232 aporta `docs/sdd/SALES_CHECKOUT_MODEL.md`, ya recuperado y actualizado en esta rama documental. #233 conserva handler/tests únicos. Bloqueador detectado: migration 0015 aún exige BCV `effective_date = hoy`, incompatible con la tasa del siguiente día hábil en fin de semana; requiere migration 0017 que alinee el trigger con `findApplicableBcvRate`. La migration 0015 ya impone una moneda y pago exacto completo; no se encontró aprobación funcional explícita registrada, confirmar antes de activar checkout.
- **Documentación:** esta reconciliación está en PR #253 (Draft), base main `c4be53ea3247c69206a79ebe5fa2f875a4f9aac4`. Mantener el snapshot superior actualizado y conservar debajo solo historia explícitamente supersedida.
- **Neon — evidencia solo lectura:** rehearsal `br-curly-poetry-b7dxsddm`, parent main `br-summer-math-b7297a60`; ambas huellas 133 columnas, 204 constraints, 46 índices, 17 relaciones, 15 tablas. En rehearsal existen logins migrator/runtime; runtime aún sin grants de tabla y no hay `schema_migrations`, `auth_bootstrap_attempts`, warehouses ni conteos. No se ejecutó baseline ni migraciones. Neon main sigue intacta.
- **Producción:** **NOT READY**. No se modificaron Neon main, secretos, Cloudflare productivo, DNS, billing ni datos reales. No activar Cron ni convertir precios en producción antes de completar migraciones, runtime identity/grants, fuente BCV y calendario de feriados.

- **PR #256:** fusionada en `a38463ea00415c7601d716132e70a29e381a2e34`; alinea el fixture sintético de backup/restore con el esquema sin descuentos sin modificar migraciones ni código de aplicación. Checks PR exactos verdes; post-merge verificados: 10/10 check-runs y 8/8 push workflows SUCCESS, incluidos Cloudflare Pages y Workers builds.

### Próximos pasos obligatorios

1. Obtener revisión independiente de #255; los 10 workflows pull_request y 3 runs push ya pasan en el SHA exacto `c45c8ec050ddf96381968535cb6bddfd24ac1feb`.
2. Revisar la integración BCV en PostgreSQL con login `microapp_runtime`, especialmente selección de fin de semana y comportamiento ante fila futura stale.
3. Obtener revisión independiente; mantener #255 Draft hasta terminarla.
4. Mantener #251 Draft hasta completar el gate Neon rehearsal/adopción y probar el Cron con runtime login real.
5. Recuperar #228–#233 en orden sobre una base vigente, preservando money engine y checkout sin reintroducir migraciones duplicadas.
6. Reconciliar #200 y cerrar solo PRs realmente supersedidas tras comparar diffs y dependencias.


---

## Reconciliación de PR y dependencias — 2026-11-07 UTC

- GitHub consultado en vivo: **28 PR abiertas**. Main: `fc332946a9128e92ce39a3eb1ef1ee7ebd261598`. No reutilizar el snapshot anterior de 25/26 PR.
- [PR #250](https://github.com/BTF14/Micro-app/pull/250), corrección BCV mañana→hoy: HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base #227 `83cf96b7fcb7b0e304f676d21ab721de61364a59`, 9 ahead/0 behind, Draft. Seis workflows del SHA exacto success: CI push/PR, migration runner push/PR, Security scan y Secret history scan. CI ejecutó PostgreSQL real en servicio desechable; probó insertar mañana antes que hoy, conservar ambas fechas, elegir hoy con fecha America/Caracas e idempotencia. La suite solo corre con CI=true y localhost/127.0.0.1/microapp_test. Sin reviews ni review threads.
- [PR #227](https://github.com/BTF14/Micro-app/pull/227) HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 13 workflow runs success (6 pull_request + 7 push). Sigue Draft y apilada sobre #226; sus checks no sustituyen la corrección ni el CI de #250.
- [PR #200](https://github.com/BTF14/Micro-app/pull/200) HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 17 workflow runs success, pero compare con main actual es **diverged 37 ahead/14 behind** y GitHub indica no mergeable. Main ya tiene migraciones canónicas 0005–0016; #200 usa una secuencia distinta que vuelve a numerar inventario/roles/auditoría/ledger. Hay solapamiento amplio en auth, catálogo, tenant context, workflows, lockfile y migraciones. No rebase/merge automático: reconstruir los cambios únicos sobre main y preservar una única secuencia de migraciones.
- [PR #204](https://github.com/BTF14/Micro-app/pull/204) HEAD `a8e726e811e5b44b1561982be3b064059f505722`: base histórica #200 en `5fbc17a48b65076cf5609a7a054bbd125a3a5d1e`; contra #200 actual diverge 8 ahead/5 behind. Su único archivo cambiado es `inventory-counts.integration.test.ts`. La finalidad (fixtures por test) ya está presente en main y evolucionó: main usa `beforeEach`, crea warehouse y product por test y `seedInventoryBalanceFor` registra fixture ledger. No re-aplicar a ciegas; comparar la suite completa y, si no queda cambio único, cerrar #204 como supersedida con evidencia.
- PRs #205/#207/#208/#209/#210 llevan comportamiento que ya está en main: #205 idempotency schema/handler y los 21 nombres de pruebas de la rama están en main (24 tests); #207 audit append-only SQL es byte-identical a main 0008 (assertions solo difieren en comentario del filename); #208 own-shift role SQL es byte-identical a main 0007; #209 count-ledger SQL es byte-identical a main 0009 (assertions solo difieren en comentario); #210 balance↔ledger SQL es byte-identical a main 0010 (assertions solo difieren en comentario). Aún revisar diffs restantes de tests/workflows/docs antes de cerrar como supersedidas.
- Pila de migraciones/auth: #224→#225→#226→#227 está apilada sin divergencia interna, pero depende de la cadena anterior. #218 fue retargeteada desde la cerrada #215 a la PR activa #211 (HEAD #218 `2115d66cca18ee094ee3b3f8148ac6a61df040da`, 51 ahead/0 behind). #214 está supersedida por #213, ya fusionada. Corrección importante: el handoff OAuth de #215 ya está integrado en main vía #240; `0005_auth_bootstrap_attempts.sql` en main es byte-identical a la antigua `0010` de #215/#218 y main `google-auth.ts` implementa handle/state hash y consumo atómico. #218 conserva una copia obsoleta que usa el rate limiter duplicado de #214 y no el camino moderno `consumeAuthRateLimit` + `readBodyWithinLimit`; no reintroducir el handoff ni la migración duplicados. El comportamiento único de cleanup ya fue portado en PR #251 (Draft), sobre main: cron cada hora solo con `APP_ENV=production`, elimina rate-limit inactivos y handoffs expirados hace más de 48 h, preview skip y pruebas PostgreSQL. HEAD `a8e726e811e5b44b1561982be3b064059f505722`; 10/10 workflows PR SUCCESS, incluido el test con login `microapp_runtime`. No mergear aún: Neon main sigue sin `auth_bootstrap_attempts` ni logins `microapp_runtime`/`microapp_migrator`; el Cron fallaría hasta que se complete la adopción segura del esquema y grants. #218 sigue abierta para auditar otros deltas únicos.
- No se fusionó ninguna de estas PR. No se tocaron Neon main, datos reales, secretos, Cloudflare productivo, DNS ni billing. Producción sigue **NOT READY**.

### Orden de recuperación
1. Reconstruir #200 sobre main actual, conciliando migraciones y preservando catálogo/inventario único.
2. Verificar que #204 no aporta más que fixture isolation ya presente y ampliada en main; si se confirma, documentar y cerrar como supersedida. Auditar #205–#211 contra las implementaciones ya integradas.
3. Mantener #251 Draft hasta que Neon tenga el esquema/grants requeridos mediante el gate aprobado; terminar auditoría de los deltas de autorización de #218 sin recuperar copias obsoletas.
4. Revalidar la cadena de runtime/migrator y el runner frente a las migraciones ya canónicas en main.
5. Mantener #250 como corrección verificada en su rama apilada; no fusionarla hasta reconstruir una base actual y repetir los gates sobre el HEAD resultante.

## Reconciliación en vivo — Neon rehearsal y BCV — 2026-11-07

- Neon project micro-app-db (ID_PROYECTO_NEON_REDACTADO), PostgreSQL 18. La rama principal br-summer-math-b7297a60 sigue sin schema_migrations, no tiene microapp_runtime ni microapp_migrator, y conserva 15 objetos de aplicación propiedad del owner. Solo se hicieron SELECT.
- La rama rehearsal-baseline-20261107 (br-curly-poetry-b7dxsddm) existe y está ready. Tiene los roles de aplicación y los 15 objetos transferidos a microapp_migrator; no tiene ledger y todavía no ejecutó adopt-baseline.sh apply ni migrate.sh.
- SELECT usando logins directos confirmó que microapp_migrator y microapp_runtime pueden conectarse. Runtime aún no tiene privilegios de tabla (esperable antes de 0003–0016). neondb_owner conserva ADMIN OPTION con SET FALSE/INHERIT FALSE sobre ambos roles. No se probó aún el runtime después de aplicar grants ni el runner real.
- No ejecutar las migraciones pegadas manualmente por SQL: debe ejecutarse el script exacto adopt-baseline.sh/migrate.sh contra la rama de ensayo, con logins directos y comparación de filas. Neon main no se tocó.
- PR #248 está fusionada en fc332946a9128e92ce39a3eb1ef1ee7ebd261598; Claude reportó 10/10 checks post-merge. La consulta de status contexts no devolvió contextos; no confundir eso con los check-runs de Actions.
- Backlog GitHub en vivo: **28 PR abiertas** en la consulta del 2026-11-07; el snapshot de 25 PR de esta sección quedó supersedido por la reconciliación al inicio del archivo. #244–#248 están fusionadas.
- Reconciliación de #227: la migración 0013_bcv_official_rate_precision_and_grants.sql ya está en main y es byte-identical a la del branch #227 (SHA de blob 2d3f5d6f8daf091e0ce25f921b517566c4c91475). Sin embargo, apps/api/src/exchange-rates.ts, tests, route registration, scheduler y UI BCV no están en main. No fusionar #227 completo: rescatar solo cambios de aplicación que sigan únicos y revisar su CI/configuración sobre el esquema ya integrado.
- Hallazgo BCV corregido en PR #250: se eliminó el filtro que impedía insertar hoy si mañana ya estaba almacenada. La regresión PostgreSQL mañana→hoy, fecha America/Caracas e idempotencia pasó en los 6 workflows del HEAD exacto `081ec1026f4bda889a633bb3fcbe420433e13336`. #250 sigue Draft y apilada sobre #227; no está integrada.
- Producción NOT READY: faltan adopción/migraciones en Neon main con autorización específica, runtime grants reales, secreto DATABASE_URL apuntando a microapp_runtime, smoke autenticado, BCV validado, checkout E2E, restore probado y cierre de los gates P0/P1.

---

## Ensayo en rama Neon — 2026-11-07 UTC

- Rama `rehearsal-baseline-20261107` (copia de `main`; producción intacta). Dos hallazgos reales corregidos en `adopt-baseline.sh`: (1) `neondb_owner` solo tiene ADMIN OPTION sobre roles creados, sin SET → se concede SET solo durante la transacción y se revoca; (2) el nuevo dueño necesita CREATE en `public`. Con eso, la transferencia de propiedad de los 15 objetos funciona y el estado de membresías queda compatible con el preflight del runner.
- Pendiente de demostrar: `migrate.sh` 0003–0016 y pruebas negativas con logins reales `microapp_migrator`/`microapp_runtime` sobre Neon (requieren red; las ejecuta el propietario contra la rama de ensayo).

---

## Adopción de baseline — 2026-11-07 UTC

- Nuevo `scripts/db/adopt-baseline.sh` + huella `baselines/0002.schema.txt`. La huella de Neon `main` coincide con 0001+0002 del repositorio (columnas, constraints, índices, relaciones). CI prueba adopción, deriva, rechazo sin confirmación, runner hasta 0016, conservación de filas y rechazo de readopción.
- **No aplicado en Neon.** Falta ensayo en rama Neon (¿puede `neondb_owner` transferir la propiedad a `microapp_migrator`?) y autorización específica. Producción sigue NO LISTA.

---

## Neon: nivel de esquema real y plan de adopción — 2026-11-06 UTC

- Lectura solo-`SELECT` de Neon: esquema en **0001+0002** (15 tablas); sin 0003–0016 ni `schema_migrations`; 1 org, 1 usuario, 1 allowlist, bootstrap consumido, 6 sesiones, 0 filas de negocio; PITR 6 h. El propietario afirma que no hay datos reales de negocio.
- **El código de #244/#245 ya desplegado depende de tablas ausentes en Neon:** las rutas autenticadas de catálogo/inventario fallarán en producción hasta adoptar el esquema. Build y preview exitosos no prueban lo contrario.
- Plan por fases (ensayo en rama Neon → producción → cambio de `DATABASE_URL` por el propietario): `docs/security/NEON_MIGRATION_APPLICATION_PLAN.md`. Ninguna fase de escritura está autorizada.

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

# Checkpoint técnico vivo — 2026-11-06

- main verificado en SHA 38e1d61acc083b3c0b9b73edcb2bc7887ca56872.
- PR #242 (registro de recuperación) fusionada en 7a719d593248341aac86b1ded980d5bb9a6f94e8.
- PR #243 (migraciones canónicas 0001–0015, assertions y runner fail-closed) fusionada en 38e1d61acc083b3c0b9b73edcb2bc7887ca56872. Su HEAD final 481f3b956c96c50b6f956541d1d675646fe66b51 pasó 10/10 workflows, incluyendo PostgreSQL migration validation y migration-runner validation.
- El bundle de migraciones ya está en main. No se ha ejecutado contra Neon producción; la base poblada sigue sin ledger y sin login roles dedicados. El baseline/adoption plan y la autorización específica siguen siendo obligatorios.
- Frente activo: feat/recover-inventory-application-20261106. Portando API y UI de catálogo, creación/edición de productos, BigInt decimal compartido, conteos de inventario idempotentes, locking tenant/branch/warehouse/balance, own-shift authorization, bounded streaming request bodies y aislamiento de previews. Se añadieron pruebas unitarias e integración con roles admin/runtime.
- Se exige Idempotency-Key en creación de conteos; el contrato de DB conserva columnas nullable solo para compatibilidad histórica.
- Política sin descuentos preservada: no hay operaciones discount en autorización ni campos discount en formularios.
- El catálogo se presenta en USD; no se inventa conversión VES hasta integrar y validar BCV. En #227 quedó registrado un riesgo: almacenar primero una tasa con fecha efectiva de mañana puede bloquear la tasa del día actual. Debe corregirse y probarse antes de habilitar el endpoint BCV.
- PR #244 está abierta en Draft. Diez workflows comenzaron en el SHA inicial; cualquier commit posterior supersede esos resultados. Consultar el HEAD y las conclusiones actuales en GitHub antes de decidir Ready/merge.
- No se realizaron escrituras Neon, cambios de roles/grants, secretos, datos reales, DNS, Cloudflare manual, billing ni despliegue manual. Producción NOT READY.

## Próximos pasos
1. Abrir PR Draft para la rama de recuperación y ejecutar todos los workflows en el HEAD exacto.
2. Corregir fallos reales de tests/typecheck/build/privilegios antes de quitar Draft.
3. Tras integración, recuperar inventory read/movement APIs y completar BCV (incluido el bug de fecha efectiva) antes del checkout app handler.
4. Reconciliar y cerrar las PR originales solo después de rescatar y verificar todos sus cambios únicos.
5. Mantener el gate de Neon producción separado: revisar baseline/adoption y pedir autorización específica antes de cualquier escritura o cambio de roles/grants.


## OBJETIVO DEL PROPIETARIO — CIERRE DEL BACKLOG DE PR Y PRODUCCIÓN (2026-11-06)

- El propietario ha reiterado que hay 26 PR en el backlog que deben completarse y llevarse a integración. Recontar el backlog en GitHub antes de cada informe; el 26 es el snapshot comunicado, no un conteo perpetuo.
- Cada PR se completa, revisa y fusiona individualmente cuando diff/base/dependencias, pruebas, seguridad, reviews solicitadas, checks del SHA exacto y branch protection estén íntegramente satisfechos. La autorización permanente de merge sigue vigente; no pedir permiso repetido. No fusionar en bloque ni dejar elegibles esperando innecesariamente a que acabe todo el backlog.
- La preparación global de producción exige además demostrar end-to-end y cerrar P0/P1 de migraciones/baseline, permisos efectivos runtime/migrator/backup, integridad de datos, autenticación/autorización, importes decimales sin descuentos, BCV verificable, backups/restore y RPO/RTO, alertas, seguridad, coste $0, despliegue y smoke test autenticado de producción.
- Una PR no se fusiona si depende de infraestructura, tablas, roles, secretos o datos aún no disponibles y validados en destino. La autorización de merge no autoriza escrituras ni cambios sensibles en Neon main, migraciones remotas, secretos, DNS, Cloudflare manual o billing.
- Mantener tablero vivo de todas las PR pendientes: objetivo, base/head, dependencias, estado de checks, bloqueo, acción y decisión (integrar/consolidar/cerrar duplicado). Máximo dos frentes activos.
## CHECKPOINT VIVO PRIORITARIO — 2026-11-06 03:49 UTC — post PR #240 y auditoría Neon

**Fuente de verdad:** GitHub/Neon consultados en vivo. Este bloque supersede los snapshots anteriores de esta sección; no reescribe el historial del diario.

- Repositorio: `BTF14/Micro-app`; `main` verificado en `71d6434a1877b5e618a093e60472621af8ef790f`.
- PR #240 fusionada: merge SHA `71d6434a1877b5e618a093e60472621af8ef790f`; 9/9 check-runs SUCCESS sobre ese SHA (Pages, Workers Build, verify, análisis JS/TS, Trivy, Chromium, migraciones y secret-history). Esto no equivale a smoke test autenticado de producción.
- PR #213 fusionada: `0f2c142a8e3dc624437e3c6c36c0951c64d3890b`; rate limiting OAuth ya está en main.
- Backlog: 25 PR abiertas en la consulta actual. PR #215 está cerrada sin merge; #218/#220 siguen Draft y dependen de la antigua rama de #215, por lo que requieren port/rebase sobre el handoff ya fusionado en #240.
- PR #200: HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 33 commits ahead y 2 behind del main actual. 19/19 check-runs SUCCESS en ese HEAD; la base ya no es actual y los checks no resuelven la colisión de migraciones.
- PR #233: HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 9/9 check-runs SUCCESS. Es una pila Draft que incluye inventario, runtime/migrator, BCV, decimal exacto, catálogo y checkout; no fusionar mientras persistan los gates P0 y la base antigua.
- **Migraciones:** main contiene `0005_auth_bootstrap_attempts.sql`. Las ramas de la pila contienen `0005_warehouse_inventory.sql` y una copia idéntica de auth en `0010_auth_bootstrap_attempts.sql` (el SQL 0010 y el 0005 de main comparten blob SHA `ada5d01a555102959ece094946a0920c11d39a66`). Secuencia candidata: 0001 initial, 0002 Google identity, 0003 branch scope, 0004 register shifts, 0005 auth bootstrap (main), 0006 warehouse inventory, 0007 register shift member roles, 0008 audit append-only, 0009 inventory count ledger validation, 0010 inventory balance-ledger coupling, 0011 runtime lock helpers, 0012 runtime grants, 0013 BCV precision/grants, 0014 sales without discounts, 0015 sales checkout. Deben renombrarse conjuntamente SQL/assertions y actualizar workflows/scripts/docs; retirar el duplicado 0010 auth. No se ha aplicado ni probado esta reconciliación todavía.
- **Neon main, solo lectura:** conexión de auditoría `neondb_owner`; no existen logins `microapp_runtime`/`microapp_migrator`; `backup_readonly`, `neon_service`, `neondb_owner` heredan `pg_write_all_data` vía `neon_superuser`; `cloud_admin` tiene `rolsuper=true`. `public.schema_migrations` y `public.auth_bootstrap_attempts` no aparecen; el esquema público sí está poblado (incluye `products`, `inventory_movements`, `auth_rate_limits`).
- El runner `scripts/db/migrate.sh` exige conexión directa como `microapp_migrator` y rechaza esquema poblado sin ledger con `MIGRATION_BASELINE_REQUIRED`. Hoy fallaría primero por la ausencia del login migrator; incluso después de provisionarlo se necesita un plan explícito de adopción/baseline, probado y revisado.
- Se dejó comentario técnico persistente en PR #233 (comment ID `6676411612`) con la secuencia candidata y ambos bloqueos.

**Límites:** solo lecturas de GitHub/Neon y un comentario de auditoría en PR #233. No se modificaron Neon, roles/grants, datos, secretos, Cloudflare, DNS, billing ni despliegues manuales. Producción sigue **NO LISTA**.

**Siguiente acción:** consolidar en una única rama integrada la secuencia 0005–0015 y las referencias de CI/assertions, ejecutar todos los tests en PostgreSQL 18 desechable, y diseñar/adaptar por separado el baseline de la Neon ya poblada. No ejecutar migraciones en Neon main ni fusionar endpoints que dependan de tablas ausentes hasta que runtime/migrator, baseline y rollout estén aprobados y verificados.

---

# Estado actual — Micro app

## CHECKPOINT VIVO PRIORITARIO — 2026-11-06 UTC

- `main` actual verificado: `0f2c142a8e3dc624437e3c6c36c0951c64d3890b`.
- **Autorización permanente del propietario:** fusionar PRs a `main` cuando diff, seguridad, branch protection y checks del HEAD exacto estén verificados. La autorización incluye el despliegue automático de Cloudflare Pages/Workers inherente al merge. No volver a pedir confirmación por PR elegible.
- No cubre cambios manuales de Cloudflare, secretos/variables, DNS, billing, roles/grants de Neon, migraciones remotas, escrituras ni datos reales.
- Backlog vivo: **26 PR abiertas**. PR #237, #206 y #213 fusionadas; PR #196 y #214 cerradas como duplicadas/supersedidas tras comparar implementaciones. Issue #53 sigue OPEN/P0.
- **PR #213 integrada:** rate limiting atómico en GET /auth/google (10/10m), POST bootstrap (5/h), GET callback (20/10m); HMAC con GOOGLE_CLIENT_SECRET existente, CF-Connecting-IP, 429/Retry-After y fail-closed 503. No añade secreto ni migración. Merge SHA `0f2c142a8e3dc624437e3c6c36c0951c64d3890b`; checks post-merge de Pages, Workers Builds, CI, Playwright, PostgreSQL migration, Semgrep, Trivy, Chromium y secret-history: SUCCESS.
- **Neon main — auditoría de solo lectura:** `backup_readonly`, `neon_service` y `neondb_owner` son miembros de `neon_superuser`; este hereda `pg_write_all_data` y otros roles. `cloud_admin` tiene `rolsuper=true`. Por tanto `backup_readonly` no es readonly y `neon_service` no es mínimo privilegio. No se leyó DATABASE_URL ni secretos; no se sabe qué rol consume cada binding. No se modificaron roles/grants/datos.
- **PR #200:** vertical slice catálogo/inventario, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 33 commits ahead / 0 behind, 30 archivos de feature. Checks del SHA exacto completados SUCCESS. Se integró main como primer padre y se conservaron los cambios de feature; CI conserva el test rate-limit OAuth y añade migration/assertions 0005 y suites catálogo/inventario. Sigue Draft deliberadamente: las tablas `warehouses`, `inventory_balances`, `inventory_ledger`, `inventory_counts`, `inventory_count_lines` no existen en Neon main. No fusionar endpoints dependientes de un esquema ausente.
- **PR #214 cerrada** como rate limiter duplicado; #213 es la implementación canónica y no requiere AUTH_RATE_LIMIT_HMAC_KEY. El trabajo distinto de bootstrap handoff y streaming body se conserva en #215.
- **PR #215** sigue Draft y apilada sobre #214: preservar handoff server-side y bounded streaming body, portar sobre rate limiter #213 y eliminar dependencia de secreto nuevo; migración 0010 necesita grants runtime reales. No fusionar todavía.
- **PR #224/#226/#227** siguen parte de la ruta runtime/migrator/BCV. #227 no está lista para merge mientras la cadena de migraciones y permisos no esté integrada/verificada.
- No aplicar migraciones 0005–0013 a Neon main sin plan/permiso específico y comprobación de rol migrator, rollback y restore.
- Próximas prioridades: (1) remediar modelo de roles runtime/backup con plan revisado, (2) preparar ruta segura de migraciones 0005–0013, (3) portar bootstrap handoff #215, (4) continuar aplanando pila #207–#233. Producción sigue **NO LISTA**; CI verde no equivale a readiness real.


---

## Estado vivo verificado — 2026-11-04 UTC

- `main` = `2e0f4083ba577de2f301daf8c866bfbdffb5e23f`, merge squash de PR #198. La transición SDD → ODD y su validador documental ya están integrados.
- PR #198 está fusionada. PR #197 está cerrada **sin merge**, supersedida por #198; no describirla como abierta ni Draft.
- PR #196 permanece abierta y Draft, sin merge: rama `feat/catalog-api-vertical-slice-20261104`, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, base registrada `705d3db3220894c7d3baca8dc7e7a6b623dfbb94`. Tras el avance de main por #198, la rama está detrás y GitHub la reporta no mergeable; actualizar/reconciliar la base y volver a validar antes de cualquier decisión de integración.
- PR #196 contiene catálogo tenant-scoped (GET/POST/PATCH, baja lógica), almacenes y conteos opening/physical, migración 0005, ledger y contrato de locking. Estos cambios **no están en main** mientras #196 siga sin fusionar.
- Los 11 workflows asociados al HEAD exacto de PR #196 `c332e740...` terminaron en success. Esa evidencia corresponde a la rama y no elimina la necesidad de actualizarla contra main ni sustituye revisión funcional/seguridad.
- La matriz de permisos por rol está **APROBADA desde 2026-10-31**. Su aprobación no equivale a implementación completa: PR #196 cubre una parte del catálogo/inventario; ventas, pagos, recepciones, reservas, devoluciones, transferencias y autorización de todas las operaciones siguen pendientes.
- Issue #53 permanece abierta hasta completar las rutas aplicables y demostrar aislamiento cross-tenant/rol con pruebas negativas.
- Pendientes de seguridad/operación: rate limiting runtime probado, pruebas de autorización para todas las rutas, RPO/RTO medidos, alerta externa de fallo y confirmación de coste total $0.
- No se fusionó PR #196, no se ejecutaron migraciones ni escrituras contra Neon producción, y no se promovieron previews a producción.

## Actualización de gobernanza ODD — 2026-11-04

- El flujo operativo predeterminado pasa a **Organic Driven Development (ODD)**; ver `docs/ODD_WORKFLOW.md`. SDD deja de ser el workflow activo, pero los documentos `docs/sdd/` siguen siendo contratos, modelos y decisiones de dominio vigentes.
- PR #197: abierta, Draft, sin merge; título `chore: adopt ODD and streamline agent governance`. Rama `chore/agent-governance-speckit-20261104`. Consultar el HEAD actual en GitHub; esta PR recibió varios commits documentales después de crear este checkpoint.
- Se añadió `docs/ODD_WORKFLOW.md` y el registro de trabajo `odd/tasks/agent-governance-odd-adoption.md`. `AGENTS.md`, Constitución y perfiles de agentes fueron alineados con ODD.
- `docs/SDD_WORKFLOW.md` es ahora un redirect histórico. La propuesta Spec Kit v1.3.0 se archivó porque la CLI nunca se instaló ni ejecutó; no debe tratarse como herramienta activa.
- ECC y `tester-army/e2e` fueron revisados documentalmente. Ninguno se instaló, ejecutó ni añadió al CI. ECC se evaluará por componentes; E2E agentic solo como piloto opcional, complementario a pruebas deterministas.
- No se tocaron `main`, PR #196, PR #190/#193, issue #53, Neon producción, datos reales, secretos, dependencias, hooks ni despliegues.
- HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 9/9 workflows asociados terminaron en success (CI, Playwright E2E, migraciones PostgreSQL, Semgrep, Security, Secret history, Dependency Review, documentación y dashboard). ODD-09 quedó cerrado con esa evidencia. Este checkpoint documental genera commits adicionales; volver a consultar el HEAD y sus checks antes de cerrar la PR. No fusionar ni marcar producción lista.

---

## Estado operativo vigente — 2026-11-01 UTC

- **Estándar frontend aprobado:** `docs/FRONTEND_DESIGN_STANDARD.md` fija el estándar transversal UI/UX, responsive y WCAG 2.2 AA. Se integra en `AGENTS.md`, `micro-app-stack-guidance` y la documentación de accesibilidad. Es una adopción documental; no modifica la UI ni declara auditadas las pantallas existentes.

- Repositorio: `BTF14/Micro-app`. `main` verificado: `7ff887328f25cffff69ccb9e89bbb1ba25200aea` (merge PR #191, 2026-11-01). Consultar GitHub en vivo antes de cualquier acción posterior.
- PR #187 (merge `40244698e95d78122011019e456f3d8b392fb05c`): corrige `docs/sdd/role-permission-decision-matrix.md` §2 (caja) — se había aprobado (PR #182) una fila que permitía a Owner/Admin cerrar/reabrir el turno de otro miembro, lo cual contradecía una decisión de arquitectura ya fijada en `docs/sdd/REGISTER_SHIFT_MODEL.md` §2/§4 (sin cierre por supervisor; reapertura bloqueada por trigger de PostgreSQL en la migración 0004, para todos los roles incluido Owner). Corregido con filas de denegación explícita y nota de que cualquier excepción futura requiere diseño de permiso, motivo y auditoría aprobados aparte por el propietario. Encontrado durante la auditoría de Seguridad Nivel 1 de esta sesión, no reportado por el propietario.
- PR #188 (merge `c7bd0a198c30d190586aa6acd207d954f41ff7c9`): auditoría de Seguridad Nivel 1 completa, con evidencia en vivo volcada en `docs/SECURITY_ROADMAP.md`.
- PR #189 (merge `88213507d088b82ea9231bbc72f49afade7ec99b`): corrige la precisión del estado de Seguridad Nivel 1 y registra la revisión manual de Dependabot; no modifica runtime.
- PR #190 permanece abierta como Draft, sin fusionar, en `feat/org-catalog-read-endpoint-20261101`; HEAD reportado en vivo `42ed27fd9ce13223c6a2d1fd2a9359d3ec871345`, base `main` `88213507d088b82ea9231bbc72f49afade7ec99b`. Mantenerla independiente y no fusionar sin autorización expresa.
- PR #191 (`docs/FRONTEND_DESIGN_STANDARD.md`) fue fusionada el 2026-11-01. Merge commit y `main`: `7ff887328f25cffff69ccb9e89bbb1ba25200aea`. El estándar frontend y sus referencias documentales ya están en la rama principal.
- PR #191 está abierta como Draft en `docs/frontend-design-standard-20261101`, con el estándar frontend y sus integraciones documentales; no está fusionada. Verificar su HEAD y checks en vivo antes de cualquier decisión.
- **Auditoría de Seguridad Nivel 1 — realizada 2026-11-01, resultados volcados en `docs/SECURITY_ROADMAP.md` (sección "Nivel 1"). Estado real, no "Nivel 1 completo":**
  - **Protección de `main`:** ✅ confirmada en vivo (6 checks requeridos, `enforce_admins: true`, `required_approving_review_count: 0`, sin force-push/deletions, resolución de conversaciones obligatoria). La discrepancia de `required_approving_review_count: 1` registrada el 2026-10-30 ya no está presente.
  - **Backups:** 🟡 **no cerrado.** `backup.yml`, `backup-restore-smoke.yml` (datos sintéticos poblados) y `backup-real-restore.yml` (restauración técnica real) tienen ejecuciones recientes en éxito — ver runs exactos en `SECURITY_ROADMAP.md` y `BACKUP_AND_RECOVERY.md`. **Falta, con evidencia cero hasta ahora:** RPO/RTO medidos de extremo a extremo, alerta de fallo fuera del resumen de GitHub Actions, y confirmación explícita de coste $0. No hay ningún workflow que mida ninguno de los tres (confirmado por `grep` en `.github/workflows/`, 2026-11-01). Este punto bloquea declarar Nivel 1 "completo", no bloquea #53.
  - **Dependabot:** ✅ configuración correcta (npm + github-actions). El endpoint de alertas de la API devolvió 403 con el token de esta sesión (limitación de alcance, no del repo). **El propietario revisó manualmente `https://github.com/BTF14/Micro-app/security/dependabot` el 2026-11-01: 0 alertas abiertas, 15 cerradas** — evidencia de fuente manual (captura de pantalla), no reproducible por API/CI con el token actual.
  - **Cabeceras de seguridad y CORS/bundle (issue #78):** ✅ sin cambios desde PR #183/#185; workflows de verificación siguen en verde en sus últimas ejecuciones (CORS 2026-10-31T23:52:41Z, bundle 2026-11-01T00:08:33Z).
  - **Matriz de permisos — inventario:** ✅ se revisó el punto flagueado externamente (alcance "sucursal" de Inventory vs. `products.stock_quantity` organizacional). La matriz ya documentaba correctamente, desde su aprobación original, que ese alcance se refiere a quién puede operar y no a que el stock esté particionado por sucursal. No se encontró contradicción; no requirió corrección.
- PR #181 (merge `cf13538e5bc68af4fa544efa71dad96d8ea5412a`): añade `.github/workflows/cors-verification.yml`, un workflow de solo lectura que emite los preflight `OPTIONS` reales contra el Worker público desde un runner con salida completa a internet (este y otros sandboxes de IA del proyecto no pueden alcanzar `[HOST WORKER REDACTADO]` ni `HOST_PAGES_REDACTADO`: `403` en el `CONNECT` del proxy saliente, confirmado de nuevo en esta sesión para ambos hosts).
- PR #183 (merge `d8be0c6249a78f64645fcd2a794362c7cb794452`): refuerza ese workflow con aserciones explícitas de código HTTP/código de salida de `curl`, y un tercer preflight que solicita `Access-Control-Request-Headers: authorization,content-type` y exige que se reflejen en `Access-Control-Allow-Headers`.
- PR #185 (merge `51194315b8cbe9138567bdbbd46a08509235de6e`): añade `.github/workflows/frontend-bundle-verification.yml` — descarga el `index.html` público y cada `<script src>` referenciado, y confirma que el bundle realmente publicado (no solo el código fuente versionado) contiene el literal `[URL WORKER REDACTADA]`, fallando si aparece cualquier otro host `*.workers.dev`.
- **Issue #78: CERRADA el 2026-10-31**, con evidencia reproducible real (no solo inferida):
  - CORS: runs [41186202382](https://github.com/BTF14/Micro-app/actions/runs/41186202382), [41186391247](https://github.com/BTF14/Micro-app/actions/runs/41186391247) y la versión reforzada en `main` [41254331839](https://github.com/BTF14/Micro-app/actions/runs/41254331839) (todos `success`). El origen permitido `https://HOST_PAGES_REDACTADO` recibe `Access-Control-Allow-Origin` correcto, `Access-Control-Allow-Credentials: true`, el listado completo de métodos y las cabeceras `Authorization`/`Content-Type` reflejadas; el origen externo `https://attacker.example` no recibe ningún header `Access-Control-Allow-Origin`.
  - Bundle publicado: run en `main` [41255425480](https://github.com/BTF14/Micro-app/actions/runs/41255425480) (`success`) confirma que el JS realmente servido por Pages contiene la URL de API canónica.
  - Ambos workflows quedan como guardia de regresión semanal (lunes 09:00/09:05 UTC) y manual.
  - **Pendiente real fuera del alcance de un sandbox de IA:** verificación autenticada del dashboard de Cloudflare (`FRONTEND_ORIGIN` efectivo del Worker vía panel) — requiere que el propietario la confirme manualmente; los comentarios históricos de #78 ya registran la última vez que se hizo.
- PR #182 (merge `062e5ed671a30d356891d9a28dd5d724045cdfa1`): **matriz de permisos por rol APROBADA** en `docs/sdd/role-permission-decision-matrix.md`. El propietario decidió explícitamente ventas/descuentos (cualquier descuento requiere aprobación Admin/Owner), devoluciones/anulaciones (Cashier anula solo en el mismo turno abierto; tras el cierre, solo Admin/Owner) y gestión de miembros/políticas (solo Owner); delegó explícitamente a criterio técnico catálogo/inventario, mecánica de caja y reportes/auditoría. La aprobación **no implementa nada**: sigue sin existir ningún endpoint comercial ni middleware de autorización en `apps/api/src`.
- Auditoría de callsites (solo lectura, 2026-10-31): `resolveTenantContext`, `resolveBranchContext` y `resolveOpenCashierRegisterShift` son fail-closed y correctos en su lógica SQL (UUID, sesión no revocada/expirada, `is_active` en cada capa), pero **no tienen ningún callsite fuera de sus propios archivos de test** — ninguna ruta HTTP de `apps/api/src/index.ts` los usa todavía. No se encontró ningún defecto que corregir; no se modificó código de producto.
- **Issue #53 sigue ABIERTA**: permanece así hasta que existan endpoints comerciales reales con middleware de autorización siguiendo exactamente la matriz aprobada, y pruebas automatizadas de aislamiento cross-tenant y de rol, con PostgreSQL desechable. La aprobación de la matriz es una precondición satisfecha, no el cierre del issue.
- Arquitectura: un único `organization_members.role` por miembro/organización; `branch_memberships` solo concede/revoca acceso a sucursales y no tiene roles. Inventario sigue organizacional; caja conserva turnos y apertura/cierre ordinario.
- Restricciones: no modificar Cloudflare producción, tráfico, deployments productivos, variables, secretos, DNS, billing, Neon main ni datos reales. PostgreSQL desechable primero. Presupuesto objetivo USD 0. No reescribir historial Git ni `STATE_JOURNAL.md` (append-only).

## Próxima secuencia obligatoria

1. Con Seguridad Nivel 1 auditada y documentada (ver arriba), diseñar e implementar los endpoints comerciales de #53 siguiendo exactamente `docs/sdd/role-permission-decision-matrix.md` (aprobada y ya corregida en su sección de caja), con middleware de autorización servidor-side que use `resolveTenantContext` → `resolveBranchContext` → `resolveOpenCashierRegisterShift` donde aplique, denegando por defecto.
2. Añadir pruebas automatizadas de aislamiento cross-tenant (organización A nunca lee/escribe datos de organización B, ni manipulando IDs) y de aislamiento de rol, en PostgreSQL desechable, antes de fusionar cualquier endpoint comercial a `main`.
3. Registro de auditoría (Nivel 2, punto 7 de `docs/SECURITY_ROADMAP.md`) para acciones sensibles, antes de considerar el gate de #53 completo.
4. No asumir que la aprobación documental de la matriz habilita por sí sola producción. Consultar GitHub y el estado real del código antes de cualquier trabajo posterior.
5. Pendiente, no bloqueante para #53: medir RPO/RTO de backups, confirmar coste $0 y decidir si hace falta alerta externa (fuera del resumen de GitHub Actions); revisar manualmente las alertas de Dependabot en GitHub (el token de sesión no tiene ese alcance).

## Snapshot previo — eliminación segura de rama heredada (histórico; no es estado actual de PR #178) — 2026-10-30 UTC

- La rama original `fix/vercel-api-esm-imports` fue eliminada de GitHub mediante la sesión autenticada del propietario, después de comprobar que el respaldo `archive/legacy-api-esm-experiment-20261020` existía y apuntaba al mismo HEAD exacto: `b1330a5fa547071a5f500f0481ce88109c612f81` (compare devolvió `identical`, 0 ahead / 0 behind).
- Verificación posterior independiente: la búsqueda de ramas no devuelve `fix/vercel-api-esm-imports`; sí devuelve `archive/legacy-api-esm-experiment-20261020`. El respaldo conserva los tres commits. PR #72 permanece cerrada y no fusionada; no se borró ni modificó.
- Alcance de la operación: solo la referencia de rama original. No se modificaron otras ramas, tags, archivos, PRs, settings, deployments, integraciones, Cloudflare, Neon ni producción.
- No integrar el código archivado: es una rama ESM heredada, superada por main. El archive es evidencia/recuperación, no una línea de desarrollo activa.

## Snapshot de continuidad tras PR #177 (histórico; supersedido por el checkpoint superior) — 2026-10-30 UTC

> **BLOQUE HISTÓRICO COMPLETO — NO ES ESTADO ACTUAL.** Todo el contenido desde aquí hasta el siguiente separador horizontal describe observaciones realizadas cuando `main` estaba en `82386c6e...`, antes del merge de PR #178. Los datos de Cloudflare (incluido el 100% de asignación de tráfico), Pages, issues y el próximo orden son históricos y no deben guiar acciones actuales.

**Snapshot histórico verificado — 2026-10-30 UTC.** Repositorio `BTF14/Micro-app`; `main` = `82386c6e9300e06f8fa209aa52995b939a72442a`, merge SHA de PR #177. PR #177 está fusionada; no había PR abiertas en la consulta de continuidad. En la validación post-merge se observaron 9/9 check-runs success y los seis contextos requeridos success; no extrapolar a otros SHA.

**Trabajo documental en curso:** PR [#178](https://github.com/BTF14/Micro-app/pull/178) está abierta como draft sobre la rama `docs/reconcile-role-model-and-cloudflare-20261030`, con base `main` en `82386c6e9300e06f8fa209aa52995b939a72442a`. Snapshot previo a esta corrección: HEAD `a8e726e811e5b44b1561982be3b064059f505722`; sus 9/9 workflows GitHub Actions observados terminaron `success`, y las previews de Pages/Workers reportaron éxito. Ese resultado pertenece exclusivamente a ese SHA. Esta edición documental generará un HEAD nuevo: consultar de nuevo todos sus checks y previews antes de considerar la PR lista. Continuar esa misma PR; no abrir otra.

## Cloudflare — observación autenticada de solo lectura
- **Workers / `API_WORKER_REDACTADO`:** Active Deployment en Producción, versión `IDENTIFICADOR_UUID_REDACTADO`, Build ID `IDENTIFICADOR_UUID_REDACTADO`, commit `82386c6e9300e06f8fa209aa52995b939a72442a` (`main`). El panel mostró **100% de asignación de tráfico** a esa versión. La vista de métricas mostró 0 req/sec y 0% de error en el instante observado; son métricas puntuales, no prueba de ausencia de tráfico histórico ni de CORS correcto.
- **Pages / `micro-app`:** rama de producción `main`, SHA `82386c6e9300e06f8fa209aa52995b939a72442a`, deployment `https://HOST_PAGES_REDACTADO`. La lista visible de variables de entorno de Pages apareció vacía. Sin embargo, el repositorio versiona `apps/web/.env.production` con `VITE_API_BASE_URL=[URL WORKER REDACTADA]`, y `apps/web/vite.config.ts` carga variables del archivo de entorno del modo mediante `loadEnv`. Por tanto, la ausencia en el panel no demuestra que el build carezca de la URL. No se reveló ni modificó ningún valor de configuración del dashboard. El bundle publicado aún debe verificarse para confirmar el valor efectivo.
- **Corrección de interpretación:** un comentario anterior de #78 describía 0% para `49975c43`; la observación posterior y directa de Active Deployment mostró 100% asignado. La lectura anterior no debe usarse como estado actual. No se cambió tráfico, despliegue, variables, secretos, DNS ni configuración.

## Issue #78 — CORS y configuración efectiva
Sigue **ABIERTA**. La versión activa del Worker y el deployment de Pages están identificados, pero **CORS continúa NO VERIFICADO por HTTP real**. Los tests de Hono son simulados y no sustituyen dos preflight reales:
1. `Origin: https://HOST_PAGES_REDACTADO`, `Access-Control-Request-Method: GET`, `Access-Control-Request-Headers: authorization,content-type`.
2. Mismo preflight con `Origin: https://attacker.example`.

Registrar status HTTP y headers `Access-Control-*` solamente. No compartir cookies, tokens ni secretos. El dashboard vacío no demuestra que falte la URL: `apps/web/.env.production` versionado define el Worker y `vite.config.ts` lo carga con `loadEnv`. La página pública muestra el enlace “Continuar con Google” apuntando a `[URL WORKER REDACTADA]`. La inspección no pudo leer el bundle JS ni confirmar el valor compilado para las demás llamadas API; tampoco prueba CORS.

## Issue #53 — permisos comerciales
Sigue **ABIERTA**. La dirección estructural acordada es **un único rol por miembro y organización**, almacenado en `organization_members.role`. `branch_memberships` solo concede/revoca acceso a sucursales; no contiene roles y no permite que una persona sea `cashier` en una sucursal e `inventory` en otra. El rol organizacional aplica uniformemente en la organización. El acceso efectivo a cada sucursal se limita por las asignaciones correspondientes.

La matriz `docs/sdd/role-permission-decision-matrix.md` permanece **NO APROBADA**: esta decisión estructural no aprueba permisos de operaciones. No crear endpoints comerciales, middleware, asignaciones de permisos ni reglas rol→operación antes de aprobación explícita. Las políticas comerciales pertenecen a cada organización; quién puede configurarlas o ejecutar excepciones sigue pendiente. Apertura y cierre ordinario de caja deben seguir el modelo de turnos; no introducir cierres de supervisor incompatibles.

## Límites permanentes
- No desplegar ni cambiar tráfico/configuración de Cloudflare; no modificar secretos, variables, DNS o billing.
- No usar Neon `main` como laboratorio ni ejecutar migraciones remotas; PostgreSQL desechable primero.
- No tocar datos reales. Presupuesto objetivo USD 0.
- No afirmar preparación comercial, CORS productivo, ledger o auditoría comercial implementados.
- La revisión independiente Claude/Codex de PR #172 sigue pendiente/no ejecutada; no convertirla en aprobación.

## Próximo orden reproducible
1. Obtener desde un equipo con conectividad real los dos preflight OPTIONS de #78 y compartir únicamente status + headers `Access-Control-*`.
2. Confirmar, si es accesible, el valor efectivo de `__MICRO_APP_API_BASE_URL__` en el bundle de Pages. La fuente versionada es `apps/web/.env.production`; no cambiar esa variable porque es necesaria para apuntar al Worker.
3. Mantener #53 bloqueada hasta que el propietario apruebe la matriz completa de permisos por operación.
4. Solo después de aprobarla, diseñar autorización server-side y pruebas negativas en PostgreSQL desechable.

---
> **Historial:** las entradas inferiores se conservan por trazabilidad. Sus SHA y estados describen su fecha; este checkpoint y GitHub en vivo prevalecen.

> **Archivo histórico — no usar como estado operativo.** Las entradas siguientes se conservan para trazabilidad y describen estados de su fecha. GitHub en vivo y el checkpoint superior prevalecen.


> **Archivo histórico — no usar como estado operativo.** Las entradas siguientes se preservan para trazabilidad y pueden contener SHA, prioridades o estados correctos solo en su fecha. Para el estado actual, usar el checkpoint superior y verificar GitHub en vivo.



> **Archivo histórico — no usar como estado operativo.** Las entradas siguientes se preservan para trazabilidad y pueden contener SHA, prioridades o estados que eran correctos en su fecha. Para el estado actual, usar el checkpoint de arriba y verificar GitHub en vivo.


> **Estado post-merge PR #172 — 2026-10-30 UTC:** GitHub confirma PR #172 fusionada (merge SHA y HEAD de `main`: `a7fa51d059d35fc679b53de112689a19f37fe967`). HEAD de PR validado: `2301a33810067b99ed9b8bd4e74105e65beff701`. En ese HEAD: 12 check-runs; 11 success y `Cloudflare Pages` seguía `in_progress` en la última consulta. Los seis checks requeridos por protección de `main` estaban completed/success; cero checks fallidos. PR #172 era exclusivamente documental (7 archivos, 413 adiciones, 0 eliminaciones), mergeable y autorizada por el propietario tras revisión manual y CI. Reviews formales: 0; threads inline sin resolver: 0. Codex no completó por límite de uso; revisión independiente Claude/Codex queda pendiente y no se considera aprobada. La preview Cloudflare no es certificación de producción. La matriz `docs/sdd/role-permission-decision-matrix.md` continúa **NO APROBADA**. El merge no autoriza permisos comerciales, endpoints, middleware, migraciones ni cambios de producción. Issues #53 y #78 siguen abiertas.

> **Revisión pre-merge — 2026-10-30 UTC:** PR #172, HEAD previo `6ade1ed1daad8a50b34eb6fd33c5767255d3aa93`, base `main` en `a6db2dcaf57e2a0bf1735eb282c3ac2256cd314c`. GitHub reportó 12/12 check-runs completados con éxito; los seis checks requeridos por protección de `main` están incluidos y verdes. Diff documental: 7 archivos; sin runtime, esquema, migraciones, workflows, secretos, datos ni infraestructura. Revisión manual del alcance y del contenido realizada; no hay reviews formales ni threads inline. La revisión Codex no pudo completarse por límite de uso, por lo que **no se considera aprobada**. Se deja pendiente una revisión independiente por Claude o Codex cuando vuelva a estar disponible; esa revisión futura debe registrar hallazgos y correcciones, pero no invalida esta decisión de fusionar el cambio documental con revisión manual y CI verde. La matriz comercial sigue **NO APROBADA**; este merge no autoriza endpoints ni permisos comerciales. Consultar GitHub en vivo antes de cualquier acción posterior, porque el siguiente commit generará un HEAD nuevo y requerirá sus propios checks.

> **Snapshot de revisión GitHub — 2026-10-30 UTC:** `main` = `a6db2dcaf57e2a0bf1735eb282c3ac2256cd314c`. Antes de esta sincronización, PR #172 estaba abierta y lista para revisión, con HEAD `a8e726e811e5b44b1561982be3b064059f505722`; en ese SHA se observaron 9/11 check-runs success y 2 in progress (`verify` y `Chromium authentication smoke tests`), sin fallos. No había reviews formales ni threads inline. **Este snapshot es histórico y no identifica el HEAD de la rama después de esta edición**: consultar siempre [PR #172](https://github.com/BTF14/Micro-app/pull/172) y los checks del SHA vivo antes de actuar. Pages/Workers son previews, no certificación de producción. Issues #53 y #78 abiertas; matriz comercial **NO APROBADA**. No se modificaron `main`, Neon main, datos reales, secretos, DNS, billing ni configuración de producción.
# Estado vivo — reconciliación de autorización server-side — 2026-10-30 UTC

> **Esta portada supersede los estados operativos anteriores de este archivo.** Las entradas históricas inferiores se conservan como historial; no deben interpretarse como estado actual.

## Estado vivo verificado

- Repositorio: `BTF14/Micro-app`.
- `main` verificado en `a6db2dcaf57e2a0bf1735eb282c3ac2256cd314c`. No se ha modificado `main` durante este bloque.
- Último merge con cambios de runtime: PR #169, merge SHA `be35a0fde3886271b6ed98b7ccc29cc1255d50e5`. PR #170 y #171 fueron reconciliaciones documentales; no alteraron runtime ni esquema.
- PR #172: https://github.com/BTF14/Micro-app/pull/172 — abierta, base `main`, rama `docs/operation-authorization-architecture-20261030`, propuesta documental de arquitectura de autorización server-side. No está fusionada; consultar estado draft/ready y HEAD directamente en GitHub.
- Último checkpoint previamente validado: `87de879b021cd4b68ce4267b138832279d4a043a` (12/12 checks success). Después se realizaron sincronizaciones documentales; el HEAD y sus checks deben obtenerse en vivo, no inferirse de este SHA.
- No hay aprobación formal de la matriz de permisos comerciales. La matriz `docs/sdd/role-permission-decision-matrix.md` permanece **NO APROBADA**.
- Issues #53 y #78 permanecen abiertas; no se modificaron en este bloque. Revalidar estado vivo antes de actuar.
- No se verificó ni se modificó Neon main; migraciones 0003/0004 siguen sin evidencia de aplicación remota. La validación PG18 es desechable/CI.
- No hay endpoints comerciales; los resolvers tenant/branch/shift siguen siendo helpers de contexto, no autorización por operación.
- No se cambiaron secretos, DNS, billing, configuración Cloudflare, datos reales ni despliegue de producción.

## Qué se añadió en PR #172

- `docs/sdd/OPERATION_AUTHORIZATION_ARCHITECTURE.md`: separa autenticación, membresía tenant, scope del recurso y autorización por operación; propone deny-by-default, comprobaciones transaccionales, control TOCTOU/concurrencia, auditoría, catálogo de operaciones y tests negativos.
- Es propuesta técnica, no política de permisos aprobada ni autorización para crear endpoints o migraciones.
- Se amplió la sincronización de continuidad para que el siguiente chat pueda reanudar desde un solo checkpoint consistente.

## Próxima secuencia obligatoria

1. Si se realiza cualquier nuevo commit, verificar de nuevo el HEAD exacto, todos los checks y el diff.
2. La propuesta documental puede revisarse y fusionarse separadamente de la matriz comercial; la matriz debe permanecer NO APROBADA hasta decisión explícita del propietario. No habilitar implementación comercial por efecto de este documento.
3. Obtener decisiones del propietario para permisos por operación, gestión de roles/usuarios, excepciones de caja, descuentos/devoluciones/anulaciones, delegación, configuración de políticas y auditoría.
4. Solo después diseñar/implementar autorización por operación con transacción, locks/isolation, idempotencia y auditoría.
5. Diseñar ledger de caja e inventario antes de exponer operaciones financieras/comerciales.
6. No aplicar migraciones a Neon main ni desplegar producción sin gate y autorización específica.

## Regla de continuidad

Consultar siempre el ref vivo de `main`, el HEAD/base de PR #172, los check-runs exactos y los issues antes de continuar. Este archivo y `HANDOFF_NEXT_CHAT.md` son la portada operativa; las notas históricas inferiores son contexto, no estado vivo.

---

# Estado vivo — post PR #169 — 2026-10-30 UTC

## Estado verificado en GitHub

- Repositorio: `BTF14/Micro-app`.
- Último merge con cambios de runtime: PR #169, SHA `be35a0fde3886271b6ed98b7ccc29cc1255d50e5`. PR #170 (`af08cd913a4e0e155b1b74183a71efc51e5d4646`) fue solo documental; no cambió runtime ni esquema. Resolver el SHA actual de `main` en GitHub antes de cualquier cambio.
- PR #169: cerrada y fusionada; HEAD revisado `0c437509c0ad1a02b91c08d03d9dba62f0e9bd78`; merge SHA `be35a0fde3886271b6ed98b7ccc29cc1255d50e5`.
- PR #166–#170 están fusionadas; #170 fue reconciliación documental post-merge. No hay trabajo de código abierto.
- Checks de PR #169: 8/8 workflows Actions success y checks externos Cloudflare Pages/Workers success en el HEAD revisado.
- Post-merge sobre el merge SHA: 7/7 workflows Actions success (CI, Playwright, migration validation, Security scan, Semgrep, Secret History y Project progress dashboard) y 2/2 checks Cloudflare Pages/Workers success.
- CI post-merge: build/typecheck; unit tests; auth integration 18/18; branch scope 4/4; register shifts 5/5; cashier open-shift integration 7/7 en PostgreSQL 18 desechable. Migration validation 0001–0004 success.
- Reviews formales GitHub: 0; threads inline: 0. Codex no completó por límite de cuota; la revisión manual no se presenta como aprobación externa.
- Issues abiertos relevantes: #53 (seguridad/identidad/aislamiento tenant) y #78 (verificación efectiva Cloudflare); no se modificaron.

## Implementación fusionada en PR #169

- Helper: `apps/api/src/cashier-open-shift.ts`, función `resolveOpenCashierRegisterShift(client, branchContext)`.
- Requiere BranchContext derivado de `resolveBranchContext` después de `resolveTenantContext`; acepta solo rol `cashier`.
- Revalida organización, sucursal, caja, usuario, membresía/rol y asignación activos; filtra por organización, usuario, sucursal y turno abierto.
- Devuelve `null` si no existe turno abierto o el scope ya no es válido. No eleva owner/admin ni permite suplantación.
- Usa `FOR SHARE OF s`; el helper no abre transacciones. Un caller futuro debe invocarlo con el mismo transaction client de la operación si requiere impedir un cierre concurrente.
- Tests unitarios e integración PostgreSQL 18 desechable cubren ausencia/turno propio, usuario inactivo, membresía/rol/asignación revocados, otro cajero, otra sucursal, cross-tenant y cierre concurrente.
- No añade rutas HTTP comerciales ni autoriza ventas/pagos/caja. La matriz de permisos sigue **NO APROBADA**.

## Arquitectura y restricciones vigentes

- Main versiona migraciones 0001–0004. 0003 contiene sucursales/asignaciones; 0004 contiene `registers` y `register_shifts`.
- 0003/0004 no se han aplicado a Neon main. PostgreSQL 18 desechable es el entorno primario de pruebas.
- `resolveTenantContext`, `resolveBranchContext` y `resolveOpenCashierRegisterShift` son helpers aislados; no están conectados a rutas comerciales ni conceden autorización por operación.
- Los turnos no se transfieren; cambio de cajero requiere cierre y nueva apertura. No calcular efectivo esperado/diferencias sin ledger de caja.
- Los builds de Cloudflare del merge commit reportaron success; no equivalen a certificación funcional completa de producción.

## Próxima secuencia

1. Obtener aprobación explícita de la matriz de permisos por rol/organización/sucursal.
2. Diseñar autorización server-side por operación y scope antes de habilitar ventas, pagos, inventario o caja.
3. Diseñar ledger de caja/efectivo esperado, idempotencia y transacciones antes de handlers comerciales.
4. Mantener PostgreSQL 18 desechable como entorno primario; Neon branches solo con valor adicional demostrado.

## Guardrails

- No Neon main como laboratorio ni aplicación remota de migraciones.
- No usar datos reales, secretos, DNS, billing ni Cloudflare settings.
- Los merges a main pueden disparar despliegues automáticos; distinguir builds/previews de verificación funcional productiva.
- Objetivo de coste: $0.
- No afirmar reviews formales/Codex; las PR #166–#169 tuvieron revisión manual documentada, sin aprobación externa.

---

# Checkpoint adicional — políticas comerciales por organización (2026-10-30 UTC)

- Rama de trabajo: `docs/org-policy-architecture-20261030`.
- Base verificada: `main` = `4ab229296d8858c8c553e00a633a762b9c26a81b`; no había PR abiertas al iniciar.
- Se añadió `docs/sdd/ORGANIZATION_COMMERCIAL_POLICY_CONFIGURATION.md`: diseño conceptual de políticas comerciales propiedad de cada organización, versionado, aplicación server-side y snapshots auditables.
- Se corrigieron `docs/sdd/role-permission-decision-matrix.md` y `docs/SAAS_ARCHITECTURE_DECISIONS.md`: no existe umbral universal de descuentos; la organización define si permite descuentos y sus condiciones.
- La matriz de permisos continúa **NO APROBADA**. No se implementaron roles, endpoints comerciales, esquema ni migraciones.
- Alcance exclusivamente documental. No se ejecutó SQL, no se tocó Neon `main`, datos reales, secretos, DNS, billing, Cloudflare ni producción.
- Pruebas runtime: no aplican a documentación; falta revisión final del diff y checks del SHA de PR.
- PR documental activa: [#163](https://github.com/BTF14/Micro-app/pull/163), rama `docs/org-policy-architecture-20261030`. La revisión manual y los checks reportados en HEAD `a8e726e811e5b44b1561982be3b064059f505722` se deben revalidar si cambia el HEAD.
- Próximo gate: cerrar ERD multi-sucursal y resolver aprobación de permisos sensibles antes de implementar autorización comercial. Las políticas comerciales configurables no requieren que el propietario de Micro app establezca reglas de negocio para cada cliente.

---

# Estado vivo verificado tras PR #161 — 2026-10-30 UTC

- **main verificado antes de este checkpoint:** `c7abcb477afd649161176aad8cae707f5e42f632` (merge squash de PR #161). Este mismo checkpoint se integra mediante una PR; consultar el ref vivo de main después de su fusión.
- **PR #160:** fusionada por squash en `be6f19486caf5cf3605c6ca6615f87e305822ea7`.
- **PR #161:** fusionada por squash el 2026-10-30 a las 04:40:49 UTC; merge commit `c7abcb477afd649161176aad8cae707f5e42f632`. Su propósito fue sincronizar el estado post-#160.
- **Checks de PR #161:** 12 check runs completados con `success` en HEAD `a8e726e811e5b44b1561982be3b064059f505722`, incluidos verify, Chromium, postgres-migration, Semgrep, Trivy, secret-history, dependency review, progress dashboard, Pages y Workers Builds. No extrapolar a otros SHA.
- **Alcance #161:** cinco archivos documentales; sin cambios de aplicación, migraciones, workflows, secretos ni infraestructura.
- **Revisión:** Codex no pudo completar revisión por cuota agotada; revisión manual del diff documental completada, sin hallazgos materiales pendientes. No hay reviews humanas ni threads inline.
- **Cloudflare:** Pages y Workers previews exitosos para HEAD de PR; no se obtuvo evidencia de despliegue productivo post-merge.
- **Protección de `main`:** endpoint actual devolvió HTTP 403; la configuración del 26 oct es evidencia histórica, no verificación actual.
- **Estado del producto:** NO LISTO para operación comercial. No hay handlers comerciales; la matriz de permisos sigue sin aprobación; `resolveTenantContext` no aplica permisos por operación ni sucursal.
- **Siguiente prioridad:** arquitectura de autorización y sucursales, consistencia/idempotencia, rate limiting y pruebas PostgreSQL aisladas antes de endpoints comerciales.

---

## Checkpoint histórico post-PR #160


- **main:** `be6f19486caf5cf3605c6ca6615f87e305822ea7` (merge squash de PR #160). GitHub confirmó el ref `refs/heads/main` en este SHA.
- **PR #160:** fusionada el 2026-10-30 a las 04:36:49 UTC. HEAD revisado `fcb4269a459831be7858358c56e90346d5e4e9a6`; merge commit `be6f19486caf5cf3605c6ca6615f87e305822ea7`.
- **Checks de PR #160 en el HEAD exacto:** 12 check runs completados con `success`: verify, Chromium authentication smoke tests, postgres-migration, Semgrep SAST, Trivy, secret-history scan, dependency review, project progress, Cloudflare Pages y Workers Builds (Trivy y secret-history aparecen además en runs de push/PR). No extrapolar estos resultados a commits posteriores.
- **Alcance #160:** nueve archivos documentales; sin cambios de aplicación, migraciones, workflows, secretos, configuración de proveedores, DNS, billing ni SQL.
- **Revisión:** Codex no pudo completar la revisión por cuota agotada en un SHA anterior; se aplicó revisión manual fallback del diff final. No hay reviews humanas ni threads inline registrados. La revisión manual no encontró problemas materiales pendientes.
- **Cloudflare:** Pages y Workers preview del HEAD `a8e726e811e5b44b1561982be3b064059f505722` finalizaron correctamente. No se obtuvo evidencia de un despliegue productivo posterior al merge; no afirmar que producción se desplegó ni que se validó.
- **Protección de `main`:** la API actual devolvió HTTP 403 `Resource not accessible by integration`. SECURITY_ROADMAP conserva la última lectura histórica del 26 oct como histórica, no como estado vivo. No afirmar configuración actual de protección sin nueva evidencia.
- **Continuidad:** el protocolo de checkpoints incrementales está en `docs/AI_COLLABORATION_AND_PR_POLICY.md`; el punto operativo está en `docs/WORK_CHECKPOINT.md`.
- **Estado del producto:** NO LISTO para operación comercial. No existen handlers comerciales; la matriz de permisos sigue sin aprobación; el contexto tenant no aplica permisos por operación ni sucursal.
- **Siguiente prioridad:** cerrar la arquitectura de autorización por operación y sucursal, ERD organización→sucursal→almacén/caja/turno, consistencia/idempotencia financiera y control de abuso/rate limiting antes de endpoints comerciales. Revisar el handoff y checkpoint antes de actuar.

---

## Checkpoint histórico pre-merge de PR #160


- **PR #160:** https://github.com/BTF14/Micro-app/pull/160; abierta, no draft, no fusionada, `mergeable=true`; base `main` SHA `dbc7b6c9cf57113a38cddb4155d2917cc3aaeafc` (revalidar en vivo al reanudar). HEAD anterior a esta sincronización: `bcc667fc6ccd154b8e4f93f041e33d16c29195f0`; checkpoint actualizado después.
- **CI del HEAD anterior:** workflow CI `41002801690` estaba `pending`; otros siete workflows (Dependency review, Project progress dashboard, Database migration validation, Secret history scan, Security scan, Semgrep SAST y Playwright E2E) terminaron `success`. Combined status vacío. No declarar CI global verde. Los nuevos commits requieren nueva comprobación de su SHA.
- **Codex:** review fallida por cuota agotada en `ce4578fed5980631f59206bd45ced3fbefcce346`; no es aprobación. No reintentar mientras siga la limitación.
- **Revisión manual:** diff de PR #160 acotado a ocho archivos documentales. Se detectaron referencias de HEAD/commits obsoletas en WORK_CHECKPOINT y en snapshots de continuidad; se corrige la información de portada y el handoff. Los bloques antiguos en CURRENT_STATE/STATE_JOURNAL son historia y deben permanecer claramente subordinados al estado vivo.
- **Continuidad incremental:** sección 10 de `docs/AI_COLLABORATION_AND_PR_POLICY.md` y `docs/WORK_CHECKPOINT.md` definen y registran checkpoints durante el trabajo.
- **Decisión:** NO fusionar mientras CI requerido esté pendiente/no verificado. Ver `docs/WORK_CHECKPOINT.md` para evidencia, limitaciones y secuencia exacta.
- **No se modificó:** código de aplicación, migraciones, workflows, secretos, Cloudflare/Neon settings, DNS, billing ni producción.
- **Siguiente acción:** verificar HEAD nuevo y CI exacto; revisar los documentos de continuidad actualizados; solo fusionar PR #160 cuando todos los checks requeridos estén completos y no haya hallazgos materiales.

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

# Continuidad prioritaria — 2026-10-30 UTC (Pages audit completada)

> Este bloque prevalece sobre notas inferiores. Continuar en la misma PR #158 y no crear otra PR para esta documentación.

- **PR #158:** https://github.com/BTF14/Micro-app/pull/158; abierta, draft, no mergeada. Rama `docs/workflow-deployment-audit-20261030`.
- **GitHub Actions:** corregida la clasificación anterior. Solo `secret-history-scan.yml` (push todas las ramas) y `security-scan.yml` (push sin filtro) presentan duplicación general potencial con PR. Los otros workflows tienen filtros de rama/path o dispatch/schedule. No cambiar triggers hasta verificar contexts requeridos.
- **Cloudflare Workers:** Workers Free $0; cuotas observadas 100k requests/día, 10ms CPU/request, 3.000 build minutes/mes, 100 Workers, 5 cron triggers. Worker `API_WORKER_REDACTADO`: main identificada como producción; docs branches como previews. PR #158 tiene previews de Worker exitosas.
- **Cloudflare Pages:** proyecto `micro-app`, repo `BTF14/Micro-app`, producción branch `main`; push a main dispara producción. Último deploy productivo observado activo para commit `1ee1808af4aae484a71dc24750237ff4f4d934a0`, timestamp `2026-10-30T01:30:08.9457Z`, URL de deployment `https://HOST_PAGES_REDACTADO`. Proyecto base `https://HOST_PAGES_REDACTADO`.
- **Previews Pages:** cada commit en ramas no productivas crea preview. PR #158 commit `79be208` preview successful en `https://HOST_PAGES_REDACTADO`; commit `d3f056b` preview successful en `https://HOST_PAGES_REDACTADO`. Vista mostró 15 despliegues recientes (1 prod + 14 previews), 1.100 en historial; 15 visibles successful. No equivale a validar toda la historia.
- **Pendiente Pages:** Settings no cargó; build command, output dir, root dir, framework, build env, Functions, redirects, headers y uso/cuotas account-level no disponibles. No inventar.
- **Custom domain:** no se vio; solo pages.dev.
- **CI/CD:** Pages confirma auto-deploy main + previews non-main. Un merge a main puede desplegar frontend a producción aunque no haya workflow Pages deploy en GitHub. No fusionar sin autorización explícita.
- **Branch protection:** rulesets API vacío y endpoint legacy 403; estado real no confirmado.
- **Guardrails:** no Codex, no Neon main/SQL, no secretos/datos reales, no pagos, no modificar Cloudflare/DNS/tráfico, no merge/deploy sin permiso explícito. Coste objetivo USD 0; capacidad SaaS sin medir.

## Siguiente trabajo
1. Revisar Settings de Pages en solo lectura para completar root/build/output/runtime/Functions/redirects/headers.
2. Verificar los checks requeridos de GitHub por método accesible; no inferir protección ausente por 403.
3. Evaluar una reducción focalizada de los triggers push amplios, sin implementarla hasta saber los contexts requeridos.
4. Revisar diff y checks de PR #158 en su SHA exacto. Mantenerla draft y sin merge.
5. Continuar arquitectura multi-tenant y capacidad con pruebas sintéticas aisladas.

---

# Continuidad prioritaria — 2026-10-30 UTC (auditoría Cloudflare + corrección CI/CD)

> Este checkpoint prevalece sobre las notas anteriores de la auditoría de workflows. Verificar GitHub en vivo antes de cualquier operación.

- **Repositorio:** `BTF14/Micro-app`; PR de trabajo [#158](https://github.com/BTF14/Micro-app/pull/158), abierta y draft; no fusionada.
- **PR #158 HEAD observado antes de esta actualización:** `d3f056b780ddad62deb5c1e1c0f1679bba19bb50`; base `main` = `1ee1808af4aae484a71dc24750237ff4f4d934a0`.
- **Corrección crítica de auditoría:** la afirmación previa de siete workflows push+PR sin filtros fue incorrecta. La inspección directa de los 15 YAML muestra que solo `secret-history-scan.yml` (push todas las ramas) y `security-scan.yml` (push sin filtro) tienen duplicación potencial general con PR. CI y Playwright limitan push a main; migration y project-progress usan listas explícitas de ramas; Semgrep limita a main; SDD, AutoSkills, Dependency Review, Daily Dependency Watch y Backup Restore Smoke tienen filtros de paths/branch según el detalle en [WORKFLOW_AND_DEPLOYMENT_AUDIT.md](WORKFLOW_AND_DEPLOYMENT_AUDIT.md). No cambiar triggers todavía.
- **Cloudflare:** acceso al panel confirmado con TinyFish, inspección de solo lectura. Plan Workers Free ($0/mes); cuota observada 100.000 requests/día, 10 ms CPU/request, 3.000 build minutes/mes, 100 Workers, 5 Cron Triggers. Snapshot del panel: 183 requests, 0 errores y 106,68 build minutes en las últimas 24h; la vista del Worker también reportó 85 invocaciones y CPU P90 10 ms. Son métricas observadas, no benchmark ni capacidad garantizada.
- **Worker:** `API_WORKER_REDACTADO` en `workers.dev`, conectado a `BTF14/Micro-app`. `main` figura como producción; ramas `docs/...` como previews. PR #158 obtuvo comentario automático Cloudflare Workers con preview deployment successful para commit `d3f056b7`, URLs distintas de commit y branch preview. No es producción.
- **Pages:** proyecto `micro-app`, `https://HOST_PAGES_REDACTADO/`, conectado al mismo repo. PR #158 obtuvo comentario automático Pages preview successful para `d3f056b`. Historial detallado de versiones/producción y consumo Pages no pudo extraerse.
- **Observabilidad:** Logs y Traces aparecían desactivados en la vista de Worker. Evaluar sin registrar secretos, cookies, tokens o datos personales.
- **Pendiente:** verificar Pages production branch/build settings/uso; confirmar uso real y alertas Workers/Pages; decidir si limitar pushes de secret-history/security tras revisar contexts obligatorios.
- **Protección GitHub:** rulesets API devolvió lista vacía; branch-protection endpoint legacy 403 por permisos. Estado real de protección/contextos requeridos NO CONFIRMADO.
- **Producción NO lista:** API aún carece de endpoints comerciales y autorización por operación/sucursal; capacidad multi-tenant no medida.
- **Guardrails:** no Codex; no Neon main/SQL remoto; no secretos; no datos reales; no pagos/upgrade; no cambios de Cloudflare/DNS/tráfico; no merge ni deploy sin autorización explícita específica. Objetivo USD 0.

## Próximas acciones
1. Completar revisión read-only de Pages y sus settings/versiones/consumo.
2. Confirmar contexts de checks y evaluar una única optimización CI dirigida a los dos workflows con push amplio.
3. Actualizar documentación/handoff y revisar PR #158 diff/checks del SHA exacto.
4. Continuar arquitectura multi-tenant y pruebas sintéticas aisladas; no habilitar operaciones comerciales antes de aprobar matriz de permisos y modelo branch/warehouse/register/shift.

---

# Continuidad prioritaria — 2026-10-30 UTC (post PR #157)

> Este checkpoint sustituye los estados inferiores que todavía describen PR #157 como abierta o main en el SHA anterior. Verificar GitHub en vivo antes de cualquier operación.

- **Main verificado:** `1ee1808af4aae484a71dc24750237ff4f4d934a0`, merge squash de [PR #157](https://github.com/BTF14/Micro-app/pull/157). PR #157 está cerrada y fusionada; su HEAD fue `6eb464c950f195ec67350977575aef77e9790e1d`.
- **Checks de PR #157:** el conector devolvió ocho workflow runs para el HEAD exacto y todos terminaron `success`: CI, Playwright E2E, Database migration validation, Semgrep SAST, Security scan, Secret history scan, Project progress dashboard y Dependency review. La consulta es de primera página. El combined status devolvió vacío y no se recuperó evidencia post-merge para el merge SHA; no afirmar CI post-merge.
- **PRs abiertas:** [PR #158](https://github.com/BTF14/Micro-app/pull/158), documental y en borrador. Antes de abrirla no había otras PRs abiertas.
- **Workflows/deploy:** auditoría de los 15 YAML en [WORKFLOW_AND_DEPLOYMENT_AUDIT.md](WORKFLOW_AND_DEPLOYMENT_AUDIT.md). No hay workflow de GitHub Actions que despliegue Pages o Workers. Los builds de Cloudflare observados anteriormente apuntan a integración Git externa; su configuración efectiva no es visible desde el repo.
- **Riesgo de merge:** un push a `main` puede activar el despliegue externo de Cloudflare. No fusionar cambios —aunque sean solo documentación— sin autorización explícita de producción y sin conocer la configuración de esa integración.
- **Duplicación CI:** siete workflows escuchan a la vez `push` y `pull_request` sin filtros de branch/path; `sdd-docs-validation` sí limita `main` y paths; commits a ramas con PR pueden duplicar ejecuciones. No cambiar todavía: primero revisar branch protection/rulesets y contexts requeridos.
- **Estado de producto:** producción NO lista; API solo auth/health; sin rutas comerciales HTTP; tenant helper sin enforcement de permisos por operación ni branch scope; matriz de roles no aprobada; capacidad multi-tenant no medida.
- **Guardrails:** no Codex, no Neon `main`, no secretos, no datos reales, no despliegue, no planes pagos; coste objetivo USD 0.

## Próximas acciones prioritarias

1. Obtener auditoría de solo lectura de branch protection/rulesets y confirmar contexts requeridos antes de optimizar workflows.
2. Solicitar/usar acceso de solo lectura al panel Cloudflare para confirmar ramas Git conectadas, build settings, deployments y cuotas; no modificar configuración.
3. Diseñar la reducción de workflows duplicados preservando todos los checks obligatorios.
4. Continuar el inventario de queries/callers y ERD org → branch → warehouse/register/shift; no migrar ni crear endpoints comerciales hasta aprobar matriz y diseño.
5. Mantener documentación y README sincronizados con hechos comprobados.

---

# Continuidad viva — 2026-10-30 UTC

> Este bloque prevalece sobre los snapshots históricos inferiores. Verificar GitHub y el SHA vivo antes de actuar.

- **Repositorio:** `BTF14/Micro-app`; rama principal protegida: `main`.
- **Main actual verificado:** `18961456ac535146c4a1687d3b07d8f6693ce141` — merge squash de [PR #156](https://github.com/BTF14/Micro-app/pull/156). GitHub confirmó `merged=true`; commit firmado/verificado por GitHub.
- **PR #156:** fusionada. Su HEAD exacto `6c068f3e9734736ac26e51ff754e39915d660abe` tuvo 9/9 workflows de GitHub Actions en `success`: CI, Playwright E2E, Database migration validation, Semgrep SAST, Security scan, Secret history scan, SDD/documentation validation, Project progress dashboard y Dependency review. No se obtuvo evidencia separada de una nueva ejecución post-merge para el merge commit; no afirmar que existió. No hubo reviews formales ni threads en la PR; se aplicó revisión manual del diff completo como fallback por indisponibilidad de Codex.
- **PRs abiertas al checkpoint:** ninguna según consulta en vivo inmediatamente después del merge. Repetir antes de crear o fusionar otra.
- **Alcance de PR #156:** reconciliación documental SaaS, identidad, capacidad, plan y handoff; corrección de la matriz para dejar claro que cajero/inventario necesitan asignaciones por sucursal y caja/turno. No cambió código de aplicación, esquema, migraciones, workflows, secretos ni infraestructura.
- **Identidad:** Google OAuth + allowlist/bootstrap de un solo uso, state/PKCE, sesión HttpOnly revocable y validación Google `email_verified` están implementados según PR #153/#155. Registro y login por contraseña están fail-closed. MFA, recuperación, enlace de cuentas preexistentes, limpieza automática de sesiones/rate limits y ciclo administrativo completo siguen pendientes.
- **Control de abuso:** no se encontró rate limiting a nivel de aplicación en los módulos API; `auth_rate_limits` existe en SQL pero no tiene callers runtime. No afirmar que OAuth/bootstrap estén limitados por tasa. Verificar reglas Cloudflare por separado y diseñar protección distribuida compatible con Workers.
- **Inventario de rutas API verificado en `apps/api/src/index.ts`, `auth.ts`, `google-auth.ts`:** `GET /health`; `POST /auth/register` (deshabilitado); `POST /auth/login` (deshabilitado); `GET /auth/me`; `POST /auth/logout`; `GET /auth/google`; `POST /auth/google` (bootstrap); `GET /auth/google/callback`. No hay handlers HTTP comerciales para productos, proveedores, catálogo, compras/recepciones, inventario, ventas, pagos, devoluciones, caja o reportes.
- **Contexto tenant:** `resolveTenantContext` valida token/sesión, usuario, organización y membresía activos y devuelve user/org/role. La búsqueda de callsites no encontró llamadas desde handlers: el helper no está conectado actualmente a rutas HTTP. No aplica permisos por operación ni branch scope. El selector de organización es una solicitud validada, no autorización por sí mismo.
- **Transacciones:** `withDatabaseTransaction` existe y se usa en el bootstrap Google de un solo uso para bloquear el sentinel. No hay endpoints comerciales que lo utilicen; el helper todavía no demuestra atomicidad de ventas/inventario.
- **Esquema:** `0001_initial.sql` define organizaciones/membresías y entidades comerciales con varias FKs compuestas tenant-scoped, pero no sucursales, almacenes, cajas/turnos, compras/recepciones, devoluciones ni transferencias. `products.stock_quantity` es por organización. La migración inicial `0001_initial.sql` declara expresamente que no se ha aplicado a Neon `main`. El estado histórico del repositorio registra que `0002_google_identity.sql` sí se aplicó a Neon `main` el 2026-10-25; no se revalidó ese estado remoto en esta sesión. No ejecutar nuevas migraciones allí.
- **Hallazgos de integridad para resolver antes de handlers comerciales:** SQL no garantiza que una venta completada tenga líneas/pagos que reconcilien el total; el saldo de producto y el ledger de movimientos pueden divergir si la API no actualiza ambos atómicamente; referencias polimórficas de movimientos no tienen FK a una entidad de negocio; el esquema no impone idempotencia de pagos ni el último owner activo. Son brechas de diseño/contrato, no incidentes de datos observados.
- **Optimización Neon:** `withDatabaseClient` crea un `Client` request-scoped y el helper transaccional usa BEGIN/COMMIT/ROLLBACK. Evaluar `neon()` HTTP para lecturas simples solo con benchmark; conservar cliente interactivo para operaciones atómicas.
- **Arquitectura objetivo:** SaaS multi-organización, multi-sucursal y multiusuario. Es dirección documentada, no funcionalidad completa. La matriz de permisos sigue **NO aprobada**; no implementar permisos comerciales desde recomendaciones no aprobadas. La autoridad para administrar la allowlist global debe ser un operador de plataforma separado de los roles `owner/admin` de cada organización; identidad, recuperación y delegación aún no están aprobadas.
- **Capacidad:** número de organizaciones, sucursales y usuarios concurrentes sostenible **sin medir**. Revisar Neon y Cloudflare y ejecutar carga sintética antes de prometer límites. Presupuesto objetivo USD 0.
- **Producción:** **NO LISTA**. No desplegar, tocar secretos, datos reales ni Neon `main`; no activar planes o servicios pagos.
- **Continuidad:** la actualización de auditoría/documentación está en [PR #157](https://github.com/BTF14/Micro-app/pull/157), rama `docs/post-pr156-audit-continuity-20261030`. Sigue abierta; no fusionar hasta que todos los checks requeridos del HEAD exacto terminen en success y el diff final se revise manualmente.

## Próximas acciones obligatorias

1. Completar el inventario de consultas SQL y callers de autenticación/tenant; registrar rutas, validaciones, queries y pruebas.
2. Completar ERD organización → sucursal → almacén/caja/turno → operaciones, con propiedad y claves compuestas; mantenerlo en diseño hasta cerrar decisiones.
3. Resolver la matriz de permisos con decisiones explícitas del propietario sobre excepciones, descuentos, anulaciones, inventario, exportaciones y delegación.
4. Diseñar restricciones y transacciones para venta/pagos/stock/ledger, idempotencia, concurrencia, referencias y auditoría.
5. Crear pruebas PostgreSQL efímeras cross-tenant/cross-branch y de rollback/concurrencia antes de habilitar endpoints comerciales.
6. **Rama histórica revisada:** `feat/neon-transaction-adapter` corresponde a la PR [#1](https://github.com/BTF14/Micro-app/pull/1), ya fusionada el 2026-10-17 (merge `b6511d0876e33096f75df2466653449165888821`). La rama está 14 commits ahead y 242 behind respecto a main actual; no reabrir ni fusionar su diff antiguo. La implementación vigente está en main y se revisa desde sus callers actuales.
7. Medir límites vivos de Neon/Cloudflare y carga sintética; no fijar capacidad SaaS antes de ello.
8. Mantener README, CURRENT_STATE, PROJECT_PLAN, STATE_JOURNAL y HANDOFF sincronizados tras cada hito verificado.

---

# Continuidad viva — 2026-10-30

> Prioridad de estado para esta sesión; las notas históricas inferiores deben contrastarse con GitHub en vivo.

- PR [#156](https://github.com/BTF14/Micro-app/pull/156), rama `docs/reconcile-main-after-pr155-20261029`, base `main`. La punta de rama se consulta en GitHub; no reutilizar SHA históricos.
- Reconciliación documental realizada: README, AGENTS, política de colaboración, Constitución y SCHEMA_REVIEW. README ya refleja el estado verificado de Google OAuth/allowlist (PR #153/#155) y diferencia claramente el objetivo SaaS de lo implementado.
- Autenticación: Google OAuth, allowlist/bootstrap protegido, state/PKCE, sesión HttpOnly revocable y validación de `email_verified` implementados. Password login/registro siguen fail-closed. MFA, recuperación de cuenta/administrativa y limpieza automática de sesiones siguen pendientes.
- API: autenticación y `GET /health`; no endpoints comerciales HTTP de catálogo, inventario, compras, ventas, pagos o devoluciones. No hay esquema de sucursales/almacenes/cajas/turnos implementado.
- SaaS multi-organización/multi-sucursal es arquitectura documentada, no funcionalidad completa. Capacidad de tenants sin medir; revisar Neon y Cloudflare y ejecutar pruebas sintéticas antes de fijar cuotas.
- Regla permanente añadida: README se actualiza tras cada avance concreto y verificado, sin anunciar funciones incompletas o propuestas.
- Cambios de esta revisión solo documentales. No se modificaron código, esquema, migraciones, workflows, secretos, Neon, datos reales ni producción. Producción NO lista; presupuesto objetivo USD 0.
- Los workflows deben comprobarse para el HEAD exacto más reciente. La revisión independiente solicitada sigue siendo requisito; no fusionar sin ella.

## Siguiente acción
1. Verificar SHA vivo, diff completo, reviews/threads y workflows de PR #156.
2. Revisar cada afirmación del README contra código y API_INTEGRATION.
3. Mantener PR abierta para revisión independiente.
4. Continuar auditoría read-only de esquema, rutas, constraints, índices y diseño org-sucursal-almacén-caja; no implementar permisos comerciales antes de aprobar la matriz.

---

# Continuidad viva — 2026-10-29

> Esta sección es la fotografía prioritaria de continuidad de esta sesión. Las notas históricas debajo se conservan, pero no deben tratarse como estado actual si contradicen esta sección. Verificar GitHub otra vez antes de cualquier operación.

- Repositorio: `BTF14/Micro-app`; rama base `main`.
- PR documental activa: [#156](https://github.com/BTF14/Micro-app/pull/156), abierta y mergeable según última consulta; base SHA `5a9bdc5a18a54c3c68639f52125d913d4e725b91`. El HEAD cambia con cada commit documental: consultar el SHA vivo en GitHub antes de actuar; no copiar un SHA histórico de este archivo. La PR contiene 9 archivos modificados. No hay reviews ni review threads. En la última consulta del HEAD `a8e726e811e5b44b1561982be3b064059f505722`, se observaron 8 workflows: 1 success, 4 in_progress/pending y 3 queued; revisar el HEAD posterior y esperar sus resultados.
- PR #156 incluye `docs/SAAS_ARCHITECTURE_DECISIONS.md` y actualizaciones de CURRENT_STATE, HANDOFF, PROJECT_PLAN, STATE_JOURNAL, ARCHITECTURE_EVOLUTION_PLAN, PRICING_CACHE_ARCHITECTURE y matriz de roles. Se reutiliza; no abrir PR documental solapada.
- PR #155 está fusionada en main (merge `5a9bdc5a18a54c3c68639f52125d913d4e725b91`). La descripción de PR #156 confirma este SHA como base.
- Arquitectura recomendada: plataforma SaaS multi-organización, multi-sucursal y multiusuario; catálogo compartido por organización, existencias por sucursal/almacén, caja/turno por sucursal, usuarios multi-organización y roles con alcance. Ver `docs/SAAS_ARCHITECTURE_DECISIONS.md`.
- BCV: Cron Trigger + validación + histórico `exchange_rates` + última tasa válida con frescura visible. Fuente oficial/gratuita aún no confirmada; no inventar endpoint ni tasa.
- Buscador: barcode/SKU exactos antes que nombre; debounce, índices, límites, tenant scoping y medición. Neon fuente de verdad; KV de catálogo solo si benchmark lo justifica. La caché nunca confirma ventas ni stock.
- Modelo de sucursales/almacenes/cajas aún no implementado; stock actual por organización. No crear migraciones hasta cerrar ERD, reglas de alcance y matriz de permisos.
- Roles base recomendados: owner/admin/cashier/inventory; matriz existente sigue siendo propuesta y requiere reconciliar alcance por sucursal. Umbrales de descuento/anulación requieren decisión explícita.
- Capacidad de tenants no medida. Neon y Cloudflare tienen límites; medir sintéticamente antes de fijar planes/cuotas o prometer número de empresas.
- Producción: **NO lista**. No desplegar producción, no tocar secretos, datos reales ni Neon `main`; no incurrir en costes. Presupuesto objetivo $0.
- Backup: restauración técnica del backup remoto se verificó en run 40955935124; siguen pendientes integridad de datos comerciales representativos, RPO/RTO, alertas/retención y coste total.

- **Verificación de CI más reciente completa:** HEAD `a8e726e811e5b44b1561982be3b064059f505722` tuvo los 8 workflows requeridos en `success`, incluidos los seis contexts de protección (`verify`, `postgres-migration`, Chromium authentication smoke tests, JavaScript/TypeScript static analysis, Trivy y secret-history scan), además de Dependency Review y dashboard. Runs: 40978525543, 40978521649, 40978521865, 40978521671, 40978521571, 40978521386, 40978521350 y 40978521537. Después se añadieron dos commits documentales hasta `23cbb313ebb163d3c808f8d0953b85645262c520`; no se devolvieron runs/statuses para ese HEAD. Por tanto, **no declarar verde el HEAD actual** ni fusionar hasta verificarlo.

## Próximas acciones obligatorias

1. Verificar el nuevo HEAD de PR #156, diff, workflows y revisión independiente. No fusionar sin satisfacer la política y la revisión adicional solicitada.
2. Completar auditoría read-only del esquema real, handlers, constraints, índices, queries y rutas; registrar hallazgos con archivos/SHA.
3. Finalizar ERD organización → sucursal → almacén/caja/turno → operaciones, propiedad y claves tenant/branch-scoped.
4. Reconciliar `docs/sdd/role-permission-decision-matrix.md` con asignaciones por sucursal/caja; separar propuesta de decisiones que requieren al propietario.
5. Diseñar contratos API, transacciones, idempotencia, concurrencia y pruebas cross-tenant/cross-branch antes de implementar endpoints comerciales.
6. Investigar fuente BCV fiable y condiciones de acceso; diseñar job programado y fallback stale; no scrapear fuente frágil sin validar.
7. Medir Neon y Cloudflare con carga sintética y comprobar cuotas vigentes; no fijar límites SaaS todavía.
8. Mantener estado, diario y handoff actualizados al completar cada bloque.

## Estado vivo — hardening HTTPS de FRONTEND_ORIGIN en preparación (2026-10-29 UTC)

- Base verificada: `main` = `0ba45e47daa5af9bbd9034690443405aa8bedf44`; PR #154 sigue abierta, sin reviews registradas. Sus 8 workflows consultados para `b4508fda6f4d5f042dbeb2b48c7c9910a8c3852d` terminaron en `success`, pero falta la revisión adicional solicitada; no fusionar por ahora.
- Hallazgo confirmado: `apps/api/src/google-auth.ts` validaba la forma/origen de `FRONTEND_ORIGIN` pero no restringía HTTP a localhost, a diferencia de `apps/api/src/index.ts`. No hay evidencia de explotación; es una inconsistencia de configuración.
- Rama de corrección: `fix/google-auth-frontend-origin-https-20261029`. La propuesta alinea el validador de Google OAuth con la regla global: HTTPS, o HTTP solo para localhost/127.0.0.1/[::1], sin credenciales, path, query ni hash.
- Se añade prueba unitaria de regresión para origen HTTPS, loopback HTTP y entradas no válidas. En SHA `18cf2f158552ce7c97bacc66018e0cfdae60e2d3`, los 8 workflows consultados (CI, Playwright E2E, Database migration validation, Semgrep SAST, Security scan, Dependency review, Secret history scan y dashboard) terminaron `success`. CI incluyó build/typecheck, unit tests y PostgreSQL auth integration tests. El cambio sigue en PR #155, no fusionado.
- No se modifica bootstrap POST/GET, OAuth state/PKCE, esquema ni migraciones. No se accede/modifica Neon, secretos, datos reales ni producción. Cloudflare previews automáticos no equivalen a despliegue productivo.
- Arquitectura comercial sigue bloqueada para implementación: no hay rutas HTTP de productos/inventario/ventas; el stock existente es por organización, no sucursal; matriz de permisos sigue sin aprobación. Primero cerrar diseño organización → sucursal → membresía/rol y aprobación del propietario.
- Capacidad demostrada de empresas/sucursales sigue sin determinar; respetar `docs/CAPACITY_AND_LIMITS.md` y presupuesto $0.

---

## ESTADO VIVO PRIORITARIO — PR #152 fusionada; corrección de bootstrap en revisión (2026-10-29 UTC)

- **PR #152 fusionada:** merge commit `9376419231501f837a2d85d8741f7bfa9f57a0cc`; el HEAD de PR fue `e16b577d8454b3f2109a857386516a41fdd0a271`. Los 13 checks de ese HEAD pasaron; los nueve checks post-merge del merge commit también terminaron en `success`.
- **Siguiente corrección P1 en rama** `fix/bootstrap-token-post-body-20261029`: eliminar el transporte de `bootstrap_token` por query string, aceptar bootstrap solo por POST con cuerpo `application/x-www-form-urlencoded`, validar Origin exacto, limitar tamaño/forma del cuerpo y comprobar el token antes de redirigir a Google. Se añaden pruebas de regresión para URL, origen y parámetros ambiguos.
- **Estado de la corrección:** rama de trabajo no fusionada; no declarar mitigado hasta que los checks del SHA final pasen y el cambio se revise. El bootstrap sigue siendo de un solo uso en la base mediante la transacción existente.
- **Límites preservados:** no se desplegó producción, no se tocaron secretos ni Neon `main`, no se ejecutó SQL ni se borraron ramas/backups. La PR #152 solo actualizó documentación y no cambió la aplicación.
- **Después de la corrección:** continuar auditoría multiempresa y decisión de sucursales/roles; no implementar módulos comerciales antes de aprobar la matriz de permisos. La capacidad de organizaciones/sucursales sigue sin medir.

---

## ESTADO OPERATIVO VIGENTE — restauración del backup remoto verificada (2026-10-29 UTC)

- [Run 40955935124](https://github.com/BTF14/Micro-app/actions/runs/40955935124) del workflow `.github/workflows/backup-real-restore.yml` terminó en `success`.
- Se descargó `daily/backup-2026-10-29T17-29-48Z.dump.age`; el SHA-256 del objeto remoto coincidió con su sidecar (`OK`), `age` lo descifró y PostgreSQL 18 efímero lo restauró sin error. `pg_restore --list` leyó el archivo y la validación encontró tablas base en `public`. Se limpiaron los archivos descifrados temporales.
- **Conclusión:** verificada la restauración técnica de la copia remota exacta. No se tocó Neon `main` ni producción.
- **Límite:** no se verificaron conteos ni relaciones de datos comerciales poblados, RPO/RTO, alerta de fallo o coste total $0. La comprobación de esquema por sí sola no garantiza que los datos comerciales estén completos.
- **Siguiente paso:** planear una comprobación segura de conteos/relaciones mediante datos sintéticos o metadatos no sensibles; medir RPO/RTO; revisar alerta, retención y coste. No imprimir datos comerciales ni solicitar la clave privada age por chat.

---

## ESTADO VIVO PRIORITARIO — PR #151 fusionada y auditoría multiempresa iniciada (2026-10-29 UTC)

- **Base de código auditada:** `70984baf7f6ac5a442e6c2364aaf6d7d4ebbc7d4`, merge squash de la PR [#151](https://github.com/BTF14/Micro-app/pull/151); los cambios de esta rama son solo documentación. La PR añadió guardrails de capacidad y referencias de límites de Neon/Cloudflare; sus checks del SHA de cabeza terminaron en éxito antes de fusionar.
- **PR abiertas:** ninguna en la consulta posterior a la fusión; repetir consulta en vivo antes de abrir o fusionar trabajo nuevo.
- **Capacidad:** organizaciones/sucursales/usuarios concurrentes siguen **sin medir**. La API Neon de solo lectura informa plan `free_v3`, límite de 10 ramas y 3 ramas existentes (`main`, `micro-app-integrity-test`, `restore-test-20261028`); tamaño lógico de rama 512 MiB y autoscaling predeterminado 0.25 CU. No se eliminó ninguna rama. El detalle/fecha está en `docs/CAPACITY_AND_LIMITS.md`. Las cuotas documentadas no demuestran capacidad sostenible de la aplicación ni verifican el consumo/plan real de Cloudflare.
- **Arquitectura comprobada en `main`:** API Hono registra rutas de autenticación y `GET /health`; no hay aún handlers comerciales HTTP para productos, proveedores, ventas, pagos o inventario. `resolveTenantContext` valida sesión/membresía/organización, pero no constituye por sí solo autorización por operación.
- **Sucursales:** no se encontró entidad/tabla de sucursal en `apps/api/migrations/0001_initial.sql` ni una relación de sucursal en el esquema inicial revisado. No crear migración hasta decidir el alcance de sucursal, pertenencia de usuarios, permisos y propiedad de datos.
- **Hallazgo de seguridad preliminar:** `apps/api/src/google-auth.ts` acepta `bootstrap_token` en la query string de `/auth/google` y luego lo copia a una cookie HttpOnly. No hay evidencia de filtración activa, pero la URL puede quedar en historial/registros; revisar un flujo que no transporte secretos en URL antes de habilitar bootstrap con usuarios reales. El análisis está documentado en `docs/ARCHITECTURE_EVOLUTION_PLAN.md`; no se modificó código.
- **Producción:** **NO lista**. Siguen pendientes flujos comerciales reales, autorización por operación y pruebas cross-tenant, matriz de roles aprobada, integridad/idempotencia/concurrencia, tasa BCV/fiscalidad y validación operativa completa de backup.
- **Siguiente paso:** cerrar la reconciliación de documentos de estado; después completar la auditoría de solo lectura de esquema, permisos y consultas y preparar un contrato explícito de organización → sucursal → membresía/rol antes de implementar rutas comerciales. No tocar Neon `main`, secretos ni producción.

> Los snapshots históricos que aparecen más abajo se conservan como historial; si contradicen este estado prioritario, no deben tratarse como estado vivo sin una verificación nueva de GitHub/código.

---

## ESTADO OPERATIVO VIGENTE — respaldo cifrado (2026-10-29 UTC)

> Esta sección prevalece sobre notas históricas inferiores que todavía digan que el incidente de subida está pendiente. No borrar el historial: interpretar cada incidente según la evidencia posterior.

- **Subida del backup: VERIFICADA.** Run [40921815702](https://github.com/BTF14/Micro-app/actions/runs/40921815702) terminó en success: `pg_dump 18.6`, dump no vacío, cifrado age, checksum SHA-256, commit remoto `2b038bd`, push a la rama `main` del repositorio privado de backups y retención `deleted 0 file(s)`.
- **Par cifrado persistido según logs:** `daily/backup-2026-10-29T17-29-48Z.dump.age` y `.sha256`.
- **Restauración técnica real: VERIFICADA** en run [40955935124](https://github.com/BTF14/Micro-app/actions/runs/40955935124), tras checksum, descifrado y restauración en PostgreSQL 18 efímero. La prueba sintética automatizada es complementaria.
- Siguen pendientes la validación de datos comerciales poblados/conteos/relaciones, medición de RPO/RTO, alerta de fallo y evidencia del coste total $0.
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

## Auditoría de versiones del mercado y plan de actualización — 2026-10-29

**Propósito:** responder a la petición del propietario de mantener Micro app al día frente a riesgos de seguridad, sin confundir “última versión publicada” con “versión más segura para producción”.

### Hechos del repositorio en main (SHA verificado antes de esta nota: 59ad394d6dc5035b114db5379b2e1680d1e7969f)

- Node declarado: >=24.22.1 <25. La línea Node 24 es LTS; la publicación oficial consultada anuncia Node 24.22.2 como parche LTS del 2026-10-28. Mantener la línea 24 y actualizar el parche, sin ampliar a Node 26 hasta probar la compatibilidad del runtime y CI.
- pnpm lockfile v9. No se debe cambiar de major del gestor sin verificar cómo afecta el lockfile y las instalaciones congeladas.
- TypeScript: ^5.9.3, lockfile 5.9.3 en raíz, API y web.
- API: Hono ^4.13.14 (resuelto 4.13.14), @cloudflare/workers-types ^5.20261026.1, Wrangler ^4.152.0.
- Web: React/React DOM ^19.1.1 (resueltos 19.3.1), Vite ^7.1.7 (resuelto 7.3.7), @vitejs/plugin-react ^5.0.4 (resuelto 5.2.0), jsdom ^26.1.0 (resuelto 26.1.0).
- Override crítico de seguridad: undici: 7.30.1 en package.json y pnpm-lock.yaml. Nunca aceptar un lockfile que quite el override o resuelva undici@7.29.1; eso ya provocó ERR_PNPM_LOCKFILE_CONFIG_MISMATCH y un hallazgo alto en Dependency Review.

### Exploración pública de versiones estables (consultada el 2026-10-29; no sustituye el registro npm en el momento de actualizar)

| Componente | Versión publicada observada | Situación en Micro app / decisión |
| --- | --- | --- |
| Node.js | 24.22.2 LTS; 26.13.0 LTS también aparece en el blog oficial | Mantener Node 24 LTS; actualizar parche y validar CI. No ampliar major sin prueba. |
| TypeScript | 7.0.2 latest | Upgrade mayor pendiente; probar en rama separada o grupo muy controlado. No usar beta/dev. |
| Vite | 8.3.5 latest; 7.3.7 figura como versión anterior | Upgrade mayor pendiente; revisar requisitos de Node y peer dependencies. |
| @vitejs/plugin-react | 6.1.2 latest | Requiere verificar compatibilidad con Vite 8 y build del frontend. |
| jsdom | 30.1.3 | Upgrade mayor pendiente; comprobar requisitos de Node y todas las pruebas DOM. |
| Wrangler | 4.154.0 latest | Subir de 4.152.0 después de CI, tipos y build Worker. |
| Hono | 4.13.14 | Ya coincide con la versión estable observada. No migrar a Hono 5 RC: es pre-release. |
| React / react-dom | 19.3.1 latest | Ya resueltos en 19.3.1. |
| @types/react, @types/react-dom | 19.3.0 latest en las páginas consultadas | Ya resueltos en 19.3.0. Mantener sincronizados con React y TypeScript. |
| pnpm | 12.16.1 latest observado; también hay líneas 10.x/11.x | No cambiar major automáticamente; verificar packageManager, lockfile v9 y CI antes de migrar. |
| @cloudflare/workers-types | Las páginas indexadas consultadas muestran versiones distintas y retrasadas respecto al repo | No declarar una “última” versión sin consultar directamente el registry durante el cambio. La versión del repo es 5.20261026.1. Cloudflare recomienda considerar wrangler types generado desde configuración/compatibility date; estudiar como migración separada. |

Fuentes públicas consultadas:
- Node releases: https://nodejs.org/en/blog/release y https://nodejs.org/en/about/previous-releases
- TypeScript: https://www.npmjs.com/package/typescript
- Vite: https://www.npmjs.com/package/vite
- plugin React: https://www.npmjs.com/package/@vitejs/plugin-react
- jsdom: https://www.npmjs.com/package/jsdom
- Wrangler: https://www.npmjs.com/package/wrangler
- Hono: https://www.npmjs.com/package/hono
- React: https://www.npmjs.com/package/react
- pnpm: https://www.npmjs.com/package/pnpm
- Workers types: https://www.npmjs.com/package/@cloudflare/workers-types

### Plan de actualización seguro — no marcar como completado hasta ejecutarlo

1. Actualizar primero los parches de Node 24 y dependencias minor/patch compatibles; comprobar advisories, pnpm install --frozen-lockfile, Dependency Review, Trivy y escaneo de secretos.
2. Preparar un único grupo coherente de herramientas frontend mayores: Vite 8 + @vitejs/plugin-react 6 + jsdom 30, junto con TypeScript 7 solo si los scripts/configuración lo soportan. Evitar cuatro PRs independientes que creen lockfiles divergentes; una PR coherente con pruebas completas es preferible.
3. Generar el lockfile con pnpm real; no editar manualmente las resoluciones del lockfile ni aceptar que desaparezca overrides: undici 7.30.1.
4. Validar en SHA exacto: instalación congelada, build frontend, tests frontend, typecheck API/web, tests API, migraciones PostgreSQL, smoke tests Chromium, análisis estático, Dependency Review, Trivy, scan de historial y builds Cloudflare Pages/Workers.
5. Inspeccionar requisitos engines, peer dependencies, breaking changes y notas de seguridad de cada paquete. Si falla algo, arreglar causa real en la misma rama; no crear una cadena de PRs de prueba.
6. Fusionar solo si todos los checks obligatorios están verdes y el diff/lockfile se revisaron. Tras merge, volver a leer manifiestos/lockfile y comprobar checks del SHA de main.
7. No actualizar Node a 26, pnpm a 12 o Workers types a una versión no verificada solo para igualar un número de versión. Tratar cada cambio de runtime/gestor como decisión de compatibilidad.
8. Continuar con actualizaciones de seguridad periódicas y Dependabot; no prometer que “todo es seguro” solo porque los paquetes estén al día.

**Límite actual:** esta nota es auditoría y plan; no ha cambiado ninguna dependencia ni lockfile. No se ha ejecutado instalación local durante esta revisión. La PR #136 fue documental y no actualizó paquetes.

### Monitorización diaria de dependencias — añadido en esta rama, pendiente de merge

- Workflow nuevo: `.github/workflows/daily-dependency-watch.yml`.
- Frecuencia: diaria a las 08:15 UTC (04:15 Venezuela) y ejecución manual mediante `workflow_dispatch`.
- Ejecuta instalación reproducible con `pnpm install --frozen-lockfile`, muestra versión del Node usado y consulta el último parche publicado de Node 24 LTS desde el índice oficial.
- Ejecuta `pnpm outdated -r` para visibilizar dependencias directas con actualizaciones y `pnpm audit --audit-level high`; un fallo del audit deja el informe en el resumen y falla el workflow para llamar la atención.
- El informe queda en el resumen de GitHub Actions. No crea PR, no actualiza dependencias, no escribe manifiestos/lockfile, no manda email y no despliega.
- Dependabot permanece semanal para PRs de npm y GitHub Actions; el workflow diario es observabilidad adicional, no remediación automática.
- Limitaciones: el resultado de `pnpm outdated` debe leerse para distinguir actualizaciones de un error de registry; un audit fallido puede ser advisory high/critical o error de registry. El resumen incluye esta advertencia. El workflow no sustituye revisión de changelogs, peer dependencies, lockfile ni CI completa.
- Guardrail obligatorio: mantener `undici@7.30.1` coherente entre `package.json` y `pnpm-lock.yaml` hasta que una actualización de seguridad revisada lo reemplace explícitamente.
- Estado actual: archivo añadido al HEAD de esta rama; todavía debe pasar los checks de la PR #137. No afirmar que la ejecución diaria funciona hasta observar al menos una ejecución real después del merge.

---

## Estado vivo — Dependabot y continuidad (2026-10-29 UTC)

**HEAD verificado de `main` al 2026-10-29:** `764ed502d2a296136d311e05d081ca8e9f7cfeb9`, merge de [PR #134](https://github.com/BTF14/Micro-app/pull/134), que documentó reglas obligatorias para Dependabot/lockfile y continuidad. PR #116 y #131 también están fusionadas; #131 añade un resumen visible en Actions ante fallos del backup, no una notificación externa. La búsqueda en vivo de PR abiertas no devolvió resultados en esta revisión; volver a comprobar antes de trabajar.

### Inventario de versiones de runtime y herramientas (verificado en `main`, 2026-10-29)

- Runtime CI/Workspace: Node `>=24.22.1 <25`; package manager pnpm (lockfile v9).
- TypeScript: `^5.9.3` en raíz, API y web; lockfile resuelve `5.9.3`. **TypeScript 7 NO está aplicado.**
- API: Hono `^4.13.14` (resuelto `4.13.14`); `@cloudflare/workers-types ^5.20261026.1`; Wrangler `^4.152.0`.
- Web: React/React DOM `^19.1.1` (resueltos `19.3.1`); Vite `^7.1.7` (resuelto `7.3.7`); `@vitejs/plugin-react ^5.0.4` (resuelto `5.2.0`); jsdom `^26.1.0` (resuelto `26.1.0`).
- Override de seguridad: `undici: 7.30.1` declarado en `package.json` y conservado en `pnpm-lock.yaml`; el lockfile contiene `undici@7.30.1` y no `undici@7.29.1`.
- PR #116 actualizó el grupo minor/patch de Hono, Workers types y Wrangler. PR #117 (TypeScript 7), #118 (plugin-react 6), #119 (Vite 8) y #120 (jsdom 30) están cerradas sin merge: esos majors **no** se deben describir como instalados. No subirlos sin rama de trabajo, revisión de compatibilidad, lockfile coherente y CI verde.
- Este inventario indica las versiones declaradas/resueltas, no que todas sean las últimas publicadas ni que se haya ejecutado una auditoría de todas las dependencias transitivas.

### Incidente de Dependabot: corregido parcialmente y verificado

Las PR #116–#120 generadas originalmente quitaban del lockfile el bloque `overrides: undici: 7.30.1`, aunque `package.json` mantenía `pnpm.overrides.undici = 7.30.1`. En los HEAD originales, la instalación congelada fallaba con `ERR_PNPM_LOCKFILE_CONFIG_MISMATCH` y Dependency Review encontraba `undici@7.29.1` con vulnerabilidades de severidad alta. Se pidió rebase a Dependabot y se inspeccionaron los logs.

- [PR #116](https://github.com/BTF14/Micro-app/pull/116), grupo minor/patch de Hono, `@cloudflare/workers-types` y Wrangler: **fusionada** el 2026-10-29. El HEAD final `5d3f2e373e75caf71af207cba61df3066b140a86` incluyó el arreglo para conservar el override; todos los checks de la PR terminaron en `success`, incluidos `verify`, Chromium, migraciones, análisis estático, Trivy, historial de secretos, Dependency Review, Cloudflare Pages y Workers.
- [PR #117](https://github.com/BTF14/Micro-app/pull/117) TypeScript 7, [#118](https://github.com/BTF14/Micro-app/pull/118) plugin-react 6, [#119](https://github.com/BTF14/Micro-app/pull/119) Vite 8 y [#120](https://github.com/BTF14/Micro-app/pull/120) jsdom 30: actualmente **cerradas sin fusionar**. No asumir que esos upgrades están aplicados ni reabrirlos sin revisar compatibilidad, diffs y checks actuales.

Verificación posterior al merge: `package.json` declara `undici: 7.30.1`; `pnpm-lock.yaml` conserva el bloque `overrides`, contiene `undici@7.30.1` y no contiene `undici@7.29.1`. Todos los checks consultados para el commit de PR #132 `9f73f8ab0c1581145796f09a41f689fa4bdcf310` terminaron en `success`, incluidos `verify`, Chromium, migraciones, Trivy, historial de secretos, análisis estático, Pages y Workers. El HEAD posterior `764ed502d2a296136d311e05d081ca8e9f7cfeb9` (PR #134, documentación) también tiene en `success` los checks consultados: verify, Chromium, migraciones, análisis estático, Trivy, scan de historial, Cloudflare Pages y Workers.

### Siguiente trabajo

1. **Completado:** los checks del HEAD de documentación `764ed502d2a296136d311e05d081ca8e9f7cfeb9` terminaron en `success`.
2. Mantener el override de `undici@7.30.1`; cualquier futura actualización debe conservar coherencia entre `package.json` y `pnpm-lock.yaml`, pasar instalación congelada y Dependency Review.
3. No reintroducir TypeScript 7, plugin-react 6, Vite 8 ni jsdom 30 sin un plan y pruebas de compatibilidad.
4. Continuar el resto de tareas de seguridad priorizadas. La restauración integral con datos sintéticos poblados sigue pendiente para la última fase.

No se tocaron Neon, secretos, datos reales ni producción. No se hizo despliegue manual.

---

## Estado vivo — continuidad tras PR #130 (2026-10-29 UTC)

**Última referencia de `main` verificada al iniciar este trabajo:** `3ce18e2aa5bcf2a8c555a47681998405a4f14509` (commit de fusión de PR #130). Reconsultar el HEAD actual antes de operar; este SHA quedará obsoleto al fusionarse esta PR. La PR #129 está fusionada y su corrección de retención de 15 días usa el timestamp UTC validado del nombre del archivo, no `find -mtime`; elimina también el checksum emparejado y tiene pruebas unitarias en CI.

### Política operativa de backups para continuidad entre sesiones
- Backup diario; retención configurada en 15 días mediante `scripts/prune_backups.py` (timestamp UTC validado en nombre, no `mtime` del checkout) y eliminación del checksum emparejado. PR #129 fusionada y tests de retención en CI.
- No borrar todas las copias anteriores al generar una nueva ni reducir el plazo sin análisis y revisión. Si una ejecución nueva falla o no se valida, conservar la última copia válida y comprobar alerta visible. El workflow ahora publica un resumen con enlace al run en GitHub Actions ante fallos; no es una notificación externa.
- La retención no equivale a restauración probada. Sigue pendiente una prueba aislada con datos sintéticos relacionados y manifiesto de conteos/relaciones, RPO/RTO, alerta y coste $0. Restauración para la última fase.

### Secretos y recursos temporales: estado exacto
- El propietario confirma que eliminó `RESTORE_TEST_AGE_KEY` y que `RESTORE_TEST_DB_URL` ya no aparece en la lista actual de Repository secrets. Esta última comprobación es visual, informada por el propietario; no se conoce la fecha exacta de eliminación.
- Los únicos secretos que el propietario reporta actualmente son `BACKUP_REPO_TOKEN` y `DATABASE_URL_BACKUP_RO`; conservarlos para el backup permanente.
- La rama Neon `restore-test-20261028` (proyecto `ID_PROYECTO_NEON_REDACTADO`, branch ID `br-broad-dust-b7cvgjtv`) sigue existiendo en la última consulta. El borrado vía herramienta fue bloqueado por controles de seguridad; no reintentar para eludirlos. Si se decide limpiar, usar la consola Neon y verificar nombre/ID; no tocar `main`.
- No se modificó Neon `main`, datos de producción ni se hizo despliegue manual.

### Siguiente trabajo — respaldo/recuperación
- La restauración técnica previa (run [40804665192](https://github.com/BTF14/Micro-app/actions/runs/40804665192)) pasó checksum, descifrado y restauración en PostgreSQL desechable. No demostró recuperación de datos comerciales poblados: las tablas de ventas, productos, pagos, movimientos y auditoría estaban vacías en esa copia.
- Pendiente: verificar la siguiente ejecución programada y checksum de la copia más reciente; confirmar si las notificaciones nativas de GitHub son suficientes para alertar fuera de la interfaz de Actions.
- Pendiente: una única prueba aislada con datos sintéticos relacionados y un manifiesto de conteos/relaciones; restaurar a PostgreSQL desechable y comparar. Documentar RPO/RTO y coste $0. Mantener la restauración como última fase, según indicación del propietario.
- No recrear el workflow temporal retirado en PR #127. No crear PRs fragmentadas; usar el flujo CI existente.

---

## Estado vivo — continuidad tras PR #128 (2026-10-29 UTC)

**Referencia verificada:** `main` = `9b4ee7d2ed704288cd0cf149c93569a698f46e1b`; PR [#128](https://github.com/BTF14/Micro-app/pull/128) está fusionada. El workflow temporal de restauración sigue retirado; no recrearlo.

### Secretos y recursos temporales: estado exacto
- El propietario confirma que eliminó `RESTORE_TEST_AGE_KEY` y que `RESTORE_TEST_DB_URL` ya no aparece en la lista actual de Repository secrets. Esta última comprobación es visual, informada por el propietario; no se conoce la fecha exacta de eliminación. No pedir ni mostrar valores.
- Los únicos secretos que el propietario reporta actualmente en esa lista son `BACKUP_REPO_TOKEN` y `DATABASE_URL_BACKUP_RO`; conservarlos porque los necesita el backup permanente.
- La rama Neon de prueba `restore-test-20261028` (proyecto `ID_PROYECTO_NEON_REDACTADO`, branch ID `br-broad-dust-b7cvgjtv`) seguía existiendo en la última consulta. La operación de borrado vía herramienta fue bloqueada por controles de seguridad; no se debe afirmar que se eliminó ni reintentar para eludir el bloqueo. Borrar desde la consola de Neon solo tras verificar nombre/ID y que no es `main`.
- No se modificó Neon `main`, datos de producción ni se hizo despliegue manual.

### Evidencia y límites del restore
- Run [40804665192](https://github.com/BTF14/Micro-app/actions/runs/40804665192): éxito en checksum, descifrado y restauración en PostgreSQL desechable; 13 tablas, 186 constraints, 0 membresías huérfanas y exclusión de `auth_sessions`/`auth_rate_limits`.
- Las tablas comerciales/auditoría verificadas estaban vacías. Esto demuestra la ruta técnica para esa copia, **no** recuperación integral de datos comerciales poblados ni igualdad con un manifiesto del origen.
- Inspección del mecanismo permanente: `.github/workflows/backup.yml` usa `pg_dump`, cifra con `age`, sube al repo privado `BTF14/micro-app-backups` y aplica retención de 15 días. Hallazgo: la retención previa usaba `find -mtime` sobre un checkout shallow, cuyo mtime refleja el checkout y no la fecha real del backup; puede dejar de eliminar copias antiguas. La PR de corrección reemplaza esto por la marca UTC del nombre de archivo y añade pruebas unitarias en CI.
- Pendiente después de validar/fusionar la corrección: una única prueba aislada con datos sintéticos poblados y manifiesto de conteos/relaciones, sin datos reales ni Neon `main`; medir RPO/RTO, alertas y coste $0. No recrear el workflow temporal ni abrir PRs duplicadas.
- No declarar backup/restore completamente cerrado ni Micro app lista para producción; continúan los demás bloqueos de seguridad documentados.

La entrada de continuidad más reciente prevalece sobre snapshots históricos que digan que la PR de limpieza está pendiente o que ambos secretos aún deben borrarse.

---

## Estado vivo — restauración de respaldo verificada técnicamente (2026-10-29 UTC)

- La PR #126 está fusionada; el workflow temporal se ejecutó de nuevo en `main`: [run 40804665192](https://github.com/BTF14/Micro-app/actions/runs/40804665192), resultado `success`, duración mostrada por Actions: 22 s.
- Evidencia del run: backup `backup-2026-10-28T13-39-39Z.dump.age`; checksum, descifrado y `pg_restore` correctos; 13 tablas esperadas; 186 constraints presentes; 0 membresías huérfanas; `auth_sessions` y `auth_rate_limits` ausentes.
- La copia tenía 1 organización, 1 usuario, 1 membresía, 1 entrada de allowlist y 1 registro bootstrap; las tablas comerciales y de auditoría verificadas estaban vacías. El camino técnico de restauración queda probado para esta copia, pero falta prueba con datos sintéticos poblados y comparación contra un manifiesto/conteo de origen. No afirmar integridad completa de datos comerciales.
- No se usó Neon `main` ni se modificaron datos de producción. La PR de limpieza pendiente debe eliminar el workflow temporal y actualizar la documentación. Tras fusionarla, el propietario debe borrar los secretos `RESTORE_TEST_AGE_KEY` y `RESTORE_TEST_DB_URL` y eliminar la rama Neon desechable `restore-test-20261028` después de verificar que ya no se necesita.
- El punto de backup de Nivel 1 permanece parcialmente verificado: falta evidencia del RPO/RTO extremo a extremo, alertas de fallos, retención y coste $0. No declarar Micro app lista para producción; siguen vigentes los otros bloqueos de seguridad.

---

## Checkpoint posterior a PR #114 — 2026-10-29 UTC

- PR #114 quedó fusionada por squash en `main`: [merge commit dc3fae80c485ec52c2e68c80da316df90c68ac83](https://github.com/BTF14/Micro-app/commit/dc3fae80c485ec52c2e68c80da316df90c68ac83). El HEAD revisado fue `780e057435fea4ebd6213fd973745599e71d2088`; GitHub confirmó `merged=true`.
- Los ocho workflows de PR y los dos checks externos de hosting del HEAD de PR fueron `success`. Esto no equivale a CI post-merge: en el merge SHA los estados hosting alternativo aparecen `pending` y el conector no devolvió workflows de Actions para ese SHA. Reconsultar antes de afirmar que pasó CI post-merge.
- Cloudflare Workers actualizó el estado a `Deployment successful!` y expuso URLs explícitas de preview de commit y rama: `[URL WORKER REDACTADA]` y `[URL WORKER REDACTADA]`. No se hizo despliegue manual.
- Esta actualización documental corrige la referencia obsoleta al estado abierto de PR #114 y al SHA anterior de `main`; conserva el historial previo sin reescribir decisiones antiguas.
- Siguen pendientes: restaurar el backup cifrado en PostgreSQL desechable; verificar headers CORS con HTTP real contra el Worker; decisión/aprobación de la matriz de permisos; aislamiento cross-tenant para rutas comerciales futuras. No declarar la app lista para producción. No tocar Neon `main`, secretos ni datos reales.

---

## Continuidad verificada — 2026-10-28, después de PR #113

- `main` quedó en `4242bcef38f33a415f472fc9c04048e1eee3bdde`, fusión squash de PR #113. La PR integró una propuesta completa para revisar permisos por rol; **la matriz continúa explícitamente NO aprobada** y no autoriza rutas comerciales.
- La PR #113 tuvo éxito en los workflows de CI, migraciones, E2E, Semgrep, escaneo de seguridad, historial de secretos, Dependency Review y dashboard en el HEAD exacto `b93df838095a043e418f5e481ce4422ed014c494`. El resumen de revisión de Codex reportó que no pudo completar por límite de uso; se realizó revisión manual y se dejó un comentario técnico en la PR. En el commit de merge, los estados clásicos consultados muestran dos checks hosting alternativo pendientes; no afirmar que hubo una nueva corrida de CI posterior al merge.
- Decisiones pendientes para revisar en la matriz: el 10 % de descuento es solo una sugerencia y requiere decisión del propietario; el alcance por sucursal/caja requiere confirmar el supuesto de MVP de un solo local; la regla de no perder al último `owner` debe tener implementación transaccional serializada y pruebas concurrentes.
- Auditoría de rama obsoleta: `security/secret-scan-current-main` está 1 commit por delante y 39 detrás de `main`. Su checklist `docs/PUBLIC_RELEASE_SECURITY_CHECKLIST.md` ya existe en `main`; el workflow de la rama usa `actions/checkout@v4`, mientras `main` usa `@v7`; su `.gitignore` no conserva la excepción `!apps/web/.env.production` presente en `main`. No fusionar ni borrar la rama tal cual.
- No se modificaron secretos, Neon, datos reales ni configuración productiva; no se hizo despliegue manual. La PR #114 de continuidad está abierta mientras se completa la verificación; no se debe describir el inventario como vacío.
- Bloqueos reales: (1) restaurar un backup cifrado real en PostgreSQL desechable; la llave privada `age` permanece bajo custodia del propietario y no está disponible en esta sesión; (2) revisar/aprobar o corregir la matriz de permisos; (3) verificar los headers CORS mediante solicitudes HTTP reales al Worker; (4) probar aislamiento cross-tenant cuando existan rutas comerciales. La aplicación no está lista para producción.
- Próxima acción segura: el propietario revisa la propuesta de permisos; en paralelo se sigue investigando una ruta autorizada y gratuita para la restauración aislada y la verificación HTTP de CORS. No usar herramientas metered, no acceder a Neon `main`, no inventar políticas ni crear otra PR para un objetivo ya cubierto.

---

## Estado vivo verificado — 2026-10-28

- Último SHA de `main` verificado antes de esta PR de continuidad: `33da237ad7592ac394cc266c6a96c4bd1d387e37` (merge de PR #110). PR #111 se fusionó antes en `3512cac28d6f0752a3699db00843a20788d91376`. Verificar el SHA vivo de `main` antes de cualquier acción futura.
- Las PR #110 (continuidad documental) y #111 (pruebas de auth) quedaron fusionadas. El inventario reciente no mostró PR abiertas; volver a comprobarlo al iniciar el siguiente trabajo.
- **PR #111 / auth:** en el HEAD probado `233844be10bb102fdac34ad41776d4d14420b243` pasaron los seis checks obligatorios. CI confirmó 48/48 tests unitarios y 14/14 pruebas PostgreSQL de auth; build/typecheck, Chromium auth smoke, migración, SAST, Trivy, secret-history y Dependency Review también pasaron. No se encontraron workflows post-merge mediante el conector; no afirmar que hubo una segunda corrida después del merge.
- **CORS:** PR #103 está fusionada. El código restringe el origen a `FRONTEND_ORIGIN` canónico y falla cerrada ante configuración ausente/inválida; las pruebas cubren preflight permitido y origen externo. La comprobación HTTP de `OPTIONS` al Worker productivo no pudo repetirse en esta sesión porque el acceso web a los endpoints falló. No declarar headers productivos verificados.
- **undici/Node:** PR #101 fijó `undici@7.30.1` con override exacto en `package.json` y `pnpm-lock.yaml`; la versión está parcheada para las ramas 7.x afectadas en el advisory consultado. PR #105, que proponía `>=7.30.1`, está cerrada sin merge y no debe reabrirse para duplicar cambios. PR #108 movió CI/Pages a Node 24.
- **Dependencias vulnerables:** el conector no permite consultar Dependabot alerts/dependency graph/code scanning; el número actual de alertas es desconocido. Trivy usa `exit-code: '0'`, por lo que un check verde no prueba ausencia de vulnerabilidades.
- **Backup:** run [40587638159](https://github.com/BTF14/Micro-app/actions/runs/40587638159) terminó en success; el archivo cifrado llegó al repositorio privado y el checksum coincidió. Falta restauración real a PostgreSQL desechable; la llave privada `age` está bajo custodia del propietario.
- **Adapter de Neon:** `feat/neon-transaction-adapter` está 14 commits ahead y 124 behind; `apps/api/src/database.ts` es idéntico al de main, main tiene más pruebas, y la rama usa Vitest/workflow antiguos. No fusionar tal cual ni borrar la rama sin revisar cambios únicos.
- **Protección de main:** la consulta del endpoint de protección devuelve 403. La documentación histórica contradice si se requieren 0 o 1 aprobaciones; las PR #110/#111 se fusionaron con los checks requeridos en verde y sin reviews registradas, pero eso no determina el número actual de aprobaciones. No sortear el gate.
- La PR #103 se fusionó sin reviews/hilos registrados pese a un handoff anterior que pedía esperar revisión Claude/Codex; se conserva como discrepancia de proceso, no como revisión completada.
- No se modificaron secretos, Neon ni configuración productiva. No se hizo despliegue manual.

---




## 2026-10-28 — Aislamiento de Cloudflare Pages Preview verificado (PR #106)

- Causa raíz: Preview heredaba la URL de `apps/web/.env.production` y CSP permitía el Worker de producción. No hay API/DB de Preview aisladas verificadas.
- Solución en PR #106: las ramas de Pages distintas de `main` no incluyen la URL productiva, no consultan sesión ni muestran login de Google, y el postbuild cambia CSP Preview a `connect-src 'self'`. Producción conserva la configuración actual.
- Evidencia local en sandbox con pnpm 10: build Preview pasó; el origen productivo está ausente del bundle y de `dist/_headers`; test dedicado Preview pasó (1/1); suite web normal pasó (6 tests, el test específico de Preview queda skip fuera de Preview); build de producción pasó y mantiene el origen de API requerido.
- Evidencia HTTP real en el Preview de Cloudflare Pages: HTTP 200; CSP observada contiene `connect-src 'self'` y no permite `[URL WORKER REDACTADA]`. El check Cloudflare Pages de HEAD `a8e726e811e5b44b1561982be3b064059f505722` pasó.
- Los checks consultados para ese HEAD terminaron en success. PR #106 fue fusionada por squash el 2026-10-28 en `main` (commit `d5d99b3a5184d6aad36ffd9a44ff34a62346dc94`). Cloudflare Pages confirma el despliegue automático exitoso. No se hizo despliegue manual ni se tocaron secretos, variables/bindings de Cloudflare o Neon. No se tocaron secretos, variables/bindings de Cloudflare ni Neon. La API/DB de Preview no se presenta como aislada; el frontend Preview queda fail-closed.

---

# Estado vivo — 2026-10-28: restauración de respaldo pendiente de probar; vulnerabilidades de Dependabot resueltas

## Política de trabajo entre agentes y PR (actualización 2026-10-28)

- Se propone como política canónica `docs/AI_COLLABORATION_AND_PR_POLICY.md`; `AGENTS.md` la incluye en la secuencia obligatoria de lectura. Hasta que la PR documental se fusione, confirmar en vivo la rama/PR y no asumir que estos cambios ya están en `main`.
- Regla del propietario: priorizar corrección y seguridad por encima de velocidad aparente; no inundar el repositorio de PR. Una PR por objetivo coherente, reutilizarla para correcciones del mismo alcance y separar objetivos independientes.
- Claude/Codex son revisores complementarios, no bloqueo para avanzar técnicamente. Si el propietario ordena expresamente mantener una PR abierta hasta disponer de ellos, no fusionarla antes de esa revisión.
- Los checks deben verificarse en el SHA exacto. CI verde no sustituye pruebas del servicio real ni autoriza despliegues. Mantener separación entre tests simulados, integración/E2E y comportamiento observado en producción.


- **Respaldo verificado con una corrida real** (`run 40587638159`, `conclusion: success`): el archivo cifrado llegó a `BTF14/micro-app-backups/daily/` y su checksum coincide. **Sigue pendiente la prueba de restauración real** (`pg_restore` contra una base desechable) — único punto que falta para dar por completamente cerrado el Nivel 1, punto 2.
- **Las 15 alertas de Dependabot abiertas (2 críticas, varias altas/moderadas)** eran todas de `vitest`/`tinypool`/`undici`/`@vitest/mocker` — dependencias de pruebas, nunca en el bundle de producción. Se resolvieron subiendo `vitest` de 3.x a 5.x en `apps/api` y `apps/web` (PR #96, regenerando `pnpm-lock.yaml` vía un workflow de un solo uso en GitHub Actions, porque este entorno no puede alcanzar `registry.npmjs.org`). CI completo (build, tests, E2E, dependency-review) pasó en verde antes de fusionar. **Pendiente de confirmación del propietario**: que la lista en `github.com/BTF14/Micro-app/security/dependabot` ya no muestre esas alertas — esta IA no tiene permiso de lectura sobre esa API desde este entorno.
- El workflow temporal usado para la actualización (`update-vulnerable-dev-deps.yml`) ya se eliminó (PR #97) — no es una herramienta permanente del proyecto.

---

# Estado vivo — 2026-10-27: respaldo automático implementado, checklist de cumplimiento evaluado

PR #91 y #92 fusionadas (`facb3dd`, `16a5367`). Cambios desde el checkpoint anterior:

- **Aprobación obligatoria de PR desactivada** por el propietario (lo prefirió así mientras el proyecto lo maneja solo él; GitHub nunca deja que el autor de un PR apruebe el suyo propio, así que con 1 aprobación requerida cada PR mío quedaba bloqueado esperándolo). Ahora cada PR solo necesita los 6 checks en verde para poder fusionarse — esta IA ya puede fusionar sola de nuevo.
- **Respaldo automático cifrado implementado** (`SECURITY_ROADMAP.md` punto 2): Cloudflare R2 se descartó porque pide tarjeta; destino final es el repositorio privado `BTF14/micro-app-backups`. Workflow `.github/workflows/backup.yml` corre diario, usa el rol de solo lectura `backup_readonly`, cifra con `age` antes de subir, retiene 15 días. **Falta que el propietario agregue el secreto `DATABASE_URL_BACKUP_RO`** en `Settings → Secrets and variables → Actions` de `BTF14/Micro-app` para que el workflow pueda correr de verdad (valor ya entregado por chat). Hasta entonces, no está verificado en producción.
- **Checklist externo de cumplimiento (legal/privacidad/accesibilidad) evaluado** en `docs/COMPLIANCE_AND_ACCESSIBILITY.md`: varios puntos no aplican todavía (banner de cookies, política de reembolsos, consentimiento parental — no hay cookies de analítica, pagos ni registro público), otros quedan como principio de diseño para módulos futuros, y se adoptó una verificación real de accesibilidad (la interfaz actual ya cubre bien `aria-label`/roles; falta foco atrapado en el modal de ayuda, no bloqueante).
- **Nuevo gate de CI**: `.github/workflows/dependency-review.yml` falla un PR que introduzca una dependencia con vulnerabilidad `high`/`critical`.

---

# Estado vivo — 2026-10-26 (noche): main protegida, decisión sobre blueprint externo, respaldos en progreso

**Main ya tiene protección de rama activada por el propietario — verificado en vivo, no solo documentado.** `GET /repos/BTF14/Micro-app/branches/main/protection` confirma: PR obligatorio, 6 checks requeridos, `enforce_admins: true`, sin force-push ni deletions. **Cambio de flujo a partir de ahora: ya no se puede empujar nada directo a `main`, ni siquiera checkpoints de documentación — todo pasa por PR.**

**Discrepancia pendiente de que el propietario la resuelva:** reportó "0 aprobaciones mínimas", pero la API en vivo dice `required_approving_review_count: 1`. Hasta que se corrija (o se confirme que así se quiere dejar), **cada PR, incluido este mismo checkpoint, necesita que el propietario lo apruebe y fusione manualmente en GitHub** — la IA no puede autoaprobarse ni cambiar el ajuste (el mismo bloqueo de proxy que afectó la configuración inicial). Ver recomendación en `docs/SECURITY_ROADMAP.md` punto 1.

**Blueprint externo (Gemini, sin contexto del proyecto) evaluado y resuelto** en `docs/PRICING_CACHE_ARCHITECTURE.md` (PR #91, abierto, CI en verde, esperando aprobación): se adopta como diseño el cron de tasa BCV y la caché de lectura en Cloudflare KV (ninguno implementado todavía); se **rechaza explícitamente el modo offline-first** de ventas (rompe el invariante transaccional anti-fraude existente, duplica superficie de error justo cuando se pidió priorizar seguridad, y resuelve un problema no confirmado); el resto de ideas del blueprint ya estaban resueltas, de forma más estricta.

**Respaldo automático (Nivel 1, punto 2) en progreso, no terminado:**
- Creado el rol Neon `backup_readonly` (solo `SELECT`, verificado contra `information_schema.role_table_grants`), y un par de llaves `age` para cifrar el volcado (llave pública documentada en `docs/SECURITY_ROADMAP.md`; la privada se le entregó una sola vez al propietario por chat y se borró de este entorno).
- **Bloqueante nuevo:** Cloudflare R2 no está habilitado en la cuenta y activarlo por primera vez puede exigir vincular una tarjeta — choca con la regla de "$0, sin tarjetas" del proyecto. Se le presentó al propietario una alternativa sin tarjeta (repositorio privado de GitHub solo para los volcados ya cifrados) junto con la opción R2. Pendiente de que el propietario elija destino antes de escribir el workflow de subida.

---

# Estado vivo — 2026-10-26 (tarde): hoja de ruta de seguridad adoptada

El propietario pidió explícitamente priorizar que todo quede **bien hecho y seguro, no rápido**, pensando en que el proyecto puede escalar a varias personas. Se creó `docs/SECURITY_ROADMAP.md` con un plan en 3 niveles (ver ese documento completo), ahora parte de la secuencia de lectura obligatoria de `AGENTS.md`. PR #85 fusionada (merge `11d29b183490286a02195d7f86b94f44853d3c5c`).

Implementado ya en este PR (Nivel 1, puntos 3 y 4 de la hoja de ruta):
- `.github/dependabot.yml`: actualizaciones semanales de dependencias npm/pnpm y de GitHub Actions.
- Cabeceras de seguridad: `apps/web/public/_headers` (CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy) en el frontend; middleware de cabeceras + `Cache-Control: no-store` en rutas `/auth/*` en la API.

**Pendiente, requiere acción manual del propietario (Nivel 1, punto 1):** protección de la rama `main` en GitHub. Se intentó configurar vía API con un token con permiso `admin` confirmado, pero el proxy de red de este entorno la rechazó (`403 Write access to this GitHub API path is not permitted through this proxy`) — es una restricción técnica de este agente, no de GitHub. Instrucciones paso a paso para que el propietario lo haga manualmente están en `docs/SECURITY_ROADMAP.md`, sección 1.

**Pendiente de implementación (Nivel 1, punto 2):** respaldo automático cifrado de la base de datos a un destino independiente (diseño propuesto con Cloudflare R2 + GitHub Actions programado, detallado en la hoja de ruta) — todavía no se ha creado el bucket ni el workflow.

**Importante para el siguiente chat:** si se activa la protección de `main` (punto 1), el flujo que se ha venido usando en esta sesión — empujar commits de documentación directo a `main` — dejará de funcionar y habrá que usar PR también para esos cambios. Es el comportamiento esperado, no un error.

---

# Estado vivo — 2026-10-26: centro de ayuda (WhatsApp en todo error + FAQ/Privacidad)

PR #84 fusionada (merge `0f83bae341190bf63e50b41fc7402944cda4277f`): el enlace de WhatsApp ya no vive solo en el error de login; también aparece en el banner de error genérico del panel autenticado (por ejemplo, si falla el cierre de sesión), y hay un pie de página permanente (en la pantalla de login y en el panel) con tres enlaces: "Escríbenos por WhatsApp", "Preguntas frecuentes" y "Privacidad". Los dos últimos abren una ventana modal estilo hoja inferior (`.help-modal`) con contenido en `apps/web/src/App.tsx` (constantes `FAQ_ITEMS` y `PRIVACY_SECTIONS`).

El texto de privacidad se escribió explícitamente como un aviso básico honesto para una app interna todavía en desarrollo (qué se guarda, para qué, que no se comparte fuera del negocio, dónde se aloja, cómo pedir corrección/eliminación) — con una nota aclarando que, si el negocio empieza a manejar datos de clientes o el sistema se abre al público, hace falta una revisión legal formal antes de ese paso. No es, ni pretende ser, una política de privacidad legalmente completa.

Con esto, **el trabajo de identidad, acceso y la capa básica de soporte/ayuda del usuario está terminado.** No queda ningún pendiente conocido de esta categoría.

---

# Estado vivo — 2026-10-25 (noche, tarde 2): enlace de WhatsApp para contactar al administrador

PR #83 fusionada (merge `1c65957887cceeccaa059ebd6d12fabdc73f4525`): el texto "comunícate con el administrador del sistema" (en el banner de `?auth_error=` y en la nota fija bajo el botón de Google) ahora es un enlace real a WhatsApp (`https://wa.me/584243104520`, número del dueño, con un mensaje precargado). Antes era solo texto sin ninguna acción posible. Probado por el usuario entrando con un correo no autorizado y confirmando que el mensaje de error se ve correctamente (antes de que se agregara el enlace).

Si el número de WhatsApp de contacto cambia en el futuro, está hardcodeado como constante `ADMIN_WHATSAPP_URL` en `apps/web/src/App.tsx`.

---

# Estado vivo — 2026-10-25 (noche): logout móvil + bug de variables que se autoborraban, resuelto

**Login verificado funcionando en el navegador real del dueño (no solo en base de datos): pantalla "Hola, [CORREO REDACTADO]." con la organización "organización real del propietario" cargando correctamente en `https://HOST_PAGES_REDACTADO/`.**

## Bug encontrado y resuelto: las variables de Cloudflare se autoborraban en cada deploy

Después de fusionar PR #81 (que solo tocaba el frontend), el login se rompió otra vez con `GOOGLE_NOT_CONFIGURED` y fallos de CORS. Causa raíz: `wrangler deploy` trata la tabla `[vars]` de `apps/api/wrangler.toml` como la fuente de verdad para las variables **no marcadas como "Secreto"**. `FRONTEND_ORIGIN`, `GOOGLE_REDIRECT_URI` y `GOOGLE_CLIENT_ID` solo se habían configurado a mano en el dashboard de Cloudflare como variables planas, nunca declaradas en el archivo — así que cada deploy automático (incluso uno que no tocaba `apps/api` en absoluto) las borraba en silencio. `DATABASE_URL`, `GOOGLE_CLIENT_SECRET` y `BOOTSTRAP_TOKEN` sobrevivieron porque están guardadas como "Secreto", un almacén separado que `wrangler deploy` no toca.

**Resuelto en PR #82** (merge `f274d32a359dbba8e401897a41294fda1f33cbf8`): esas tres variables ahora están declaradas directamente en `apps/api/wrangler.toml` (committeado, es seguro — el client ID de Google es público por diseño, y las otras dos son solo las URLs del propio despliegue). De aquí en adelante, cualquier deploy las vuelve a crear automáticamente en vez de borrarlas. **No volver a repetir este bug**: cualquier variable nueva no-secreta que se agregue en el dashboard de Cloudflare debe agregarse también a `[vars]` en `wrangler.toml` en el mismo cambio, o se perderá en el próximo deploy.

Valores actuales confirmados en Cloudflare, Producción (los tres "Secreto" no se pueden volver a leer una vez guardados, solo reemplazar):
- `FRONTEND_ORIGIN` = `https://HOST_PAGES_REDACTADO`
- `GOOGLE_REDIRECT_URI` = `[URL WORKER REDACTADA]`
- `GOOGLE_CLIENT_ID` = `[CLIENT ID REDACTADO]` (ahora también en `wrangler.toml`, así que este valor ya no depende de memoria/documentación)
- `DATABASE_URL`, `GOOGLE_CLIENT_SECRET`, `BOOTSTRAP_TOKEN`: Secreto, valores no recuperables, confirmados presentes.

## Bug encontrado y resuelto: sin forma de cerrar sesión en móvil

El dueño reportó que no veía botón de "Cerrar sesión" en su teléfono. Causa: `styles.css` oculta `.sidebar-bottom` (donde vivía el único botón) por debajo de 760px de ancho — exactamente el dispositivo principal desde el que se usa esta app. **Resuelto en el mismo PR #82**: se agregó un segundo botón "Cerrar sesión" en la barra superior (topbar), visible en cualquier ancho de pantalla; en móvil se oculta el texto del chip de cuenta (redundante con el saludo "Hola, &lt;nombre&gt;") para dejar espacio.

## Próximas prioridades para el siguiente chat

1. Con identidad, login y la interfaz básica ya verificados de punta a punta en producción (incluido en el teléfono real del dueño), **no queda ningún pendiente de infraestructura/acceso conocido**. La prioridad pasa de lleno a construir el negocio: inventario, productos con precio en USD, tasa BCV y su conversión a VES, ventas.
2. Decidir e implementar un flujo real de invitación de usuarios — hoy, agregar a alguien más requiere inserciones manuales en Neon (ver sección de abajo "Cómo agregar un usuario nuevo").
3. Revisar `feat/neon-transaction-adapter` contra `main` antes de cualquier merge (pendiente desde hace varias sesiones).
4. Si se agrega cualquier variable de entorno nueva al Worker en el futuro, recordar declararla también en `apps/api/wrangler.toml` si no es secreta — ver el bug documentado arriba.

---

# Estado vivo — 2026-10-25 (tarde): primer login real completado, organización creada

**El login con Google funciona de extremo a extremo en producción y ya existe la primera organización real.** Esto es lo más importante que debe saber el siguiente chat.

## Hechos verificados directamente en Neon `main` (proyecto `ID_PROYECTO_NEON_REDACTADO`, branch `br-summer-math-b7297a60`)

- Tabla `auth_allowlist` tiene exactamente una fila activa: `[CORREO REDACTADO]` (`is_active = true`, `added_by = 'owner-bootstrap-2026-10-25'`, creada 2026-10-25 13:37:54 UTC). Para autorizar a alguien más, insertar otra fila con el mismo patrón — ver "Cómo agregar un usuario nuevo" abajo. No hay ningún otro correo autorizado todavía.
- Tabla `auth_bootstrap` quedó **sellada**: `consumed_at = 2026-10-25T13:40:13.565Z`, `consumed_by_email = '[CORREO REDACTADO]'`, `created_organization_id` apunta a la organización creada. El `BOOTSTRAP_TOKEN` configurado en Cloudflare ya no sirve para nada — el endpoint rechaza cualquier intento nuevo de bootstrap aunque el token sea correcto, porque la fila sentinela solo permite un uso. Es seguro dejar la variable en Cloudflare (no hace daño) o borrarla como limpieza; no es urgente.
- Organización creada: **id `IDENTIFICADOR_UUID_REDACTADO`, nombre "organización real del propietario", slug `SLUG_ORGANIZACION_REDACTADO`**.
- Usuario creado: **id `IDENTIFICADOR_UUID_REDACTADO`, email `[CORREO REDACTADO]`**, `google_sub` vinculado, `is_active = true`, rol `owner` en `organization_members` para esa organización.

## Cómo agregar un usuario nuevo a la allowlist (patrón ya probado)

```sql
INSERT INTO auth_allowlist (email, added_by, note)
VALUES ('[CORREO REDACTADO]', 'owner-bootstrap-<fecha>', 'motivo breve')
ON CONFLICT DO NOTHING
RETURNING id, email, is_active, created_at;
```
Ejecutar contra el proyecto Neon `ID_PROYECTO_NEON_REDACTADO`, base `neondb`, con `mcp__Neon__run_sql` pasando `project_id` y `database_name` (no `projectId`/`databaseName`, el esquema del tool usa snake_case). Después de agregarlo, la persona solo necesita ir a `https://HOST_PAGES_REDACTADO/` y tocar "Continuar con Google"; como ya existe su fila en la allowlist pero no un `app_users` con ese correo, el único camino restante sería el bootstrap — **que ya está sellado**. Es decir: **cualquier usuario nuevo después del primero necesita que alguien con acceso a Neon inserte manualmente también su fila en `app_users`/`organization_members`** (o implementar un flujo de invitación — todavía no existe, ver prioridades abajo). No hay todavía una forma de que un segundo usuario se autoprovisione, ni siquiera estando en la allowlist.

## PR #81 fusionada — interfaz de login arreglada

- Problema encontrado: el frontend (`apps/web/src/App.tsx`) seguía mostrando el formulario viejo de usuario/contraseña, y nunca leía el parámetro `?auth_error=` que pone `apps/api/src/google-auth.ts` al redirigir tras un fallo. Resultado: cuando el primer intento de login falló por `not_allowlisted`, el usuario solo vio el formulario de contraseña sin ninguna pista de qué pasó — generó bastante confusión hasta diagnosticarlo leyendo la URL completa a mano.
- PR #81 (`feat(web): Google sign-in UI, replace dead password form`), squash-merged a `main`. Merge commit **`441bdc463954aba1069cfeae9227bf75a562a53a`**. Todos los 12 checks consultados en el head final (`117cb1c`) terminaron `success`, incluido "Chromium authentication smoke tests" (Playwright) tras reescribir `apps/web/e2e/auth.spec.ts`, que todavía probaba el formulario de contraseña eliminado.
- Cambios: el formulario de contraseña/registro se reemplazó por un único enlace "Continuar con Google" hacia `GET /auth/google`; se agregó lectura de `?auth_error=` con un mensaje específico y accionable por cada código (`not_allowlisted`, `account_inactive`, `identity_mismatch`, `bootstrap_consumed`, `not_provisioned`, `email_not_verified`, `oauth_failed`, `server_error`), y se limpia el parámetro de la URL con `history.replaceState` para que un refresh no lo vuelva a mostrar.
- Cloudflare Pages se redesplegó automáticamente al fusionar (igual que el Worker se redeployó al fusionar PR #80). Pendiente de confirmación visual del usuario tras el redeploy.
- Nota de entorno para la siguiente sesión: en este sandbox, `pnpm install` no pudo resolver `registry.npmjs.org` (DNS falla pese a estar en la lista `no_proxy`), así que no se pudieron correr los tests localmente; se verificó todo vía los checks de GitHub Actions en el SHA exacto antes de fusionar, siguiendo el protocolo de `AGENTS.md`.

## Prioridades inmediatas para el siguiente chat

1. Confirmar con el usuario que `https://HOST_PAGES_REDACTADO/` ahora muestra el panel autenticado ("Hola, [CORREO REDACTADO]…", organización "organización real del propietario") sin pasos adicionales.
2. Si el usuario quiere agregar más personas (empleados, cajeros), seguir el patrón de "Cómo agregar un usuario nuevo" arriba — y decidir/implementar un flujo real de invitación en vez de inserciones manuales en Neon, porque hoy no escala.
3. Empezar el módulo de negocio real (inventario, productos, tasa BCV, ventas) — sigue sin ningún código de lógica de negocio; todo lo hecho hasta ahora es identidad/infraestructura.
4. Revisar `feat/neon-transaction-adapter` contra `main` actual antes de cualquier merge (pendiente desde hace varias sesiones, nunca bloqueante pero tampoco resuelto).
5. Opcional/limpieza: quitar `BOOTSTRAP_TOKEN` de las variables de runtime de Cloudflare ya que el bootstrap está sellado para siempre; no es urgente.

---

# Estado vivo — 2026-10-25: Google OAuth + allowlist fusionado

- PR #80 (`feat(auth): Google OAuth + allowlist sign-in, password login retired (D1-D8)`) se fusionó a `main` por squash. Merge commit: `e6afed5501b24f50d082ce31883ff78ee477f323`.
- En ese SHA, los nueve checks consultados terminaron en `success`: Workers Builds (API_WORKER_REDACTADO), Cloudflare Pages, verify, escaneo de archivos/historial, Trivy, postgres-migration, pruebas de humo de autenticación (Chromium), generate-progress y análisis estático JS/TS. Consultado vía `gh api repos/BTF14/micro-app/commits/main/check-runs` el 2026-10-25.
- **Riesgo P0 de identidad resuelto en código:** `apps/api/src/google-auth.ts` implementa OAuth 2.0 + OIDC con PKCE (S256), validación de `state` vía cookie de un solo uso, verificación server-side de `email_verified` contra el endpoint `userinfo` de Google, allowlist fail-closed (`auth_allowlist`), vinculación automática por email con protección anti-reenlace (`identity_mismatch` si el `google_sub` no coincide), y bootstrap administrativo sellado de un solo uso (`auth_bootstrap`, fila única con `FOR UPDATE`). `POST /auth/login` y `POST /auth/register` quedaron retirados (503), confirmado por revisión manual del diff completo contra `main` antes de fusionar.
- Migración `0002_google_identity.sql` probada primero en una rama Neon aislada y desechable (`google-identity-verify-temp`, creada y eliminada en esta sesión) corriendo `0002_google_identity.assertions.sql`; todas las aserciones (unicidad de allowlist, sello de bootstrap, unicidad de `google_sub`) pasaron. Aplicada después a Neon `main` (proyecto `ID_PROYECTO_NEON_REDACTADO`) el 2026-10-25.
- **Pendiente para que el login funcione de extremo a extremo:** configurar `GOOGLE_REDIRECT_URI`, `BOOTSTRAP_TOKEN` (secreto de un solo uso, generado en esta sesión) y confirmar `FRONTEND_ORIGIN` como variables del Worker `API_WORKER_REDACTADO` en el dashboard de Cloudflare; luego completar el primer login con `bootstrap_token`/`org_name`/`org_slug` para crear la organización y el usuario owner del dueño del negocio. Ninguno de estos tres pasos se ha confirmado completado todavía.
- El Worker `API_WORKER_REDACTADO` se redeployó automáticamente a producción al fusionar (el check `Workers Builds: API_WORKER_REDACTADO` fue el deploy real, no solo validación), así que el código de Google OAuth ya está en vivo aunque el login no funcionará hasta configurar las variables pendientes arriba.
- Nota operativa: durante esta sesión, los ajustes de "Comando de vista previa" en el proyecto Cloudflare del Worker se quedaron pegados en `npx wrangler preview` (comando beta inválido para CI) pese a guardarse correctamente y a limpiar la caché de compilación; solo se resolvió desconectando y reconectando la integración Git del proyecto en el dashboard. Si vuelve a ocurrir un build con comando de despliegue obsoleto pese a una configuración guardada correcta, probar esa reconexión antes que otra cosa.

---

# Estado vivo — 2026-10-22: seguridad y CI actualizados

- PR #76 integró en `main` el workflow de Gitleaks con checkout completo, reglas adicionales de `.gitignore` y checklist realista de exposición. Merge commit: `5f33e82fc7a6d3e77b6b97d912034f2a2ee7c2b0`.
- En ese SHA, los ocho checks consultados terminaron en success: Gitleaks [39862510779](https://github.com/BTF14/Micro-app/actions/runs/39862510779), CI [39862510861](https://github.com/BTF14/Micro-app/actions/runs/39862510861), Playwright E2E [39862510771](https://github.com/BTF14/Micro-app/actions/runs/39862510771), migración [39862510667](https://github.com/BTF14/Micro-app/actions/runs/39862510667), Semgrep [39862510847](https://github.com/BTF14/Micro-app/actions/runs/39862510847), Trivy [39862510870](https://github.com/BTF14/Micro-app/actions/runs/39862510870), dashboard [39862510823](https://github.com/BTF14/Micro-app/actions/runs/39862510823) y Cloudflare Pages preview; los checks externos de despliegue también pasaron.
- El log real de Gitleaks para ese SHA indica **613 commits escaneados, aproximadamente 1.74 MB y “no leaks found”**. Esto aplica al historial alcanzable desde el checkout de `main`; no certifica todas las ramas, artifacts, logs, releases ni sistemas externos.
- PR #74 se cerró como supersedida porque su rama estaba divergida y no era mergeable. Sus cambios relevantes se rebasaron limpiamente en PR #76; no se integraron sus checkpoints históricos obsoletos.
- PR #71 sigue integrada: `resolveTenantContext` valida sesión/membresía activa y devuelve el rol, pero no autoriza operaciones comerciales y aún no está conectada a rutas de negocio.
- **Riesgo P0 pendiente de decisión de identidad:** [issue #53](https://github.com/BTF14/Micro-app/issues/53) ahora registra que `POST /auth/register` está bloqueado, pero `POST /auth/login` sigue aceptando contraseña para cuentas activas sin aplicar la política Google sign-in + allowlist. No sabemos si hay cuentas reales afectadas. No deshabilitar el login sin evaluar el impacto ni inventar la política D1–D8.
- GitHub reportó `main` sin protección. La conexión usada no permite configurar branch protection/required checks en Settings; requiere acción administrativa allí. No asumir que Gitleaks verde habilita la publicación/operación comercial.
- Arquitectura canónica: Cloudflare Pages + Cloudflare Workers/Hono + Neon Free. Sin despliegue de producción, sin mutaciones de Neon `main`, sin facturación ni secretos expuestos.

## Próximas prioridades
1. Resolver las decisiones D1–D8 de identidad en `docs/sdd/auth-policy-decision-record.md` y completar la política de acceso en todos los puntos de entrada.
2. Obtener aprobación de la matriz de permisos por rol antes de implementar handlers comerciales.
3. Activar protección de `main`, checks requeridos y las opciones de secret scanning/push protection disponibles desde GitHub Settings.
4. Mantener pruebas con PostgreSQL efímero; no probar contra Neon `main`.

---


# Actualización de verificación — 2026-10-22 21:58 UTC

- Resultado final confirmado para PR #71 en SHA `ef86738991fbed58090d191ffbb865e4e8f18588`: los ocho checks de GitHub que se consultaron terminaron en success: CI [39861207434](https://github.com/BTF14/Micro-app/actions/runs/39861207434), Playwright [39861207395](https://github.com/BTF14/Micro-app/actions/runs/39861207395), migraciones [39861207581](https://github.com/BTF14/Micro-app/actions/runs/39861207581), Trivy PR [39861207344](https://github.com/BTF14/Micro-app/actions/runs/39861207344), Semgrep [39861207331](https://github.com/BTF14/Micro-app/actions/runs/39861207331), dashboard [39861207369](https://github.com/BTF14/Micro-app/actions/runs/39861207369), comentarios automáticos de preview del hosting y Cloudflare Pages preview. Los dos contextos de status del proveedor externo también estaban en success.
- En particular, Playwright llegó al paso `Run browser tests` y terminó success; no fue solo una comprobación de instalación.
- La verificación corresponde al SHA indicado. Los cambios documentales que se hagan después producen un nuevo head y deben revisarse por SHA; no confundir el resultado de este head con un head futuro.
- PR #71 sigue abierta y draft. No se fusionó. Próximo paso: revisión funcional/seguridad del alcance de `resolveTenantContext` y decisión de si la utilidad está lista para uso por rutas, antes de sacarla de draft. No desplegar producción ni tocar Neon `main`.

---

# Checkpoint vivo — 2026-10-22: Playwright fix integrado y PR #71 revalidándose

- PR #75 [ci: stabilize Playwright browser setup](https://github.com/BTF14/Micro-app/pull/75) se revisó y fusionó por squash en `main`. Commit resultante: `3a6d8211d21cc3fbbff2cd476d8fa80adb65cd3f`. Cambio exclusivo de workflow; sin cambios de app, Neon ni deploy de producción.
- En `main`, todos los seis workflows terminaron en success en ese commit: CI [39860846216](https://github.com/BTF14/Micro-app/actions/runs/39860846216), Playwright E2E [39860846233](https://github.com/BTF14/Micro-app/actions/runs/39860846233), migraciones [39860846364](https://github.com/BTF14/Micro-app/actions/runs/39860846364), Semgrep [39860846524](https://github.com/BTF14/Micro-app/actions/runs/39860846524), security scan [39860846214](https://github.com/BTF14/Micro-app/actions/runs/39860846214) y dashboard [39860846210](https://github.com/BTF14/Micro-app/actions/runs/39860846210). dos contextos externos de hosting también aparecen success para ese SHA.
- Se sincronizó `.github/workflows/playwright-e2e.yml` en la rama de PR #71 (`feat/tenant-context-resolver`) con el workflow validado de `main`; commit de sincronización inicial `a3301896c2936ce6d50698a0d05ad920e656fe7a`. Esto es necesario porque GitHub evalúa el workflow que está en la rama del PR.
- Revalidación de PR #71 sobre SHA `a3301896c2936ce6d50698a0d05ad920e656fe7a`: CI [39861076234](https://github.com/BTF14/Micro-app/actions/runs/39861076234) success (build/typecheck, unit tests y PostgreSQL auth integration); migration [39861076210](https://github.com/BTF14/Micro-app/actions/runs/39861076210) success; security/Trivy [39861076123](https://github.com/BTF14/Micro-app/actions/runs/39861076123) success; Semgrep [39861076052](https://github.com/BTF14/Micro-app/actions/runs/39861076052) success; dashboard [39861076073](https://github.com/BTF14/Micro-app/actions/runs/39861076073) success; Playwright [39861076113](https://github.com/BTF14/Micro-app/actions/runs/39861076113) ya verificó con éxito que el browser bundled existe, pero al último chequeo seguía en `Run browser tests` (no declarar E2E final hasta que concluya).
- PR #71 sigue abierta y draft. No fusionar todavía. Esperar el resultado final de Playwright, actualizar el SHA/head después de cualquier commit documental y confirmar todos los checks del head más reciente. La función `resolveTenantContext` es una utilidad aislada nueva; revisar si el alcance de PR pretende solo introducirla o conectarla a rutas antes de sacar el PR de draft. No añadir integración de autorización por intuición: cada operación debe aplicar su política de permisos explícita.
- No se identificó un séptimo workflow distinto; la consulta actual muestra seis workflows Actions relevantes y dos contextos externos de hosting. No inventar un séptimo check.
- Arquitectura canónica: Cloudflare Pages frontend + Cloudflare Workers/Hono API + Neon Free. runtime de API alternativo sigue auxiliar/no canónica. Sin deploy de producción, cambios a Neon `main`, billing ni secretos expuestos.
- Próximo paso: confirmar Playwright E2E de PR #71, luego revisar el diff de resolver y documentar la conclusión con evidencia. Mantener presupuesto $0 y PR #71 draft hasta completar revisión.
 
---

# Checkpoint vivo — 2026-10-22: solución Playwright validada en PR #75

- El fallo repetido de PR #71 estaba localizado en el paso `Install Chromium and OS dependencies`; los tests de navegador no arrancaban y los logs del job devolvían 404 `BlobNotFound`. La causa interna del instalador original no quedó probada.
- Se creó PR draft #75 [ci: stabilize Playwright browser setup](https://github.com/BTF14/Micro-app/pull/75), rama `ci/playwright-container-runner`, head `09bc000d07672f731935d2bbc9e8b38f605eeb9d`. Cambia solo `.github/workflows/playwright-e2e.yml`: usa `mcr.microsoft.com/playwright:v1.55.0-noble` con Chromium/dependencias preinstalados y verifica el directorio del browser, evitando la instalación apt/browser que fallaba.
- Validación real de PR #75 en ese SHA: CI [39859323298](https://github.com/BTF14/Micro-app/actions/runs/39859323298), Playwright E2E [39859323412](https://github.com/BTF14/Micro-app/actions/runs/39859323412), migration [39859323422](https://github.com/BTF14/Micro-app/actions/runs/39859323422), Semgrep [39859323415](https://github.com/BTF14/Micro-app/actions/runs/39859323415), Trivy [39859323621](https://github.com/BTF14/Micro-app/actions/runs/39859323621) y dashboard [39859323191](https://github.com/BTF14/Micro-app/actions/runs/39859323191) terminaron todos en `success`. El browser tests step se ejecutó y pasó.
- PR #75 permanece draft y sin merge. La PR #71 sigue draft; su workflow E2E original seguirá fallando hasta que la corrección de workflow sea revisada e integrada. No fusionar por ahora sin revisar el PR y el estado vivo.
- PR #71 en head previo `fda9a20e2e0b0ca1b73f3af3a4577d0a7d6fc12c`: CI, migration, Semgrep, Trivy y progress dashboard pasaron. E2E falló en instalación de browser con el workflow antiguo. La funcionalidad del resolver y las pruebas de CI no se deben confundir con la prueba E2E, que solo pasa en PR #75.
- Arquitectura canónica sigue Cloudflare Pages + Cloudflare Workers/Hono + Neon Free; runtime de API alternativo continúa como auxiliar/no canónico. No hubo deploy de producción, cambios a Neon `main`, gasto ni exposición de secretos.

---
# Checkpoint vivo — 2026-10-22: GitHub Actions recuperado

- Visibilidad del repo confirmada como pública. GitHub-hosted runners ya ejecutan steps; la causa previa de los jobs sin steps no se atribuye retroactivamente a una causa específica.
- PR #71 sigue abierta/draft, rama `feat/tenant-context-resolver`, head observado antes de este checkpoint: `8d938ab5726d357bd9f9f79385af54bbd42c4f2f`. Al añadir este checkpoint el SHA cambiará; consultar el head vivo después del commit.
- Reintentos sobre ese head: CI run [39426320145](https://github.com/BTF14/Micro-app/actions/runs/39426320145) success (build/typecheck, unit tests y auth integration contra PostgreSQL efímero); migración run [39426320271](https://github.com/BTF14/Micro-app/actions/runs/39426320271) success; Semgrep [39426320136](https://github.com/BTF14/Micro-app/actions/runs/39426320136) success; Trivy [39426320487](https://github.com/BTF14/Micro-app/actions/runs/39426320487) success; progress dashboard [39426320168](https://github.com/BTF14/Micro-app/actions/runs/39426320168) success.
- Playwright E2E run [39426320240](https://github.com/BTF14/Micro-app/actions/runs/39426320240), intento 3, falla en el paso `Install Chromium and OS dependencies`; el paso de browser tests queda skipped. Los pasos anteriores, incluidos install de dependencias y setup del runner Playwright, pasan. La descarga de logs del job devuelve 404 `BlobNotFound`, así que la causa interna exacta (descarga de browser, apt/dependencias u otra) no está demostrada. No seguir reintentando en bucle ni afirmar que los tests E2E se ejecutaron. Resolver el paso de instalación con logs disponibles o un entorno de browser reproducible antes de quitar el bloqueo de PR.
- Existe además un run de Security scan anterior [39426310365](https://github.com/BTF14/Micro-app/actions/runs/39426310365) en failure sobre el mismo SHA por evento anterior; el run PR más reciente [39426320487](https://github.com/BTF14/Micro-app/actions/runs/39426320487) sí pasa. Distinguir runs por evento/intento, no reportar el check duplicado como un nuevo fallo de código.
- Check runs raw del SHA `8d938ab...` mostró seis workflows Actions relevantes y dos contextos externos de hosting exitosos; no se identificó un séptimo workflow distinto. El histórico reporte de siete errores no se debe completar con una suposición.
- La prueba de CI sí es evidencia real ahora que steps se ejecutan. No implica readiness de producción. PR #71 sigue draft hasta resolver Playwright y revisar los checks sobre el head final.
- Arquitectura aprobada del repo sigue siendo frontend Cloudflare Pages + API Cloudflare Workers/Hono + Neon Free, presupuesto $0. runtime de API alternativo es auxiliar/no canónico según los documentos; el error ESM histórico de despliegue alternativo no justifica reconfigurar el destino aprobado ni hacer deploy de producción.
- Sin deploy de producción, sin cambios a Neon `main`, sin migraciones a datos reales, sin billing ni secretos expuestos.

---
# Revisión viva — 2026-10-20 08:56 EDT (12:56 UTC)

> Esta revisión añade evidencia viva a los checkpoints históricos. El SHA anotado como head/base es el estado al comenzar esta revisión; las actualizaciones documentales de esta sesión crean commits nuevos y deben volver a verificarse después.

## GitHub / PRs al comenzar la revisión

- `main`: `832c9d10b19846f89cc5d9e5ef51b7ef6eb5b21e` (confirmado con fetch_commit sobre ref `main`).
- PR #71: abierta, draft=true, base `main`, base SHA `832c9d10b19846f89cc5d9e5ef51b7ef6eb5b21e`; head de PR `f0f489fc6ac2f5ada84105610ae3eb0e1ff286e2`, rama declarada `feat/tenant-context-resolver`. Este SHA reemplaza el snapshot anterior `a4806b69a2d12225234e7a8fc72c1116957d0318`.
- PR #68 abierta, no draft; head `5d3770a23e07855f68b07e6327c83545c76e1c95`, base SHA `832c9d10b19846f89cc5d9e5ef51b7ef6eb5b21e`.
- PR #69 abierta, no draft; head `611f5274b5f422abe5421aef95aa77b500be7740`, misma base.
- PR #70 abierta, draft=true; head `8bdb410bf2755efdeb6db35f22bae7c8b00acf25`, misma base.
- Comentario de diagnóstico previo en PR #71 sigue presente: https://github.com/BTF14/Micro-app/pull/71#issuecomment-6289785588. No se duplicó. El bot de Cloudflare también reporta preview exitosa para el commit `f0f489f`: https://HOST_PAGES_REDACTADO (preview, no producción).

## GitHub Actions: seis workflows actuales recuperados; el séptimo sigue sin identificar

La consulta de workflow runs asociada al head `f0f489fc6ac2f5ada84105610ae3eb0e1ff286e2` devuelve estos seis runs completos en failure. Los jobs expuestos por el conector tienen cero steps; cada descarga de logs probada devuelve HTTP 404 `BlobNotFound`. No es evidencia de tests o código fallidos: los comandos de los workflows no aparecen ejecutados.

| Workflow | Run ID | Job | Job ID | Conclusión |
|---|---:|---|---:|---|
| Project progress dashboard | 39424411848 | generate-progress | 118633193726 | failure |
| Database migration validation | 39424411977 | postgres-migration | 118633195889 | failure |
| CI | 39424412060 | verify | 118633195741 | failure |
| Semgrep SAST | 39424411782 | JavaScript and TypeScript static analysis | 118633196350 | failure |
| Security scan | 39424411907 | Trivy filesystem and configuration scan | 118633194852 | failure |
| Playwright E2E | 39424412144 | Chromium authentication smoke tests | 118633196016 | failure |

- Intentos: el wrapper de runs no expone `run_attempt` ni los timestamps completos para estos registros; por tanto, no se afirma el número de intento actual. Los jobs listados son los jobs devueltos para cada run consultado.
- Evidencia de cada job actual: `fetch_workflow_job_steps` devolvió `steps: []`; `fetch_workflow_job_logs` devolvió 404 `BlobNotFound` para los seis job IDs anteriores.
- Runs anteriores observados en el checkpoint: progress `39413291257`, Playwright `39413291129`, CI `39413291311`, Semgrep `39413291252`, Security `39413291137`, migraciones `39413291456`; también se documentaron job IDs iniciales/reintentados allí. No asumir que esos runs pertenecen al head actual sin metadatos SHA.
- El endpoint de combined status consultado para el head actual solo devuelve dos contextos externos de hosting en `success` (`micro-app-7lg5` y `micro-app`); no enumera los check-runs de Actions. La interfaz/usuario reporta siete errores, pero la conexión disponible solo permitió identificar seis workflow runs fallidos. **Séptimo check: no identificado / pendiente**, no inventar nombre ni causa. Hace falta la lista raw de check-runs o captura/URL del séptimo check desde GitHub.
- El patrón de seis jobs con cero steps y logs no disponibles sugiere fallo anterior a la ejecución de steps o indisponibilidad de almacenamiento de logs; no demuestra la causa raíz de la asignación de runner. No repetir re-runs sin nueva evidencia.
- No se ejecutaron tests del checkout real en esta sesión. Solo sigue constando la verificación histórica aislada: smoke harness 3/3 y TypeScript estricto contra interfaz mínima; no sustituye Vitest, build workspace, pruebas PostgreSQL ni Playwright.

## Auditoría de hosting — 2026-10-30

- Arquitectura operativa del proyecto: frontend estático en Cloudflare Pages, API Hono en Cloudflare Workers y PostgreSQL en Neon.
- Se revisó el árbol completo de `main` (191 entradas) y las búsquedas del repositorio. No hay archivos de configuración, directorios locales, dependencias, CLI/comandos de despliegue ni workflows de un proveedor de hosting alternativo. Se retiraron las referencias de los documentos operativos; el diario append-only conserva hechos históricos.
- No se modificó ninguna cuenta externa, integración de GitHub, webhook, deployment ni configuración de Cloudflare. El endpoint de protección de rama devolvió 403, por lo que no se afirma haber inspeccionado o cambiado GitHub App/branch protection.
- `VITE_API_BASE_URL` **se conserva**: es una variable pública de build de Vite, no una integración de hosting. `apps/web/.env.production` apunta al Worker y `vite.config.ts` la carga con `loadEnv`. El bundle JS publicado aún no pudo inspeccionarse; no afirmar que el valor compilado está verificado.
- El status combinado consultado para el SHA actual de `main` no devolvió checks externos. En PR #178 los checks observados son GitHub Actions y previews de Cloudflare Pages/Workers.
- Se encontró una única rama heredada asociada a PR #72 (cerrada sin merge): 3 commits propios y 277 commits detrás de `main`, con cambios antiguos de imports ESM en tres archivos API ya supersedidos por el código actual. Se creó `archive/legacy-api-esm-experiment-20261020` en el HEAD exacto `b1330a5fa547071a5f500f0481ce88109c612f81` para preservar esos commits. La referencia original todavía no se pudo borrar: la sesión de navegador GitHub no está autenticada y el conector no expone borrado de ramas. No forzar ni reescribir la rama.

## Cambios y límites de esta revisión

- No se cambió código de aplicación ni configuración de despliegue. Se actualizará documentación existente en esta misma rama para conservar el handoff.
- No se ejecutó build/test real del repositorio ni smoke HTTP de API en esta sesión; no se tuvo un checkout local funcional. Los logs de Actions no están disponibles.
- No se desplegó producción, no se alteró Neon `main`, no se ejecutaron migraciones y no se expusieron secretos.
- Siguiente paso: conseguir el séptimo check vía raw check-runs, recuperar logs/runners cuando GitHub permita hacerlo, y ejecutar una prueba de runtime en un entorno reproducible. Mantener PR #71 draft hasta tener CI ejecutable sobre el SHA final.

---

# Archivo histórico — checkpoint 2026-10-20 (supersedido)

El diagnóstico de despliegue alternativo y el estado de PR #71 de esta fecha ya no son instrucciones operativas. La arquitectura vigente es Cloudflare Pages + Cloudflare Workers/Hono + Neon. Los estados de GitHub, los checks y los despliegues deben consultarse en vivo; no reactivar ni reparar un runtime de hosting paralelo.

# Checkpoint autoritativo — 2026-10-19, después de PR #64

- Repositorio canónico: https://github.com/BTF14/Micro-app.
- `main` incluye PR #64 por squash: `f15e3b0da415b8f31641a81ed8a883deb7fcfc5f`. PR #63 merge SHA: `b4b417ec5a85b8b0c48b606c718c341745af9055`; PR #62 merge SHA: `d107cfb2b80c4165ed39e3071f8256942898ffb7`; PR #61 merge SHA: `1b8098ff00e0bb7482200b486710a5611f1e109d`.
- PR #63 fusionada; sus siete workflows terminaron en success sobre el head exacto `6baffe8fb473128504361c28fd6ac0c0e01519d9`. PR #64 fusionada; seis workflows consultados terminaron en success sobre el head exacto `97088a2d0d599001f145f4e60f72556a66a5f8b4`: CI, Playwright E2E, Security scan, Semgrep SAST, database migration validation y project progress dashboard. No se ejecutaron tests locales; los workflows no certifican readiness de producción.
- PR #60 está cerrada como supersedida, no fusionada. La comparación confirmó que la política de autonomía/revisión manual quedó integrada por PR #62/#63; no se reintrodujo el handoff histórico obsoleto. No hubo force-push.
- PR #64 añadió cuatro skills de proyecto bajo `.agents/skills/`: `micro-app-auth-security`, `micro-app-postgres-testing`, `micro-app-stack-guidance` y `micro-app-skill-curation`, además de `docs/AUTOSKILLS_ADOPTION.md`. Son instrucciones locales creadas para Micro app, no bundles externos descargados.
- AutoSkills: se inspeccionaron la web, el repositorio y entradas del registro curado. El intento de preparar un checkout temporal falló por DNS al resolver `github.com`; la CLI `npx autoskills --dry-run` no llegó a ejecutarse. No afirmar instalación externa ni crear un `skills-lock.json` ficticio. Próximo paso: repetir dry-run en un checkout con red y revisar propuesta/licencia/hash antes de instalar.
- P0 de identidad sigue pendiente: Google sign-in + allowlist no está implementado; D1–D8 y matriz de permisos por rol siguen sin aprobación. `POST /auth/register` permanece fail-closed. La ruta de login por contraseña sigue existiendo; no afirmar que una allowlist la protege.
- No inventar emails/dominios, configuración OAuth, bootstrap admin ni vinculación de cuentas. No tocar producción, Neon `main`, datos reales, secretos, emails, billing ni Cantina-pos. Presupuesto $0.
- La aplicación NO está lista para producción. Backups/restauración independiente, handlers comerciales, aislamiento tenant completo, permisos aprobados, E2E reales y controles de concurrencia/idempotencia siguen pendientes. Strix sigue documentado, no instalado/ejecutado.
- PR #64 generó una vista previa de rama por la integración automática de Cloudflare; no fue despliegue productivo ni se activó manualmente.

## Próximos pasos
1. En un entorno con red, ejecutar `npx autoskills --dry-run`; seleccionar únicamente skills compatibles con React/Vite, Hono/Workers, TypeScript, Neon y pruebas, verificando licencia y hash. Registrar la salida real.
2. Continuar revisión estática y pruebas aisladas de auth/sesión/autorización. No implementar decisiones D1–D8 ni permisos hasta su aprobación.
3. Comparar `feat/neon-transaction-adapter` contra el `main` vivo sin merge ciego.
4. Mantener handoff, plan y diario actualizados con SHA/checks exactos; no desplegar producción ni mutar Neon `main`.

--- Checkpoint autoritativo — 2026-10-19, después de PR #57

- Repositorio: https://github.com/BTF14/Micro-app
- `main`: `cb4b9b09ad3ff0f1bacd34f23ee653a5477cddfe` — https://github.com/BTF14/Micro-app/commit/cb4b9b09ad3ff0f1bacd34f23ee653a5477cddfe.
- PR #55 y #56 fusionadas para continuidad documental; PR #57 fusionada: https://github.com/BTF14/Micro-app/pull/57.
- PR #57 bloquea `POST /auth/register`: después de validar Origin devuelve `503 REGISTRATION_DISABLED` antes de parsear credenciales o acceder a la DB. No crea usuarios, organizaciones, membresías, sesiones ni rate-limit rows, y no emite cookie en el camino bloqueado.
- Checks de PR #57 en el head exacto `71d3e6d3ffe625b12807e9942ddd261e222cf093`: verify, PostgreSQL auth integration, Chromium smoke, JS/TS static analysis, Trivy, migration validation, generate-progress y Cloudflare Pages terminaron en success. Los checks consultados en el merge SHA también terminaron en success. No se ejecutaron pruebas locales.
- Cloudflare reportó un Preview URL para el SHA fusionado: https://HOST_PAGES_REDACTADO. No hay evidencia en ese check de un despliegue productivo.
- Issue P0 #53 permanece abierto: el registro está bloqueado temporalmente, pero Google sign-in + allowlist no está implementado y D1–D8 siguen sin aprobarse. No cerrar el issue hasta implementar y probar el flujo aprobado.
- La rama `feat/neon-transaction-adapter` se comparó otra vez con `main`: divergida, 14 commits propios y 76 commits detrás, merge-base `2d2099245f2404b0a8d3689189235a577d5e632c`. El adaptador `database.ts` y workflow de seguridad son idénticos a main; la prueba de DB en la rama es más antigua, `apps/api/package.json` usa un script de test incompatible con la separación de integración actual, y sus documentos están desactualizados. **No fusionar la rama completa**.
- Matriz de roles/permisos sigue sin aprobación; no crear rutas comerciales autorizadas según supuestos.
- App **NO lista para producción**: falta Google OAuth/allowlist, permisos aprobados, handlers de POS/inventario/ventas, aislamiento tenant real, E2E real, idempotencia/concurrencia, validación fiscal y backup/restauración independiente.
- Strix (`https://github.com/usestrix/strix.git`) sigue documentado, no instalado ni ejecutado. Coste objetivo $0. Sin secretos, emails, billing, datos reales, mutaciones de Neon `main` ni mezcla con Cantina-pos.

## Próximos pasos
1. Pedir al propietario la aprobación explícita de la política de identidad D1–D8 y matriz de roles; usar las recomendaciones documentadas como propuesta, no como decisiones ya aprobadas.
2. Mantener el registro fail-closed hasta que la política de identidad se implemente y pruebe.
3. Continuar con pruebas de auth/sesión y preparación de la primera ruta comercial solo después de aprobar los permisos.
4. Mantener cambios pequeños, PRs y verificación por SHA exacto.
5. No fusionar `feat/neon-transaction-adapter` completa; rescatar solo un cambio concreto si aparece una necesidad comprobada.

---

# Checkpoint autoritativo — 2026-10-19, después de PR #55

- Repositorio: https://github.com/BTF14/Micro-app
- `main` verificado después del merge: `b7117f8aeb868e25c49db86a524405511cd3c9be` — https://github.com/BTF14/Micro-app/commit/b7117f8aeb868e25c49db86a524405511cd3c9be.
- PR #55 fusionada: https://github.com/BTF14/Micro-app/pull/55. Solo añade el checkpoint de continuidad tras PR #54.
- Los 8 check-runs consultados para el head exacto de PR #55 `a4e51ec10bcbc0ac786bb3e518d50de9ec7eee28` terminaron en `success`: Cloudflare Pages (preview de rama, no producción), Trivy filesystem/config (dos ejecuciones), análisis estático JS/TS, verify, postgres-migration, Chromium authentication smoke tests y generate-progress. No se ejecutaron pruebas localmente ni se verificaron estos checks independientemente sobre el merge SHA.
- No hay PR abiertas en el momento de esta consulta.
- Issue P0 #53 continúa abierto: https://github.com/BTF14/Micro-app/issues/53. El registro público de `apps/api/src/auth.ts` sigue sin una política de identidad Google + allowlist demostrada. No afirmar que el alta pública esté bloqueada.
- D1–D8 de identidad y la matriz de permisos por rol siguen sin aprobación. No inventar proveedor OAuth, allowlist, bootstrap administrativo, verificación de correo, linking/recuperación ni permisos.
- La app NO está lista para producción: faltan handlers comerciales completos, pruebas reales API+PostgreSQL y aislamiento tenant aplicado/verificado, idempotencia/concurrencia, revisión fiscal y backup/restauración independiente.
- Preview de la rama #55: https://HOST_PAGES_REDACTADO. Es un preview documental, no una aprobación de lanzamiento ni despliegue productivo.
- Strix (`https://github.com/usestrix/strix.git`) continúa documentado solamente: no instalado ni ejecutado. Coste objetivo $0. Sin secretos, emails, billing, datos reales, mutaciones de Neon `main`, producción ni mezcla con Cantina-pos.

## Siguiente paso
1. Solicitar al usuario aprobación explícita de las decisiones de identidad/roles que solo él puede fijar; facilitar opciones breves en el chat.
2. Mientras tanto, continuar revisión estática de seguridad y pruebas de bajo riesgo que no dependan de decisiones pendientes.
3. Mantener PRs pequeñas, revisar diff completo y comprobar checks del SHA exacto antes de fusionar.
4. Actualizar este documento, el handoff, plan y diario al siguiente hito.
5. No fusionar `feat/neon-transaction-adapter` a ciegas; sigue requiriendo comparación con main actual.

---

# Checkpoint autoritativo — 2026-10-19, después de PR #51

- Repositorio: https://github.com/BTF14/Micro-app
- `main` verificado: `e18a3ec267f4c4d0e02678a4c0522dabf200ac98` — https://github.com/BTF14/Micro-app/commit/e18a3ec267f4c4d0e02678a4c0522dabf200ac98
- PR #51 fusionada: https://github.com/BTF14/Micro-app/pull/51. Añade pruebas de error de base de datos para login y registro; las respuestas son seguras y no emiten cookie. Head probado `92ea991d6333bcd1b05943f679fdd36777ab6a8f`; seis workflows success: CI 39255462405, Playwright E2E 39255462498, migraciones 39255462284, Security scan 39255462264, Semgrep SAST 39255462627 y dashboard 39255462281.
- PR #50 fusionada: https://github.com/BTF14/Micro-app/pull/50. Login sin membresía activa o con organización inactiva no emite cookie. Head probado `dcad8d6d1caf6db3aabbc95465e5983ad0014746`; seis workflows success: CI 39255158169, Playwright E2E 39255157709, migraciones 39255158077, Security scan 39255157712, Semgrep SAST 39255157509 y dashboard 39255157611.
- PR #47–#48 añadieron cobertura para fallos de validación de sesión y usuarios inactivos; PR #49 actualizó documentación previa.
- No se ejecutaron pruebas localmente. Los workflows citados corresponden al head exacto de cada PR; no se verificaron aquí sobre los merge SHA.
- Próximo foco: autorización server-side y aislamiento tenant. Inspeccionar handlers reales; no inventar endpoints comerciales. D1–D8 de Google OAuth/allowlist y matriz de permisos siguen pendientes de aprobación.
- Bloqueos P0: OAuth/allowlist/verificación de correo no demostrados como implementados; faltan flujos comerciales completos, E2E contra API+PostgreSQL reales, aislamiento multiempresa completo y backup/restauración independiente probados.
- No desplegar producción ni modificar Neon `main` sin superar los gates de `docs/CONSTITUTION.md`. Sin secretos, correos, billing, datos reales ni mezcla con Cantina-pos. Strix documentado, no instalado ni ejecutado. Coste objetivo $0.

---

# Checkpoint autoritativo — 2026-10-19, después de PR #48

- Repositorio: https://github.com/BTF14/Micro-app
- `main` verificado: `420a64152103c90d2990d47c72fc19a744786fa6` — https://github.com/BTF14/Micro-app/commit/420a64152103c90d2990d47c72fc19a744786fa6
- PR #48 fusionada: https://github.com/BTF14/Micro-app/pull/48. Prueba que el login de una cuenta inactiva devuelve 401 sin crear cookie de sesión. Head probado: `6acb78018a47eb39f74dab079b53b51b4cacf11f`; los seis workflows terminaron en success: CI 39254257051, Playwright E2E 39254256939, migraciones 39254257076, Security scan 39254256854, Semgrep SAST 39254256882 y dashboard 39254256826.
- PR #47 fusionada: https://github.com/BTF14/Micro-app/pull/47. Prueba que `/auth/me` devuelve un error seguro y no limpia la cookie cuando la base de datos no permite validar la sesión. Head probado: `7939d11678cfd1a2bb8fac22664096663603c824`; seis workflows en success: CI 39253558854, Playwright E2E 39253558793, migraciones 39253558714, Security scan 39253558727, Semgrep SAST 39253558761 y dashboard 39253558724.
- PR #46 actualizó los documentos de continuidad después de PR #45.
- No se ejecutaron pruebas localmente. Los workflows citados corresponden al head exacto de cada PR; no se verificaron aquí sobre los merge SHA.
- Próximo foco: autorización server-side y aislamiento tenant. Primero revisar handlers reales; no inventar endpoints comerciales. D1–D8 de Google OAuth/allowlist y matriz de permisos siguen pendientes de aprobación.
- Bloqueos P0: OAuth/allowlist/verificación de correo no demostrados como implementados; faltan flujos comerciales completos, E2E contra API+PostgreSQL reales, aislamiento multiempresa completo y backup/restauración independiente probados.
- No desplegar producción ni modificar Neon `main` sin superar los gates de `docs/CONSTITUTION.md`. Sin secretos, correos, billing, datos reales ni mezcla con Cantina-pos. Strix documentado, no instalado ni ejecutado. Coste objetivo $0.

---

# Checkpoint autoritativo — 2026-10-19, después de PR #45

- Repositorio: https://github.com/BTF14/Micro-app
- `main` verificado: `1c6ecf6a4586ab1252a43210672e123975f8941f` — https://github.com/BTF14/Micro-app/commit/1c6ecf6a4586ab1252a43210672e123975f8941f
- PR #45 fusionada: https://github.com/BTF14/Micro-app/pull/45. Añade una aserción en `apps/api/src/auth.integration.test.ts` para verificar que `/auth/me` elimina la cookie si la cuenta está inactiva.
- Head exacto de PR #45: `cdce44a9643c5134311f9603abf1248c07970df3`. Seis workflows de GitHub Actions terminaron en `success`: CI 39252317370, Playwright E2E 39252317397, migraciones 39252317371, Security scan 39252317467, Semgrep SAST 39252317386 y dashboard 39252317373.
- PR #44 cubre sesión revocada y organización inactiva; PR #43 cubre sesión expirada. No se ejecutaron pruebas localmente ni se verificaron aquí los workflows sobre el merge SHA.
- Prioridad siguiente: revisar autorización server-side y aislamiento tenant antes de añadir handlers comerciales. D1–D8 de Google OAuth/allowlist y la matriz de permisos siguen pendientes; no elegir políticas por suposición.
- Bloqueos P0: OAuth/allowlist/verificación de correo no demostrados como implementados; faltan flujos comerciales completos, E2E con API+PostgreSQL reales, aislamiento multiempresa completo y backup/restauración independiente probados.
- No desplegar producción ni modificar Neon `main` sin superar los gates de `docs/CONSTITUTION.md`. Sin secretos, correos, billing, datos reales ni mezcla con Cantina-pos. Strix está documentado, no instalado/ejecutado. Objetivo $0.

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


# Estado vigente verificado — Micro app

**Checkpoint actualizado:** 2026-10-18.  
**HEAD de `main` verificado:** `69032a333b52ee10099c0347be3443e18f4dc4df` — [commit](https://github.com/BTF14/Micro-app/commit/69032a333b52ee10099c0347be3443e18f4dc4df).  
**PR #24 fusionada:** [matriz de aceptación para aislamiento tenant](https://github.com/BTF14/Micro-app/pull/24). Su head `e7856319321f1aa1047148fd782fcadb77f091c2` tuvo los siete workflows asociados en `success`: [CI](https://github.com/BTF14/Micro-app/actions/runs/39132363061), [Playwright E2E](https://github.com/BTF14/Micro-app/actions/runs/39132363092), [Semgrep SAST](https://github.com/BTF14/Micro-app/actions/runs/39132363114), [validación de migraciones](https://github.com/BTF14/Micro-app/actions/runs/39132363103), [panel de progreso](https://github.com/BTF14/Micro-app/actions/runs/39132363026) y los dos escaneos de seguridad ([1](https://github.com/BTF14/Micro-app/actions/runs/39132362959), [2](https://github.com/BTF14/Micro-app/actions/runs/39132359995)).  
**Checks del merge commit:** seis workflows detectados; el panel de progreso ya pasó y CI, Playwright, seguridad, Semgrep y validación de migraciones seguían en ejecución en la última consulta. Verificar su estado para este SHA antes de concluir que el merge commit está verde.

**Hallazgo de autorización:** `apps/api/src/index.ts` registra health y rutas de autenticación. No hay handlers HTTP de negocio para productos, proveedores, ventas, pagos ni movimientos de inventario. La matriz de `docs/TENANT_ISOLATION_TEST_PLAN.md` define aceptación futura; no demuestra aislamiento funcional en endpoints que aún no existen.

**Bloqueos:** Google OAuth + allowlist y decisiones D1–D8 siguen sin aprobación; backups/restauración independiente no verificados; protección de rama `main` desactivada en la última lectura; no desplegar producción ni modificar Neon `main` sin superar los gates de la Constitución. Los workflows verdes de documentación no certifican preparación para producción.

---


**Verificado:** 2026-10-18 (consulta directa a GitHub API y archivos de `main`).  
**Repositorio:** https://github.com/BTF14/Micro-app  
**Propósito:** referencia breve de estado vivo. Este archivo prevalece sobre snapshots históricos de `PROJECT_PLAN.md`, `STATE_JOURNAL.md` y `HANDOFF_NEXT_CHAT.md` cuando sus SHA/estados contradigan los datos aquí. Antes de cada cambio, repetir la consulta en vivo.

## Estado Git y CI

- `main`: `1e48eb9b2056a0d472f69a7cd62c1b3930d27c13` — [commit](https://github.com/BTF14/Micro-app/commit/1e48eb9b2056a0d472f69a7cd62c1b3930d27c13).
- PR abiertas: ninguna en la consulta de GitHub.
- Para ese SHA exacto, los seis workflows más recientes consultados terminaron en `success`:
  - [CI](https://github.com/BTF14/Micro-app/actions/runs/39131400317)
  - [Playwright E2E](https://github.com/BTF14/Micro-app/actions/runs/39131400310)
  - [Validación de migraciones](https://github.com/BTF14/Micro-app/actions/runs/39131400321)
  - [Panel de progreso](https://github.com/BTF14/Micro-app/actions/runs/39131400327)
  - [Semgrep SAST](https://github.com/BTF14/Micro-app/actions/runs/39131400368)
  - [Security scan](https://github.com/BTF14/Micro-app/actions/runs/39131400390)
- La rama `main` no tiene protección activa ni checks obligatorios configurados (`protected=false`). Es un riesgo de gobernanza pendiente; no se ha cambiado la configuración.
- Estos workflows verdes no demuestran que el producto esté listo para producción.

## Bloqueos y siguientes prioridades

1. **P0 identidad:** revisión estática de `apps/api/src/auth.ts` en el `main` indicado encontró solo `POST /auth/register`, `POST /auth/login`, `GET /auth/me` y `POST /auth/logout`; no encontró Google OAuth, allowlist ni verificación de email. Las decisiones D1–D8 en `docs/sdd/auth-policy-decision-record.md` continúan expresamente sin aprobar. No inventar correos/dominios, bootstrap de administrador, política de organizaciones ni vinculación de cuentas. No activar OAuth ni enviar correos sin resolver las decisiones y configurar los secretos de forma segura.
2. **Adaptador Neon:** `feat/neon-transaction-adapter` (`7989a84e39536029819735a5202f3934a8eb12c3`) está divergida respecto a este `main`: 14 commits por delante, 43 por detrás; el merge-base es `2d2099245f2404b0a8d3689189235a577d5e632c`. El diff resumido enumera siete archivos: workflow de seguridad, paquete API, pruebas y adaptador de base de datos, integración API y dos documentos de seguridad/cumplimiento. No fusionar a ciegas; hacer revisión archivo por archivo y rescatar cambios por separado.
3. Ampliar pruebas de identidad, sesiones, autorización y aislamiento entre tenants con PostgreSQL efímero; no confundir E2E con API simulada con integración real.
4. Verificar automatización de backups y restauración real independiente; no se ha demostrado que estén operativas.
5. Seguir el checklist `docs/PRODUCTION_READINESS.md`; la app aún no está lista para despliegue comercial.

## Límites operativos

- Mantener coste objetivo $0 y separación absoluta de Cantina-pos.
- No exponer secretos ni enviar correos.
- No hacer despliegue de producción sin aprobación explícita.
- Para Neon `main`, seguir el gate de cambio de producción de `docs/CONSTITUTION.md`; probar primero en entorno aislado y no ejecutar cambios destructivos/ambiguos sin aprobación.
- Strix está documentado, pero no instalado ni ejecutado; solo evaluar en laboratorio aislado con datos sintéticos y coste confirmado $0.
- No declarar pruebas locales, instalaciones, agentes o ejecuciones autónomas como hechos si no existe evidencia.

## Protocolo de actualización

Después de cada cambio significativo, actualizar este archivo y el diario/handoff pertinentes; registrar el SHA y enlaces de Actions para ese SHA exacto. Si `main` avanza, actualizar primero este checkpoint en lugar de copiar estados antiguos.


## Revisión preliminar de `feat/neon-transaction-adapter` (2026-10-18)

Se compararon los siete archivos enumerados por GitHub al contrastar la rama con el `main` actual. Hallazgos verificables:

- `.github/workflows/security-scan.yml`, `apps/api/src/database.ts` y `apps/api/src/database.test.ts` tienen el mismo blob SHA en la rama y en `main`; no aportan diferencias actuales.
- `apps/api/package.json` difiere: la rama usa `vitest run`, mientras que `main` excluye los archivos `*.integration.test.ts` del comando unitario. No restaurar el script antiguo sin revisar cómo CI ejecuta las pruebas de integración.
- `docs/API_INTEGRATION.md`, `docs/COMPLIANCE_REQUIREMENTS.md` y `docs/SECURITY_PLAN_2026.md` están desactualizados respecto a sus versiones de `main` y podrían reintroducir afirmaciones ya corregidas.
- Con esta comparación no aparece una implementación de adaptador o pruebas unitarias que falte rescatar de esa rama: los archivos centrales del adaptador ya coinciden con `main`. La rama no debe fusionarse; si se necesita rescatar algo, hacerlo como cambios puntuales después de revisión, no mediante merge.

Esta revisión fue estática de contenidos en GitHub; no se ejecutaron tests desde un entorno local ni se cambió la rama del adaptador.


## Estado vivo — fusiones de PR #140/#142 y prueba sintética de recuperación (2026-10-29 UTC)

- `main` quedó en `c87893313534049463917af5ee17dfd36ba319c4` tras fusionar por squash [PR #140](https://github.com/BTF14/Micro-app/pull/140) y [PR #142](https://github.com/BTF14/Micro-app/pull/142). Las comprobaciones post-merge para ese SHA terminaron en `success`: CI, Playwright E2E, migración PostgreSQL, análisis estático, Semgrep, Security scan, Trivy, escaneo de historial, Cloudflare Pages y Workers. Ver runs [CI](https://github.com/BTF14/Micro-app/actions/runs/40847420758), [Playwright](https://github.com/BTF14/Micro-app/actions/runs/40847420957), [migraciones](https://github.com/BTF14/Micro-app/actions/runs/40847420948), [Semgrep](https://github.com/BTF14/Micro-app/actions/runs/40847420899), [seguridad](https://github.com/BTF14/Micro-app/actions/runs/40847420845).
- PR #140 añadió pruebas unitarias y de integración para el aislamiento del selector de organización. Esto verifica el resolver de contexto, no autoriza afirmar que existan rutas comerciales completas ni que se haya probado todo el aislamiento de endpoints comerciales.
- PR #142 actualizó Wrangler a `^4.155.0`, `@cloudflare/workers-types` a `^5.20261029.1` y Node a `>=24.22.2 <25`. Se conserva TypeScript 5, Vite 7 y el override `undici@7.30.1`; no se desplegó manualmente producción.
- Prueba sintética de recuperación verificada: [run 40849167225](https://github.com/BTF14/Micro-app/actions/runs/40849167225), SHA `caa8d224b0e9c939d033080432caa131b2c8e5bc`, terminó en `success`. Validó checksum, cifrado/descifrado age, manifiesto coincidente de 13 tablas, constraints, relaciones de venta/pago/inventario/auditoría y exclusión de tablas efímeras. No mide RPO/RTO de producción ni valida restauración de una copia real.
- Restricciones vigentes: coste objetivo $0, sin tarjetas/facturación, no tocar Neon `main`, no publicar datos reales, no desplegar manualmente producción. Revalidar el SHA y los checks en vivo antes de toda decisión posterior.


## ESTADO VIVO PRIORITARIO — tras PR #143 (2026-10-29 UTC)

- **Main actual al iniciar esta actualización documental:** `5afe912fc53d7a7027c4ad95bf366ee2abbf6596`, merge de [PR #143](https://github.com/BTF14/Micro-app/pull/143). PR #140, #142 y #143 están fusionadas. Checks post-merge de #143: Pages, Workers, CI/verify, Chromium, migraciones, análisis estático, Trivy, escaneo de historial y dashboard: todos `success` para este SHA.
- **PR #143 — backup/restore sintético:** [run 40849605695](https://github.com/BTF14/Micro-app/actions/runs/40849605695) terminó en `success` en el SHA final de la PR `11f4efe24d8ee94f57a068c28867f8cae0aed394`. La prueba aplica migraciones a PostgreSQL 17 efímero, inserta datos sintéticos relacionados, genera dump, cifra con clave age efímera, valida checksum, descifra/restaura, compara manifiesto de 13 tablas y constraints, valida relaciones venta/pago/inventario/auditoría y confirma que las tablas de sesión/rate-limit no se restauran. El workflow corre manualmente y mensualmente; no usa secretos ni Neon.
- La prueba sintética **no** mide RPO/RTO de producción, no demuestra restauración de un backup real con datos poblados y no prueba alertas externas. Pendientes: medir tiempos de recuperación, comprobar respuesta visible ante fallo y confirmar coste $0.
- **Monitor diario de dependencias:** [run 40845877052](https://github.com/BTF14/Micro-app/actions/runs/40845877052), ejecutado en SHA previo `ecd7795a4699e6079bc3e372474ed24e410d2c8f`, terminó en `success`. La auditoría indicó `No known vulnerabilities found`; el informe de versiones funcionó y reportó Wrangler/workers-types y majors de Vite, plugin React, jsdom y TypeScript. PR #142 ya aplicó los dos updates compatibles de Cloudflare. No afirmar que ese run auditó el SHA actual; esperar la siguiente ejecución programada para el inventario actualizado.
- La rama `fix/dependency-watch-report-20261029` tiene cero commits exclusivos y está cuatro commits detrás de `main`; su workflow es idéntico al de `main`. Es una rama obsoleta/redundante, no necesita PR nueva.
- Restricciones sin cambios: coste objetivo $0, no tarjetas/facturación, no tocar Neon `main`, secretos ni datos reales, no desplegar manualmente producción. No abrir PR duplicadas; verificar SHA/checks en vivo antes de futuras fusiones.


## Backup workflow incident — 2026-10-29 (in progress)

- Latest manual production-backup workflow run [40916692763](https://github.com/BTF14/Micro-app/actions/runs/40916692763), commit `872d5e54786fa6df4121c97d5e130e9b7599f8ca`, failed after 23 seconds with exit code 2.
- Logs confirm `pg_dump`, age encryption and SHA-256 checksum succeeded. The encrypted file and checksum were committed only inside the temporary runner's clone of `BTF14/micro-app-backups`; the workflow failed before `git push`, so this run did **not** persist a new backup. Existing remote backups were not pruned or changed by this run.
- Root cause: after `cd backups-repo`, `python3 ../scripts/prune_backups.py` resolved to a nonexistent path under the runner parent directory, not the checked-out repository workspace.
- Fix prepared on branch `fix/backup-workflow-path-20261029`: use `$GITHUB_WORKSPACE/scripts/prune_backups.py` and pin the backup workflow runner to `ubuntu-24.04` rather than following the newly migrated `ubuntu-latest` image. This is not considered resolved until PR checks pass and a real manual run confirms upload, checksum, retention, and success.
- No secrets, Neon main data, or existing backup repository contents were changed manually. Do not claim a fresh backup until the follow-up run is verified.


## Backup incident — PostgreSQL client mismatch (2026-10-29)

- Latest run [40918687069](https://github.com/BTF14/Micro-app/actions/runs/40918687069) failed in “Generar el volcado” with server PostgreSQL 18.6 vs pg_dump 16.15. It failed before dump creation; encryption and upload were skipped, and the remote backup repository was not modified.
- Root cause: installing `postgresql-client-17` did not guarantee that the unqualified `pg_dump` command resolved to that version; the runner selected 16.15.
- Branch `fix/backup-pg-dump-v18-20261029` switches to `postgresql-client-18`, invokes `/usr/lib/postgresql/18/bin/pg_dump` explicitly and asserts major version 18. Verify PR checks and a complete manual backup before closing the incident.


## Backup workflow incident #7 — missing checkout (2026-10-29)

- Manual run [40920403909](https://github.com/BTF14/Micro-app/actions/runs/40920403909) installed PostgreSQL client 18.6, successfully generated the dump, encrypted it with age and wrote its SHA-256 checksum. It failed in the upload/retention step because `$GITHUB_WORKSPACE/scripts/prune_backups.py` did not exist in the runner workspace.
- Root cause: `.github/workflows/backup.yml` used a repository script but had no `actions/checkout` step, so the repository files were never checked out. The prior absolute path correction alone could not fix this.
- Branch `fix/backup-checkout-repository-20261029` adds `actions/checkout@v4` before any step that needs repository files. Run #7 failed before `git push`; its backup commit remained only in the ephemeral clone, and remote retention did not run. Do not claim a new persisted backup until a subsequent run succeeds and remote file/checksum are verified.


## Backup workflow verified successful — 2026-10-29

- Manual run [40921815702](https://github.com/BTF14/Micro-app/actions/runs/40921815702) concluded `success` on main workflow commit `966c0e1586a4869d2ae57424bd7c32ff7d224a0f`.
- Logs prove PostgreSQL client `pg_dump 18.6` was used, the dump was generated, encrypted with age, and SHA-256 checksum written. The upload step cloned the private backup repository, committed `daily/backup-2026-10-29T17-29-48Z.dump.age` plus its `.sha256`, reported `retention complete; deleted 0 file(s)`, and pushed commit `2b038bd` to remote `main` successfully.
- This verifies a new encrypted backup was durably pushed. It does not by itself prove decryption/restoration of this production backup, real RPO/RTO, external failure alerting, or zero cost. Preserve the age private key securely and never place it in Git/chat.

---

## REGLA VIGENTE — capacidad y límites de Neon/Cloudflare (2026-10-29 UTC)

- Requisito permanente: no declarar cuántas organizaciones/sucursales soporta Micro app hasta auditar y medir capacidad con carga sintética representativa.
- Revisar Neon/PostgreSQL, Cloudflare Workers, Cloudflare Pages y los demás servicios conectados: cuotas del plan, CPU, solicitudes, conexiones, concurrencia, latencia, almacenamiento, crecimiento, errores y costes potenciales.
- Documento operativo: [CAPACITY_AND_LIMITS.md](./CAPACITY_AND_LIMITS.md); integrado con [ARCHITECTURE_EVOLUTION_PLAN.md](./ARCHITECTURE_EVOLUTION_PLAN.md).
- Próximo trabajo: auditoría de solo lectura en GitHub + verificación de cuotas de proveedores; luego pruebas de carga sintética en entorno efímero/autorizado. No probar contra Neon `main`, no desplegar producción ni habilitar costes sin autorización.
- Capacidad numérica actual: **DESCONOCIDA / NO MEDIDA**. No presentar estimaciones como garantías.

## ESTADO OPERATIVO VIGENTE — restauración del backup remoto verificada (2026-10-29 UTC)

- [Run 40955935124](https://github.com/BTF14/Micro-app/actions/runs/40955935124) del workflow `.github/workflows/backup-real-restore.yml` terminó en `success`.
- Se descargó `daily/backup-2026-10-29T17-29-48Z.dump.age`; el SHA-256 del objeto remoto coincidió con su sidecar (`OK`), `age` lo descifró y PostgreSQL 18 efímero lo restauró sin error. `pg_restore --list` leyó el archivo y la validación encontró tablas base en `public`. Se limpiaron los archivos descifrados temporales.
- **Conclusión:** verificada la restauración técnica de la copia remota exacta. No se tocó Neon `main` ni producción.
- **Límite:** no se verificaron conteos ni relaciones de datos comerciales poblados, RPO/RTO, alerta de fallo o coste total $0. La comprobación de esquema por sí sola no garantiza que los datos comerciales estén completos.
- **Siguiente paso:** planear una comprobación segura de conteos/relaciones mediante datos sintéticos o metadatos no sensibles; medir RPO/RTO; revisar alerta, retención y coste. No imprimir datos comerciales ni solicitar la clave privada age por chat.


## Estado vivo prioritario — main posterior a PR #155 (2026-10-29 UTC)

- **Main actual:** `5a9bdc5a18a54c3c68639f52125d913d4e725b91`, merge commit de PR #155. PR #155 (`fix(auth): enforce HTTPS frontend origin for Google OAuth`) está cerrada y fusionada. La corrección de `getConfiguredFrontendOrigin` exige HTTPS salvo HTTP loopback (`localhost`, `127.0.0.1`, `[::1]`), rechaza credenciales y componentes URL adicionales.
- **Verificación de PR #155:** en SHA `824e4d02fe4aa56a92c8e6493e65989d4325eaa9`, ocho workflows terminaron `success`: CI, Playwright E2E, Database migration validation, Semgrep SAST, Security scan, Dependency review, Secret history scan y Project progress dashboard. CI ejecutó build/typecheck, unit tests y PostgreSQL auth integration tests. La revisión Codex no se completó por límite de uso; no afirmar review independiente.
- **Despliegues:** Cloudflare informó deployments automáticos de preview para Pages y Workers en la rama/commit. No son despliegues productivos ni validación de producción. No se hizo deploy manual.
- **PR #154:** continúa abierta, desactualizada y no mergeable contra la nueva main; su propósito documental se está reconciliando en PR #156. No fusionar #154.
- **Arquitectura:** mantener React/Vite/TypeScript + Cloudflare Pages + Workers/Hono + Neon PostgreSQL/Drizzle; no reescribir ni introducir microservicios sin medición. No existen aún rutas comerciales HTTP. El stock del esquema actual está a nivel organización, no sucursal; no añadir un `branch_id` superficial.
- **Bloqueos:** matriz `docs/sdd/role-permission-decision-matrix.md` no aprobada; diseño de sucursales y propiedad de catálogo/precios/stock por ubicación pendiente; conciliación transaccional venta-líneas-pagos-stock pendiente. No iniciar rutas comerciales ni migraciones de sucursal hasta resolver estos contratos.
- **Capacidad:** organizaciones/sucursales concurrentes no medidas. Los límites observados de Neon y las cuotas Cloudflare no permiten prometer un número de tenants. Mantener presupuesto objetivo $0 y revisar cuotas/uso real.
- **Seguridad/operación:** PR #153 y #155 están en main; no hay evidencia de validación HTTP en producción. Restauración técnica del backup remoto exacto verificada, pero conteos de datos comerciales, RPO/RTO, alertas y coste total aún pendientes. Producción sigue NO lista.

---

# Estado vivo — 2026-10-30 UTC (branch scope en PR)

- Main base verificado: `ce8b0e491fe8b9f6154380cc8b0eea0a19fe8114`; PR #164 ya está fusionada. Este bloque supersede referencias históricas anteriores que la presenten abierta o pendiente.
- Rama activa: `feat/branch-scope-context-20261030`; PR #165 abierta: https://github.com/BTF14/Micro-app/pull/165.
- El propietario autorizó el alcance general: owner/admin pueden resolver sucursales activas de su organización; cashier/inventory requieren asignación activa propia. Esto no aprueba permisos sensibles por operación.
- Cambio preparado: migración aditiva 0003 para branches/branch_memberships, resolver server-side resolveBranchContext, tests unitarios, assertions SQL cross-tenant y workflow PostgreSQL 18 efímero.
- El resolver no está conectado a rutas y no concede permiso para vender, descontar, anular, pagar, ajustar inventario, transferir, operar caja ni gestionar usuarios.
- La matriz de permisos por operación sigue NO APROBADA. No hay handlers comerciales.
- En HEAD de implementación `c3ae1192f0841090ee1b3dea71ed803f1d3c1d8b`, CI, integración PostgreSQL, migration validation, Playwright, Semgrep, Trivy, secret-history, dependency review, backup smoke y Cloudflare previews finalizaron success. La primera ejecución de integración falló solo en teardown por una sucursal sintética residual; se corrigió la limpieza, se eliminó la consulta concurrente del mismo cliente pg y la ejecución posterior pasó (3/3 pruebas de branch scope, sin warning). La sincronización documental posterior debe revalidar el SHA final.
- Neon main, datos reales, Cloudflare settings, secretos, DNS, billing y producción sin cambios; migración no aplicada remotamente.

- Ampliación de validación: CI aplica también 0003 al PostgreSQL efímero y ejecuta `branch-context.integration.test.ts` contra PostgreSQL real; el workflow `postgres-migration` mantiene assertions SQL específicas. Verificar ambos resultados en el HEAD final de la PR.

- Endurecimiento posterior: `resolveBranchContext` revalida en su propia consulta que organization, app_user y organization_members siguen activos y que el rol actual en DB coincide con el TenantContext; owner/admin se determina desde la fila DB. Se añadieron pruebas PostgreSQL para membresía revocada y rol obsoleto. Esta revisión cambió el HEAD después de los checks previamente documentados; verificar nueva ejecución CI antes de merge.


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

## Detalle preservado de la rama de integración #287 — 2026-11-09

- Rama: `integration/bcv-checkout-rehearsal-20261109`; PR #287 OPEN/Draft. HEAD de código validado antes de esta sincronización: `254ebb6e741f7c1b147fbd4880bc188f17204807`, 15/15 check-runs y 11/11 workflows SUCCESS.
- La rama combina el productor BCV de #255 con checkout/ledger de #269 en un rehearsal aislado. Migración 0021 agrega estado de sincronización `bcv_sync_state` con last-attempt/last-success, outcome/error sanitizado, fecha efectiva y `attempt_id`.
- Se corrigió la carrera en que un intento BCV supersedido podía invalidar la tasa insertada por el intento más nuevo. Persistencia y estado terminal se serializan bajo bloqueo transaccional; la prueba PostgreSQL usa valores distintos para la misma fecha y mantiene `valid` la fila del intento nuevo.
- El detalle técnico y el handoff completo se conservan en [HANDOFF BCV + checkout 2026-11-09](HANDOFF_NEXT_CHAT_2026-11-09_BCV-checkout-integration.md).
- Gate P1 abierto: `findApplicableCheckoutRate()` no consume `bcv_sync_state.last_success_at`; no hay política aprobada de freshness. Los límites de parser 10/7 días no están aprobados. Fixture oficial BCV y calendario SUDEBAN verificable siguen pendientes.
- No activar Cron BCV, no desplegar ni ejecutar escrituras Neon. Producción NOT READY.


## Implementación aislada — gate de último éxito BCV — 2026-11-09

- Rama: `fix/bcv-checkout-last-success-20261109`, creada desde PR #287 HEAD `a8e726e811e5b44b1561982be3b064059f505722`. Trabajo aislado; PR #287 sigue OPEN/Draft y main no se modifica.
- Decisión A confirmada por el propietario y registrada en [ADR-20261109-bcv-checkout-last-success](decisions/ADR-20261109-bcv-checkout-last-success.md): ante último sync `running` o `failed`, bloquear ventas nuevas hasta sync exitoso.
- Checkout exige tasa BCV exacta de hoy/Caracas y estado singleton `bcv_sync_state` con `last_success_at`, outcome `inserted`/`unchanged` y `last_effective_date` no anterior a hoy. Una publicación futura anticipada no sustituye la fila de tasa de hoy: checkout sigue exigiendo una fila BCV exacta de hoy. Outcomes `running`, `failed`, `older`, ausente/desconocido o inconsistente bloquean.
- La lectura usa `SELECT ... FOR SHARE` dentro de la transacción de venta para ordenar checkout frente al UPDATE que inicia un nuevo sync. El lock no se mantiene durante el fetch HTTP.
- No se añade TTL de 24 h, no se usa `fetched_at` como last-success y se conserva la regla de tasa prepublicada solo desde su fecha efectiva. Replays idempotentes de ventas ya completadas devuelven el snapshot previo; la regla aplica a ventas nuevas.
- Pruebas añadidas: unitarias de estados/fechas/fallos; PostgreSQL runtime-role para failed/running/fecha discrepante, bloqueo sin mutación de venta/stock, recuperación tras éxito y lock compartido frente a UPDATE concurrente. Estado de ejecución: **pendiente de CI exact-HEAD**.
- PR #295 OPEN/Draft, con base temporal de validación idéntica al HEAD de integración #287; CI exact-HEAD del código SHA `13c8cd96becc09b0ba9ffad923ea115e5a44dcba` pasó: CI/unit/PostgreSQL checkout/runtime-role, migraciones, migration runner, Playwright, Semgrep, Dependency review y ODD docs SUCCESS; 13/13 check-runs SUCCESS. Security scan PR event quedó pending sin jobs, pero Trivy push del mismo SHA SUCCESS. El commit documental actual requiere CI exact-HEAD nuevo.
- Sin migración nueva, Neon writes, deploy, Cron activation, cambios Cloudflare/secrets/DNS/billing o datos reales. Producción **NOT READY**. Gates oficiales BCV/calendario, umbrales parser 10/7, legal/contable, Worker identity/alertas y contrato comercial siguen pendientes.


## Reconciliación final PR #295 — 2026-11-09

- PR #295 OPEN/Draft; base actual `integration/bcv-checkout-rehearsal-20261109`. La base alias `fix/bcv-checkout-validation-base-20261109` solo se utilizó para activar workflows filtrados por base `fix/**`, y después se restauró la base de integración.
- HEAD de código probado `3a67540c7b079bb11349552ffe92c598f0fad11f`: 14/14 check-runs SUCCESS y 10/10 workflow runs SUCCESS. CI incluye unit, typecheck, PostgreSQL checkout integration y runtime-role API integration. Migraciones, migration runner, Playwright, Semgrep, Dependency review, ODD docs, Secret history y Security scan también SUCCESS.
- PR #295 sin reviews formales ni threads; permanece Draft. No se fusionó a #287 ni main. Cloudflare solo preview builds. Sin deploy, Neon writes ni Cron activation. Producción NOT READY.
- El siguiente commit documental exige nueva validación exact-HEAD.


## Revisión técnica independiente — 2026-11-09

- SHA revisado y validado: `32b838c9dd90c7b5c17e359961bd67f48376d1a8`. PR #295 sigue OPEN/Draft, base `integration/bcv-checkout-rehearsal-20261109` (base SHA `362443524eb45c67da16811d1745d83ddc9bd3a9`), mergeable=true; 37 commits ahead / 0 behind. No se fusionó.
- Verificación viva: 10/10 workflow runs SUCCESS asociados al SHA; la descripción de PR registra 14/14 check-runs SUCCESS. No hay reviews formales ni hilos de revisión.
- Revisión del flujo: `syncBcvOfficialRate()` reclama el singleton con UPDATE a `running` antes del fetch HTTP; checkout toma `FOR SHARE` en la misma fila dentro de su transacción. Si checkout obtiene primero el lock, el UPDATE de inicio de sync espera hasta el final de la venta; si sync confirma primero `running`, checkout observa ese estado y falla cerrado. La finalización del sync verifica `attempt_id` bajo `FOR UPDATE` y persiste tasa + estado terminal en una transacción, evitando que intentos supersedidos sobrescriban al vigente.
- Permisos: migración 0021 concede SELECT y UPDATE por columnas a `microapp_runtime`, sin INSERT/DELETE/TRUNCATE; la prueba runtime-role verifica el lock compartido frente a UPDATE concurrente.
- Dictamen de código: no se encontró un bloqueo de corrección en el flujo revisado de checkout/sync. La validación no equivale a aprobación formal de PR ni a readiness de producción.
- Riesgo operativo pendiente: el Cron BCV está programado para `0 22 * * 1-5`, exige `APP_ENV=production` y `BCV_SYNC_ENABLED=true`, y permanece deshabilitado por defecto. No se observó un mecanismo de retry inmediato ni alerta operativa en este alcance. Si un intento falla o queda `running`, nuevas ventas siguen bloqueadas hasta el siguiente intento habilitado que finalice con éxito; hace falta definir alertas y recuperación operativa antes de producción.
- No hubo merge, cambios en main, escrituras Neon, deploy, activación Cron, cambios de secretos/DNS/billing ni uso de datos reales. Producción **NOT READY**.


## Reconciliación viva — 2026-11-09 — BCV checkout y contingencia cambiaria

- PR #295 (fix/bcv-checkout-last-success-20261109) permanece OPEN/Draft, base integration/bcv-checkout-rehearsal-20261109, base SHA 362443524eb45c67da16811d1745d83ddc9bd3a9. El HEAD de esta reconciliación documental debe consultarse en GitHub; no reutilizar resultados de un SHA anterior.
- En el HEAD fd4487c4382ecdf90f3b03c485cb34780dc8cd9c, los 10/10 workflow runs asociados a pull_request terminaron SUCCESS. El endpoint de status contexts no devolvió entradas; esto no debe presentarse como un conteo de check-runs ni como aprobación formal. No había reviews formales ni review threads.
- La descripción de PR #295 registraba CI exact-HEAD pendiente para ese SHA documental; tras esta actualización documental, volver a comprobar CI en el HEAD nuevo.
- Contingencia cambiaria manual: la especificación docs/sdd/FX_CONTINGENCY_MANAGEMENT.md, ADR docs/decisions/ADR-20261109-fx-contingency-authorization.md y ODD odd/tasks/fx-contingency-management.md ya se integraron a main mediante PR #288 MERGED. La propuesta está documentada para una fase futura; no hay implementación, endpoint, migración, permiso, feature flag ni habilitación comercial. El ODD se corrigió en esta rama para reflejar que #288 está MERGED, no Draft.
- Gates pendientes de contingencia: resolver Owner vs Admin delegado con la matriz de permisos; validar legal/contablemente tasa y aceptación; auditar auth/MFA/PIN y el modelo de auditoría; definir límites y reglas de concurrencia. No implementar hasta cerrar esos gates y aprobar alcance.
- Gates BCV/producción que permanecen: fixture HTML oficial reproducible, calendario bancario oficial verificable, justificación de límites del parser 10/7, alertas y recuperación operativa, identidad/runtime Worker y revisión legal/contable. Cron permanece deshabilitado por defecto. Producción NOT READY.
- No merge de #255/#269/#287/#295, no cambios en main, no Neon writes, no deploy, no Cron activation, no secretos/DNS/billing ni datos reales.


## Snapshot de ramas de integración — 2026-11-09

- PR #287: OPEN/Draft, HEAD 362443524eb45c67da16811d1745d83ddc9bd3a9, base main, GitHub mergeable=true. Compare main...HEAD: 114 ahead / 0 behind. En ese HEAD exacto se observaron 11/11 workflow runs pull_request SUCCESS; combined status contexts vacío. La rama sigue sin aprobación formal y no se fusiona por CI verde.
- PR #255: OPEN/Draft, HEAD b0e47205b96f636b2ab270304d2598423a50ccc3, base main en SHA registrado 9c6b30281ed59726e532da840568fc9e80b528f7, GitHub mergeable=false.
- PR #269: OPEN/Draft, HEAD 7fc91b54f869664febb6a7daf1ed05b408bd8430, base main en SHA registrado 9c6b30281ed59726e532da840568fc9e80b528f7, GitHub mergeable=false.
- No sincronizar #255/#269 de forma automática ni force-push. Primero resolver la integración/reconciliación de #287 y luego revisar cada rama por separado, preservando su contenido y ejecutando CI en el HEAD resultante.
- PR #295 parte del HEAD exacto de #287 como base de integración; su HEAD actual 20c65e2541f2701347055cd2c2be70240d151362 no tiene workflow runs pull_request ni status contexts visibles. Mantener Draft y no declarar CI exact-HEAD.


## Corrección de disparadores CI para PR dirigida a rama de integración — 2026-11-09

- Causa confirmada en YAML: los seis workflows que materializan los checks de validación (CI/verify, migration-check/postgres-migration, Playwright/Chromium, Semgrep/JavaScript-TypeScript, secret-history scan y security-scan/Trivy) limitaban `pull_request.branches` a `main` y/o `fix/**` (migration-check también security/** y feat/**). PR #295 apunta a integration/bcv-checkout-rehearsal-20261109, por lo que esos filtros excluían su base.
- En la rama base de integración se amplió únicamente `pull_request.branches` para incluir `integration/**` en esos seis workflows. No se alteraron los jobs, permisos, comandos, credenciales ni el evento push. El cambio está en la rama #287, no en main.
- La actualización de la rama base por sí sola no ha demostrado ejecución CI para #295. Se registra este commit documental en #295 para provocar un evento synchronize después de que los filtros estén disponibles; después consultar runs y check-runs del HEAD exacto. Si GitHub no dispara, no declarar validación: revisar evento/branch filter y ejecutar un workflow_dispatch solo si está expresamente definido y seguro.
- No se modificó código runtime ni migraciones. #287 y #295 siguen Draft; no merge, no deploy, no Neon writes, no Cron.


## Resultado de la corrección de filtros CI — 2026-11-09

- Rama base integration/bcv-checkout-rehearsal-20261109 avanzó seis commits desde 362443524eb45c67da16811d1745d83ddc9bd3a9; el compare confirma que los únicos seis paths modificados son los workflows CI, migration-check, Playwright, Semgrep, secret-history y security-scan. Se añadió integration/** exclusivamente a pull_request.branches; jobs y permisos no cambiaron.
- La punta de #287 tras los seis cambios es a3653df0788b320caa931f2e03a3b42886e0062f. La punta de #295 tras el asiento documental es 062a5c66f4bbff6fd60a3f88000ee9aab62d721c.
- GitHub no muestra workflow runs pull_request ni status contexts en ninguno de esos dos HEADs. El commit previo 362443524... de #287 sí tenía 11/11 workflows SUCCESS; esos resultados no se trasladan a a3653df... ni validan la nueva punta. El SHA 556fe481... previo de #295 tampoco tenía runs; no se trasladan resultados a 062a5c...
- El conector disponible no expone workflow_dispatch; las escrituras hechas mediante la integración GitHub no produjeron ejecuciones visibles. No se puede afirmar por qué GitHub no lanzó los eventos, ni simular éxito. La modificación de filtros está en la rama base de #295 y preparada para futuros eventos de PR hacia integration/**; validación exact-SHA sigue pendiente.
- #287 y #295 siguen OPEN/Draft. No se cambia base, no se fusiona, no se despliega, no se escribe en Neon ni se activa Cron. Mantener gate hasta que un evento de CI real valide cada HEAD final.

## Reconciliación viva — 2026-11-10 14:16 UTC — PR #287 safe-default hardening

**Main observado:** `c5373564413ba086690552c6b7deeab08d7b4a89`. PR #287 sigue OPEN/Draft; consultar su HEAD documental vivo en GitHub. Último HEAD con cambios de código validado: `20a3801d6a9c27cae0b12098c3bfa9cf82d83d59`.

- Se corrigió la configuración aislada `apps/api/wrangler.bcv.toml`: `BCV_SYNC_ENABLED` ahora es `false`. El Cron `0 22 * * 1-5` permanece declarado, pero el handler no sincroniza salvo `APP_ENV=production` y habilitación explícita `BCV_SYNC_ENABLED=true`. El Worker sigue sin desplegarse; `workers_dev=false`, sin routes y sin LOGIN/secreto productor provisionado.
- Se añadió una regresión en `apps/api/src/index.scheduled.test.ts` que importa el TOML como texto y exige el valor `false`, rechazando el valor `true`. El comportamiento del handler ya tenía pruebas para flag false/ausente y entorno preview.
- Se corrigió el ADR `docs/decisions/ADR-20261109-bcv-checkout-last-success.md` para dejar claro que migration 0022 revoca la escritura BCV directa de `microapp_runtime` y que las notas de permisos basadas solo en 0021 son históricas/supersedidas.
- En el HEAD de código exacto `20a3801...`: **11/11 workflows `pull_request` SUCCESS**, 0 fallidos y 0 pendientes. Los commits posteriores `31c0cf5...`, `1433d9d...`, `7005cdb...` y los asientos de continuidad siguientes son solo documentación; el conector no ha devuelto runs asociados a la punta documental consultada. No se atribuye validación exact-HEAD al código SHA anterior. Runs: CI `42832033772`, Playwright `42832033722`, PostgreSQL migration `42832033808`, migration runner `42832033741`, backup smoke sintético `42832033842`, Security `42832033787`, Secret history `42832033903`, Semgrep `42832033221`, ODD docs `42832033733`, Dependency review `42832033714`, dashboard `42832033817`. El endpoint de combined status no devolvió status contexts; no se inventa un recuento de check-runs.
- PostgreSQL migration validation ejecutó y aprobó migration 0022 y sus assertions; el runner comprobó migraciones, ownership y denegaciones del LOGIN runtime. CI, E2E Chromium, backup/restore sintético y scans terminaron SUCCESS. Esto valida CI/DB desechable, no Neon remoto ni backup productivo.
- No hay reviews formales ni review threads registrados en #287. No se considera aprobada ni lista para merge.
- Comparación `main...HEAD`: 178 ahead / 1 behind, merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`; estado diverged. No force-push ni sincronización automática.
- La UI del branch sigue sin cerrar el P0: `apps/web/src/App.tsx` mantiene Caja y ventas, Inventario y Reportes deshabilitados como “Pronto”; el endpoint/API checkout no equivale a recorrido de venta desde UI. La aceptación de un local/1.000 productos/jornada completa está documentada en la rama Draft #298, no debe confundirse con aceptación implementada en main.
- Issue #53 sigue OPEN/P0. El hallazgo read-only de Neon `main` sobre `backup_readonly` (membresía `neon_superuser`/`pg_write_all_data`, UPDATE/DELETE efectivos) permanece sin corregir; no se demostró que `DATABASE_URL_BACKUP_RO` use ese LOGIN. Los roles `microapp_runtime`, `microapp_migrator` y `microapp_bcv_sync` tampoco están provisionados en Neon `main`.

**Límites:** no se modificó `main`, Neon, Cloudflare, secretos, DNS, billing ni datos reales. No se desplegó Worker ni se activó Cron. Producción **NOT READY**. Fecha P0 inamovible: **2026-12-01**.
## Reconciliación de seguridad BCV — 2026-11-10 14:35 UTC

**Último HEAD con cambios de código completamente validado:** `24bcf66c0c570ec76566de03a70b2443e64fc69f`. **11/11 workflows SUCCESS**, 0 failure, 0 pending. Los commits posteriores de ADR/ODD/estado son solo documentación; consultar HEAD vivo en GitHub y validar los workflows de esa punta antes de cualquier decisión.

- Migration 0022 normaliza ACLs table-level y column-level del productor preexistente; elimina ACLs de PUBLIC en `bcv_sync_state` y `exchange_rates`; concede solo permisos column-level requeridos por el sincronizador. Runtime mantiene SELECT table-level pero ningún INSERT/UPDATE efectivo en tabla/columnas.
- El preflight exige `USAGE` y rechaza `CREATE` en schema `public` para `microapp_bcv_sync`; no intenta revocar privilegios de schema que no pertenecen al migrator.
- Assertions revisan `relacl`, `attacl`, grants efectivos por cada columna, ACLs PUBLIC, memberships y el helper `lock_bcv_sync_state()`.
- Migration-check siembra grants amplios a producer y PUBLIC, verifica que 0022 los limpia, y prueba que schema CREATE provoca fallo cerrado. PostgreSQL disposable aprobó todos esos pasos y el ejercicio de operaciones/denegaciones con runtime LOGIN.
- La integración BCV separa producer/runtime/admin: sync con producer, lectura/checkout con runtime, limpieza con admin. Se prueba que runtime no puede persistir una tasa (SQLSTATE 42501).
- Un intento previo de CI en SHA `380bf757...` falló porque un test invocaba `findApplicableBcvRate` con el LOGIN producer. Se corrigió el test para usar runtime; no se relajaron los permisos. El SHA final `24bcf66...` pasó el suite completo.
- Workflow IDs en `24bcf66...`: CI `42834223332`; migration validation `42834223191`; migration runner `42834223048`; Playwright `42834223393`; backup smoke `42834223426`; Security `42834223440`; Secret history `42834223064`; Semgrep `42834223348`; ODD `42834223489`; Dependency review `42834223323`; dashboard `42834223080`. Todos SUCCESS.
- PR #287 sigue OPEN/Draft, sin reviews formales ni review threads. En el HEAD de código comparado contra main `c537356...`: 199 ahead / 1 behind, diverged, merge base `03442951...`. Los asientos documentales posteriores cambian el contador; no sincronizar automáticamente ni hacer force-push.

**Riesgos P0 todavía abiertos:** issue #53; `backup_readonly` en Neon main conserva privilegios efectivos de escritura por memberships; principal efectivo de `DATABASE_URL_BACKUP_RO` aún no demostrado. La UI de esta rama sigue sin recorrido de caja/ventas: esos módulos aparecen deshabilitados. El checkout API no equivale a aceptación POS desde UI. La aceptación de un local/1.000 productos/jornada completa sigue en PR #298 Draft.

**Límites:** no se modificó main, Neon, Cloudflare, secretos, DNS, billing ni datos reales. Worker BCV no desplegado, Cron no activado, LOGIN/secreto productor remoto no provisionado. Producción NOT READY. Fecha límite inamovible: **2026-12-01**.

## Revalidación operativa — 2026-11-10 14:35:49 UTC — backup/RPO

- En el HEAD documental anterior `225dba37812112f3669af3dffa79b04ec6a8762f`, el PostgreSQL migration runner `42834658189` terminó SUCCESS y el conjunto exact-HEAD fue 11/11 workflows `pull_request` SUCCESS. Los commits documentales añadidos en esta reconciliación avanzaron después la rama; el HEAD vivo debe verificarse aparte y no hereda esos checks.
- Backup programado: workflow `.github/workflows/backup.yml` declara cron diario 07:00 UTC. La consulta actual de todas las ejecuciones del workflow solo encuentra como más reciente run `42659924075`, SUCCESS, 2026-11-09 16:57:34Z; artefacto timestamp 16:57:53Z. No aparece ejecución posterior ni del 10-nov a las 07:00Z.
- A 2026-11-10 14:35:49Z faltaban ~2h22m para el umbral de 24h del artefacto (16:57:53Z). No declarar aún breach del ciclo actual; la ejecución diaria esperada no aparece y el RPO sostenido sigue NO DEMOSTRADO por gaps históricos.
- El workflow asigna `DATABASE_URL_BACKUP_RO` a `DATABASE_URL`; el principal efectivo de ese secreto no está demostrado. El rol `backup_readonly` observado en Neon main hereda `neon_superuser`/`pg_write_all_data`; no asumir que es el principal del secreto.
- Se registró el snapshot en issue #53. No se disparó backup manual, no se leyeron secretos ni dumps, no se accedió/escribió en Neon ni se cambiaron roles, cron, main o producción.
- Próximo gate: comprobar después de 16:57:53Z si aparece una nueva ejecución programada exitosa y verificar metadatos/checksum del artefacto sin leer su contenido; mantener #53 OPEN/P0 y producción NOT READY.

**Fecha límite inamovible: 2026-12-01.**

## Corrección de estado — backup programado recibido 2026-11-10 11:43 UTC−4

La consulta posterior encontró una nueva ejecución que no estaba publicada en la revisión anterior:
- Run programado `42842855127`, evento `schedule`, SUCCESS; iniciado `2026-11-10T15:17:48Z`, completado `15:18:19Z`. https://github.com/BTF14/Micro-app/actions/runs/42842855127
- En `BTF14/Micro-app-backups` aparecen `daily/backup-2026-11-10T15-18-11Z.dump.age` (42,708 bytes) y el sidecar `.sha256` (103 bytes).
- El sidecar contiene SHA-256 `68bf4409fea85aac11a3671f9ef966079bacd49bfbab052d7a1a5c819ce1a1c5`. Se comprobó su existencia/contenido, pero no se descargó el dump ni se recalculó el hash sobre los bytes cifrados.
- Intervalo entre timestamps de artefactos 2026-11-09T16:57:53Z y 2026-11-10T15:18:11Z: ~22h20m18s. **El ciclo actual queda dentro de 24h; no hubo breach en este ciclo.**
- La nota previa que indicaba que no aparecía run del 10-nov era correcta para la hora de aquella consulta (10:35 UTC−4) pero quedó superada por la ejecución posterior (11:17 UTC−4). No tratarla como estado actual.
- No queda demostrado RPO sostenido ni restore. Principal efectivo de `DATABASE_URL_BACKUP_RO` sigue sin demostrarse; el riesgo de grants heredados en `backup_readonly` sigue abierto. Issue #53 continúa OPEN/P0.
- No hubo workflow manual, lectura de secretos/dump, operación en Neon, ni cambios de permisos o producción.

**Producción NOT READY. Fecha límite inamovible: 2026-12-01.**

## Auditoría estática del backup workflow — 2026-11-10 (P0)

- Fuente revisada en main: .github/workflows/backup.yml, blob 5df408788b9053709261ada3aa22dd73b85d5691.
- El preflight de DATABASE_URL_BACKUP_RO solo comprueba que el secreto no esté vacío. La siguiente etapa lo pasa directamente a pg_dump; no ejecuta SELECT current_user ni verifica rolsuper, rolbypassrls, memberships o privilegios efectivos. Un run exitoso acredita que la conexión pudo hacer el dump, no la identidad ni el mínimo privilegio.
- El encabezado del workflow describe “solo tablas de negocio”, pero la invocación de pg_dump no usa allowlist --schema/--table; solo excluye auth_sessions, auth_rate_limits y auth_bootstrap_attempts. Por tanto, el resto del contenido incluido por defecto puede entrar al backup. No se afirma que exista hoy otra tabla sensible; falta enforcement de una allowlist explícita.
- Decisión: no cambiar workflow ni grants hasta inventariar las tablas que deben recuperarse, diseñar una allowlist completa y definir una aserción de identidad/privilegios fail-closed que no exponga DSN/secrets. No disparar workflow manual ni operar Neon main/datos reales.
- Se añadió evidencia y el plan seguro al issue #53, comentario 6772087455.
- El run programado 42842855127 sigue demostrando ejecución/subida del artefacto del 10-nov, no principal least-privilege ni restaurabilidad reciente. backup_readonly tiene privilegios heredados de escritura; no se ha demostrado que DATABASE_URL_BACKUP_RO use ese rol.
- Issue #53 permanece OPEN/P0; RPO sostenido, principal efectivo, least-privilege y restore controlado reciente siguen pendientes. Producción NOT READY.
- PR #287 se mantiene OPEN/Draft. Fecha límite inamovible: 2026-12-01.

## Corrección de validación exact-HEAD — 2026-11-10

Tras registrar la auditoría P0 del workflow de backup, la punta verificada fue `7500ac66c17b193c053c075bd694d57370cab03b` (216 ahead / 1 behind de main; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`). Para ese SHA exacto GitHub no reportó workflow runs pull_request ni status contexts. Los 11/11 SUCCESS del SHA padre `515f85260d9ae0381eb4c4de64cd0f87ac6201da` no se heredan. La documentación de auditoría requiere CI exact-HEAD antes de promover. PR #287 continúa OPEN/Draft, sin reviews formales ni review threads. Issue #53 OPEN/P0; producción NOT READY. Deadline 2026-12-01.

 
## Reconciliación viva — restore profile de PR #287 (2026-11-10)

PR #287 ahora contiene un perfil de backup/restore específico para sus migraciones 0001–0022 y su ledger de proyección. Código validado en SHA `7746e86140cdf3a98911665f6955e57a256bfd4b`: 11/11 workflows exact-HEAD SUCCESS, 0 status contexts, 0 reviews y 0 threads. PR OPEN/Draft, 224 ahead / 1 behind main (merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`), mergeable=true.

El fixture usa dos tenants sintéticos, conteos de apertura/físico y movimientos que proyectan balances; no escribe directamente `inventory_balances`. También prueba tasa sintética con fecha efectiva exacta Caracas, `bcv_sync_state` con último sync exitoso, venta completada, allocation_position, pagos y auditoría. El manifiesto preserva schema/owners/ACL/RLS/roles/search_path y compara ACL/privilegios efectivos por columna del productor `microapp_bcv_sync`. Job `42872318369` SUCCESS; 22 migraciones por runner oficial, round-trip 3 s, exclusión auth efímera.

Limitación: el perfil usa pg_dump/pg_restore por defecto para preservar ownership y ACL; el workflow productivo usa `--no-owner --no-privileges`. La restauración operativa con flags productivos y reaplicación de permisos/ownership sigue sin demostrar. No confundir el perfil sintético con restore del artefacto real.

La fixture usa una tasa fabricada; source marker BCV no implica cotización oficial. Issue #53 OPEN/P0; identidad efectiva del secreto, least privilege, restore real, RPO/RTO, alertas y coste $0 pendientes. Producción NOT READY. No manual backup, no secretos, no Neon, no Cron, no main, no deploy. Deadline 2026-12-01.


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

## Reconciliación — restore product-style no-owner/no-privileges — 2026-11-11

- Implementado `scripts/db/reapply_restore_role_grants.sh`: valida conexión directa como `microapp_migrator`, valida el tamaño exacto del perfil (16 o 22 migraciones) y reproduce solo los comandos ACL top-level en orden, sin reejecutar DDL/datos. En BCV excluye únicamente ACL históricos de objetos paired-intent eliminados por 0019.
- Ambos runners usan ahora `pg_restore --no-owner --no-privileges` conectado como `microapp_migrator`, después de preparar ACL del schema `public`. Los manifiestos comparan ownership, ACL relation/column/function, default ACL, RLS/policies, privilegios efectivos, search_path y datos. La primera prueba detectó el grant obsoleto de INSERT sobre inventory_balances si se repetía solo migration 0012; el replay ordenado completo corrigió la diferencia.
- Implementación HEAD `a8e726e811e5b44b1561982be3b064059f505722`: backup restore run `42989180384`, main job `130417569364` SUCCESS, BCV job `130417569035` SUCCESS y regresión legacy SUCCESS. CI `42989180406` SUCCESS; workflows restantes pull_request también SUCCESS (11/11 total).
- PR #287 continúa OPEN/Draft, HEAD de implementación arriba, base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`, mergeable/clean pero sin reviews ni threads. PR #303 OPEN/Draft en `d527ae79cd566945cd9bdb3e1475d53b31d3923a`, sin reviews ni threads. Issue #53 OPEN/P0.
- Límite restante: el laboratorio crea roles LOGIN sintéticos; no aprovisiona roles/credenciales de producción ni restaura el artefacto remoto. Faltan identidad real del backup en ejecución natural, runbook de llaves/artefacto, RPO/RTO, alertas y coste $0. Producción NOT READY.
- No hubo acceso/modificación de Neon, secretos, roles/grants remotos, Cron, DNS, Cloudflare sensible, billing, datos reales, backup manual ni deploy. ODD: `odd/tasks/backup-restore-no-owner-no-privileges.md`.

## Reconciliación — remote restore con roles de aplicación — 2026-11-11

- Se añadió `scripts/db/restore_remote_backup_ephemeral.sh` y se actualizó `.github/workflows/backup-real-restore.yml`. El restore remoto ahora se diseña para ejecutarse en PostgreSQL desechable con roles LOGIN separados; ya no restaura como administrador.
- El script selecciona main 0001–0016 o BCV 0001–0022 a partir del ledger restaurado; fija el bundle main al commit `c5373564413ba086690552c6b7deeab08d7b4a89`, usa el bundle BCV de la rama y exige filename + SHA-256 exactos del ledger antes de replay ACL. Restore bajo `microapp_migrator`, sin repetir DDL/datos.
- Ambos perfiles sintéticos invocan el mismo script sobre una segunda base desechable. Run `42991705366`: main job `130425902535` SUCCESS; BCV job `130425902488` SUCCESS y legacy regression SUCCESS. Playwright `42991705336` SUCCESS; migration runner `42991705483` SUCCESS; database validation `42991705628` SUCCESS; Semgrep `42991705476` SUCCESS. HEAD de implementación antes de esta actualización documental: `f259b65175711d66f398486bcb80765dfe7aea77`.
- **No se ejecutó** el workflow remoto manual ni se accedió al backup remoto/llave age. La validación es sintética. El diagnóstico real de `DATABASE_URL_BACKUP_RO` no ha corrido: su workflow actualizado todavía no está en main.
- Issue #53 OPEN/P0; PR #287 OPEN/Draft. No tocar Neon, secretos, roles/grants remotos, Cron, Cloudflare sensible, DNS, billing, backups manuales ni deploy. Producción NOT READY.
- Detalle: `odd/tasks/backup-remote-restore-app-role-validation.md`.

### Validación posterior del runner remoto — 2026-11-11

El runner añade un probe de lectura real de `public.organizations` como `microapp_runtime` y verifica SELECT permitido / CREATE de schema denegado. Run exact-HEAD de implementación `7b4fdebe846952f1099a4fde323be2dc0f5ce0e8`: backup restore `42992354071`, main `130428038679` SUCCESS, BCV `130428038320` SUCCESS y legacy regression SUCCESS. Los otros 10 workflows pull_request también SUCCESS; CI `42992353978` seguía pendiente en la última lectura. El workflow remoto real no se ejecutó. Producción NOT READY.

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

### Follow-up role behavior probes — 2026-11-11

- Restore harness now verifies a direct runtime LOGIN can read `public.organizations` but cannot CREATE in schema `public`.
- BCV profile verifies the producer's actual narrow write behavior: singleton state update, synthetic exchange-rate insert and validation-status update, entirely rolled back. Main profile is not represented as testing BCV producer operations because it predates that migration.
- Exact-HEAD branch `f6c453d928ffaef4ab15efc5733bd3c7001089e3`: PR workflows 13/13 SUCCESS; backup restore smoke `42997279023`, Playwright `42997278934`, CI `42997279209` all SUCCESS. Push backup smoke `42997267912` SUCCESS.
- PR #287 OPEN/Draft, PR #303 OPEN/Draft, issue #53 OPEN/P0. No remote workflow_dispatch; production NOT READY.

## Runbook de recuperación operacional — 2026-11-11

- Añadido odd/tasks/backup-operational-recovery-runbook.md: decisión PITR aislado vs artefacto cifrado independiente, validación checksum/age, restore en PostgreSQL 18 desechable, límites de provisioning/cutover, medición UTC RPO/RTO, alertas y control de coste cero.
- La documentación oficial de Neon confirma branching/PITR como capacidad basada en historial; la ventana y coste dependen de configuración/plan y deben comprobarse en el momento del incidente: https://neon.com/docs/introduction/branching.
- Decisión sénior: no publicar aún un SLO RPO/RTO. Una frecuencia diaria no garantiza 24h y el tiempo de restore SQL no equivale al RTO completo. Medir con timestamps desde detección hasta recuperación verificada.
- Sin dispatch manual de backup ni remote restore, sin acceso a secreto/artefacto/llave age, sin operaciones Neon ni cutover. El siguiente backup programado natural sigue siendo necesario para verificar los seis booleanos de DATABASE_URL_BACKUP_RO.
- HEAD de código no cambió por este trabajo; commits nuevos son documentación ODD/runbook. Issue #53 OPEN/P0; producción NOT READY.

### Reconciliación live del principal backup — 2026-11-11

main sigue en c5373564413ba086690552c6b7deeab08d7b4a89. Su .github/workflows/backup.yml (blob 5df408788b9053709261ada3aa22dd73b85d5691) todavía no contiene el diagnóstico de seis booleanos implementado en la rama de PR #287. Últimos runs schedule de main: 42842855127 (2026-11-10 SUCCESS) y 42659924075 (2026-11-09 SUCCESS); ambos ejecutaron una revisión anterior al diagnóstico. Identidad efectiva y least privilege reales continúan NO VERIFICADOS. Próxima evidencia válida: primer run schedule natural después de integrar la versión con diagnóstico; no dispatch manual.



## Snapshot vivo de continuidad — 2026-11-11

- Rama `integration/bcv-checkout-rehearsal-20261109`, HEAD `a8e726e811e5b44b1561982be3b064059f505722`; validación exact-HEAD: 13/13 workflows PR SUCCESS, 2/2 push SUCCESS, 16/16 check-runs SUCCESS.
- PR #287 OPEN/Draft, mergeable clean, cero reviews formales y cero review comments; PR #303 OPEN/Draft en HEAD `a8e726e811e5b44b1561982be3b064059f505722`; issue #53 OPEN/P0.
- CI y restore sintético pasan, pero esto no prueba recuperación de un backup real, identidad efectiva del principal, alertas externas ni RPO/RTO. El diagnóstico de seis booleanos sigue ausente de main; runs schedule previos no sirven como evidencia posterior al cambio.
- No merge/deploy/Neon main writes/remote grants/secrets/Cron/DNS/Cloudflare sensitive changes/billing/datos reales. Producción NOT READY.
- Siguiente frente: revisión independiente de #287 y compatibilidad #303; luego resolver el rollout seguro del diagnóstico a main y esperar schedule natural. Mantener issue #53 abierto hasta cerrar gates P0.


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


## Adenda UI turnos — 2026-11-11

- PR #287 rama `integration/bcv-checkout-rehearsal-20261109`: UI de turnos añadida en `RegisterShiftsPanel.tsx` con navegación Caja y turnos para Owner/Admin/Cashier; branches/cajas asignadas, apertura USD/VES, consulta del turno y cierre con conteos físicos explícitos y confirmación irreversible.
- El selector de sucursal se bloquea mientras hay turno abierto, respetando el índice único por cajero/organización. Los importes finales se inicializan vacíos, no se copian del fondo inicial.
- Test nuevo cubre carga, apertura, revisión y cierre, además de 403 por falta de acceso. CI exact SHA `8da81f1...` encontró un import de tipo sin uso; corregido en `a8148f94f2ae1abd8d12f6aeb187ff1ddcdf9951`. Revalidar los workflows exact-SHA después de esa corrección antes de declarar verde.
- La UI no implementa ventas ni cobros. La jornada POS completa sigue NO READY. No cambiar la clasificación de producción ni cerrar #53.

- **CI feedback UI:** exact SHA `9f1f0b981fe2149ddbbc8b8e73ab5a763fddedaa` passed Build and typecheck but the new `RegisterShiftsPanel` tests failed because the test settle helper did not wait for nested async API calls. Updated helper to wait eight event-loop turns in commit `30d7368c05055c543171cadf7d4d103d650536d5`; latest exact HEAD must be revalidated.


### Corrección del diagnóstico de test — 2026-11-11

La hipótesis anterior de que el helper de espera era la causa no era correcta. El log completo mostró que el mock de `fetch` construía `new URL()` sin base, pero el API base del test puede ser una ruta relativa; eso lanzaba antes de evaluar el endpoint y producía el estado de error/carga observado. Se corrigió el mock usando una base de test explícita (`https://micro-app.test`) en `apps/web/src/RegisterShiftsPanel.test.tsx`, commit `98b24eca568dd148b50da70e0d558e996a2739a0`. La espera ampliada se mantiene inocua. Este diagnóstico reemplaza la explicación anterior; exigir CI exact-SHA para verificar el arreglo.


## Validación final UI turnos — 2026-11-11

- Código final de la UI/test: `98b24eca568dd148b50da70e0d558e996a2739a0`. HEAD documental exacto probado en GitHub: `f33f423116f2e88be6927745dd119e253025f827` (posterior al código, solo docs).
- CI `43014361783` SUCCESS: Build/typecheck SUCCESS, suite web 88/88 tests SUCCESS, API 198/198 SUCCESS, Playwright Chromium SUCCESS. PostgreSQL own register-shift API integration: 4/4 tests SUCCESS en el mismo job.
- Backup restore smoke `43014361711` SUCCESS: main 0001–0016 y BCV 0001–0023. PostgreSQL migration runner `43014361883` SUCCESS. ODD docs, Secret History, Security, Semgrep, Dependency Review y Project dashboard SUCCESS.
- Excepción pendiente: workflow `Database migration validation` run `43014361738` permanece `pending` y su consulta de jobs devuelve lista vacía; no contarlo como SUCCESS ni como fallo. Reconciliarlo antes de marcar el conjunto total como completo. No hay status contexts adicionales (`combined status` vacío).
- El CI inicial que falló en test UI se corrigió: el mock de fetch ahora resuelve URLs relativas con base `https://micro-app.test`. El CI posterior del HEAD documental f33 valida la corrección. La explicación anterior de que solo era un problema de espera fue corregida en este documento.



## Estado vivo — 2026-11-11 14:07 UTC

- Rama de integración PR #287: `integration/bcv-checkout-rehearsal-20261109`, HEAD `a8e726e811e5b44b1561982be3b064059f505722`; OPEN/Draft, mergeable=true, 482 ahead / 1 behind main, 113 archivos. Main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`. El único commit detrás añade 15 líneas a `docs/BACKLOG_RECOVERY_LEDGER.md`; no sincronizar automáticamente.
- Validación exacta #287: 11/11 workflow runs PR SUCCESS, 2/2 push SUCCESS, 16/16 check-runs SUCCESS; 0 status contexts legacy; 0 reviews y 0 threads. CI log exacto: build/typecheck SUCCESS, web 88/88, API 198/198; Playwright 5/5. Backup restore sintético main 0001–0016 y BCV 0001–0023 SUCCESS.
- PR #303 OPEN/Draft, 11/11 workflows y 17/17 check-runs SUCCESS; su script de restore full-schema y fixture main coinciden por blob SHA con #287. PR #302 OPEN/Draft, 10 workflow runs y 14/14 check-runs SUCCESS; helper askpass y prueba HTTP son idénticos en #287, pero workflow/test contract aún difieren. PR #301 OPEN/no Draft, 15/15 check-runs SUCCESS, sin review formal; revisión Codex anterior falló por límite de uso, no equivale a aprobación.
- Hallazgo pendiente #301: endpoint de sucursales limita a 100 sin cursor/paginación; puede truncar organizaciones con más de 100 sucursales activas. Corregir o justificar antes de integrar.
- `main` sigue sin askpass ni diagnóstico de seis booleanos. Último backup programado observado `42842855127` (2026-11-10 15:17:48 UTC) fue SUCCESS sobre main anterior al diagnóstico; no demuestra identidad efectiva ni least privilege.
- Issue #53 OPEN/P0. Identidad del principal backup, privilegios reales, backup natural posterior, restore remoto aislado, provisioning, simulacro completo, alertas, RPO/RTO y coste USD 0 siguen pendientes. Restore CI es sintético. Producción NOT READY.
- Próximo: terminar revisión de aislamiento tenant/branch/role, migraciones 0017–0023, checkout/ledger y runner restore; reconciliar #302/#303 sin perder cambios únicos. No ampliar operaciones comerciales hasta cerrar Seguridad Nivel 1. Sin Neon main, datos reales, secretos/age, grants remotos, deploy manual, Cron, DNS/Cloudflare sensible o billing.
- MVP deadline 2026-12-01; GO/NO-GO 2026-11-30. Cualquier gate crítico abierto = NO-GO.


## Estado vivo — 2026-11-11 14:49 UTC

- Código evaluado en #287: `b7079224e3469900170994a2dacdd889b342c171`; PR OPEN/Draft, 496 ahead / 1 behind main, 113 archivos, mergeable=true. Main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`; único commit detrás: +15 líneas documentales en BACKLOG_RECOVERY_LEDGER. Esta actualización documental avanza el tip; reconsultar GitHub en vivo.
- Exact SHA `b7079224e3469900170994a2dacdd889b342c171`: 11 PR workflows = 8 SUCCESS / 3 FAILURE; 2 push workflows SUCCESS; 16 check-runs = 12 SUCCESS / 4 FAILURE; 0 status contexts; 0 reviews/threads.
- SUCCESS: migration validation (incluye prueba inmediata post-0021 y rollback 0022), Playwright, ODD, Semgrep, Security, Dependency review, Secret history, dashboard y 2 push scans. FAILURE: CI, migration runner y ambos perfiles restore; todos fallaron al instalar paquetes por DNS de mirrors Ubuntu. Las pruebas dependientes de esos paquetes no llegaron a ejecutarse. Exact-HEAD NO GREEN.
- Fix BCV: migration 0021 deja runtime SELECT-only sobre bcv_sync_state; assertions comprueban table/column writes y LOGIN runtime real. Migration validation exact-HEAD pasó. Worker BCV aislado usa su propio DATABASE_URL; Cron sigue deshabilitado. AC-1–4 y AC-7 ODD cumplidos; AC-5/6 pendientes.
- Main no contiene los controles de #287. Último schedule observado 42842855127 (2026-11-10 15:17:48 UTC) SUCCESS en main c537356, anterior al diagnóstico; no prueba identidad ni privilegios efectivos.
- #53 OPEN/P0. Principal backup, least privilege, backup natural posterior, restore remoto aislado, provisioning, simulacro, alertas, RPO/RTO y $0 siguen pendientes. Diagnóstico de membresía backup es unilateral y no prueba ausencia de todas las memberships.
- #303 OPEN/Draft 11 workflows/17 checks SUCCESS; #302 OPEN/Draft 10 workflows/14 checks SUCCESS; #301 OPEN/no Draft 15 checks SUCCESS, revisión Codex incompleta. Hallazgo #301: MAX_BRANCHES=100 sin cursor.
- Checkout no habilitable: reglas de pagos/retornos no aprobadas; además parser VES 14,2 acepta importes que exceden payments.amount NUMERIC(14,4). Resolver antes de activar.
- No Neon main, datos reales, secretos/age, grants remotos, deploy, Cron, DNS/Cloudflare sensible, billing ni restore remoto. Producción NOT READY. Deadline MVP 2026-12-01; GO/NO-GO 2026-11-30.


## Reconciliación viva — 2026-11-11 (corrección de membresías y backup schedule)

- PR #287 OPEN/Draft, HEAD de código `373dbc177fc6d9876112eb57cedc21db8dd31dd7`; main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`; 499 ahead / 1 behind, 114 archivos, mergeable=true. No sync/rebase/merge.
- Exact-HEAD `a8e726e811e5b44b1561982be3b064059f505722`: 11 workflows PR = 8 SUCCESS / 3 IN_PROGRESS; 2 push workflows SUCCESS; 16 check-runs = 12 SUCCESS / 0 FAILURE / 4 IN_PROGRESS. Pending: CI `43044532860`, PostgreSQL migration runner `43044532931`, backup restore smoke `43044532854` (dos perfiles). Los tres están detenidos en instalación apt de PostgreSQL client/age; todavía no clasificar como fallo ni como pruebas ejecutadas. Playwright `43044533360` SUCCESS; Security, Semgrep, secret history, dependency review, ODD y dashboard SUCCESS.
- Database migration validation `43044533159` terminó SUCCESS en el SHA exacto. La nueva prueba `Test backup principal membership diagnostic in both directions` pasó en PostgreSQL 18 desechable. El runner también pasó la secuencia completa 0001–0023, incluidas assertions 0021 intermedia, rollback 0022 y contrato final de producer/runtime.
- Corrección implementada en #287: el booleano de membresías ahora detecta `pg_auth_members.member` y `pg_auth_members.roleid`. La regresión cubre por separado principal-como-miembro, principal-como-rol-con-miembros y baseline sin membresías. No Neon ni roles remotos. La corrección queda parcialmente validada: migration-check SUCCESS; full exact-HEAD workflows pendientes.
- Backup natural 11/11 `43041961402` en main SHA `c537356...` terminó FAILURE durante instalación de `age` por DNS de `azure.archive.ubuntu.com`. No se conectó a PostgreSQL, no verificó secreto, no hizo pg_dump/cifrado/upload ni diagnóstico. No artefacto nuevo; identidad y least privilege NO VERIFICADOS. Main sigue sin askpass ni diagnóstico de seis booleanos; solo #287 los contiene.
- Auditoría estática acotada 0012/0013/0021/0022: no bypass de grants detectado; falta validación PostgreSQL de workflows pendientes y provisioning/identidad real del producer. No declarar audit completa.
- PR #301 OPEN/no Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 15/15 checks y 10/10 workflows SUCCESS, 0 reviews/threads. `MAX_BRANCHES=100` sin cursor está documentado como limitación explícita; no es paginación ni soporte exhaustivo >100. No integrar hasta cerrar Seguridad Nivel 1 y aceptar el límite de negocio del piloto o implementar cursor.
- PR #302 OPEN/Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 14/14 checks, 10/10 workflows SUCCESS, 0 reviews/threads. PR #303 OPEN/Draft, HEAD `a8e726e811e5b44b1561982be3b064059f505722`, 17/17 checks, 11/11 workflows SUCCESS, 0 reviews/threads. Preservar sus cambios únicos; no merge por separado.
- Issue #53 OPEN/P0. Producción NOT READY. Gates identidad/least privilege, backup natural posterior a integración, restore remoto aislado, provisioning, simulacro app, alertas, RPO/RTO y $0 siguen abiertos. GO/NO-GO 30/11; MVP 01/12.


## Reconciliación viva — 2026-11-11 (BCV ACL y backup natural)

- PR #287 OPEN/Draft, HEAD de código `53894254c26838dd56f5a39764fedf4cf1d64067`; main `c5373564413ba086690552c6b7deeab08d7b4a89`; merge base `03442951b2a2f63f5bf4dcf560f2c91be4f6cc71`; 503 ahead / 1 behind, 114 archivos, mergeable=true. No sincronizar/rebase/merge.
- Exact-HEAD: 16 check-runs = 12 SUCCESS / 4 IN_PROGRESS / 0 FAILURE. Pendientes: CI `43047172608`, migration runner `43047173013`, backup restore smoke `43047172753` (dos perfiles); los cuatro jobs estaban en instalación apt de PostgreSQL client/age. No contar pruebas posteriores a esa instalación.
- Database migration validation `43047173060` SUCCESS en el SHA exacto; incluye 0021 read-only intermedio, intento real de UPDATE con LOGIN runtime rechazado, fixture con grants excesivos (incluidos REFERENCES de columna para runtime/producer/PUBLIC), rollback 0022 y assertions finales de runtime/producer. La regresión de membresías del backup también pasó.
- Playwright `43047172725`, Semgrep `43047172900`, Security `43047172742`, ODD `43047172710`, Dependency review `43047173111`, Secret history `43047174161`, dashboard `43047173173`, Cloudflare Pages y Workers Builds: SUCCESS.
- Corrección en #287: diagnóstico backup verifica ambos lados de `pg_auth_members`; test PostgreSQL 18 valida ambas orientaciones y baseline. Corrección adicional 0021/0022: limpia y detecta REFERENCES column-level residuales para runtime/producer, probado con fixture deliberadamente sucio. Ningún cambio remoto.
- Backup natural del 11/11, run `43041961402`, main SHA `c537356...`: FAILURE instalando age por fallo DNS de mirrors Ubuntu. No conectó a DB, no verificó el secreto, no ejecutó pg_dump/cifrado/upload/diagnóstico y no produjo artefacto. Último schedule SUCCESS: `42842855127` del 10/11. No dispatch manual. Main sigue sin askpass ni diagnóstico de seis booleanos.
- PR #301 OPEN/no Draft 15/15 checks SUCCESS, 0 reviews/threads; MAX_BRANCHES=100 sin cursor, pendiente decisión de negocio o paginación. #302 OPEN/Draft 14/14; #303 OPEN/Draft 17/17; sin reviews/threads. #53 OPEN/P0.
- Seguridad Nivel 1 sigue abierto: identidad real/least privilege backup, backup natural posterior a integración, restore remoto real aislado, provisioning, simulacro de aplicación, alertas, RPO/RTO y coste total USD 0. Producción NOT READY; GO/NO-GO 30/11; MVP 01/12.


## Actualización de evidencia — 2026-11-11, SHA `8fdc2e668bf3995d3c202b3023c59bc83ab9e0da`

- Reconsulta final exact-HEAD: 16 check-runs = 12 SUCCESS / 4 FAILURE; ya no hay pendientes. PR #287 continúa OPEN/Draft, mergeable=true; sin reviews ni review threads. No merge ni rebase.
- Las cuatro fallas son de infraestructura en la instalación de dependencias, no fallos de assertions: CI `43048869588` job `130620377176` y PostgreSQL migration runner `43048869251` job `130620375849` fallaron instalando `postgresql-client`; backup restore smoke `43048869891` jobs `130620211411` y `130620211753` fallaron instalando `age`/PostgreSQL 18 client. Los logs muestran `Temporary failure resolving` para `azure.archive.ubuntu.com`, `archive.ubuntu.com` y `security.ubuntu.com`, terminando apt con exit code 100.
- Por lo anterior, en CI y migration-runner no se ejecutaron pasos posteriores a la instalación; en ambos perfiles de restore no se ejecutó la restauración ni los guards posteriores. No describir esos suites como pasados. No hay evidencia de un fallo de lógica de aplicación en estos cuatro jobs.
- En el mismo SHA, Database migration validation `43048869994` SUCCESS; Secret history `43048870732` SUCCESS; ODD/docs `43048869895` SUCCESS; Security `43048869156` SUCCESS; Dependency review `43048869639` SUCCESS; dashboard `43048869221` SUCCESS; Semgrep `43048869247` SUCCESS; Playwright `43048869269` SUCCESS.
- Próximo trabajo prioritario: resolver la fragilidad de dependencias apt en CI con estrategia reproducible, pinning y verificación de procedencia (p.ej. imágenes/containers con herramientas ya instaladas o setup action confiable y versionada), sin saltarse tests ni descargar binarios sin validar. Luego reejecutar los jobs afectados en un nuevo SHA y verificar todos los pasos reales. Mantener #287 Draft hasta cierre integral.
- Issue #53 sigue OPEN/P0. Producción NOT READY. No Neon main, secretos, roles/grants remotos, deploy, restore real, Cron, billing, force-push ni rebase/sync automático. MVP 01/12/2026; GO/NO-GO 30/11/2026.


## Turno 16 — PR \`#318\` / auditoría de roles Neon (2026-11-12 UTC)

- \`main\` verificado: \`a0d6d801128b3e3aa6543796436abf348c645e8f\`.
- Rama \`security/issue-53-neon-role-matrix-20261112\` sincronizada mediante commit de dos padres; comparación posterior: 0 commits detrás de \`main\`.
- Correcciones implementadas:
  - Provisioning: \`GRANT SELECT ON ALL SEQUENCES\` y default privileges \`SELECT\` para secuencias creadas por el owner que ejecuta el script. No se concede \`USAGE\` ni \`UPDATE\`, porque \`USAGE\` habilita \`nextval()\` y contradice el contrato read-only.
  - Auditoría: \`routine_privileges\`, permisos efectivos de rutinas públicas no asociadas exclusivamente a triggers, privilegios de tablas/vistas, secuencias, ownership mediante \`pg_shdepend\` y default ACLs limitadas a \`public\`.
  - Test sintético: ejecuta el provisioning real con contraseña sintética solo por variable de entorno CI, conecta como \`microapp_backup\`, ejecuta auditoría, prueba DML/DDL/nextval/setval/EXECUTE, verifica grants negativos y genera \`pg_dump\` custom.
- Evidencia PostgreSQL 18 desechable en HEAD \`071b7c599f602034b7b5b353573cc65e6b8ddadf\`: el perfil legado de backup/restore completó correctamente, incluida auditoría, denegaciones, dump íntegro, cifrado age, checksum, descifrado y restauración.
- En la última consulta exact-SHA, 17/19 check-runs SUCCESS y 2 seguían en progreso; revalidar todos en el HEAD posterior a la actualización documental antes de promover.
- PR \`#318\` sigue OPEN / Draft; sin reviews formales. Issue \`#53\` sigue OPEN. **PRODUCTION: NOT READY**.
- Sin conexión, DDL ni escrituras en Neon; presupuesto USD 0. PR \`#319\` runbook queda condicionado al merge seguro de \`#318\`.


## Turno 16 — PR #318 integrado / siguiente gate operativo

- PR #318 squash-merged en main: merge commit 3ac66a180fcf23421b546140a419a45062e633dd.
- main confirmado en ese SHA inmediatamente después del merge.
- CI exact-HEAD pre-merge del HEAD 1b27478fc1fe4a0584b8d5622e6c48acc87a6a95: 15/15 workflow runs y 19/19 check-runs SUCCESS.
- El perfil PostgreSQL 18 desechable verificó provisioning, auditoría read-only, privilegios negativos, pg_dump custom y cifrado/checksum/restore age.
- PR #319 se prepara para el runbook de operador; su existencia no significa que se haya ejecutado en Neon.
- Issue #53 permanece OPEN/P0; principal efectivo de DATABASE_URL_BACKUP_RO aún no verificado ni rotado. **PRODUCTION: NOT READY**.
- Cero escrituras/DDL en Neon, sin lectura de secretos, USD 0.


Post-merge CI verificado en main SHA 3ac66a180fcf23421b546140a419a45062e633dd: 11/11 workflow runs y 13/13 check-runs SUCCESS.


## Turno 35 — Fase 3A y PR #338 (2026-11-12)

- **Main verificado:** `3b0b8d0ce24ab823ff41b84cd56a48b36dedae88`, resultado del squash merge de PR #337. PR #337 está MERGED. Rama de corrección: `fix/backup-owner-admin-membership-20261112`; PR #338 concentra exclusivamente el contrato de membresías del diagnóstico de backup, su test PostgreSQL 18 y continuidad documental.
- **Fase 3A — confirmación del propietario:** baseline `0002` adoptado; migraciones `0001–0023` aplicadas; roles mínimos y `ALTER DEFAULT PRIVILEGES` configurados; `audit_database_roles.sql` PASS como `microapp_backup`; assertions `0022/0023` PASS en ROLLBACK; 11/11 filas intactas; snapshot `pre-phase3-main-snapshot` (`br-nameless-poetry-b7au2w0s`) preservado y `backup_readonly` retenido temporalmente. No se repitió ninguna operación Neon para esta PR.
- **Rotación — confirmación del propietario:** `DATABASE_URL_BACKUP_RO` apunta ahora a `microapp_backup` con conexión directa sin pooler. `AGE_PRIVATE_KEY` y `BACKUP_REPO_TOKEN` están presentes. El agente no leyó, mostró ni modificó GitHub Secrets.
- **Hallazgo corregido:** el workflow anterior marcaba como membresía prohibida toda arista entrante, incluyendo la arista administrativa pura que PostgreSQL 16+ crea para el owner directo. Además, el auditor SQL no verificaba flags ADMIN/INHERIT/SET ni USAGE/SET efectivo del owner. PR #338 armoniza ambos validadores: únicamente admite `member=d.datdba`, ADMIN=true, INHERIT=false, SET=false y ausencia de USAGE/SET efectivo para owner no-superuser. Toda salida, miembro entrante ajeno o flag/capacidad adicional produce `has_membership=t`.
- **Pruebas añadidas:** el test de PostgreSQL 18 usa un database owner no-superuser CREATEROLE y verifica la arista ADMIN-only real; comprueba `f` para esa excepción y `t` para salientes, entrantes ajenas, SET, INHERIT y ausencia de ADMIN. Está conectado al job PostgreSQL efímero de `migration-check.yml`. Resultados CI del HEAD final se registrarán solo después de ejecutarse.
- **Límites:** ningún cambio a Neon, snapshot, ramas Neon, secretos, Cloudflare manual, backup dispatch, repositorio remoto de backups, PRs #193/#314/#315/#316 o Issue #53. Issue #53 continúa OPEN/P0; **PRODUCTION: NOT READY**.
- **Siguiente gate:** tras merge elegible y checks post-merge, observar el próximo schedule natural 07:00 UTC sin `workflow_dispatch`; verificar seis booleanos, `.dump.age`, `.sha256` y readback SHA-256. Solo después avanzar al restore real cifrado aislado y Fase 3B.


## Turno 40 — Evidencia final same-origin y Brave Shields (2026-11-13)

- Evidencia live aportada por el propietario sobre main de PR #339 (`f635c01aacbe148030b3fd1d7e46851ae318f951`): `GET /api/health` HTTP/2 200 con `status=ok`; `GET /api/auth/me` sin sesión HTTP/2 401 + expiración de cookie `microapp_session`; `GET /api/auth/google` HTTP/2 302 a Google con callback `https://HOST_PAGES_REDACTADO/api/auth/google/callback` y cookies OAuth Secure/HttpOnly/SameSite=Lax.
- Homepage CSP `connect-src 'self'`; bundle publicado `/assets/index-qsP0OldD.js` (269,312 bytes) contiene `/api` y `/auth/google`, cero coincidencias `workers.dev`.
- Preview `HOST_PAGES_REDACTADO` responde HTTP/2 503 `PREVIEW_API_DISABLED`. Propietario completó login Google, navegación Resumen/Catálogo/Inventario/Caja y turnos, recarga completa con sesión activa y logout con Brave Shields activado.
- La URI OAuth heredada `workers.dev` puede retirarse por el propietario tras validación del flujo nuevo; es una acción separada de consola, no realizada por el agente.
- Se cierran los pendientes de observabilidad same-origin/bundle/Brave del Turno 39; esto no equivale al smoke Cashier en staging aislado (Paso 3).
- Issue #53 permanece OPEN/P0; PRODUCTION: NOT READY hasta completar Pasos 3–4.


## Paso 4 — instrumentación y canario (2026-11-13, PR en curso)

Branch `ops/restore-timing-alert-canary-20261113` añade marcas de tiempo UTC por fase a `backup-real-restore.yml` y workflow manual `alert-canary.yml` con `permissions: {}`, cero secrets y cero conexiones. T0 de recuperación se fija después de queue/apt; T1 después de restore/assertions/logins; summary incluye download+SHA, AGE, pg_restore list y DB restore. La antigüedad del artefacto al T0 es proxy de frescura, no RPO; el intervalo de restore PostgreSQL aislado es RTO-like de simulacro, no RTO operacional. RPO verdadero necesita cutoff de incidente. El canario requiere ejecución manual confirmada, recepción real de notificación y ACK del propietario. CI exact-HEAD 11/11 SUCCESS y PR #345 integrada; pendiente ejecución del restore instrumentado y evidencia de entrega/ACK del canario.

## Paso 3 — Cashier full lifecycle (2026-11-13, PR en curso)

Nueva suite `apps/api/src/cashier-full-lifecycle.integration.test.ts` ejecuta un escenario continuo con handlers reales, Google OAuth simulado y PostgreSQL 18 efímero. `ci.yml` la ejecuta usando `microapp_runtime` para operaciones y `DATABASE_URL_ADMIN` para setup/verificación; `DATABASE_URL_BCV` se valida como login efímero dedicado. Cubre sesión/cookie, headers, tenant/sucursal, inventario, apertura, checkout con BCV sintético, pagos/movimientos/stock/auditoría, cierre/conciliación, denegaciones y logout. Guardia de seguridad: solo localhost `/microapp_test` y roles esperados. No Neon main ni servicios desplegados. CI exact-HEAD `4fdd39b33d8a1c007678fd30a8cf70b460e80cbd` pasó 10/10 workflows; PR #346 integrada en main. Paso 3 técnico completado en alcance backend/API + PostgreSQL 18 efímero, no staging remoto.



## Paso 3 — resultado integrado (2026-11-13)

PR #346 fusionada en main: `c6a9ad611111fbc32da8b13329481458c933ec21`. HEAD exacto pre-merge `4fdd39b33d8a1c007678fd30a8cf70b460e80cbd`: 10/10 workflow runs SUCCESS. `CI/verify` SUCCESS; escenario PostgreSQL 18 Cashier lifecycle y runtime-role API SUCCESS. OAuth Google simulado con handlers reales; cookie de sesión, /auth/me, health/headers, tenant/sucursal, inventario, apertura, checkout con BCV sintético, pagos/movimientos/balance/auditoría, cierre/conciliación, denegaciones cross-tenant/cross-branch/turno ajeno y logout/401. Operaciones bajo microapp_runtime; admin solo fixtures/verificación; login microapp_bcv_sync separado. DB PostgreSQL 18 efímera CI, sin Neon main, despliegues ni credenciales reales; USD 0 incremental. Se considera completado el subgate técnico backend/API+DB del Paso 3 según aprobación Tech Lead. No equivale a staging remoto ni OAuth real/visual E2E. Checks post-merge no fueron devueltos por el conector; no se afirma una segunda ronda. Paso 4 sigue pendiente; Issue #53 OPEN/P0; PRODUCTION NOT READY.


## Paso 4 — evidencia operativa verificada y estado vigente (2026-11-13 UTC)

- **Restore real instrumentado:** `.github/workflows/backup-real-restore.yml` Run #4 ([43507963015](https://github.com/BTF14/Micro-app/actions/runs/43507963015)), ejecutado en main SHA `64bfce5a42837c8d87fcf3ff5df9a1798ad50ba7`, job `verify-and-restore` SUCCESS. Artefacto `backup-2026-11-13T18-41-49Z.dump.age`. Fases: download + SHA-256 375 ms; AGE decrypt 6 ms; `pg_restore --list` 9 ms; DB restore + assertions + runtime/producer login checks 1561 ms. Ventana instrumentada total 1999 ms, excluyendo runner queue y `apt`. Edad del backup en T0: 8825 s (proxy de frescura, NO RPO medido).
- **Canario/entrega humana:** `alert-canary.yml` Run #1 ([43508458992](https://github.com/BTF14/Micro-app/actions/runs/43508458992)) en el mismo SHA terminó FAILURE intencional en el step de fallo controlado; no fue un fallo accidental de backup. El propietario confirmó recepción del correo de GitHub Actions en menos de un minuto y registró ACK humano en [Issue #53, comentario 6865119890](https://github.com/BTF14/Micro-app/issues/53#issuecomment-6865119890), incluyendo ambos run URLs y las métricas. El propietario confirma coste recurrente actual USD 0.
- **Identidad de commit:** el commit `5a93c9c5fbc9eb2064cc3d3f4df1a2d5708a9f3e` que actualizó `.github/workflows/backup.yml` tiene autor GitHub `BTF14` y committer `web-flow`; la autoría solicitada corresponde a BTF14.
- **Interpretación:** el restore aislado de 1999 ms no es RTO operacional; la edad de 8825 s no es RPO operacional porque no hay cutoff/instante de incidente independiente. La ejecución y entrega/ACK del canario quedan demostradas; no se infiere de ello aceptación formal de RPO/RTO.
- **Pendiente humano final:** aceptación explícita del objetivo de backup diario (RPO objetivo aproximado 24 h) y del RTO alcanzable/aceptado con restauración aislada; revisión legal, fiscal y contable; y reconocimiento de que los módulos comerciales POS que aún faltan no están cubiertos por esta evidencia y deben completarse antes del uso comercial real. No declarar que todo POS está terminado.
- **Estado invariable:** Issue #53 OPEN/P0; **PRODUCTION: NOT READY**. Paso 4 tiene evidencia de ejecución/alerta, pero no aceptación formal completa ni certificación de RPO/RTO operacional. No se modificaron Neon, secretos, datos reales ni configuración de producción en esta actualización documental.


## PR 2 — estructura organizacional Owner-only: PR #350 abierta y checks completos (2026-11-13)

- PR [#350](https://github.com/BTF14/Micro-app/pull/350) OPEN, no-Draft, mergeable=true, no fusionada.
- HEAD exacto: `61cd674c47cdba4595e21bd9e6b8f4ecd0f25431`; main/base `25c0f842c7ecc8a7320b33d33abfb12402476e32`; ahead 85 / behind 0; 27 archivos.
- 25/25 check-runs SUCCESS; 11/11 workflows pull_request y 6/6 workflows push SUCCESS.
- Push runs: CI 43526348692; PostgreSQL migration runner 43526348672; database migration validation 43526348641; backup restore smoke 43526348677; security scan 43526348837; secret-history 43526348720.
- PR runs: CI 43526664663; migration runner 43526664836; database migration validation 43526664807; backup restore smoke 43526664677; Playwright E2E 43526664613; Semgrep SAST 43526664620; Dependency Review 43526664608; ODD docs 43526664703; project dashboard 43526664657; security 43526664628; secret-history 43526664647.
- PostgreSQL 18, migration 0024/rollback, API integration, React/Vitest, build/typecheck, Chromium, Playwright, Semgrep, Trivy, secret scan, backup restore main 0016 / BCV 0024 / legacy, Cloudflare Pages y Workers Builds: SUCCESS.
- Perfil BCV histórico 0023 (`bcv`) conservado; nuevo BCV 0024 (`bcv-0024`); main 0016 sin cambios. Migraciones 0023 o anteriores intactas.
- No hay reviews formales ni review threads. El intento automático de Codex no pudo completarse por límite de uso; no se interpreta como aprobación ni como finding. Revisión del Tech Lead pendiente.
- No merge. Issue #53 OPEN/P0; PRODUCTION: NOT READY; USD 0. No Neon main, datos reales, secretos, activación BCV ni cambios a PR #193/#314/#315/#316.


Nota de continuidad: el SHA anterior indicado es el último HEAD completamente validado (25/25 check-runs SUCCESS). Este commit solo actualiza documentación; verificar el nuevo HEAD vivo y sus checks exactos antes de cualquier merge. PR #350 sigue OPEN/no-Draft y no se debe fusionar.


## Estado vigente — PR #383 / BCV 0027 (2026-11-19)

- PR #383: OPEN / Draft, sin merge ni auto-merge. Rama `feat/bcv-0027-nonbusiness-day-effective-date-20261118`.
- Último SHA de código validado antes de esta reconciliación documental: `af422a0f08dcc9b3a1b4228cd76fbf958b4040e5`.
- Evidencia exacta de código: 22/22 check-runs completed / success; 13/13 workflows completed / success. CI run `44625145706` terminó success. Build/typecheck, unit tests, matriz PostgreSQL 18 BCV 0027, integración atómica de checkout, FX contingency PG-01..PG-30 y Cashier lifecycle pasaron. Playwright E2E run `44625146088` completó ambos jobs en success.
- Cloudflare Pages y Workers Builds también aparecen success en los check-runs del SHA de código; corresponden a previews/builds, no a un despliegue productivo autorizado.
- Se reparó la fuga de estado del turno entre tests: restauración en `finally` y reutilización del turno restaurado en el test paralelo. La primera validación de esa reparación detectó correctamente un segundo INSERT conflictivo; se eliminó y el test de checkout PostgreSQL pasó en el SHA de código validado.
- La prueba determinista cubre el límite Caracas viernes `03:59:59Z` / sábado `04:00:00Z` en `selectApplicableBcvRate`, `findLatestBcvRate`, checkout y selector PostgreSQL. La comprobación SQL verifica que el trigger toma el bloqueo compartido antes de capturar `clock_timestamp()` y deriva ambas fechas del mismo instante.

### Gates globales vigentes

- AC-6 OPEN; `FX_CONTINGENCY_ENABLED=false`.
- Issue #53 OPEN/P0.
- Freeze v1.1 activo.
- Neon `main` en migración 0025; no se abrió conexión ni se realizaron cambios a Neon.
- `PRODUCTION: NOT READY`.
- No merge, auto-merge, deploy productivo, cambios manuales Cloudflare, datos reales ni secretos.

### Pendiente inmediato

Los 22/22 anteriores pertenecen únicamente al SHA de código `af422a0f...`. Esta actualización documental y los commits que la siguen cambian el HEAD; ejecutar y verificar nuevamente 22/22 sobre el SHA documental definitivo antes de entregar el cierre para revisión de merge. No inferir checks de un SHA anterior.


## PR #438 — BCV applicability preflight hardening (2026-12-11)

- PR #438 remains OPEN / Draft, base `5c8f391b267354dacf61eb66c7d7f33da2bcf740`. Work is limited to GitHub branch `fix/bcv-applicability-guard-20261211`.
- Preflight uses the next target date after 16:00 VET; postcondition uses the current Caracas operation date via a separate SECURITY DEFINER helper. Checkout selector 0031/0027 is not relaxed or changed.
- Transient retries are isolated so postcondition database failures do not repeat the official BCV HTTP fetch.
- PostgreSQL integration covers weekday future-effective-date publication and the single-fetch retry invariant. Exact-HEAD workflows are pending at the time of this note; do not claim CI green until all runs/checks for the final SHA finish.
- Migration 0035 is not applied to Neon main. No Neon main writes, secrets, Cloudflare manual changes, production deploys, Cron activation or merge were performed. Production remains governed by existing gates.
