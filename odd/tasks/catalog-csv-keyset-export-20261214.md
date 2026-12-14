# ODD task: exportación CSV paginada del catálogo

- Status: implementation submitted; exact-HEAD CI pending
- Branch: `fix/catalog-csv-keyset-export-20261214`
- Base: `main` at `637a662134441d54dd1ae6a0594fabe65f4dfabd`
- Budget: USD $0
- Scope: aplicación y pruebas; PR sin merge

## Objective

Eliminar el error `413 CATALOG_EXPORT_TOO_LARGE` al exportar catálogos con más de 1.000 productos, sin truncar filas y sin cambios de esquema o infraestructura.

## Scope and exclusions

Included:
- Exponer encabezados de paginación CSV mediante CORS.
- Endpoint de exportación CSV con keyset cursor sobre `(sku, id)`, límites validados, encabezado opcional y conteo por página.
- Cliente que descarga automáticamente hasta 50 páginas / 50.000 filas en un solo CSV y permite descargar tandas standalone.
- Pruebas de integración PostgreSQL y pruebas de UI.

Excluded / prohibited:
- Ningún archivo en `apps/api/migrations/` ni otras migraciones.
- Ningún cambio, consulta de escritura o acción sobre Neon `main`.
- Ningún secreto, `wrangler.toml`, Cloudflare, billing o servicio pago.
- Ningún merge ni despliegue.

## Acceptance criteria

- [x] CORS expone `X-Next-Cursor` y `X-Row-Count`.
- [x] Export endpoint valida `limit` 1–1000, cursor base64url estricto y `include_header`; usa `LIMIT limit+1`, orden `sku ASC,id ASC` y predicado keyset.
- [x] Se conserva permiso `catalog.product.manage`, aislamiento por organización, `private, no-store`, BOM/encabezados iniciales y neutralización CSV.
- [x] Las páginas de continuación omiten BOM y encabezados; el cliente concatena una sola descarga.
- [x] Límite de cliente 50 páginas / 50.000 filas; progreso visible durante exportación.
- [x] Tandas standalone disponibles cuando hay más de una página.
- [x] Pruebas API/UI añadidas para cursor, paginación, headers, permiso, tenant y descargas.
- [ ] `validate-odd-docs` y todos los checks aplicables verdes sobre el HEAD exacto final.
- [ ] Diff final revisado para confirmar ausencia de migraciones, cambios Neon, secretos y wrangler.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Cursor manipulado o no canónico | Base64url canónico, JSON con claves exactas, SKU acotado y UUID validado |
| Filas duplicadas/omitidas entre páginas | Orden estable y comparación tuple `(sku,id)` |
| Fórmulas CSV | Mantener `formatSafeCsvCell` en todas las celdas |
| Caché de datos tenant | `Cache-Control: private, no-store` |
| Bucle o catálogo excesivo en navegador | Máximo 50 páginas y 50.000 filas |
| Encabezados inaccesibles desde Pages | `Access-Control-Expose-Headers` vía Hono CORS |

## Validation evidence

- Base commit verificado mediante GitHub: `637a662134441d54dd1ae6a0594fabe65f4dfabd`.
- Rama creada desde ese SHA.
- CI, validación ODD y revisión del diff se reportarán solo después de ejecutarse sobre el HEAD final.
- Sin ejecución local ni afirmaciones de pruebas no observadas.

## Handoff

Abrir una PR contra `main`, esperar los checks exact-SHA, revisar el diff y reportar SHA, resultados y archivos modificados. Mantener sin merge hasta autorización explícita.
