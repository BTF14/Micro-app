# ADR — Preflight BCV basado en selector autoritativo de aplicabilidad

- ID: ADR-20261211-bcv-applicability-preflight
- Estado: implemented (PR abierta; CI/revisión/integración pendientes)
- Fecha: 2026-12-11
- Responsables: mantenimiento backend / seguridad de datos
- Relacionado: PR #438; odd/tasks/bcv-sync-alerting-recovery.md

## Contexto y problema

El workflow #57 (48713364111) terminó con skipped_inserted sin realizar fetch. En el código del SHA base, el preflight consultaba el estado mutable y una fila de exchange_rates marcada valid, pero no comprobaba la observación append-only que exige el selector usado por checkout y por GET /api/exchange-rates/latest. Esto permitía que el productor omitiera la sincronización mientras la aplicación no aceptaba la tasa.

Además, el preflight vespertino debe comprobar la próxima fecha operativa y no el día que está terminando; el fin de semana debe comprobar la próxima fecha efectiva publicada.

## Decisión

- El productor consulta una función estrecha public.get_bcv_applicable_rate_for_sync(timestamptz DEFAULT NULL), que deriva el objetivo con clock_timestamp() en America/Caracas, delega en public.select_bcv_rate_for_operation(date) y devuelve solo operation_date, effective_date y priority.
- La función es SECURITY DEFINER, propiedad de microapp_migrator, con search_path=pg_catalog; EXECUTE solo para microapp_bcv_sync. No se concede acceso directo a la tabla append-only ni al selector completo.
- El helper calcula con el reloj de PostgreSQL: fecha Caracas actual antes de las 16:00 en día hábil; fecha siguiente desde las 16:00; y fecha actual en fines de semana, donde el selector resuelve la próxima fecha efectiva publicada. El runner no decide la fecha con su reloj local.
- Tras fetch/persist, el runner exige que el mismo selector confirme una tasa aplicable para el objetivo actual. Si no existe, falla el workflow y marca el intento actual failed con guardia attempt_id.
- Los logs distinguen un skip confirmado de una sincronización que realmente hizo fetch.

La decisión está implementada en la rama de PR #438, pero aún no está integrada ni verificada en producción.

## Alternativas consideradas

- Conceder EXECUTE directo sobre select_bcv_rate_for_operation al productor: rechazado porque expone el selector completo (incluye identificador y monto de tasa) y amplía innecesariamente el contrato de privilegios.
- Conceder SELECT sobre bcv_sync_success_observations: rechazado porque rompe el aislamiento de la evidencia append-only y amplía acceso a datos internos.
- Duplicar en TypeScript la lógica de checkout: rechazado porque volvería a crear dos implementaciones susceptibles de divergir.
- Consultar el endpoint público desde GitHub Actions: rechazado como acoplamiento del productor a la disponibilidad del frontend/API pública.
- Mantener el preflight antiguo y solo añadir más cron: rechazado porque repetir ejecuciones no corrige el falso skip.

## Consecuencias y riesgos

- La migración 0035 es aditiva y no modifica filas existentes; concede únicamente EXECUTE sobre una función de metadatos al rol productor.
- El runner nuevo requiere que 0035 esté aplicada antes de activarse en main; si se despliega antes, el helper no existe y el workflow falla cerrado. Por tanto, la aplicación de 0035 debe preceder a la fusión/activación del código.
- Si BCV no publica una fecha efectiva aplicable, el workflow debe fallar y la aplicación debe mantener la conversión bloqueada. No se permite fallback a mirrors ni tasas manuales no autorizadas.
- No se cambia el Worker BCV pausado, la infraestructura, los secretos ni el monitor externo.
- El helper evita discrepancias de reloj entre GitHub Actions y Neon, pero no garantiza disponibilidad de la web oficial ni evita que BCV cambie su calendario/publicación.

## Reversión o sustitución

1. Pausar/evitar la activación del nuevo workflow y revertir primero el código que llama a get_bcv_applicable_rate_for_sync.
2. Solo después de confirmar que ningún código desplegado invoca el helper, revocar EXECUTE a microapp_bcv_sync y eliminar la función mediante una migración compensatoria revisada.
3. No ejecutar rollback ni DDL sobre Neon main sin autorización específica, ensayo PostgreSQL 18 y gate de recuperación.

## Evidencia

- Repositorio: BTF14/Micro-app; base: 5c8f391b267354dacf61eb66c7d7f33da2bcf740.
- Rama/PR: fix/bcv-applicability-guard-20261211, PR #438.
- Commit de implementación observado: a4990b3721c9eb61a353fa0693cd3c60881fc995; revalidar el HEAD final después de cambios documentales.
- Código revisado: apps/api/src/bcv-node-runner.ts, apps/api/src/exchange-rates.ts, migración 0031, apps/api/src/index.ts, .github/workflows/bcv-sync.yml.
- Pruebas añadidas y cableado CI/restore; resultados exact-HEAD pendientes de verificación final.
- No se consultó ni modificó Neon main; 0035 no está aplicada en producción.

## Historial

- 2026-12-11 — decisión técnica implementada en PR #438 tras investigar el falso skip del run #57; pendiente CI exact-HEAD, revisión independiente y aplicación autorizada de migración.
