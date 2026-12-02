## Resumen
<!-- Describe el cambio y su motivación. -->

## Base SHA y alcance
- Base SHA: `<sha>`
- Alcance incluido:
- Alcance excluido:

## Validación y checks requeridos
- [ ] CI
- [ ] Playwright E2E
- [ ] Semgrep
- [ ] Security scan
- [ ] Revisar resultados sobre el HEAD exacto de esta PR.

## Invariantes de seguridad, SQL y FISC-01
- [ ] Sin secretos, datos reales ni debilitamiento de controles de autorización/aislamiento.
- [ ] Sin cambios SQL/migraciones, salvo autorización explícita y revisión independiente.
- [ ] FISC-01 sigue siendo un comprobante interno de control; no se presenta como factura fiscal SENIAT.
- [ ] Se preservan los gates de producción y las banderas de activación aprobadas.
