# Documentación de Micro app

Índice principal de documentación del producto, arquitectura, ingeniería, seguridad, operación y condiciones de uso. Los documentos técnicos pueden incluir decisiones y evidencias históricas; antes de ejecutar un procedimiento operativo, confirma que su sección vigente corresponde al SHA y al entorno sobre el que vas a trabajar.

## Producto y operación

- [Plan del proyecto](PROJECT_PLAN.md) — alcance integrado y backlog funcional.
- [Manual de usuario](USER_MANUAL.md) — instrucciones de uso para los roles comerciales y la administración de plataforma.
- [Capacidad y límites](CAPACITY_AND_LIMITS.md) — límites funcionales y operativos conocidos.
- [Registro de recursos](RESOURCE_REGISTRY.md) — inventario y referencias de recursos.
- [Requisitos de cumplimiento](COMPLIANCE_REQUIREMENTS.md) — alcance y consideraciones de cumplimiento.
- [Checklist de salida](PRODUCTION_SIGN_OFF_CHECKLIST.md) — lista de verificación de aceptación.

## Arquitectura y datos

- [Decisiones de arquitectura SaaS](SAAS_ARCHITECTURE_DECISIONS.md) — estructura multi-organización y decisiones arquitectónicas.
- [Plan de evolución de arquitectura](ARCHITECTURE_EVOLUTION_PLAN.md) — evolución y límites de diseño.
- [Arquitectura y política de costos](ARCHITECTURE_AND_ZERO_COST.md) — restricciones económicas e infraestructura aprobadas para ingeniería.
- [Integración de API](API_INTEGRATION.md) — rutas, autenticación e integración frontend/API.
- [Esquema de base de datos](DATABASE_SCHEMA.md) — modelo de datos y migraciones.
- [Revisión del esquema](SCHEMA_REVIEW.md) — revisión técnica del esquema.
- [Modelo de autorización por operación](sdd/OPERATION_AUTHORIZATION_ARCHITECTURE.md) — límites de autorización.
- [Matriz de roles y permisos](sdd/role-permission-decision-matrix.md) — decisiones de acceso por rol.
- [Modelo de checkout](sdd/SALES_CHECKOUT_MODEL.md) — invariantes del flujo de ventas.
- [Motor monetario](sdd/MONETARY_ENGINE.md) — precisión y reglas monetarias.

## Seguridad y confiabilidad

- [Hoja de ruta de seguridad](SECURITY_ROADMAP.md) — controles y evolución de seguridad.
- [Checklist de seguridad para publicación](PUBLIC_RELEASE_SECURITY_CHECKLIST.md) — revisión de exposición y publicación.
- [Auditoría de workflows y despliegues](WORKFLOW_AND_DEPLOYMENT_AUDIT.md) — alcance y evidencia de automatización.
- [Auditoría de mínimo privilegio Neon](NEON_LEAST_PRIVILEGE_AUDIT_RUNBOOK.md) — revisión de roles y permisos.
- [Backup y recuperación](BACKUP_AND_RECOVERY.md) — procedimientos de respaldo y restauración.
- [Runbook de recuperación ante desastres](DISASTER_RECOVERY_RUNBOOK.md) — pasos de continuidad y recuperación.

## Desarrollo

- [Desarrollo local](LOCAL_DEVELOPMENT.md) — toolchain, instalación, configuración y pruebas.
- [Guía de integración de API](API_INTEGRATION.md) — contrato de comunicación entre frontend y API.

## Documentación legal

- [LICENSE](../LICENSE) — aviso de titularidad y restricciones de uso del repositorio.
- [Acuerdo de licencia B2B para clientes](legal/EULA_CLIENTE.md) — borrador contractual sujeto a revisión y firma.

## Repositorio y automatización

- [CI](../.github/workflows/ci.yml) — compilación y pruebas.
- [Playwright E2E](../.github/workflows/playwright-e2e.yml) — pruebas de recorridos de usuario.
- [Semgrep](../.github/workflows/semgrep.yml) — análisis estático de seguridad.
- [Security scan](../.github/workflows/security-scan.yml) — escaneo automatizado de seguridad.
- [Frontend bundle verification](../.github/workflows/frontend-bundle-verification.yml) — validación del bundle frontend.

## Criterio de lectura

1. Usa el manual para tareas cotidianas de los usuarios.
2. Usa las especificaciones y la matriz de roles para entender contratos funcionales y autorización.
3. Usa runbooks solo con la autorización y el entorno correspondientes; nunca conviertas una instrucción de ejemplo en una operación sobre producción.
4. Trata los registros fechados como evidencia de su propio corte, no como prueba automática del estado actual.
5. El estado de un workflow debe verificarse sobre el commit exacto que se está evaluando.
