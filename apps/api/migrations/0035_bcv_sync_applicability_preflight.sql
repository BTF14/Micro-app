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
-- helper delegates to the exact durable-observation selector used by checkout
-- and derives the target date from the database clock (same clock as the API).
-- The producer receives neither direct access to the evidence table nor the
-- selected exchange-rate amount/identifier.
CREATE FUNCTION public.get_bcv_applicable_rate_for_sync(p_now timestamptz DEFAULT NULL)
RETURNS TABLE(operation_date date, effective_date date, priority text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $get_bcv_applicable_rate_for_sync$
DECLARE
  v_now timestamptz := COALESCE(p_now, pg_catalog.clock_timestamp());
  v_caracas timestamp without time zone;
  v_operation_date date;
  v_target_date date;
BEGIN
  v_caracas := v_now AT TIME ZONE 'America/Caracas';
  v_operation_date := v_caracas::date;

  IF EXTRACT(ISODOW FROM v_caracas) BETWEEN 1 AND 5
     AND EXTRACT(HOUR FROM v_caracas) >= 16 THEN
    v_target_date := v_operation_date + 1;
  ELSE
    v_target_date := v_operation_date;
  END IF;

  RETURN QUERY
    SELECT v_target_date, selected.effective_date, selected.priority
      FROM public.select_bcv_rate_for_operation(v_target_date) AS selected;
END;
$get_bcv_applicable_rate_for_sync$;

ALTER FUNCTION public.get_bcv_applicable_rate_for_sync(timestamptz) OWNER TO microapp_migrator;
REVOKE ALL ON FUNCTION public.get_bcv_applicable_rate_for_sync(timestamptz)
  FROM PUBLIC, microapp_runtime, microapp_bcv_sync;
GRANT EXECUTE ON FUNCTION public.get_bcv_applicable_rate_for_sync(timestamptz)
  TO microapp_bcv_sync;



-- Confirm the rate applicable to the current operation date after a sync.
-- The preflight helper above intentionally checks the next target date after
-- 16:00 VET; the postcondition must instead match checkout's current date.
CREATE FUNCTION public.get_bcv_current_applicable_rate_for_sync(p_now timestamptz DEFAULT NULL)
RETURNS TABLE(operation_date date, effective_date date, priority text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $get_bcv_current_applicable_rate_for_sync$
DECLARE
  v_now timestamptz := COALESCE(p_now, pg_catalog.clock_timestamp());
  v_operation_date date;
BEGIN
  v_operation_date := (v_now AT TIME ZONE 'America/Caracas')::date;
  RETURN QUERY
    SELECT v_operation_date, selected.effective_date, selected.priority
      FROM public.select_bcv_rate_for_operation(v_operation_date) AS selected;
END;
$get_bcv_current_applicable_rate_for_sync$;

ALTER FUNCTION public.get_bcv_current_applicable_rate_for_sync(timestamptz) OWNER TO microapp_migrator;
REVOKE ALL ON FUNCTION public.get_bcv_current_applicable_rate_for_sync(timestamptz)
  FROM PUBLIC, microapp_runtime, microapp_bcv_sync;
GRANT EXECUTE ON FUNCTION public.get_bcv_current_applicable_rate_for_sync(timestamptz)
  TO microapp_bcv_sync;

COMMIT;
