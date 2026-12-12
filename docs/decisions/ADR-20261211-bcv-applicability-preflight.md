# ADR — Preflight BCV basado en selector autoritativo de aplicabilidad

- ID: ADR-20261211-bcv-applicability-preflight
- Estado: implemented, merged in `main` (PR #438); migration 0035 applied in Neon `main`; post-deployment `bcv-sync.yml` verified SUCCESS.
- Fecha: 2026-12-11
- Responsables: mantenimiento backend / seguridad de datos
- Relacionado: PR #438; odd/tasks/bcv-sync-alerting-recovery.md

## Contexto y problema

El workflow #57 (48713364111) terminó con skipped_inserted sin realizar fetch. En el código del SHA base, el preflight consultaba el estado mutable y una fila de exchange_rates marcada valid, pero no comprobaba la observación append-only que exige el selector usado por checkout y por GET /api/exchange-rates/latest. Esto permitía que el productor omitiera la sincronización mientras la aplicación no aceptaba la tasa.

Además, la auditoría detectó que preflight y postcondición estaban usando el mismo objetivo desplazado. El preflight vespertino sí debe comprobar el objetivo siguiente para decidir si necesita descargar una prepublicación; pero la postcondición después del fetch debe comprobar la fecha operativa actual, que es la que checkout valida en ese instante.

## Decisión

- El productor consulta una función estrecha public.get_bcv_applicable_rate_for_sync(timestamptz DEFAULT NULL), que deriva el objetivo con clock_timestamp() en America/Caracas, delega en public.select_bcv_rate_for_operation(date) y devuelve solo operation_date, effective_date y priority.
- La función es SECURITY DEFINER, propiedad de microapp_migrator, con search_path=pg_catalog; EXECUTE solo para microapp_bcv_sync. No se concede acceso directo a la tabla append-only ni al selector completo.
- El helper calcula con el reloj de PostgreSQL: fecha Caracas actual antes de las 16:00 en día hábil; fecha siguiente desde las 16:00; y fecha actual en fines de semana, donde el selector resuelve la próxima fecha efectiva publicada. El runner no decide la fecha con su reloj local.
- Tras fetch/persist, el runner consulta un segundo helper estrecho, `get_bcv_current_applicable_rate_for_sync`, que llama al mismo selector con la fecha operativa actual de Caracas. Esto evita rechazar una sincronización válida del día solo porque la tasa efectiva del siguiente día hábil aún no tiene confirmación de ese siguiente día.
- Checkout conserva íntegro el selector `select_bcv_rate_for_operation`: una tasa futura entre semana sigue requiriendo observación exitosa del mismo día operativo; los fines de semana mantienen su regla existente. La prepublicación no autoriza checkout por sí sola.
- Si el selector de la fecha operativa actual no devuelve una tasa después del fetch, el runner falla cerrado y marca el intento vigente como failed con guardia `attempt_id`.
- Los reintentos de preflight, fetch/persistencia y postcondición se aíslan: un error transitorio al leer la postcondición no vuelve a consultar el HTML oficial ni repite la persistencia.
- Los logs distinguen un skip confirmado de una sincronización que realmente hizo fetch.

La decisión quedó integrada en `main` por PR #438 (`3ee41a1a0104659af0f29c139186f9705b14446d`). La migración 0035 se aplicó previamente mediante PR #439 y Run #23; el workflow `bcv-sync.yml` Run #62 terminó SUCCESS con `force_sync=false` sobre el SHA integrado.

## Alternativas consideradas

- Conceder EXECUTE directo sobre select_bcv_rate_for_operation al productor: rechazado porque expone el selector completo (incluye identificador y monto de tasa) y amplía innecesariamente el contrato de privilegios.
- Conceder SELECT sobre bcv_sync_success_observations: rechazado porque rompe el aislamiento de la evidencia append-only y amplía acceso a datos internos.
- Duplicar en TypeScript la lógica de checkout: rechazado porque volvería a crear dos implementaciones susceptibles de divergir.
- Consultar el endpoint público desde GitHub Actions: rechazado como acoplamiento del productor a la disponibilidad del frontend/API pública.
- Mantener el preflight antiguo y solo añadir más cron: rechazado porque repetir ejecuciones no corrige el falso skip.

## Consecuencias y riesgos

- La migración 0035 es aditiva y no modifica filas existentes; concede únicamente EXECUTE sobre dos funciones estrechas de metadatos al rol productor.
- La precondición de despliegue se cumplió: 0035 quedó aplicada en Neon `main` mediante `neon-main-migrations.yml` Run #23 / `48922415140` antes de integrar PR #438. El sync posterior se verificó con `bcv-sync.yml` Run #62 / `48933603910`.
- No existe calendario bancario oficial integrado para feriados entre semana. No se infiere un feriado ni se inventa la siguiente fecha hábil: la selección permanece fail-closed según el selector existente. La nueva postcondición evita confundir la prepublicación futura con un fallo de la sincronización actual.
- No se cambia el Worker BCV pausado, la infraestructura, los secretos ni el monitor externo.
- El helper evita discrepancias de reloj entre GitHub Actions y Neon, pero no garantiza disponibilidad de la web oficial ni evita que BCV cambie su calendario/publicación.

## Reversión o sustitución

1. Pausar/evitar la activación del nuevo workflow y revertir primero el código que llama a get_bcv_applicable_rate_for_sync.
2. Solo después de confirmar que ningún código desplegado invoca el helper, revocar EXECUTE a microapp_bcv_sync y eliminar la función mediante una migración compensatoria revisada.
3. No ejecutar rollback ni DDL sobre Neon main sin autorización específica, ensayo PostgreSQL 18 y gate de recuperación.

## Evidencia

- Repositorio: BTF14/Micro-app; PR #439 (migración 0035) fusionada en `c26eb94e74a12e63a8bdf36b243c2d489f15527e`; PR #438 fusionada en `3ee41a1a0104659af0f29c139186f9705b14446d`.
- Migración 0035 aplicada en Neon `main`: Run #23 / `48922415140`, SUCCESS; 35 applied / 0 pending, assertions 0019–0035.
- Workflow post-despliegue: `bcv-sync.yml` Run #62 / `48933603910`, `force_sync=false`, SUCCESS.
- Código revisado: apps/api/src/bcv-node-runner.ts, apps/api/src/exchange-rates.ts, migración 0031, apps/api/src/index.ts, .github/workflows/bcv-sync.yml.
- Ajuste adicional: preflight conserva el objetivo siguiente después de las 16:00 VET; postcondición consulta la fecha operativa actual mediante `get_bcv_current_applicable_rate_for_sync`. Se agregó integración PostgreSQL para una tasa prepublicada del siguiente día hábil y para comprobar que un error transitorio de postcondición no repite el fetch BCV.
- Pruebas añadidas y cableado CI/restore; workflows asociados a PR #438: 10/10 SUCCESS en el SHA integrado.
- La migración 0035 sí fue aplicada en Neon `main` por el Run #23 citado; no se hicieron cambios manuales de Cloudflare ni de secretos.

## Historial

- 2026-12-11 — decisión técnica implementada tras investigar el falso skip del run #57.
- 2026-12-12 — PR #439/0035 aplicada y PR #438 fusionada; sync post-despliegue verificado por Run #62.


## Revisión de edge cases — 2026-12-11

- La fecha objetivo del preflight y la fecha de la postcondición no son intercambiables. El primero determina si conviene descargar la publicación del siguiente día desde las 16:00 VET; la segunda determina si la tasa está disponible para las operaciones del día actual.
- La postcondición ahora usa `get_bcv_current_applicable_rate_for_sync(timestamptz DEFAULT NULL)`, que delega en el selector autoritativo con la fecha operativa actual. No cambia ni relaja la función usada por checkout.
- Los reintentos se separaron por fase. Una caída transitoria durante la postcondición reintenta únicamente la lectura; no vuelve a ejecutar el fetch oficial ni la transacción de persistencia.
- La prueba PostgreSQL integra el caso de prepublicación de lunes capturada el miércoles por la tarde, cuando el preflight del jueves aún no tiene confirmación del jueves. La sincronización actualiza la observación del miércoles y la postcondición valida checkout del miércoles. También inyecta un fallo transitorio de postcondición y exige exactamente un fetch HTTP.
- La migración 0035 está aplicada en Neon `main` (Run #23). PR #438 está integrada y el sync normal post-despliegue pasó (Run #62). Se conservan los límites: upstream BCV externo y monitor/destino de alertas externas no configurado ni verificado; no se modificaron manualmente Cloudflare, secretos ni el Worker.
