-- Run after migration 0037 on disposable PostgreSQL 18 as an inspection role.
BEGIN;

DO $sales_0037_assertions$
DECLARE
  expected_owner oid := (SELECT oid FROM pg_catalog.pg_roles WHERE rolname = 'microapp_migrator');
  sales_owner oid;
  index_count integer;
  index_definition text;
  index_predicate text;
BEGIN
  SELECT relowner INTO sales_owner
    FROM pg_catalog.pg_class
   WHERE oid = 'public.sales'::regclass;

  IF expected_owner IS NULL OR sales_owner IS DISTINCT FROM expected_owner THEN
    RAISE EXCEPTION 'SALES_0037_SALES_OWNER_INVALID';
  END IF;

  SELECT count(*) INTO index_count
    FROM pg_catalog.pg_indexes
   WHERE schemaname = 'public'
     AND tablename = 'sales'
     AND indexname IN (
       'sales_org_completed_at_idx',
       'sales_org_branch_completed_at_idx'
     );
  IF index_count <> 2 THEN
    RAISE EXCEPTION 'SALES_0037_REQUIRED_INDEXES_MISSING_FROM_PG_INDEXES';
  END IF;

  IF EXISTS (
    SELECT 1
      FROM (VALUES
        ('sales_org_completed_at_idx'),
        ('sales_org_branch_completed_at_idx')
      ) AS expected(index_name)
      LEFT JOIN pg_catalog.pg_class idx
        ON idx.relnamespace = 'public'::regnamespace
       AND idx.relname = expected.index_name
      LEFT JOIN pg_catalog.pg_index i ON i.indexrelid = idx.oid
     WHERE idx.oid IS NULL
        OR i.indrelid <> 'public.sales'::regclass
        OR NOT i.indisvalid
        OR NOT i.indisready
        OR NOT i.indislive
        OR idx.relowner <> sales_owner
  ) THEN
    RAISE EXCEPTION 'SALES_0037_INDEX_CATALOG_STATE_INVALID';
  END IF;

  SELECT pg_catalog.pg_get_indexdef('public.sales_org_completed_at_idx'::regclass)
    INTO index_definition;
  SELECT pg_catalog.pg_get_expr(i.indpred, i.indrelid)
    INTO index_predicate
    FROM pg_catalog.pg_index i
   WHERE i.indexrelid = 'public.sales_org_completed_at_idx'::regclass;
  IF index_definition NOT LIKE '%(organization_id, completed_at, id)%'
     OR index_predicate IS NULL
     OR pg_catalog.strpos(index_predicate, 'status = ''completed''') = 0 THEN
    RAISE EXCEPTION 'SALES_0037_ORG_COMPLETED_AT_INDEX_DEFINITION_INVALID';
  END IF;

  SELECT pg_catalog.pg_get_indexdef('public.sales_org_branch_completed_at_idx'::regclass)
    INTO index_definition;
  SELECT pg_catalog.pg_get_expr(i.indpred, i.indrelid)
    INTO index_predicate
    FROM pg_catalog.pg_index i
   WHERE i.indexrelid = 'public.sales_org_branch_completed_at_idx'::regclass;
  IF index_definition NOT LIKE '%(organization_id, branch_id, completed_at, id)%'
     OR index_predicate IS NULL
     OR pg_catalog.strpos(index_predicate, 'status = ''completed''') = 0 THEN
    RAISE EXCEPTION 'SALES_0037_ORG_BRANCH_COMPLETED_AT_INDEX_DEFINITION_INVALID';
  END IF;

  -- Preserve the existing 0015 sales checkout runtime grant contract.
  IF pg_catalog.has_database_privilege('microapp_migrator', pg_catalog.current_database(), 'CREATE')
     OR pg_catalog.has_database_privilege('microapp_runtime', pg_catalog.current_database(), 'CREATE')
     OR NOT pg_catalog.has_schema_privilege('microapp_migrator', 'public', 'CREATE')
     OR pg_catalog.has_schema_privilege('microapp_runtime', 'public', 'CREATE')
     OR NOT pg_catalog.has_table_privilege('microapp_runtime', 'public.sales', 'SELECT')
     OR NOT pg_catalog.has_table_privilege('microapp_runtime', 'public.sales', 'INSERT')
     OR NOT pg_catalog.has_column_privilege('microapp_runtime', 'public.sales', 'status', 'UPDATE')
     OR NOT pg_catalog.has_column_privilege('microapp_runtime', 'public.sales', 'completed_at', 'UPDATE')
     OR pg_catalog.has_table_privilege('microapp_runtime', 'public.sales', 'UPDATE')
     OR pg_catalog.has_column_privilege('microapp_runtime', 'public.sales', 'subtotal_usd', 'UPDATE')
     OR pg_catalog.has_table_privilege('microapp_runtime', 'public.sales', 'DELETE') THEN
    RAISE EXCEPTION 'SALES_0037_PRIVILEGE_BOUNDARY_CHANGED';
  END IF;
END;
$sales_0037_assertions$;

ROLLBACK;
