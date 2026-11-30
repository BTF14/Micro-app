# Auditoría documental del repositorio — 2026-11-30

## Alcance y base de revisión

- Repositorio: `BTF14/Micro-app`.
- Rama base: `main`.
- SHA exacto revisado: `6d74fa7930429564619fab0a6d48a756d018bd75` (merge de PR #425, 2026-11-28).
- Rama de reconciliación: `docs/reconcile-all-current-docs-20261130`.
- Se enumeraron los 50 archivos Markdown/documentales directamente bajo `docs/`, además del README raíz, los directorios de decisiones/SDD y las migraciones versionadas.
- Se realizó revisión profunda de los documentos operativos vigentes y búsquedas dirigidas de referencias obsoletas: migraciones 0001–0025/0030, SHA post-PR #417, referencias a nueve vistas, Drizzle, administración de plataforma y estado de PR #390.
- PR #418 ya estaba MERGED. PR #419–#425 también estaban MERGED. La búsqueda de PRs abiertas no devolvió resultados al iniciar esta revisión.
- Issue #53 fue consultado directamente en GitHub y permanece OPEN/P0.

## Hallazgos materiales

| Hallazgo | Evidencia de main | Impacto documental |
|---|---|---|
| README y esquema describían migraciones solo hasta 0030 | `apps/api/migrations/` contiene 0031, 0032 y 0033 | Actualizar rango y explicar que GitHub no prueba aplicación remota en Neon |
| CURRENT_STATE/HANDOFF/PROJECT_PLAN usaban SHA post-#417 del 25-11 | HEAD vivo `6d74fa7930429564619fab0a6d48a756d018bd75`, post-PR #425 | Reemplazar el encabezado operativo; preservar snapshots inferiores |
| API_INTEGRATION no contemplaba administración global de plataforma | `apps/api/src/index.ts`, `platform-admin.ts`, `auth.ts` | Añadir contratos de plataforma y `is_platform_admin` |
| USER_MANUAL describía nueve vistas y cuatro roles sin explicar la vista global | `apps/web/src/App.tsx` contiene diez vistas y `is_platform_admin` | Documentar Plataforma como permiso global separado de los cuatro roles de negocio |
| USER_MANUAL no recogía gestión de invitaciones/miembros, renombrado ni cierre forzado | `organization-structure.ts`, `OrganizationStructurePanel.tsx`, `register-shifts.ts` | Actualizar procedimientos Owner/Admin sin inventar capacidades |
| LOCAL_DEVELOPMENT refería migraciones 0001–0025 | árbol de migraciones en main hasta 0033 | Actualizar referencia de validación |
| CAPACITY_AND_LIMITS y ARCHITECTURE_EVOLUTION_PLAN mencionaban Drizzle como arquitectura por confirmar | README y código actual usan `@neondatabase/serverless`, SQL versionado y `@micro-app/money` | Corregir arquitectura sin derivar capacidad numérica |
| RESOURCE_REGISTRY todavía marcaba PR #390 como Draft | GitHub confirma PR #390 MERGED | Actualizar estado de integración del agente B1 |
| SCHEMA_REVIEW, WORK_CHECKPOINT, SECURITY_ROADMAP, BACKUP_AND_RECOVERY, NEON_LEAST_PRIVILEGE_AUDIT_RUNBOOK y otros conservaban cortes previos | main post-PR #425 y perfiles versionados `bcv-0033` | Añadir cortes actuales y límites; no reescribir evidencia histórica |
| Matriz de permisos y plan de aislamiento no reflejaban las rutas recientes ni la excepción de cierre forzado | `role-permission-decision-matrix.md`, migración 0032, handlers de organización/turnos | Añadir reconciliación: cierre normal de cajero y excepción Owner/Admin auditada |

## Archivos reconciliados

1. `README.md`
2. `docs/CURRENT_STATE.md`
3. `docs/HANDOFF_NEXT_CHAT.md`
4. `docs/PROJECT_PLAN.md`
5. `docs/DATABASE_SCHEMA.md`
6. `docs/API_INTEGRATION.md`
7. `docs/USER_MANUAL.md`
8. `docs/LOCAL_DEVELOPMENT.md`
9. `docs/STATE_JOURNAL.md`
10. `docs/CAPACITY_AND_LIMITS.md`
11. `docs/COMPLIANCE_REQUIREMENTS.md`
12. `docs/SECURITY_ROADMAP.md`
13. `docs/BACKUP_AND_RECOVERY.md`
14. `docs/PRODUCTION_SIGN_OFF_CHECKLIST.md`
15. `docs/NEON_LEAST_PRIVILEGE_AUDIT_RUNBOOK.md`
16. `docs/SCHEMA_REVIEW.md`
17. `docs/ARCHITECTURE_EVOLUTION_PLAN.md`
18. `docs/WORK_CHECKPOINT.md`
19. `docs/TENANT_ISOLATION_TEST_PLAN.md`
20. `docs/RESOURCE_REGISTRY.md`
21. `docs/SAAS_ARCHITECTURE_DECISIONS.md`
22. `docs/PUBLIC_RELEASE_SECURITY_CHECKLIST.md`
23. `docs/DISASTER_RECOVERY_RUNBOOK.md`
24. `docs/sdd/role-permission-decision-matrix.md`

## Documentos preservados

- Se conservaron los snapshots históricos dentro de CURRENT_STATE, HANDOFF, PROJECT_PLAN, DATABASE_SCHEMA, API_INTEGRATION, SCHEMA_REVIEW y WORK_CHECKPOINT. Se actualizaron encabezados cuando podían confundirse con el estado vivo.
- ADRs, documentos fechados, investigación de referencias y tareas ODD se preservan como registros de decisiones/alcance de su fecha; no se reescribieron para alterar su contexto histórico.
- `docs/PRODUCTION_READINESS.md` quedó expresamente fuera de alcance.
- `docs/progress/*` quedó expresamente fuera de alcance.

## Límites y gates

- Migraciones 0001–0033 describen el árbol de GitHub `main`; no se afirma que Neon `main` tenga 0031–0033 aplicadas.
- El administrador de plataforma es un permiso global separado de `owner`, `admin`, `cashier` e `inventory`.
- El cierre normal sigue siendo del cajero en su turno; el cierre forzado Owner/Admin es una excepción con motivo obligatorio y auditoría.
- No inferir que todas las operaciones descritas en la matriz de permisos están implementadas: transferencias y devoluciones requieren comprobación específica.
- Issue #53 OPEN/P0; AC-6 OPEN; `BCV_SYNC_ENABLED=false`; `FX_CONTINGENCY_ENABLED=false`; freeze v1.1; `PRODUCTION: NOT READY`; USD 0.
- No se modificaron `apps/**`, `packages/**`, `functions/**`, `scripts/**`, `.github/workflows/**`, SQL/migraciones, secretos, configuración, Neon, Cloudflare, billing, producción o despliegues.
- No se ejecutó un checkout local ni se afirma haber ejecutado localmente el validador documental. La validación automatizada debe revisarse en GitHub Actions sobre el SHA exacto de la PR.
- No se certifican Word/Google Docs/Android/Brave/impresión ni estado de producción.

## Dictamen

La documentación operativa vigente se reconcilió con el estado versionado de main hasta PR #425. Los registros históricos se preservaron. La publicación de esta reconciliación requiere revisión del diff y checks exact-SHA de la PR; no cierra gates de producción ni autoriza operaciones sobre Neon o infraestructura.
