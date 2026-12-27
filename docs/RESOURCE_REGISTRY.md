# Registro de recursos — estado vigente 2026-12-21

**Corte:** `main` = `f31013899c46832e8784d76db5fc221f7e638bf5`; 15/15 check-runs completed/success y 9/9 workflow runs completed/success. PR #452–#457 integradas. Única PR abierta #450. Presupuesto USD $0.

## Controles vigentes
- Producción READY solo para operación interna FISC-01; no factura SENIAT. SENIAT/terceros BLOCKED / NOT READY.
- Issue #53 CLOSED (`completed`); AC-6 aprobado solo para FISC-01.
- FX: se conserva `FX_CONTINGENCY_ENABLED="true"` según confirmación del propietario; secretos PIN confirmados activos. No releer ni modificar secretos.
- BCV Worker: `BCV_SYNC_ENABLED="false"` en `micro-app-bcv-sync`; sync oficial por GitHub Actions.
- Neon PostgreSQL 18 main: `0001–0036`, Run #25, 36 applied / 0 pending; sin migraciones posteriores.

## Workflows y evidencia operativa
| Recurso | Evidencia en vivo | Resultado |
|---|---|---|
| `bcv-sync.yml` | #96 schedule, 2026-12-20 16:11:01Z, SHA `1cb79f3d6847b72c55ccdb3f3bc7cd3ee06d4afb` | completed / success |
| `backup.yml` | #67 schedule, 2026-12-20 12:56:33Z, SHA `1cb79f3d6847b72c55ccdb3f3bc7cd3ee06d4afb` | completed / success |
| `backup-real-restore.yml` | #9 workflow_dispatch, 2026-12-14 16:30:06Z, SHA `1c4bcd5f68e1f83afe836e6afacddb3479f29137` | completed / success |
| `neon-main-migrations.yml` | #25 workflow_dispatch, 2026-12-14 13:19:54Z, SHA `667845a192b1f6485fde533624c77d9c5f3317bd` | completed / success; 36 applied / 0 pending |
| Main checks | `f31013899c46832e8784d76db5fc221f7e638bf5` | 15/15 completed / success |
| Main workflow runs | `f31013899c46832e8784d76db5fc221f7e638bf5` | 9/9 completed / success |

## Integraciones recientes
| PR | HEAD final | Merge SHA | Checks HEAD |
|---|---|---|---:|
| #452 | `c97f6a31063b6da4c2ed3e94c3cde9e88b97410f` | `b646d0d5452de97dceb939b8ac37a0f7cd8707c1` | 15/15 |
| #453 | `57163edbc55275286ab28ad61960dfcf6fa18943` | `a76d931697abc12954f60375b27763fc2f3e200d` | 17/17 |
| #454 | `c8196aebc7e6a67d64be2c7a8398b4ca32f60994` | `1cb79f3d6847b72c55ccdb3f3bc7cd3ee06d4afb` | 17/17 |
| #456 | `7556462df69507b6247a8483f4091e65f162a245` | `a55279b22af977612055ffde169124c3e482aa82` | 15/15 |
| #455 | `c75f18542fa80758984606db725610363b9c6e33` | `89342d75b7849db5f25cfcdcc0c21ae51a49f72c` | 17/17 |
| #457 | `7e79d9e5e8d6f941e9826f6613f4f61546e7bec7` | `f31013899c46832e8784d76db5fc221f7e638bf5` | 17/17 |

## Única PR abierta
- #450: Dependabot devDeps; HEAD `6f2160d3a129c6fba3bb84d1b7b8e0d6b32ac5ad`; base `1c4bcd5f68e1f83afe836e6afacddb3479f29137`. Revisar, actualizar y validar antes de integrar.

## Capacidades versionadas
- API Hono / Workers, Pages Functions same-origin, PostgreSQL 18.
- FX branch-scoped; inventario por sucursal/almacén e import CSV transaccional; reportes de inventario; export CSV keyset del catálogo.
- Snapshot HMAC-SHA256 para conteos físicos CSV, token base64url canónico y rechazo de snapshots obsoletos.
- Validaciones positivas de precio, checkout, inventario y FX; paginación keyset de búsqueda reciente corregida.
- Índices 0036 en `public.products`: SKU normalizado, nombre normalizado + id, creación DESC + id DESC; elimina `products_org_name_lower_idx`.
- Backups cifrados en repositorio privado con verificación SHA-256 remota.

## Siguientes controles
1. Vigilar BCV/backups y ACK de alertas sobre main vigente.
2. Ensayo restore efímero con smoke API/UI y RTO aproximado; no tocar Neon main.
3. Revisar/actualizar #450.
4. Priorizar backlog menor y backlog v1.2 en workstreams separados, presupuesto $0. RPO/RTO integrales siguen sin medir.

---
---

## Snapshots históricos supersedidos

Los registros siguientes se conservan como trazabilidad histórica; sus estados y SHAs no son el corte operativo vigente.




| Recurso | Licencia / versión | Alcance permitido | Exclusiones y controles | Momento |
|---|---|---|---|---|
| [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | 1.0.1; código Apache-2.0, guías CC-BY 4.0 | React + Vite + CSS estándar; Baseline Widely Available, tablas móviles, formularios, accesibilidad y patrones web directamente aplicables. | Fijar versión/commit; desactivar telemetría con DISABLE_TELEMETRY=1; no ejecutar legacy-scan masivo; excluir extensions, WebMCP, WASM, built-in AI, custom elements, Tailwind y SSR. No convertirlo en dependencia del runtime. | Adoptar selectivamente para Carril A; catalogado en Paso 1. |
| [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | MIT | Web/client/auth/cloud/data/DoS/supply-chain; adaptar controles a Workers/Hono/React/Postgres. | Excluir binario, IPC y LLM fuera de stack. Guidance mode por defecto desde B1/Hardening. Auditoría formal pre-prod con aislamiento, permisos mínimos, datos sintéticos y sin red externa según el procedimiento upstream. Validadores de artefactos no certifican seguridad. | Catalogar ahora; usar en revisiones pertinentes desde B1/Hardening y auditoría integral pre-prod. |
| FastMCP | — | No adoptar. | Introduce superficie/servicio no necesario para stack actual. | Descartado por ahora. |
| 500-AI-Agents-Projects | — | No adoptar. | Demos genéricos, dependencias/modelos y patrones CrewAI no justificados por stack ni presupuesto $0. | Descartado por ahora. |

### Agentes propios especializados (estado actualizado 2026-11-20)

- **inventory-accounting-review — CREADO / VERSIONADO e integrado por PR #388 (MERGED); actualizado para B1 en PR #390 (OPEN / Draft):** perfil .github/agents/inventory-accounting-review.agent.md y skill .agents/skills/micro-app-inventory-accounting-review/SKILL.md. Alcance: Kardex append-only ↔ balances; NUMERIC(14,3)/(14,4)/(16,2)/(18,8), sin float; snapshots históricos; líneas/subtotal/total/pagos/cierre de turno; conteos/recepciones; quantity_mode integer/fractional; snapshots unit/mode de sale_items; aislamiento tenant/sucursal; invariantes independientes y mutaciones selectivas detectables en dinero/stock/scope. Harness Python + PostgreSQL temporal y CI $0. No sustituye backend-data-review ni security-review. La revisión/implementación de 0028+ está autorizada solo por ODD explícita y rama dedicada; PR #390 sigue Draft, sin merge/auto-merge.
- **ve-fx-compliance-review**: crear al abordar AC-6. Especialidad: fuentes primarias BCV/SENIAT/SUDEBAN y normas IVA, Convenio Cambiario, Precios Justos/SUNDDE e IGTF; distinguir norma vigente, publicada-no-vigente e interpretación; registrar fecha, fuente, conclusión y limitación. Incluir Providencia SNAT/2026/00093 y entrada en vigor prevista abril 2027. Nunca emitir dictamen de contador/abogado ni declarar cumplimiento certificado.

### Decisión BCV 0027 — 2026-11-17

El propietario aprobó abandonar la idea de calendario SUDEBAN anual manual y preparar spec aditiva 0027: tasa válida de hoy con prioridad absoluta; sábado/domingo permiten la menor fecha efectiva BCV futura dentro de 5 días con sync sano; lunes-viernes sin tasa de hoy solo permiten fecha futura si sync exitoso del propio día Caracas; de otro modo 409 BCV_RATE_NOT_CURRENT. Mantener separados operation_date y effective_date, snapshots, selector, panel/latest, recuperación 0026 y guards SQL. No implementar en esta PR. Ver ADR docs/decisions/ADR-20261117-bcv-nonbusiness-day-effective-date.md.

---

> **Checkpoint 2026-11-08 UTC:** PR #280 y PR #281 están integradas. Último main verificado antes de este checkpoint: `e6f0c6021d82cfffce12f4c1d5283f657dc74c64` (merge SHA PR #281); consultar GitHub para la punta viva. PR #281 post-merge: 9/9 workflows y 11/11 check-runs SUCCESS. Neon rehearsal #42507066215 verificó 0001–0019 únicamente en `microapp_rehearsal`; Neon main no fue modificado. **Producción continúa NOT READY.** Estado operativo: [CURRENT_STATE](CURRENT_STATE.md) y [HANDOFF](HANDOFF_NEXT_CHAT.md).

# Registro de herramientas, repositorios y fuentes de Micro app

Actualizado: 2026-11-14. Estado de Neon contrastado con run #42507066215; los recursos y planes gratuitos deben seguir revalidándose en vivo. Este registro no sustituye la verificación en vivo: planes gratuitos, documentación y estado de repositorios cambian. Añadir cada fuente consultada con fecha, uso, conclusión y limitaciones. No registrar secretos ni URLs que contengan credenciales.

## Herramientas y servicios del proyecto

| Herramienta/servicio | Uso previsto | Documentación oficial | Control/precaución |
|---|---|---|---|
| GitHub repository/actions | Código, PR, revisión, CI, escaneo y continuidad persistente. | https://docs.github.com/en/actions · https://docs.github.com/en/rest | Verificar SHA y workflow; no asumir que queued significa success. |
| pnpm 10 / workspace | Gestor de paquetes para `apps/*`. | https://pnpm.io/ | `pnpm-lock.yaml` está versionado; CI debe usar instalación congelada. |
| React + Vite + TypeScript | Frontend web responsive. | https://react.dev/ · https://vite.dev/ · https://www.typescriptlang.org/docs/ | Validar formularios y errores; la UI nunca es frontera de autorización. |
| Cloudflare Pages | Hosting estático objetivo para frontend. | https://pages.cloudflare.com/ | Repositorio público; reconfirmar límites/condiciones y no desplegar producción sin aceptación. |
| Cloudflare Workers + Hono | API separada con estándares web. | https://developers.cloudflare.com/workers/ · https://hono.dev/ | No asumir compatibilidad de middleware diseñado para Express. |
| Neon PostgreSQL | Base de datos dedicada `micro-app-db`, plan Free según estado previo documentado. | https://neon.com/docs · https://neon.com/pricing | `main` es sensible a producción, no permanentemente de solo lectura: cambios solo tras superar el gate de `docs/CONSTITUTION.md`, con destino verificado, prueba aislada y recuperación comprobada. PostgreSQL efímero es la primera línea de pruebas; Neon branch solo cuando añada validación adicional no cubierta por CI, con datos sintéticos, expiración y limpieza. No guardar cadenas de conexión. |
| @neondatabase/serverless + SQL migrations | Driver PostgreSQL serverless y migraciones SQL versionadas en Git. | https://github.com/neondatabase/serverless · https://neon.com/docs | SQL parametrizado; validar migraciones y constraints en PostgreSQL temporal. |
| Vitest | Pruebas unitarias e integración. | https://vitest.dev/ | Registrar comando y resultado. |
| Playwright | Pruebas E2E escritorio/móvil. | https://playwright.dev/docs/intro | Ejecutar contra entorno local/preview aislado. |
| Trivy | Escaneo de dependencias, configuración y secretos en CI. | https://github.com/aquasecurity/trivy | Workflow actual es baseline no bloqueante; un resultado verde no significa ausencia de vulnerabilidades. |
| GitHub CodeQL | Alternativa de análisis estático. | https://github.com/github/codeql | Evaluar cobertura, permisos y cuota antes de activarlo. |
| Semgrep | Reglas estáticas de seguridad. | https://github.com/semgrep/semgrep · https://github.com/semgrep/semgrep-rules | Comparar cobertura/falsos positivos con CodeQL antes de duplicar escaneos. |
| OWASP ZAP | DAST contra staging aislado. | https://github.com/zaproxy/zaproxy | No hacer escaneo activo sobre producción ni sistemas ajenos. |

## Configuración de build frontend/API

- `VITE_API_BASE_URL` es una variable pública de build de Vite que define la URL base de la API. No pertenece a ningún proveedor de hosting.
- En este repositorio, `apps/web/.env.production` fija `VITE_API_BASE_URL=/api` para tráfico same-origin a través de `functions/api/[[path]].ts` y el Service Binding `API` (solo producción). `apps/web/.env.example` conserva `http://localhost:8787` para desarrollo local.
- No colocar secretos en variables `VITE_*`: Vite las incorpora al bundle del navegador. El frontend no debe llamar directamente al origen `workers.dev`.

## Repositorios de inspiración POS

Solo inspiración funcional/arquitectónica; no copiar código ni asumir que licencias, seguridad o mantenimiento están aprobados. El inventario ampliado está en [INSPIRATION.md](INSPIRATION.md).

- OSPOS: https://github.com/opensourcepos/opensourcepos
- NexoPOS: https://github.com/Blair2004/NexoPOS
- Lakasir: https://github.com/lakasir/lakasir
- POSNext: https://github.com/PointOfSale/PointOfSale

## Repositorios y fuentes de seguridad

| Recurso | URL | Aplicación en Micro app |
|---|---|---|
| OWASP Cheat Sheet Series | https://github.com/OWASP/CheatSheetSeries | Guías prácticas de auth, sesiones, validación, logging y secretos. |
| OWASP ASVS | https://github.com/OWASP/ASVS | Catálogo de requisitos de verificación por riesgo. |
| OWASP API Security | https://github.com/OWASP/API-Security | Riesgos API, BOLA/IDOR, autenticación y autorización. |
| GitHub CodeQL | https://github.com/github/codeql | Análisis estático de código. |
| Semgrep | https://github.com/semgrep/semgrep | Motor de análisis estático. |
| Semgrep rules | https://github.com/semgrep/semgrep-rules | Reglas reutilizables; evaluar calidad y compatibilidad. |
| Trivy | https://github.com/aquasecurity/trivy | Dependencias, misconfiguración y detección de secretos. |
| OWASP ZAP | https://github.com/zaproxy/zaproxy | Pruebas dinámicas en staging autorizado. |
| OWASP Juice Shop | https://github.com/juice-shop/juice-shop | Blanco de entrenamiento aislado, no integrar código vulnerable. |
| Apache Casbin Node | https://github.com/apache/casbin-node-casbin | Solo reevaluar si las políticas crecen; verificar Workers y coste antes de adoptar. |
| express-rate-limit | https://github.com/express-rate-limit/express-rate-limit | Referencia conceptual solamente; no instalar directamente en Hono/Workers. |

## Fuentes oficiales para decisiones de arquitectura/coste

- Cloudflare Workers pricing: https://developers.cloudflare.com/workers/platform/pricing/
- Cloudflare Pages: https://pages.cloudflare.com/
- Neon pricing: https://neon.com/pricing
- Neon serverless driver / transactions: https://github.com/neondatabase/serverless#sessions-transactions-and-node-postgres-compatibility
- Cloudflare Workers + Neon: https://developers.cloudflare.com/workers/databases/third-party-integrations/neon/

## Registro de consulta

| Fecha | Fuente | Motivo | Resultado/estado |
|---|---|---|---|
| 2026-10-17 | Repositorios POS y recursos OWASP enumerados arriba | Definir inspiración y plan inicial de seguridad. | Documentados en `INSPIRATION.md` y `SECURITY_PLAN_2026.md`; la actividad y el estado actual requieren nueva consulta antes de adoptar. |
| 2026-10-18 | GitHub API: ramas, commits, contenido de docs y Actions del repositorio Micro-app | Corregir la continuidad obsoleta y comprobar el SHA actual. | `main` = `8574bef7c5bc38cb85e55007816b6efc8b54a826`; CI, migración y seguridad reportan success para ese SHA. |
| 2026-10-18 | `.github/workflows/ci.yml` en main | Verificar lockfile y pruebas reales declaradas. | Usa `pnpm install --frozen-lockfile`, build, unit tests y test de integración de auth con PostgreSQL efímero. |


## Gentleman-Programming y pruebas E2E — revisión documental 2026-10-18

Se inspeccionaron los README públicos actuales; el detalle, límites y decisiones está en [GENTLEMAN_PROGRAMMING_EVALUATION.md](GENTLEMAN_PROGRAMMING_EVALUATION.md).

| Recurso | URL | Conclusión verificable |
|---|---|---|
| Gentle-AI | https://github.com/Gentleman-Programming/gentle-ai | README lo presenta como entorno determinista de ingeniería para agentes con flujos/memoria/evidencia. Solo evaluado documentalmente; no instalado. |
| Engram | https://github.com/Gentleman-Programming/engram | README lo presenta como memoria persistente para agentes de programación. Candidato a prueba aislada; no conectado a este chat/repo. |
| Gentleman Guardian Angel | https://github.com/Gentleman-Programming/gentleman-guardian-angel | README describe revisión de cambios por IA y hook Git. No instalado; probar en entorno temporal antes de habilitar hooks. |
| Gentle Shell | https://github.com/Gentleman-Programming/gentle-shell | README describe un workspace de agente centrado en Pi. Referencia de diseño; compatibilidad/coste no aprobados. |
| Playwright | https://github.com/microsoft/playwright · https://playwright.dev/docs/intro | Framework E2E para navegadores; recomendado al llegar a pruebas de UI. No afirmar integrado hasta verificar package/config/tests. |

**Límite de evidencia:** leer un README no equivale a auditar el repositorio, verificar licencia/dependencias/release ni ejecutar el software. Ninguna herramienta de esta tabla debe considerarse instalada o activa sin una prueba registrada.


## Gentleman-Programming — estado de implementación (2026-10-18)

- Se añadió el archivo de configuración `.gga` al repositorio para usar Ollama local (`ollama:qwen2.5-coder`) y las reglas de `AGENTS.md`; no se instaló GGA ni Ollama, no se ejecutó una revisión y no se habilitó el hook.
- Se añadió `docs/GENTLEMAN_IMPLEMENTATION.md` con el procedimiento de instalación/verificación local para GGA, Engram y Gentle-AI, límites de coste y orden de adopción.
- Engram y Gentle-AI siguen sin instalarse ni conectarse a esta conversación. Para continuar, verificar las guías oficiales enlazadas en el documento y registrar versiones/comandos/resultados observados.
- Commit de configuración: `ae0c189487b37d910184b0b5cfa058ddbb6919d4`.


## Implementación adicional de herramientas investigadas — 2026-10-18

| Recurso | Cambio real en la rama `feat/security-e2e-tooling` | Estado/límite |
|---|---|---|
| Playwright | `apps/web/playwright.config.ts`, `apps/web/e2e/auth.spec.ts` y `.github/workflows/playwright-e2e.yml`; Chromium y API simulada. | Piloto de CI; Playwright E2E terminó en success para SHA `c0bab00aeaee21a4848d6efd5fcf5c5066a5b582`. Sigue pendiente fijar dependencia en `pnpm-lock.yaml`; no prueba la API real ni despliegue. |
| Semgrep | `.github/workflows/semgrep.yml`, reglas JavaScript/TypeScript y artefacto SARIF. | Workflow agregado; Semgrep terminó en success para SHA `c0bab00aeaee21a4848d6efd5fcf5c5066a5b582` y el artefacto SARIF se generó. No se sube a GitHub Code Scanning ni se bloquean merges por hallazgos aún. |
| OWASP ASVS | `docs/OWASP_ASVS_CHECKLIST.md`. | Checklist de controles con casillas sin marcar hasta contar con evidencia; no es certificación. |
| POS de referencia | `docs/POS_REFERENCE_MATRIX.md`. | Requisitos convertidos en pruebas/criterios; no se copia código ni se importan licencias/dependencias. |
| Trivy | Workflow preexistente `.github/workflows/security-scan.yml`. | Se mantiene baseline no bloqueante; un workflow verde no demuestra ausencia de vulnerabilidades. |
| OWASP ZAP / Juice Shop | Se conservan como siguiente fase DAST/laboratorio en checklist. | No se ejecuta escaneo dinámico sin un entorno local/preview autorizado; no se apunta a producción. |
| CodeQL / Casbin / express-rate-limit | Se mantienen como opciones evaluadas. | No se activan: revisar coste/permisos y compatibilidad con Hono/Workers antes de adoptarlos. |

Fuentes oficiales: https://playwright.dev/docs/intro · https://github.com/semgrep/semgrep · https://github.com/OWASP/ASVS · https://github.com/zaproxy/zaproxy · https://github.com/juice-shop/juice-shop.


## Strix — evaluación de pruebas dinámicas (2026-10-18)

| Recurso | URL | Aplicación y límites |
|---|---|---|
| Strix | https://github.com/usestrix/strix | Evaluación dinámica de seguridad de API/aplicaciones. Usar solo en laboratorio local/efímero o staging autorizado, con datos sintéticos. Requiere Docker y proveedor LLM; verificar coste $0 antes de ejecutar. No instalado ni ejecutado. |

Plan de adopción: [STRIX_INTEGRATION.md](STRIX_INTEGRATION.md). Complementa Semgrep, Trivy, Playwright y OWASP ASVS; no reemplaza revisión humana ni pruebas específicas de autorización. No usar en producción ni en sistemas ajenos. La integración en CI queda pendiente de evaluación independiente.


## Continuidad — estado de PR y Strix (2026-10-18)

| Recurso | Estado comprobado | Próximo uso |
|---|---|---|
| PR #19 — decisiones de autenticación | Fusionada en `main`, merge/HEAD `1228a43cb4bc5e1ef8aabb548b034a0af97ec253`. D1–D8 siguen siendo opciones propuestas, no política aprobada. | Leer el registro de decisiones antes de diseñar OAuth/allowlist; no inventar reglas. |
| PR #20 — adopción controlada de Strix | Fusionada previamente, merge SHA `c87361685ef1ce36e4cf6025124b09e70ffa0846`. | Usar `STRIX_INTEGRATION.md` para una futura evaluación aislada. |
| GitHub Actions en main | CI, Playwright E2E, validación de migraciones, Semgrep, Security scan y dashboard: success para SHA `1228a43cb4bc5e1ef8aabb548b034a0af97ec253`. | Verificar de nuevo el SHA exacto antes de declarar el estado actual. |
| Strix | Documentado; no instalado ni ejecutado, sin informe ni proveedor LLM conectado. | Solo cuando API y PostgreSQL efímero estén listos; laboratorio autorizado, datos sintéticos y coste $0. |

El handoff incluye el prompt copiable para continuar en un chat nuevo. La documentación no hace que otra IA recuerde automáticamente: debe leer los archivos del repositorio y verificar el estado vivo.


## Consulta viva de repositorio — 2026-10-18

| Recurso | Consulta/evidencia | Conclusión y límite |
|---|---|---|
| GitHub `main` | API `GET /repos/BTF14/Micro-app/branches/main`; SHA `1228a43cb4bc5e1ef8aabb548b034a0af97ec253`. | Confirmado en esta sesión; volver a consultar antes de operar. La rama no está protegida y no tiene checks requeridos. |
| PR #21 | [PR #21](https://github.com/BTF14/Micro-app/pull/21), head `fb9ab271cc8b1c72e92d7874672913698c59bfe7`. | Abierta/no fusionada. CI, E2E, migraciones, Semgrep, Security y dashboard success para ese SHA. Bot Codex reportó revisión fallida/hallazgos, pero sin comentario inline/review formal recuperable; no tratarlo como aprobación. |
| Auth/API+DB | `apps/api/src/auth.ts` y `apps/api/src/auth.integration.test.ts` en main. | Integración de contraseña/sesión contra PostgreSQL efímero existe en CI; no prueba Google OAuth/allowlist ni matriz completa de tenant. Registro sigue sin allowlist: P0 abierto. |
| Decisiones de identidad | `docs/sdd/auth-policy-decision-record.md`. | D1–D8 son propuestas no aprobadas; no inventar política ni configurar OAuth por suposición. |
| Strix | [Repositorio Strix](https://github.com/usestrix/strix), [plan local](STRIX_INTEGRATION.md). | Documentado, no instalado ni ejecutado; no se escaneó Micro app ni se creó workflow Strix. Coste $0/aislamiento aún son gates antes de cualquier prueba. |

## Estado posterior a PR #21 — 2026-10-18

| Recurso | Estado comprobado | Nota |
|---|---|---|
| PR #21 | Fusionada por squash; commit `7491b97a2bde52555fe9b8a5d808ad81b829d90e`. | Solo documentación. |
| GitHub Actions para el HEAD de PR #21 | 7 workflows en `success`. | Evidencia del SHA de la PR; no equivale a validación de producción. |
| Revisión Codex | Fallida/no completada por límite de uso; sin hallazgo técnico concreto recuperable. | No registrar como aprobación formal. |
| Auth/allowlist P0 | Sigue pendiente. | D1–D8 continúan propuestas sin aprobación; no inventar políticas. |
| Strix | Documentado, no instalado ni ejecutado. | Solo laboratorio aislado con datos sintéticos y coste $0 verificado. |


## AutoSkills y skills de agentes — evaluación 2026-10-19

| Recurso | Uso evaluado | Resultado y límite |
|---|---|---|
| AutoSkills | https://www.autoskills.sh/ · https://github.com/midudev/autoskills | Ejecutado `npx --yes autoskills@0.4.1 --dry-run --verbose` en GitHub Actions, Node 22.23.3; success. Detectó el stack real y propuso 19 skills. Preview solamente: no instaló paquetes ni generó `skills-lock.json`. El shell local continúa sin DNS para `github.com`. |
| React / TypeScript / Vite / Hono en AutoSkills | https://github.com/midudev/autoskills/tree/main/packages/autoskills/skills-registry | Leídas entradas de React best practices, TypeScript advanced types, Vite y Hono. No se copian bundles enteros ni se aplica Vite 8 sin validar compatibilidad con Vite 7 del proyecto. |
| AutoSkills GitHub Actions | https://github.com/BTF14/Micro-app/actions/runs/39300536264 | Run `39300536264`, job `118224260673`, head `09f17020f7543439ed822726419de9777d34fa08`: success. Propuso, entre otras, `neon-postgres`, `workers-best-practices`, `hono`, `vitest`, `react-best-practices`, `playwright-best-practices`, `vite`; también sugirió `migrate-to-vinext` y `cloudflare-deploy`, que deben rechazarse sin una decisión explícita. |
| Secure code review | https://www.skills.sh/unitoneai/securityskills/secure-code-review | Referencia de procedimiento de revisión de seguridad; usada como investigación, no instalada. |
| Auth review | https://www.skills.sh/descope/skills/auth-review | Referencia para inventario de endpoints y límites de autenticación/autorización; usada como investigación, no instalada. |
| PostgreSQL development / database testing | https://www.skills.sh/ingpoc/skills/postgresql-skill · https://www.skills.sh/petrkindlmann/qa-skills/database-testing | Referencias para transacciones, migraciones, aislamiento y pruebas de DB; no instaladas. |
| Skills locales Micro app | `.agents/skills/micro-app-auth-security/SKILL.md`, `micro-app-postgres-testing/SKILL.md`, `micro-app-stack-guidance/SKILL.md`, `micro-app-skill-curation/SKILL.md` | Instrucciones propias, adaptadas al stack y a las políticas del repo. No equivalen a bundles descargados/verificados por AutoSkills; no ejecutan scripts ni añaden dependencias. |

Decisión: en un checkout con red, ejecutar primero `npx autoskills --dry-run`, comparar las propuestas con los manifiestos actuales, seleccionar solo skills relevantes y revisar origen/licencia/estado de seguridad/hash antes de instalar. No usar `-y` por defecto, no instalar skills de Next.js/Supabase/Astro si esas tecnologías no están en uso, y no gastar dinero. Mantener separadas las skills locales propias y las externas verificadas.


## Registro de verificación — Cloudflare 2026-10-30 (sesión autenticada, solo lectura)

- **Workers `micro-app-api`:** Active Deployment en Producción; versión `49975c43-4161-4809-9c00-8ba83e53e6a0`, Build ID `957478f6-0f43-4b5c-932a-621be067d6d9`, commit `82386c6e9300e06f8fa209aa52995b939a72442a`; el panel mostró 100% de asignación de tráfico.
- **Pages `micro-app`:** rama de producción `main`, SHA `82386c6e9300e06f8fa209aa52995b939a72442a`, deployment `https://cc23ff0c.micro-app-63i.pages.dev`; la lista visible de variables de entorno estaba vacía; el código versionado sí define `VITE_API_BASE_URL` en `apps/web/.env.production` y `vite.config.ts` lo carga mediante `loadEnv`. Falta confirmar el valor en el bundle publicado.
- **Conclusión:** queda resuelta la duda sobre si el build de Worker de #177 corresponde a una versión activa de Producción. No queda resuelta la integración frontend/API ni CORS. Confirmar el valor compilado en el bundle JS si puede recuperarse y obtener preflight HTTP real.
- **Límites:** no se modificaron variables, secretos, tráfico, deployments, DNS, billing ni producción; no se revelaron valores sensibles. La vista de métricas mostró 0 req/sec y 0% errores en el instante observado, lo cual no demuestra CORS ni ausencia de tráfico histórico.

## Verificación pública de frontend — 2026-10-30 (solo lectura)

La página `https://micro-app-63i.pages.dev/` muestra un enlace “Continuar con Google” cuyo `href` es `https://micro-app-api.btfcasheb.workers.dev/auth/google`. Esto confirma el hostname del Worker en el enlace OAuth del HTML público. La inspección no pudo acceder al contenido de los bundles JavaScript ni confirmar `__MICRO_APP_API_BASE_URL__` compilado. La evidencia no demuestra que las demás llamadas API funcionen ni que CORS sea correcto. No se realizaron interacciones ni cambios.


## Flujo ODD y herramientas de agentes — evaluación 2026-11-04

### Organic Driven Development (ODD)

- Fuente primaria: https://github.com/Gentleman-Programming/gentle-ai/blob/main/docs/usage.md
- Reglas de activación: https://github.com/Gentleman-Programming/gentle-ai/blob/main/docs/trigger-rules.md
- Gentleman AI v4.0.0 declara ODD como único flujo de implementación y retira SDD/OpenSpec como workflows activos.
- Decisión Micro-app: adaptar ODD en `docs/ODD_WORKFLOW.md`. No se instala Gentle-AI ni se presupone Engram; GitHub sigue siendo la memoria durable canónica. Las especificaciones de dominio existentes se conservan.

### GitHub Spec Kit — decisión supersedida

- Fuente: https://github.com/github/spec-kit
- Evaluación previa: v1.3.0, registrada en `docs/SPEC_KIT_ADOPTION.md`.
- Estado: CLI nunca instalada ni ejecutada. La propuesta de usar Spec Kit como flujo SDD se archiva; no instalar ni invocar como parte del flujo predeterminado ODD.
- No borrar el documento histórico ni los contratos `docs/sdd/` hasta auditar referencias y dependencias.

### Everything Claude Code (ECC)

- Fuente: https://github.com/affaan-m/ECC
- Licencia declarada: MIT. El proyecto incluye agentes, skills, reglas, hooks, memoria y herramientas de seguridad; ofrece un target para GitHub Copilot CLI, con límites de paridad por runtime.
- ECC es un catálogo y un sistema de instalación, no una metodología que debamos copiar completo. Su README recomienda seleccionar componentes y revisar el plan de instalación; hooks requieren elección explícita.
- Decisión: **evaluar por componentes, no instalar el perfil full ni hooks globales**. Primero elegir skills realmente útiles para el stack/runtime y revisar release exacta, scripts, permisos, telemetría, solapamiento con `.github/agents/` y `.agents/skills/`, coste y procedimiento de desinstalación.
- Estado: inspección documental solamente; no instalado, no ejecutado, sin skills/hook ECC activos.

### tester-army/e2e

- Fuente: https://github.com/tester-army/e2e
- Framework E2E web/móvil con acciones de agente y aserciones verificables; el README indica que los pasos agentic pueden grabarse/reproducirse y que se puede aportar suscripción/API key o modelo local.
- Licencia declarada: Apache-2.0. El CLI reporta telemetría anónima de uso/fallos y documenta la opción `E2E_TELEMETRY_DISABLED=1`.
- El proyecto declara estar en desarrollo hacia 1.0 y sus APIs pueden cambiar.
- Decisión: **no reemplaza Vitest, PostgreSQL integration ni Playwright**. Considerar piloto aislado y opcional después de tener una suite determinista estable; no hacerlo requisito de CI hasta verificar el proveedor/modelo, coste real $0, telemetría desactivada, estabilidad, replay y valor añadido.
- Estado: inspección documental; no instalado, no configurado y no ejecutado.

### Credenciales operativas y rotación de PATs (metadata sin valores)

| Secreto | Ubicación | Identidad / alcance | Última rotación | Expiración | Revisión |
|---|---|---|---|---|---|
| `BACKUP_REPO_TOKEN` | GitHub secret en `BTF14/Micro-app` | PAT fino `micro-app-backups-repo` (escritura al repo privado de backups) | `2026-12-25` (#466/#73; verificado en #74 y #75) | `PENDIENTE DE COMPLETAR POR PROPIETARIO` | 30 días antes de vencer |
| `GITHUB_BCV_DISPATCH_TOKEN` | Cloudflare secret en `micro-app-bcv-dispatch` | PAT fino `micro-app-bcv-dispatch` (`Actions: Read and write` en `BTF14/Micro-app`) | `PENDIENTE` | `PENDIENTE DE COMPLETAR POR PROPIETARIO` | 30 días antes de vencer |

**Prohibido registrar valores de tokens, contraseñas, claves privadas o DSNs en este archivo.**

### Criterio general

Ninguna herramienta externa se considera instalada por estar documentada. Fijar versión/release antes de cualquier piloto; inspeccionar licencia, scripts, permisos, datos enviados, telemetría, coste y rollback. No habilitar servicios, MCP, hooks, plugins ni cuentas facturables sin evaluación explícita.
