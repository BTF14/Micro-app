BEGIN;

DO $preflight$
BEGIN
  IF current_user <> 'microapp_migrator' OR session_user <> 'microapp_migrator' THEN
    RAISE EXCEPTION 'BCV_APPLICABILITY_HELPER_MIGRATION_MUST_USE_DIRECT_MICROAPP_MIGRATOR_LOGIN';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'microapp_runtime')
     OR NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'microapp_bcv_sync') THEN
    RAISE EXCEPTION 'BCV_APPLICABILITY_HELPER_REQUIRED_ROLES_MISSING';
  END IF;
END;
$preflight$;

-- Expose only the decision metadata needed by the isolated producer. The
-- helper delegates to the exact durable-observation selector used by checkout;
-- the producer receives neither direct access to the evidence table nor the
-- selected exchange-rate amount/identifier.
CREATE FUNCTION public.get_bcv_applicable_rate_for_sync(p_operation_date date)
RETURNS TABLE(effective_date date, priority text)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog
AS $get_bcv_applicable_rate_for_sync$
  SELECT selected.effective_date, selected.priority
    FROM public.select_bcv_rate_for_operation(p_operation_date) AS selected;
$get_bcv_applicable_rate_for_sync$;

ALTER FUNCTION public.get_bcv_applicable_rate_for_sync(date) OWNER TO microapp_migrator;
REVOKE ALL ON FUNCTION public.get_bcv_applicable_rate_for_sync(date)
  FROM PUBLIC, microapp_runtime, microapp_bcv_sync;
GRANT EXECUTE ON FUNCTION public.get_bcv_applicable_rate_for_sync(date)
  TO microapp_bcv_sync;

COMMIT;
