# Micro app

## Estado vigente — 2026-12-01

**`PRODUCTION: READY` exclusivamente para operación comercial interna `FISC-01`**; **Issue #53 CLOSED** (`completed`, 2026-12-01), por aprobación GO explícita del propietario. **FISC-01 NO es factura fiscal SENIAT.** El estado READY no habilita contingencia manual BCV ni facturación fiscal.

- **Base exacta:** `main` = `bcb562e6f1605ee280b5ce1fc6823cac82b2ddfb`.
- **Datos:** migraciones `0001–0034` aplicadas; `neon-main-migrations.yml` Run #21: 34 applied / 0 pending; assertions `0019–0034`.
- **Producto:** PWA instalable segura (shell estático cacheado; `/api/*` y `/auth/*` Network-Only), impresión FISC-01, Reportes/CSV (PR #402/#403), invitaciones mediante `PendingInvitations`, y vista condicional **Plataforma** para platform admin (10 vistas; 9 para otros perfiles). Escáner móvil y Google OAuth same-origin probados en Android con Brave Shields.
- **Dependencias:** Vite `^8.3.8`; override resuelve `ws@8.23.1`.
- **Operación:** BCV oficial sincronizado por `.github/workflows/bcv-sync.yml` (#26–#31) y tasa `current` verificada en vivo; Worker Cloudflare `micro-app-bcv-sync` pausado. Backups #42–#46 y restore aislado #7 SUCCESS; alertas humanas de Actions y seguridad recibidas por correo.
- **Límites invariables:** `AC-6 OPEN`; `FX_CONTINGENCY_ENABLED=false`; `BCV_SYNC_ENABLED=false` en Cloudflare Worker; FISC-01 no fiscal/SENIAT; presupuesto **$0**.

**Alcance comercial:** el GO se limita a la operación interna FISC-01 descrita; devoluciones/reversos, transferencias inter-sucursal/proveedores, accesibilidad formal con lector de pantalla, fixture raw BCV/calendario SUDEBAN y cualquier contingencia manual o facturación SENIAT siguen fuera de alcance o bloqueados.

---

Sistema **POS e inventario multi-sucursal** independiente para comercios en Venezuela, con precios base en **USD** y liquidación trazable en **VES** mediante la tasa oficial del BCV. Diseñado para escritorio, tablet y móvil bajo una arquitectura de **monolito modular** en el borde (Cloudflare) y consistencia transaccional en PostgreSQL (Neon).

> **Estado técnico y comercial:** `PRODUCTION: READY` solo para operación comercial interna `FISC-01`. El comprobante es de control interno, **no una factura fiscal SENIAT**. Issue #53 está CLOSED por decisión del propietario (2026-12-01). Consulta [CURRENT_STATE.md](docs/CURRENT_STATE.md) y [PRODUCTION_READINESS.md](docs/PRODUCTION_READINESS.md).

---

## Alcance v1.1 integrado en `main`

El importador CSV, escáner móvil, cierres de caja, Reportes/exportación CSV, quantity_mode, persistencia del borrador de Ventas, invitaciones y administración de plataforma están integrados. La navegación ofrece nueve vistas para perfiles comerciales y una décima vista condicional **Plataforma** para platform admin.

La contingencia manual BCV está implementada técnicamente, pero permanece deshabilitada por **AC-6 OPEN**: `FX_CONTINGENCY_ENABLED=false`. La sincronización oficial BCV se ejecuta exclusivamente en GitHub Actions; el Worker Cloudflare está pausado (`BCV_SYNC_ENABLED=false`). No se habilita facturación SENIAT.

**Estado vigente:** `PRODUCTION: READY` (solo operación interna FISC-01); Issue #53 CLOSED; AC-6 OPEN; presupuesto $0.

---

## Arquitectura del monorepo

El sistema separa interfaz estática, proxy same-origin, API de negocio, Cron de tasa BCV y librería monetaria compartida, sin introducir microservicios ni dependencias de ORM:

```text
Navegador (React 19 + Vite ^8.3.8 + TypeScript)
   │ same-origin (/api/*; cookies first-party; OAuth PKCE)
   ▼
Cloudflare Pages + Pages Functions (functions/api/[[path]].ts)
   │ Service Binding API: solo producción; previews aisladas → 503
   ▼
Cloudflare Worker API (apps/api — Hono + TypeScript)
   │ @neondatabase/serverless (SQL parametrizado + transacciones explícitas)
   ├─────────────────────────────────────────────┐
   ▼                                             ▼
PostgreSQL 18 (Neon)                    Worker BCV aislado (pausado)
Migraciones SQL 0001–0034               (apps/api/wrangler.bcv.toml)
Roles: migrator / runtime /             Triggers conservados; BCV_SYNC_ENABLED=false
       bcv_sync / backup

Productor BCV temporal activo:
GitHub Actions .github/workflows/bcv-sync.yml
Node 24.22.2 · TLS estricto · Sectigo OV R36 pineada
Credencial dedicada: DATABASE_URL_BCV_SYNC

packages/money → aritmética decimal exacta con bigint, compartida entre Web y API
```

### Estructura del repositorio

| Ruta | Responsabilidad |
|---|---|
| `apps/web/` | SPA en React 19, Vite ^8.3.8 y TypeScript. Nueve vistas para perfiles comerciales y una décima vista condicional Plataforma para platform admin: Resumen, Productos, Inventario, Consultar precio, Caja y turnos, Ventas POS, Estructura organizacional, Gestión cambiaria, Reportes y Plataforma. Incluye importador CSV, escáner móvil, calculadora de vuelto, paginación alfabética de 25 elementos y recuperación del borrador de Ventas. |
| `functions/api/[[path]].ts` | Proxy same-origin de Cloudflare Pages Functions hacia el Worker mediante Service Binding `API`; conserva `CF-Connecting-IP`, reescribe el `Path` de cookies PKCE y bloquea previews con `503`. |
| `apps/api/` | API HTTP en Hono sobre Cloudflare Workers; migraciones SQL `0001–0034` y aserciones rollback-safe. Incluye `wrangler.toml` (API + limpieza horaria de metadatos de autenticación) y `wrangler.bcv.toml` (Worker Cron BCV aislado). |
| `packages/money/` | Librería compartida `@micro-app/money` con aritmética decimal fija sobre `bigint`; evita punto flotante binario para dinero y cantidades. |
| `scripts/` | Runner fail-closed de migraciones (`scripts/db/migrate.sh`), adopción de baseline, verificación/restauración cifrada con `age`, auditoría de privilegios PostgreSQL y pruebas de contrato. |
| `docs/` y `odd/` | Constitución operativa, ADRs (`docs/decisions/`), especificaciones de dominio (`docs/sdd/`), continuidad, runbooks de DR/Neon y tareas ODD. |

---

## Capacidades integradas y matriz de acceso

La autorización es **server-side**: cada operación valida tenant, sucursal, permiso y pertenencia aplicable. La visibilidad de la interfaz no sustituye las comprobaciones de API y PostgreSQL.

| Módulo | Capacidades implementadas en `main` | Acceso en UI |
|---|---|---|
| **Identidad y sesión** | Google OAuth con PKCE/state, allowlist, `email_verified` y sesiones revocables same-origin (`HttpOnly`, `SameSite=Lax`). Registro y login por contraseña bloqueados fail-closed. | Según `auth_allowlist` y membresía activa. |
| **Resumen y BCV** | Tasa, fuente/fecha y estado de sincronización (`inserted` / `unchanged` / `failed`); refresco de lectura. Sin edición manual de tasa. | Resumen: todos. |
| **Productos (catálogo)** | Listado con paginación alfabética de 25, búsqueda por nombre/SKU/código de barras, creación/edición, importador CSV con vista previa y aplicación, y escáner móvil. Precios base USD y equivalente VES. | Lectura: todos. Escritura/importación: `owner`, `admin`. |
| **Inventario** | Existencias y movimientos Kardex por sucursal/almacén, recepción de mercancía y conteos físicos con confirmación atómica sobre el ledger; escáner móvil y paginación alfabética de 25. | Lectura: todos. Recepciones/conteos: `owner`, `admin`, `inventory`. |
| **Consultar precio** | Búsqueda rápida de mostrador con escáner móvil, precio USD/VES y disponibilidad por sucursal/almacén. | `owner`, `admin`, `inventory`, `cashier`. |
| **Caja y turnos** | Selección de sucursal/caja, apertura/cierre del turno propio, resumen de cierre y saldos inicial/esperado/contado con validación de pertenencia. | `owner`, `admin`, `cashier`; operaciones limitadas al turno propio. |
| **Ventas (POS)** | Carrito con cantidades según `quantity_mode` (fraccionarias o enteras), escáner móvil desde el buscador integrado **Consultar precio** (`QuickProductLookup`, botón **Escanear**), calculadora de vuelto, recuperación del borrador, validación de existencias por almacén, total USD/VES, idempotencia y recibo. Admite hasta 10 líneas de pago en **una sola moneda de liquidación** (USD o VES). | `owner`, `admin`, `cashier`; requiere turno propio abierto. |
| **Estructura organizacional** | Administración de sucursales, almacenes, cajas registradoras y asignaciones de miembros a sucursales. | Exclusivo `owner`. |
| **Gestión cambiaria** | Estado de sincronización BCV, delegaciones y contingencia manual implementada en código pero deshabilitada por gate (`FX_CONTINGENCY_ENABLED=false`). | `owner` y administradores con permiso; sin habilitación comercial. |
| **Reportes** | Cierres de caja, ventas e inventario; filtros y exportación CSV, con alcance por rol y sucursal. | Según permisos de reportes; valoración restringida. |

**Importante sobre pagos:** una venta puede dividirse entre varios medios de pago, pero todas las líneas deben usar la misma moneda de liquidación (USD o VES). No se admite mezclar líneas USD y VES dentro de una misma venta.

---

## Garantías de ingeniería, datos y seguridad

- **USD como moneda base y aritmética exacta:** importes/cantidades usan `bigint` en `@micro-app/money` y `NUMERIC` en PostgreSQL; no se usa `number` IEEE-754 para cálculos financieros.
- **Tasa BCV fail-closed:** la ingestión automática temporal corre en `.github/workflows/bcv-sync.yml` con Node 24.22.2, TLS estricto y CA intermedia Sectigo OV R36 pineada; usa la credencial dedicada `DATABASE_URL_BCV_SYNC`. El Worker aislado `micro-app-bcv-sync` conserva sus triggers, pero está pausado (`BCV_SYNC_ENABLED=false`). La contingencia manual sigue deshabilitada (`FX_CONTINGENCY_ENABLED=false`) únicamente por **AC-6 OPEN**; **AC-7 ya está cerrado para el alcance técnico de PR 1**. Su habilitación no sustituye los gates globales de producción: Pre-prod Audit, `ve-fx-compliance-review` e Issue #53. El checkout valida el último intento exitoso (`inserted`/`unchanged`) y la fecha efectiva vigente en zona horaria Caracas; usa `FOR SHARE` y defensa SQL diferida en la migración `0021`. Un fallo de fuente no reemplaza una tasa válida.
- **Integridad de ventas e inventario:** `POST /api/orgs/:organizationId/branches/:branchId/checkout` ejecuta locks determinísticos por organización/sucursal/almacén/producto, exige turno abierto, aplica `Idempotency-Key` y proyecta saldos desde el ledger mediante triggers SQL protegidos (`0019`).
- **Mínimo privilegio en PostgreSQL:** separación de roles `microapp_migrator`, `microapp_runtime`, `microapp_bcv_sync` y `microapp_backup`; sin `SUPERUSER`, sin membresías salientes y con contratos SQL automatizados en CI.
- **Aislamiento de previews:** Pages Preview y los entornos `workers.dev` de preview no tienen acceso a la API operativa ni a datos de aplicación; responden `503` fail-closed. El post-build bloquea referencias directas a `*.workers.dev` en el bundle.
- **Presupuesto objetivo `$0`:** operación bajo planes gratuitos, sin activar planes de pago, add-ons ni cargos automáticos sin autorización explícita. El presupuesto aprobado es $0.

---

## Empezar a trabajar en local

### Requisitos

- **Node.js `24.22.2`** (fijado en `.node-version`; rango `>=24.22.2 <25` en `package.json`).
- **pnpm `10.34.9`** (fijado mediante `packageManager`; habilitar con `corepack enable`).
- **PostgreSQL 18** local/desechable solo para runner de migraciones y pruebas de integración SQL.
- Git.

**Nunca apuntar el entorno local a Neon `main` ni usar datos reales.**

### Instalación y comandos

```bash
corepack enable
pnpm install --frozen-lockfile
```

Configura `apps/web/.env.local` tomando como base `apps/web/.env.example` (`VITE_API_BASE_URL=http://localhost:8787`) y las variables locales de Wrangler en `apps/api/.dev.vars` (no versionadas).

```bash
pnpm dev:web   # Vite en http://localhost:5173
pnpm dev:api   # Wrangler dev en http://localhost:8787
pnpm build     # Build frontend, validación CSP/bundle y typecheck API
pnpm test      # Tests unitarios web/API y typecheck API
```

Para variables, pruebas PostgreSQL y Playwright E2E, consulta [Desarrollo local](docs/LOCAL_DEVELOPMENT.md).

---

## CI, seguridad y recuperación ante desastres

Los cambios se verifican mediante workflows dedicados en `.github/workflows/`. Entre los principales:

| Área | Workflows | Propósito |
|---|---|---|
| **Calidad e integración** | [CI](.github/workflows/ci.yml), [Playwright E2E](.github/workflows/playwright-e2e.yml) | Build, post-build, unit tests, suites PostgreSQL 18 con roles mínimos, lifecycle de cajero y smoke E2E Chromium. |
| **Base de datos y Neon** | [Migration check](.github/workflows/migration-check.yml), [Migration runner](.github/workflows/migration-runner.yml), [Neon main migrations](.github/workflows/neon-main-migrations.yml) | Validación limpia `0001–0034`, aserciones de permisos/ownership, runner idempotente con checksums SHA-256 y despacho protegido para Neon `main`. |
| **Backup y DR** | [Backup](.github/workflows/backup.yml), [Restore real](.github/workflows/backup-real-restore.yml), [Restore smoke](.github/workflows/backup-restore-smoke.yml) | Respaldo cifrado con `age` + sidecar SHA-256, verificación de restauración aislada en PostgreSQL 18 y pruebas de contrato. |
| **Seguridad y dependencias** | [Semgrep](.github/workflows/semgrep.yml), [Security scan](.github/workflows/security-scan.yml), [Secret history](.github/workflows/secret-history-scan.yml), [Dependency review](.github/workflows/dependency-review.yml), [Daily dependency watch](.github/workflows/daily-dependency-watch.yml) | SAST, Trivy, detección de secretos en historia Git y vigilancia diaria de solo lectura. |

Los resultados deben revisarse en GitHub para el SHA exacto. Un workflow configurado no prueba que se haya ejecutado correctamente; CI tampoco demuestra por sí solo despliegue, readiness comercial o recuperación operativa.

---

## Gobernanza, continuidad y documentación

El repositorio sigue **Organic Driven Development (ODD)** con evidencia exacta por SHA para trabajo humano y asistido por IA.

- **Normativa y flujo:** [AGENTS.md](AGENTS.md) · [CLAUDE.md](CLAUDE.md) · [Constitución](docs/CONSTITUTION.md) · [Flujo ODD](docs/ODD_WORKFLOW.md) · [Política de PRs](docs/AI_COLLABORATION_AND_PR_POLICY.md).
- **Estado y continuidad:** [Estado actual](docs/CURRENT_STATE.md) · [Handoff vigente](docs/HANDOFF_NEXT_CHAT.md) · [Diario de estado](docs/STATE_JOURNAL.md) · [Plan maestro](docs/PROJECT_PLAN.md).
- **Arquitectura y datos:** [Arquitectura y costo cero](docs/ARCHITECTURE_AND_ZERO_COST.md) · [Esquema de base de datos](docs/DATABASE_SCHEMA.md) · [Integración API](docs/API_INTEGRATION.md) · [Especificaciones de dominio](docs/sdd/) · [ADRs](docs/decisions/).
- **Seguridad y operación:** [Guardrails de seguridad](docs/SECURITY.md) · [Hoja de ruta de seguridad](docs/SECURITY_ROADMAP.md) · [Preparación para producción](docs/PRODUCTION_READINESS.md) · [Checklist OWASP ASVS](docs/OWASP_ASVS_CHECKLIST.md) · [Backup y recuperación](docs/BACKUP_AND_RECOVERY.md) · [Runbook DR](docs/DISASTER_RECOVERY_RUNBOOK.md).
- **Perfiles y skills versionados:** [Skills](.agents/skills/) · [Perfiles](.github/agents/). Son instrucciones reutilizables; su presencia no implica agentes autónomos activos.

---

## Licencia y estado del producto

El repositorio está **público en GitHub**. Revisa los avisos de licencia de las dependencias antes de redistribuir cualquier componente.

**Estado de lanzamiento:** `PRODUCTION: READY` exclusivamente para operación comercial interna `FISC-01`. El comprobante no es factura fiscal SENIAT. AC-6 permanece OPEN y bloquea la contingencia manual y cualquier facturación fiscal. Presupuesto $0.
