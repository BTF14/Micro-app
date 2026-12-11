-- Run after migration 0035 on disposable PostgreSQL 18.
BEGIN;
DO $bcv_0035_assertions$
DECLARE
  fn oid := 'public.get_bcv_applicable_rate_for_sync(timestamptz)'::regprocedure::oid;
  fn_def text;
  current_fn oid := 'public.get_bcv_current_applicable_rate_for_sync(timestamptz)'::regprocedure::oid;
  current_def text;
  owner_name text;
  current_owner text;
BEGIN
  SELECT pg_catalog.pg_get_userbyid(proowner), pg_catalog.pg_get_functiondef(oid)
    INTO owner_name, fn_def
    FROM pg_catalog.pg_proc
   WHERE oid = fn;

  IF owner_name <> 'microapp_migrator'
     OR NOT (SELECT prosecdef FROM pg_catalog.pg_proc WHERE oid = fn)
     OR NOT (SELECT proconfig @> ARRAY['search_path=pg_catalog'] FROM pg_catalog.pg_proc WHERE oid = fn)
     OR pg_catalog.pg_get_function_result(fn) <> 'TABLE(operation_date date, effective_date date, priority text)' THEN
    RAISE EXCEPTION 'BCV_0035_APPLICABILITY_HELPER_SECURITY_CONTRACT_INVALID';
  END IF;

  IF NOT pg_catalog.has_function_privilege('microapp_bcv_sync', fn, 'EXECUTE')
     OR pg_catalog.has_function_privilege('microapp_runtime', fn, 'EXECUTE')
     OR EXISTS (
       SELECT 1
         FROM pg_catalog.aclexplode(COALESCE(
           (SELECT proacl FROM pg_catalog.pg_proc WHERE oid = fn),
           pg_catalog.acldefault('f', (SELECT proowner FROM pg_catalog.pg_proc WHERE oid = fn))
         )) acl
        WHERE acl.grantee = 0 AND acl.privilege_type = 'EXECUTE'
     ) THEN
    RAISE EXCEPTION 'BCV_0035_APPLICABILITY_HELPER_EXECUTE_ACL_INVALID';
  END IF;

  IF pg_catalog.has_function_privilege(
       'microapp_bcv_sync',
       'public.select_bcv_rate_for_operation(date)',
       'EXECUTE'
     )
     OR pg_catalog.has_table_privilege(
       'microapp_bcv_sync',
       'public.bcv_sync_success_observations',
       'SELECT'
     ) THEN
    RAISE EXCEPTION 'BCV_0035_PRODUCER_RECEIVED_BROAD_EVIDENCE_ACCESS';
  END IF;

  SELECT pg_catalog.pg_get_userbyid(proowner), pg_catalog.pg_get_functiondef(oid)
    INTO current_owner, current_def
    FROM pg_catalog.pg_proc WHERE oid = current_fn;

  IF current_owner <> 'microapp_migrator'
     OR NOT (SELECT prosecdef FROM pg_catalog.pg_proc WHERE oid = current_fn)
     OR NOT (SELECT proconfig @> ARRAY['search_path=pg_catalog'] FROM pg_catalog.pg_proc WHERE oid = current_fn)
     OR pg_catalog.pg_get_function_result(current_fn) <> 'TABLE(operation_date date, effective_date date, priority text)'
     OR NOT pg_catalog.has_function_privilege('microapp_bcv_sync', current_fn, 'EXECUTE')
     OR pg_catalog.has_function_privilege('microapp_runtime', current_fn, 'EXECUTE')
     OR EXISTS (
       SELECT 1
         FROM pg_catalog.aclexplode(COALESCE(
           (SELECT proacl FROM pg_catalog.pg_proc WHERE oid = current_fn),
           pg_catalog.acldefault('f', (SELECT proowner FROM pg_catalog.pg_proc WHERE oid = current_fn))
         )) acl
        WHERE acl.grantee = 0 AND acl.privilege_type = 'EXECUTE'
     )
     OR pg_catalog.strpos(current_def, 'public.select_bcv_rate_for_operation') = 0
     OR pg_catalog.strpos(current_def, 'v_operation_date') = 0
     OR pg_catalog.strpos(current_def, 'selected.rate') > 0
     OR pg_catalog.strpos(current_def, 'exchange_rate_id') > 0 THEN
    RAISE EXCEPTION 'BCV_0035_CURRENT_APPLICABILITY_HELPER_SECURITY_INVALID';
  END IF;

  IF pg_catalog.strpos(fn_def, 'public.select_bcv_rate_for_operation') = 0
     OR pg_catalog.strpos(fn_def, 'clock_timestamp') = 0
     OR pg_catalog.strpos(fn_def, 'America/Caracas') = 0
     OR pg_catalog.strpos(fn_def, 'ISODOW') = 0
     OR pg_catalog.strpos(fn_def, '>= 16') = 0
     OR pg_catalog.strpos(fn_def, 'selected.effective_date') = 0
     OR pg_catalog.strpos(fn_def, 'selected.priority') = 0
     OR pg_catalog.strpos(fn_def, 'selected.rate') > 0
     OR pg_catalog.strpos(fn_def, 'exchange_rate_id') > 0 THEN
    RAISE EXCEPTION 'BCV_0035_HELPER_DOES_NOT_DELEGATE_NARROWLY_OR_USE_CARACAS_CLOCK';
  END IF;

  -- Producer state reads must remain behind narrow SECURITY DEFINER helpers.
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_proc p
    WHERE p.oid='public.lock_bcv_sync_attempt()'::regprocedure
      AND p.prosecdef=true
      AND p.proowner=(SELECT oid FROM pg_catalog.pg_roles WHERE rolname='microapp_migrator')
      AND 'search_path=pg_catalog'=ANY(p.proconfig)
      AND pg_catalog.pg_get_function_result(p.oid)='TABLE(attempt_id uuid, last_effective_date date)'
      AND pg_catalog.has_function_privilege('microapp_bcv_sync',p.oid,'EXECUTE')
      AND NOT pg_catalog.has_function_privilege('microapp_runtime',p.oid,'EXECUTE')
      AND NOT EXISTS (
        SELECT 1 FROM pg_catalog.aclexplode(COALESCE(p.proacl,pg_catalog.acldefault('f',p.proowner))) acl
        WHERE acl.grantee=0 AND acl.privilege_type='EXECUTE'
      )
  ) OR NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_proc p
    WHERE p.oid='public.read_bcv_sync_attempt_state()'::regprocedure
      AND p.prosecdef=true
      AND p.proowner=(SELECT oid FROM pg_catalog.pg_roles WHERE rolname='microapp_migrator')
      AND 'search_path=pg_catalog'=ANY(p.proconfig)
      AND pg_catalog.pg_get_function_result(p.oid)='TABLE(attempt_id uuid, last_outcome text, last_effective_date date)'
      AND pg_catalog.has_function_privilege('microapp_bcv_sync',p.oid,'EXECUTE')
      AND NOT pg_catalog.has_function_privilege('microapp_runtime',p.oid,'EXECUTE')
      AND NOT EXISTS (
        SELECT 1 FROM pg_catalog.aclexplode(COALESCE(p.proacl,pg_catalog.acldefault('f',p.proowner))) acl
        WHERE acl.grantee=0 AND acl.privilege_type='EXECUTE'
      )
  ) THEN
    RAISE EXCEPTION 'BCV_0035_PRODUCER_STATE_HELPER_SECURITY_CONTRACT_INVALID';
  END IF;

  IF pg_catalog.has_column_privilege('microapp_bcv_sync','public.bcv_sync_state','last_effective_date','SELECT')
     OR pg_catalog.has_table_privilege('microapp_bcv_sync','public.bcv_sync_state','SELECT') THEN
    RAISE EXCEPTION 'BCV_0035_PRODUCER_DIRECT_STATE_READ_FORBIDDEN';
  END IF;

END;
$bcv_0035_assertions$;
ROLLBACK;
