# Checklist de seguridad para release público — corte 2026-12-01

**Corte vigente — 2026-12-01 — main `b9ed9ccf1482334bcada133b98e05376c5689230`.** `PRODUCTION: READY` exclusivamente para operación comercial interna bajo el comprobante de control `FISC-01`; **Issue #53 CLOSED** (`completed`). Presupuesto aprobado: **USD $0**. FISC-01 no es factura fiscal SENIAT. Se mantienen **AC-6 OPEN**, `FX_CONTINGENCY_ENABLED=false` y `BCV_SYNC_ENABLED=false` en el Worker Cloudflare `micro-app-bcv-sync`; la sincronización BCV oficial corre exclusivamente en `.github/workflows/bcv-sync.yml`.

El repositorio es público; tratar ramas, historial, artefactos y logs accesibles como información expuesta. Los controles automatizados activos incluyen Gitleaks/secret-history, Trivy/security scan, Semgrep y Dependency Review en los eventos de PR y main configurados. Revisar resultados sobre el SHA exacto; un resultado verde no certifica seguridad integral ni elimina exposición histórica.

FISC-01 es comprobante interno, no factura SENIAT. AC-6 OPEN mantiene deshabilitada la contingencia manual.


## Snapshots históricos supersedidos

Los registros siguientes se conservan como trazabilidad histórica; sus estados y SHAs no son el corte operativo vigente.




**Estado:** repositorio público; tratar ramas e historial accesibles como contenido expuesto. Este documento no autoriza un cambio de visibilidad.

## Evidencia y límites

- Ejecutar Gitleaks con historial completo sobre el SHA exacto que se evalúa. Un resultado verde solo cubre los refs alcanzables desde ese checkout; no certifica otras ramas, artefactos, logs, releases ni sistemas externos.
- Si se encuentra una credencial real, revocarla/rotarla en su proveedor. Borrar el archivo en un commit posterior no revoca la credencial ni elimina la exposición histórica.
- Revisar PRs y ramas obsoletas antes de eliminarlas; no borrar evidencia ni trabajo útil sin verificarlo.
- Revisar ejemplos de configuración, artefactos de Actions, logs, releases, issues y PRs por datos sensibles.
- Verificar en GitHub Settings la protección de `main`, checks requeridos, permisos mínimos de Actions y disponibilidad/estado de Secret scanning y Push protection. La conexión de GitHub usada para esta auditoría no permite administrar todas esas opciones.
- Los inventarios históricos de ramas no se consideran evidencia del estado actual de protección. Comprobar Settings antes de cualquier decisión sobre branch protection.
- No activar facturación, planes de pago ni cambiar la visibilidad como workaround.

## Estado de los checks

- En el SHA `d100a9eb01601b1f1961c156e3f0c42c53c126dc`, el workflow de historial completo sí ejecutó Gitleaks y terminó en success: https://github.com/BTF14/Micro-app/actions/runs/39702300610.
- Ese resultado no se transfiere a un SHA posterior. El escaneo de la rama y del head final de la PR debe revisarse por separado.
- Trivy es un control complementario, no un certificado de seguridad. CI verde tampoco demuestra ausencia de secretos ni reemplaza la revisión manual.

## Criterio de cierre

- [ ] Gitleaks finaliza correctamente en el SHA exacto de la PR y se revisa su salida.
- [ ] CI, pruebas y escáneres aplicables finalizan en el mismo SHA.
- [ ] Se revisan findings, historial, artefactos y ramas accesibles.
- [ ] Se verifican protecciones y permisos desde GitHub Settings.
- [ ] La documentación de continuidad refleja los resultados reales, sin declarar el repositorio seguro por un único escaneo.

No se despliega producción, no se modifica Neon `main`, no se cambian credenciales y no se habilitan servicios de pago como parte de esta auditoría.
