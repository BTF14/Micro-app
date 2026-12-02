# Micro app

Sistema POS e inventario multi-sucursal para comercios: ventas y caja trazables, inventario respaldado por un ledger inmutable y liquidación USD/VES con tasa oficial BCV.

Una plataforma web instalable, con controles de acceso por rol, operaciones monetarias exactas y arquitectura diseñada para mantener la integridad de los datos entre sucursales.

[![CI](https://github.com/BTF14/Micro-app/actions/workflows/ci.yml/badge.svg)](https://github.com/BTF14/Micro-app/actions/workflows/ci.yml)
[![Playwright E2E](https://github.com/BTF14/Micro-app/actions/workflows/playwright-e2e.yml/badge.svg)](https://github.com/BTF14/Micro-app/actions/workflows/playwright-e2e.yml)
[![Semgrep](https://github.com/BTF14/Micro-app/actions/workflows/semgrep.yml/badge.svg)](https://github.com/BTF14/Micro-app/actions/workflows/semgrep.yml)
[![Security scan](https://github.com/BTF14/Micro-app/actions/workflows/security-scan.yml/badge.svg)](https://github.com/BTF14/Micro-app/actions/workflows/security-scan.yml)

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6)
![React](https://img.shields.io/badge/React-19-149ECA)
![Hono](https://img.shields.io/badge/Hono-Workers-E36002)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1)

## Descripción ejecutiva

Micro app centraliza el punto de venta, el control de caja, el catálogo y el inventario de organizaciones con múltiples sucursales. Registra los movimientos de existencias en un ledger auditable y conserva importes exactos, referencias de tasa y datos de operación para facilitar la trazabilidad.

**Aplicación:** [micro-app-63i.pages.dev](https://micro-app-63i.pages.dev).

> **Alcance de FISC-01:** es un comprobante de control interno operativo. No es una factura fiscal, no la sustituye ni está autorizado como documento fiscal SENIAT. El comercio debe cumplir por separado sus obligaciones de facturación fiscal.

## Tabla de contenidos

- [Capacidades y acceso por rol](#capacidades-y-acceso-por-rol)
- [PWA e instalación](#pwa-e-instalación)
- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura del monorepo](#arquitectura-del-monorepo)
- [Ingeniería, seguridad y confiabilidad](#ingeniería-seguridad-y-confiabilidad)
- [Desarrollo local](#desarrollo-local)
- [CI/CD y validación](#cicd-y-validación)
- [Documentación](#documentación)
- [Licencia y propiedad intelectual](#licencia-y-propiedad-intelectual)

## Capacidades y acceso por rol

La aplicación presenta nueve vistas comerciales. La décima vista, **Plataforma**, aparece únicamente para cuentas con el rol separado `platform_admin`. Los permisos efectivos se validan en servidor; ocultar una opción en la interfaz no reemplaza la autorización de API ni los controles de base de datos.

| Vista | Función principal | Acceso comercial |
|---|---|---|
| **Resumen** | Indicadores del negocio y estado/fecha de la tasa BCV | Owner, admin, inventory y cashier |
| **Productos** | Catálogo, precios USD/VES, búsqueda, importación CSV y escáner | Lectura: todos los roles comerciales. Crear, editar e importar: owner y admin |
| **Inventario** | Existencias, Kardex, recepciones y conteos por sucursal/almacén | Owner, admin e inventory operan; cashier dispone de consulta |
| **Consultar precio** | Búsqueda rápida, disponibilidad y lectura de códigos | Todos los roles comerciales |
| **Caja y turnos** | Apertura, operación y cierre de turnos | Owner, admin y cashier; sujeto a asignación |
| **Ventas** | POS, carrito, borrador recuperable, checkout e impresión FISC-01 | Owner, admin y cashier con turno abierto |
| **Estructura** | Sucursales, almacenes, cajas y asignaciones | Owner |
| **Gestión cambiaria** | Estado BCV, delegaciones y controles de gestión cambiaria | Owner y admin con permisos; la contingencia manual permanece sujeta a autorización independiente |
| **Reportes** | Cierres, ventas, inventario y exportación CSV | Según rol y alcance: owner/admin, inventory para inventario y cashier para sus operaciones |
| **Plataforma** | Provisión y suspensión de organizaciones | Exclusivamente `platform_admin`; vista condicional, separada de los roles comerciales |

Los roles comerciales son `owner`, `admin`, `inventory` y `cashier`. La pertenencia a una organización y las asignaciones de sucursal limitan el alcance de cada operación.

## PWA e instalación

Micro app puede instalarse como aplicación web progresiva (PWA) en navegadores compatibles. El service worker conserva únicamente los recursos estáticos de la interfaz para facilitar su apertura.

**La PWA no ofrece operación transaccional offline.** Las rutas de API y autenticación son Network-Only: iniciar sesión, consultar datos, validar tasas, registrar ventas y actualizar inventario requieren conexión con el servidor. El shell visible sin conexión no significa que las operaciones estén disponibles.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Interfaz | React 19, TypeScript 5.9 y Vite 8 |
| API | Hono sobre Cloudflare Workers |
| Hosting web y enrutamiento | Cloudflare Pages Functions, proxy same-origin |
| Persistencia | Neon PostgreSQL 18 |
| Acceso SQL | `@neondatabase/serverless`, consultas parametrizadas y transacciones explícitas |
| Dominio monetario | `@micro-app/money`, aritmética exacta con `bigint` |
| Pruebas | Vitest, Playwright y pruebas de integración con PostgreSQL |
| Automatización | GitHub Actions |

## Arquitectura del monorepo

```text
Navegador
  React 19 + TypeScript + Vite 8
          |
          | solicitudes same-origin (/api/* y /auth/*)
          v
Cloudflare Pages Functions
  proxy same-origin / Service Binding
          |
          v
Cloudflare Worker API
  Hono + TypeScript
          |
          | SQL parametrizado / transacciones
          v
Neon PostgreSQL 18

packages/money
  @micro-app/money — aritmética BigInt compartida por Web y API

GitHub Actions
  CI, Playwright E2E, análisis estático y controles de seguridad
```

| Directorio | Responsabilidad |
|---|---|
| `apps/web/` | SPA React, vistas comerciales, PWA, POS, reportes e impresión FISC-01 |
| `functions/api/` | Proxy same-origin de Pages Functions hacia la API |
| `apps/api/` | API Hono para Cloudflare Workers, lógica de negocio y migraciones SQL |
| `packages/money/` | Librería compartida de aritmética monetaria exacta con `bigint` |
| `scripts/` | Herramientas de migración, validación y operaciones de respaldo/recuperación |
| `docs/` | Arquitectura, desarrollo, seguridad, operación, especificaciones y documentación legal |
| `odd/` | Registros de trabajo y trazabilidad de ingeniería |

## Ingeniería, seguridad y confiabilidad

- **Aritmética exacta:** importes representados con `bigint` en TypeScript y `NUMERIC` en PostgreSQL. No se utiliza punto flotante binario para cálculos monetarios.
- **Ledger de inventario:** movimientos append-only; los saldos son proyecciones y no sustituyen el historial de movimientos.
- **Concurrencia e idempotencia:** locks determinísticos para operaciones de inventario/checkout y claves de idempotencia para evitar duplicación de operaciones.
- **Tasa BCV fail-closed:** las operaciones que requieren conversión dependen de una tasa oficial aplicable y validada. La indisponibilidad o invalidez de la tasa no se sustituye silenciosamente por una tasa no verificada.
- **Mínimo privilegio:** roles PostgreSQL separados para migración, ejecución, sincronización BCV y respaldo, con comprobaciones automatizadas de permisos.
- **Aislamiento de previews:** los entornos de preview sin conexión operativa con la API responden `503` fail-closed; no deben acceder a datos operativos.
- **Backups y recuperación:** flujos automatizados de respaldo cifrado y restauración aislada, con procedimientos documentados. La ejecución de un workflow no equivale por sí sola a una medición formal de RPO/RTO.
- **PWA segura:** el service worker no intercepta API ni autenticación; la interfaz estática no se trata como fuente de verdad para caja, ventas o inventario.

## Desarrollo local

### Requisitos

- Node.js `24.22.2` (versión fijada en `.node-version`; rango `>=24.22.2 <25`).
- pnpm `10.34.9` (declarado en `packageManager`).
- Git.
- PostgreSQL 18 local y desechable para las pruebas de integración SQL y migraciones.

### Instalación

Desde la raíz del repositorio:

```bash
corepack enable
pnpm install --frozen-lockfile
```

Configura `apps/web/.env.local` tomando como referencia `apps/web/.env.example` y crea `apps/api/.dev.vars` para los secretos locales de Wrangler según las variables descritas en [Desarrollo local](docs/LOCAL_DEVELOPMENT.md). No versiones `.env.local` ni `.dev.vars`. Usa exclusivamente una base local/desechable para pruebas.

### Comandos

```bash
pnpm dev:web
pnpm dev:api
pnpm build
pnpm test
```

- `pnpm dev:web`: inicia Vite para la interfaz.
- `pnpm dev:api`: inicia el Worker API local.
- `pnpm build`: compila la interfaz, ejecuta post-build y verifica tipos de API.
- `pnpm test`: ejecuta las suites Vitest de Web/API y el typecheck de API.

**No apuntes el entorno local, los tests ni un runner de migraciones a producción o a datos reales.** Consulta [Desarrollo local](docs/LOCAL_DEVELOPMENT.md).

## CI/CD y validación

Los workflows se ejecutan en GitHub Actions. El estado debe comprobarse para el SHA exacto que se pretende integrar; un badge o una ejecución histórica no certifican un commit posterior.

| Workflow | Cobertura |
|---|---|
| [CI](.github/workflows/ci.yml) | Build, typecheck, pruebas unitarias e integración configurada |
| [Playwright E2E](.github/workflows/playwright-e2e.yml) | Flujos end-to-end en navegador |
| [Semgrep](.github/workflows/semgrep.yml) | Análisis estático de seguridad |
| [Security scan](.github/workflows/security-scan.yml) | Escaneo automatizado de seguridad |
| [Frontend bundle verification](.github/workflows/frontend-bundle-verification.yml) | Comprobaciones del bundle frontend publicado |
| [Dependency review](.github/workflows/dependency-review.yml) | Revisión de dependencias en cambios |
| [Secret history scan](.github/workflows/secret-history-scan.yml) | Detección de secretos en el historial |
| [Backup y recuperación](.github/workflows/backup.yml) · [Restore real](.github/workflows/backup-real-restore.yml) · [Restore smoke](.github/workflows/backup-restore-smoke.yml) | Respaldo cifrado y pruebas de restauración |

La suite frontend incluye `apps/web/src/pwa.test.ts`, que comprueba el manifiesto, los recursos PWA, los encabezados de seguridad y el comportamiento del service worker. Se ejecuta mediante las pruebas Vitest de Web invocadas por CI.

## Documentación

El índice maestro está en **[docs/README.md](docs/README.md)**. Allí se organizan los documentos de producto, arquitectura, seguridad, desarrollo, operación, especificaciones y términos legales.

## Licencia y propiedad intelectual

Consulta [LICENSE](./LICENSE) y el [borrador de acuerdo B2B para clientes](docs/legal/EULA_CLIENTE.md).

Micro app es software propietario de **BTF14**, distribuido bajo un modelo *source-available*, no open source. La publicación del repositorio no concede permisos de copia, modificación, redistribución, despliegue ni explotación comercial. **Todos los derechos reservados.** Cualquier autorización requiere un acuerdo escrito y firmado por el titular.
