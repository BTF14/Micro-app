-- Run after migration 0036 on disposable PostgreSQL 18 as an inspection role.
BEGIN;

DO $catalog_0036_assertions$
DECLARE
  expected_owner oid := (SELECT oid FROM pg_catalog.pg_roles WHERE rolname = 'microapp_migrator');
  index_count integer;
  extension_count integer;
  index_definition text;
BEGIN
  IF expected_owner IS NULL
     OR pg_catalog.pg_get_userbyid((SELECT relowner FROM pg_catalog.pg_class WHERE oid = 'public.products'::regclass))
        <> 'microapp_migrator' THEN
    RAISE EXCEPTION 'CATALOG_0036_PRODUCTS_OWNER_INVALID';
  END IF;

  SELECT count(*) INTO index_count
    FROM pg_catalog.pg_indexes
   WHERE schemaname = 'public'
     AND tablename = 'products'
     AND indexname IN (
       'products_org_lower_sku_idx',
       'products_org_lower_name_id_idx',
       'products_org_created_at_id_idx'
     );
  IF index_count <> 3 THEN
    RAISE EXCEPTION 'CATALOG_0036_REQUIRED_INDEXES_MISSING_FROM_PG_INDEXES';
  END IF;

  IF EXISTS (
    SELECT 1
      FROM (VALUES
        ('products_org_lower_sku_idx'),
        ('products_org_lower_name_id_idx'),
        ('products_org_created_at_id_idx')
      ) AS expected(index_name)
      LEFT JOIN pg_catalog.pg_class idx
        ON idx.relnamespace = 'public'::regnamespace
       AND idx.relname = expected.index_name
      LEFT JOIN pg_catalog.pg_index i ON i.indexrelid = idx.oid
     WHERE idx.oid IS NULL
        OR i.indrelid <> 'public.products'::regclass
        OR NOT i.indisvalid
        OR NOT i.indisready
  ) THEN
    RAISE EXCEPTION 'CATALOG_0036_INDEX_CATALOG_STATE_INVALID';
  END IF;

  SELECT pg_catalog.pg_get_indexdef('public.products_org_lower_sku_idx'::regclass)
    INTO index_definition;
  IF index_definition NOT LIKE '%(organization_id, lower(sku))%' THEN
    RAISE EXCEPTION 'CATALOG_0036_LOWER_SKU_INDEX_DEFINITION_INVALID';
  END IF;

  SELECT pg_catalog.pg_get_indexdef('public.products_org_lower_name_id_idx'::regclass)
    INTO index_definition;
  IF index_definition NOT LIKE '%(organization_id, lower(name), id)%' THEN
    RAISE EXCEPTION 'CATALOG_0036_LOWER_NAME_ID_INDEX_DEFINITION_INVALID';
  END IF;

  SELECT pg_catalog.pg_get_indexdef('public.products_org_created_at_id_idx'::regclass)
    INTO index_definition;
  IF index_definition NOT LIKE '%(organization_id, created_at DESC, id DESC)%' THEN
    RAISE EXCEPTION 'CATALOG_0036_CREATED_AT_ID_INDEX_DEFINITION_INVALID';
  END IF;

  IF pg_catalog.to_regclass('public.products_org_name_lower_idx') IS NOT NULL THEN
    RAISE EXCEPTION 'CATALOG_0036_REDUNDANT_LEGACY_NAME_INDEX_REMAINS';
  END IF;

  SELECT count(*) INTO extension_count
    FROM pg_catalog.pg_extension
   WHERE extname <> 'plpgsql';
  IF extension_count <> 0 THEN
    RAISE EXCEPTION 'CATALOG_0036_UNEXPECTED_EXTENSION_INSTALLED';
  END IF;

  -- The migration must not broaden database/schema/runtime privileges.
  IF pg_catalog.has_database_privilege('microapp_migrator', pg_catalog.current_database(), 'CREATE')
     OR pg_catalog.has_database_privilege('microapp_runtime', pg_catalog.current_database(), 'CREATE')
     OR NOT pg_catalog.has_schema_privilege('microapp_migrator', 'public', 'CREATE')
     OR pg_catalog.has_schema_privilege('microapp_runtime', 'public', 'CREATE')
     OR NOT pg_catalog.has_table_privilege('microapp_runtime', 'public.products', 'SELECT')
     OR NOT pg_catalog.has_table_privilege('microapp_runtime', 'public.products', 'INSERT')
     OR pg_catalog.has_table_privilege('microapp_runtime', 'public.products', 'UPDATE')
     OR pg_catalog.has_table_privilege('microapp_runtime', 'public.products', 'DELETE')
     OR NOT pg_catalog.has_column_privilege('microapp_runtime', 'public.products', 'price_usd', 'UPDATE') THEN
    RAISE EXCEPTION 'CATALOG_0036_PRIVILEGE_BOUNDARY_CHANGED';
  END IF;
END;
$catalog_0036_assertions$;

ROLLBACK;
