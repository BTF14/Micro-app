BEGIN;

DO $preflight$
BEGIN
  IF current_user <> 'microapp_migrator' OR session_user <> 'microapp_migrator' THEN
    RAISE EXCEPTION 'CATALOG_INDEX_MIGRATION_MUST_USE_DIRECT_MICROAPP_MIGRATOR_LOGIN';
  END IF;
END;
$preflight$;

CREATE INDEX products_org_lower_sku_idx
  ON public.products (organization_id, lower(sku));

CREATE INDEX products_org_lower_name_id_idx
  ON public.products (organization_id, lower(name) ASC, id ASC);

CREATE INDEX products_org_created_at_id_idx
  ON public.products (organization_id, created_at DESC, id DESC);

-- The new index preserves the old organization/name prefix and adds the id
-- tiebreaker required by keyset pagination, avoiding duplicate write work.
DROP INDEX IF EXISTS public.products_org_name_lower_idx;

COMMIT;
