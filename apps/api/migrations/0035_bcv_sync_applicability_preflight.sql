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


-- Report a valid future publication that is durably recorded but is not yet
-- applicable because the weekday same-day confirmation boundary has not
-- arrived. This is informational only: it never authorizes checkout.
CREATE FUNCTION public.get_bcv_pending_prepublication_for_sync(p_now timestamptz DEFAULT NULL)
RETURNS TABLE(operation_date date, effective_date date)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $get_bcv_pending_prepublication_for_sync$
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
    SELECT v_target_date, selected.effective_date
      FROM (
        SELECT min(er.effective_date) AS effective_date
          FROM public.bcv_sync_state st
          JOIN public.bcv_sync_success_observations obs
            ON obs.last_success_at = st.last_success_at
           AND obs.last_outcome = st.last_outcome
           AND obs.last_error_code IS NULL
           AND obs.last_effective_date = st.last_effective_date
           AND obs.validation_status = 'valid'
           AND obs.exchange_rate_id IS NOT NULL
          JOIN public.exchange_rates er
            ON er.id = obs.exchange_rate_id
           AND er.source = 'BCV_OFFICIAL_HTML_V1'
           AND er.base_currency = 'USD' AND er.quote_currency = 'VES'
           AND er.rate = obs.rate_snapshot
           AND er.effective_date = obs.last_effective_date
           AND er.fetched_at = obs.rate_fetched_at
           AND er.validation_status = 'valid'
         WHERE st.singleton = true
           AND st.last_outcome IN ('inserted','unchanged')
           AND st.last_error_code IS NULL
           AND st.last_success_at < (v_target_date::timestamp AT TIME ZONE 'America/Caracas')
           AND er.effective_date > v_target_date
           AND er.effective_date <= v_target_date + 5
      ) selected
     WHERE selected.effective_date IS NOT NULL;
END;
$get_bcv_pending_prepublication_for_sync$;

ALTER FUNCTION public.get_bcv_pending_prepublication_for_sync(timestamptz) OWNER TO microapp_migrator;
REVOKE ALL ON FUNCTION public.get_bcv_pending_prepublication_for_sync(timestamptz)
  FROM PUBLIC, microapp_runtime, microapp_bcv_sync;
GRANT EXECUTE ON FUNCTION public.get_bcv_pending_prepublication_for_sync(timestamptz)
  TO microapp_bcv_sync;

COMMIT;
