# Micro app

Sistema POS e inventario multi-sucursal para comercios en Venezuela: ventas y caja trazables, inventario basado en ledger y conversión USD/VES respaldada por la tasa oficial BCV.

[![CI](https://github.com/BTF14/Micro-app/actions/workflows/ci.yml/badge.svg)](https://github.com/BTF14/Micro-app/actions/workflows/ci.yml) [![Playwright E2E](https://github.com/BTF14/Micro-app/actions/workflows/playwright-e2e.yml/badge.svg)](https://github.com/BTF14/Micro-app/actions/workflows/playwright-e2e.yml)
[![Semgrep](https://github.com/BTF14/Micro-app/actions/workflows/semgrep.yml/badge.svg)](https://github.com/BTF14/Micro-app/actions/workflows/semgrep.yml) [![Security scan](https://github.com/BTF14/Micro-app/actions/workflows/security-scan.yml/badge.svg)](https://github.com/BTF14/Micro-app/actions/workflows/security-scan.yml)
![Node.js 24.22.2](https://img.shields.io/badge/Node.js-24.22.2-339933) ![PostgreSQL 18](https://img.shields.io/badge/PostgreSQL-18-4169E1) ![FISC--01 READY](https://img.shields.io/badge/FISC--01-READY-16865B) ![Presupuesto $0](https://img.shields.io/badge/Presupuesto-%240-555555)

## Descripción ejecutiva

Micro app integra POS e inventario por sucursal mediante un ledger inmutable, tasa BCV con comportamiento fail-closed y aritmética monetaria exacta basada en `bigint`, sin servicios de pago: el presupuesto operativo aprobado es **$0**. La aplicación publicada está en [micro-app-63i.pages.dev](https://micro-app-63i.pages.dev). **Estado vigente:** `PRODUCTION: READY` únicamente para operación comercial interna con el comprobante `FISC-01`; Issue #53 está **CLOSED**; **AC-6 permanece OPEN** y la contingencia manual continúa deshabilitada.

> FISC-01 es un comprobante de control interno, no una factura fiscal SENIAT. La aprobación GO no habilita facturación fiscal ni contingencia manual BCV.

## Tabla de contenidos

- [Capacidades y vistas por rol](#capacidades-y-vistas-por-rol)
- [Tecnologías](#tecnologías)
- [Arquitectura del monorepo](#arquitectura-del-monorepo)
- [Garantías de ingeniería, datos y seguridad](#garantías-de-ingeniería-datos-y-seguridad)
- [Instalación y desarrollo local](#instalación-y-desarrollo-local)
- [CI/CD, seguridad y recuperación](#cicd-seguridad-y-recuperación)
- [Documentación y gobernanza](#documentación-y-gobernanza)
- [Estado del producto, límites y licencia](#estado-del-producto-límites-y-licencia)

## Capacidades y vistas por rol

La interfaz contiene **9 vistas comerciales** y **1 vista condicional, Plataforma**: 9 vistas para perfiles comerciales y 10 cuando accede `platform_admin`. La autorización se valida en servidor; ocultar una vista no sustituye controles API/DB.

| Vista | Capacidades | Acceso |
|---|---|---|
| Resumen | Indicadores y estado/fecha BCV | Perfiles comerciales autorizados |
| Productos | Catálogo, precios USD/VES, importador CSV y escáner | Según permisos de catálogo |
| Inventario | Existencias, Kardex, recepciones y conteos | Según rol y sucursal |
| Consultar precio | Búsqueda rápida, disponibilidad y escáner | Perfiles comerciales autorizados |
| Caja y turnos | Apertura, operación y cierre del turno propio | Owner, admin y cashier |
| Ventas | POS, borrador persistente, calculadora de vuelto, checkout e impresión de FISC-01 | Owner, admin y cashier con turno abierto |
| Estructura | Sucursales, almacenes, cajas y asignaciones | Owner |
| Gestión cambiaria | Estado BCV, delegaciones y panel de contingencia | Owner y administradores autorizados; contingencia bloqueada por AC-6 |
| Reportes | Cierres, ventas, inventario y CSV | Según permisos |
| Plataforma | Provisión y suspensión de organizaciones | Solo `platform_admin`; vista condicional |

La PWA es instalable y conserva únicamente el shell estático. `/api/*` y `/auth/*` son Network-Only. No existe POS offline; ventas y autenticación requieren conexión.

## Tecnologías

| Componente | Versión |
|---|---|
| Node.js / pnpm | `24.22.2` / `10.34.9` |
| TypeScript / React | `^5.9.3` / `^19.1.1` |
| Vite / Vitest | `^8.3.8` / `^5.1.1` |
| Hono | `^4.13.20` (Cloudflare Workers) |
| Neon driver | `@neondatabase/serverless ^1.2.1` |
| Motor monetario | `@micro-app/money` con `bigint` |
| Dependencias fijadas | `ws@8.23.1` (`ws >=8.23.0`); `undici 7.30.1` |
| Base de datos | Neon PostgreSQL 18 |

## Arquitectura del monorepo

```text
Navegador React/Vite
   | same-origin /api/*
Cloudflare Pages + Functions
   | functions/api/[[path]].ts (proxy Service Binding)
Cloudflare Worker API (Hono)
   | @neondatabase/serverless
Neon PostgreSQL 18 (migraciones 0001–0034)

GitHub Actions .github/workflows/bcv-sync.yml -> sincronización BCV oficial
packages/money -> BigInt compartido entre Web y API
```

| Ruta | Responsabilidad |
|---|---|
| `apps/web/` | SPA React: nueve vistas comerciales, Plataforma condicional, PWA, POS, reportes e impresión FISC-01. |
| `functions/api/[[path]].ts` | Proxy same-origin de Pages Functions hacia la API. |
| `apps/api/` | API Hono sobre Cloudflare Workers y migraciones SQL. |
| `packages/money/` | `@micro-app/money`, aritmética decimal exacta con `bigint`. |
| `scripts/` | Migraciones, auditoría de roles, backup/restore y validadores. |
| `docs/` | Manuales, runbooks, arquitectura, seguridad y especificaciones. |
| `odd/` | Organic Driven Development: tareas, evidencia y trazabilidad. |

## Garantías de ingeniería, datos y seguridad

- Dinero exacto: `bigint` en TypeScript y `NUMERIC` en PostgreSQL; no usar punto flotante binario para importes.
- Inventario auditable: ledger append-only; los saldos son proyecciones.
- BCV fail-closed: checkout requiere tasa oficial aplicable y validada. La sincronización oficial corre exclusivamente en `.github/workflows/bcv-sync.yml`; `BCV_SYNC_ENABLED=false` mantiene pausado el Worker Cloudflare.
- Contingencia manual bloqueada: `AC-6 OPEN` y `FX_CONTINGENCY_ENABLED=false`.
- Aislamiento: validación server-side de tenant, sucursal, rol y permiso; roles PostgreSQL separados.
- PWA segura: solo shell estático cacheado; API y autenticación requieren red.
- Neon `main`: migraciones `0001–0034` aplicadas; `neon-main-migrations.yml` Run #21 informa 34 applied / 0 pending y assertions `0019–0034`.
- Presupuesto operativo: $0; no activar planes, add-ons ni servicios de pago.

## Instalación y desarrollo local

Requisitos: Node.js `24.22.2`, pnpm `10.34.9`, Git y PostgreSQL 18 desechable para pruebas SQL.

```bash
corepack enable
pnpm install --frozen-lockfile
```

Configura `apps/web/.env.local` a partir de `apps/web/.env.example` y `apps/api/.dev.vars` con variables locales no versionadas.

```bash
pnpm dev:web
pnpm dev:api
pnpm build
pnpm test
```

**Nunca apuntes el entorno local, los tests ni un runner de migraciones a Neon `main` o a datos reales.** Consulta [Desarrollo local](docs/LOCAL_DEVELOPMENT.md).

## CI/CD, seguridad y recuperación

| Workflow | Propósito |
|---|---|
| [CI](.github/workflows/ci.yml) y [Playwright E2E](.github/workflows/playwright-e2e.yml) | Build, typecheck, pruebas unitarias e integración E2E. |
| [Semgrep](.github/workflows/semgrep.yml) y [Security scan](.github/workflows/security-scan.yml) | Análisis estático y escaneo de seguridad. |
| [Dependency review](.github/workflows/dependency-review.yml) y [Secret history scan](.github/workflows/secret-history-scan.yml) | Revisión de dependencias y detección de secretos. |
| [Neon main migrations](.github/workflows/neon-main-migrations.yml) | Validación/aplicación controlada de migraciones. |
| [Backup](.github/workflows/backup.yml), [Restore real](.github/workflows/backup-real-restore.yml) y [Restore smoke](.github/workflows/backup-restore-smoke.yml) | Respaldo cifrado y recuperación aislada. |
| [BCV sync](.github/workflows/bcv-sync.yml) | Sincronización oficial BCV desde GitHub Actions. |

Runbooks: [Backup y recuperación](docs/BACKUP_AND_RECOVERY.md), [Disaster Recovery](docs/DISASTER_RECOVERY_RUNBOOK.md), [Auditoría Neon least privilege](docs/NEON_LEAST_PRIVILEGE_AUDIT_RUNBOOK.md) y [Readiness](docs/PRODUCTION_READINESS.md). Revisar siempre el SHA y run concretos; un workflow configurado no demuestra que haya pasado.

## Documentación y gobernanza

- **Producto y operación:** [Plan](docs/PROJECT_PLAN.md), [Readiness](docs/PRODUCTION_READINESS.md), [Capacidad](docs/CAPACITY_AND_LIMITS.md), [Registro de recursos](docs/RESOURCE_REGISTRY.md).
- **Arquitectura y API:** [Arquitectura SaaS](docs/SAAS_ARCHITECTURE_DECISIONS.md), [Evolución](docs/ARCHITECTURE_EVOLUTION_PLAN.md), [API](docs/API_INTEGRATION.md), [Esquema](docs/DATABASE_SCHEMA.md), [Revisión de esquema](docs/SCHEMA_REVIEW.md).
- **Seguridad y cumplimiento:** [Seguridad](docs/SECURITY_ROADMAP.md), [Checklist release](docs/PUBLIC_RELEASE_SECURITY_CHECKLIST.md), [Cumplimiento](docs/COMPLIANCE_REQUIREMENTS.md).
- **Uso y desarrollo:** [Manual](docs/USER_MANUAL.md), [Desarrollo local](docs/LOCAL_DEVELOPMENT.md).
- **Especificaciones:** [Matriz de roles](docs/sdd/role-permission-decision-matrix.md), [Checkout](docs/sdd/SALES_CHECKOUT_MODEL.md), [Motor monetario](docs/sdd/MONETARY_ENGINE.md), [ADRs](docs/decisions/).
- **Gobernanza:** el repositorio aplica ODD; las normas y políticas permanecen en sus documentos de gobernanza dedicados.

## Estado del producto, límites y licencia

`PRODUCTION: READY` se limita a operación interna bajo `FISC-01`; Issue #53 está CLOSED. FISC-01 no es factura fiscal SENIAT. AC-6 OPEN mantiene `FX_CONTINGENCY_ENABLED=false`; el Worker BCV permanece deshabilitado (`BCV_SYNC_ENABLED=false`) y la sincronización oficial corre en GitHub Actions. El backlog v1.2 incluye devoluciones/reversos, transferencias inter-sucursal, compras/proveedores, accesibilidad formal con lector de pantalla, fixture raw BCV y calendario oficial SUDEBAN.

El repositorio es público y **no contiene un archivo `LICENSE` en la raíz**. No inferir ni anunciar MIT u otra licencia no publicada. Presupuesto operativo: **$0**.
