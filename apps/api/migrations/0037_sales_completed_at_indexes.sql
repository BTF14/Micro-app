BEGIN;

DO $preflight$
BEGIN
  IF current_user <> 'microapp_migrator' OR session_user <> 'microapp_migrator' THEN
    RAISE EXCEPTION 'SALES_COMPLETED_AT_INDEX_MIGRATION_MUST_USE_DIRECT_MICROAPP_MIGRATOR_LOGIN';
  END IF;
END;
$preflight$;

CREATE INDEX IF NOT EXISTS sales_org_completed_at_idx
  ON public.sales (organization_id, completed_at, id)
  WHERE status = 'completed';

CREATE INDEX IF NOT EXISTS sales_org_branch_completed_at_idx
  ON public.sales (organization_id, branch_id, completed_at, id)
  WHERE status = 'completed';

COMMIT;
