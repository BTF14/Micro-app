
-- Tenant invitation privacy, BCV producer boundary and platform suspension.
BEGIN;

-- Keep the narrow bootstrap column grants from migrations 0024/0032, but
-- remove any residual table-level DML privilege.
REVOKE INSERT, UPDATE, DELETE ON TABLE public.organization_members FROM microapp_runtime;

-- SECURITY INVOKER is intentional: current_user remains the active producer
-- role for direct logins and SET ROLE sessions. Do not convert to DEFINER.
CREATE OR REPLACE FUNCTION public.guard_bcv_exchange_rate_producer()
RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, public
AS $guard_bcv_exchange_rate_producer$
DECLARE
  v_today date := (pg_catalog.clock_timestamp() AT TIME ZONE 'America/Caracas')::date;
  v_baseline numeric;
BEGIN
  IF current_user = 'microapp_bcv_sync' OR session_user = 'microapp_bcv_sync' THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.source IS DISTINCT FROM 'BCV_OFFICIAL_HTML_V1'
         OR NEW.base_currency IS DISTINCT FROM 'USD'
         OR NEW.quote_currency IS DISTINCT FROM 'VES'
         OR NEW.rate IS NULL OR NEW.rate <= 0
         OR NEW.validation_status IS DISTINCT FROM 'valid'
         OR NEW.effective_date IS NULL
         OR NEW.effective_date NOT BETWEEN v_today - 7 AND v_today + 5 THEN
        RAISE EXCEPTION 'BCV_PRODUCER_INSERT_INVALID' USING ERRCODE = '23514';
      END IF;
      v_baseline := public.get_recent_bcv_rate_baseline(NEW.effective_date);
      IF v_baseline IS NOT NULL AND
         (v_baseline <= 0 OR pg_catalog.abs(NEW.rate - v_baseline) / v_baseline > 0.35) THEN
        RAISE EXCEPTION 'BCV_RATE_OUTSIDE_ALLOWED_BOUNDS' USING ERRCODE = '23514';
      END IF;
      RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
      IF OLD.validation_status IS DISTINCT FROM 'valid'
         OR NEW.validation_status IS DISTINCT FROM 'stale'
         OR NEW.rate IS DISTINCT FROM OLD.rate
         OR NEW.source IS DISTINCT FROM OLD.source
         OR NEW.effective_date IS DISTINCT FROM OLD.effective_date
         OR NEW.base_currency IS DISTINCT FROM OLD.base_currency
         OR NEW.quote_currency IS DISTINCT FROM OLD.quote_currency
         OR NEW.fetched_at IS DISTINCT FROM OLD.fetched_at THEN
        RAISE EXCEPTION 'BCV_PRODUCER_UPDATE_TRANSITION_INVALID' USING ERRCODE = '23514';
      END IF;
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'BCV_PRODUCER_OPERATION_INVALID' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$guard_bcv_exchange_rate_producer$;
ALTER FUNCTION public.guard_bcv_exchange_rate_producer() OWNER TO microapp_migrator;
REVOKE ALL ON FUNCTION public.guard_bcv_exchange_rate_producer() FROM PUBLIC;

DROP TRIGGER IF EXISTS exchange_rates_bcv_producer_insert_guard ON public.exchange_rates;
DROP TRIGGER IF EXISTS exchange_rates_bcv_producer_update_guard ON public.exchange_rates;
CREATE TRIGGER exchange_rates_bcv_producer_insert_guard
BEFORE INSERT ON public.exchange_rates
FOR EACH ROW EXECUTE FUNCTION public.guard_bcv_exchange_rate_producer();
CREATE TRIGGER exchange_rates_bcv_producer_update_guard
BEFORE UPDATE ON public.exchange_rates
FOR EACH ROW EXECUTE FUNCTION public.guard_bcv_exchange_rate_producer();

-- Add declined as a terminal invitation state while retaining the existing
-- accepted/revoked invariants.
DO $drop_invitation_status_checks$
DECLARE c record;
BEGIN
  FOR c IN
    SELECT conname FROM pg_catalog.pg_constraint
     WHERE conrelid = 'public.organization_invitations'::regclass
       AND contype = 'c'
       AND pg_catalog.pg_get_constraintdef(oid) ILIKE '%status%'
  LOOP
    EXECUTE pg_catalog.format('ALTER TABLE public.organization_invitations DROP CONSTRAINT %I', c.conname);
  END LOOP;
END;
$drop_invitation_status_checks$;
ALTER TABLE public.organization_invitations
  ADD CONSTRAINT organization_invitations_status_check
    CHECK (status IN ('pending','accepted','revoked','declined')),
  ADD CONSTRAINT organization_invitations_state_check CHECK (
    (status='pending' AND accepted_user_id IS NULL AND accepted_at IS NULL AND revoked_at IS NULL AND revoked_by_user_id IS NULL)
    OR (status='accepted' AND accepted_user_id IS NOT NULL AND accepted_at IS NOT NULL AND revoked_at IS NULL AND revoked_by_user_id IS NULL)
    OR (status='revoked' AND accepted_user_id IS NULL AND accepted_at IS NULL AND revoked_at IS NOT NULL AND revoked_by_user_id IS NOT NULL)
    OR (status='declined' AND accepted_user_id IS NULL AND accepted_at IS NULL AND revoked_at IS NULL AND revoked_by_user_id IS NULL)
  );

-- Invitations are always pending for an address that is not already an active
-- member of this organization. No user/account lookup can reveal cross-tenant
-- identity or auto-enroll an existing account.
CREATE OR REPLACE FUNCTION public.invite_organization_member(
  p_organization_id uuid, p_actor_user_id uuid, p_email text, p_role text, p_note text
) RETURNS TABLE(invitation_id uuid,user_id uuid,status text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog, public
AS $invite_organization_member$
DECLARE
  v_email text;
  v_member public.organization_members%ROWTYPE;
  v_inv uuid;
BEGIN
  PERFORM 1
    FROM public.organization_members m
    JOIN public.app_users u ON u.id=m.user_id
   WHERE m.organization_id=p_organization_id AND m.user_id=p_actor_user_id
     AND m.role='owner' AND m.is_active AND u.is_active
   FOR UPDATE OF m,u;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORGANIZATION_MEMBER_MANAGEMENT_FORBIDDEN' USING ERRCODE='42501'; END IF;
  IF p_role IS NULL OR p_role NOT IN ('admin','cashier','inventory') THEN
    RAISE EXCEPTION 'ORGANIZATION_INVITATION_ROLE_INVALID' USING ERRCODE='22023';
  END IF;
  v_email := lower(btrim(p_email));
  IF p_email IS NULL OR length(v_email) NOT BETWEEN 3 AND 320
     OR v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     OR v_email ~ '[[:cntrl:]]'
     OR (p_note IS NOT NULL AND (length(p_note)>500 OR p_note ~ '[[:cntrl:]]')) THEN
    RAISE EXCEPTION 'ORGANIZATION_INVITATION_EMAIL_INVALID' USING ERRCODE='22023';
  END IF;

  SELECT m.* INTO v_member
    FROM public.organization_members m
    JOIN public.app_users u ON u.id=m.user_id
   WHERE m.organization_id=p_organization_id AND lower(u.email)=v_email
   FOR UPDATE OF m,u;
  IF FOUND THEN
    IF v_member.role='owner' THEN RAISE EXCEPTION 'ORGANIZATION_OWNER_ROLE_IMMUTABLE' USING ERRCODE='42501'; END IF;
    IF v_member.is_active THEN RAISE EXCEPTION 'ORGANIZATION_MEMBER_ALREADY_ACTIVE' USING ERRCODE='23505'; END IF;
  END IF;

  INSERT INTO public.auth_allowlist(email,is_active,added_by,note)
  VALUES(v_email,true,p_actor_user_id::text,p_note)
  ON CONFLICT (lower(email)) DO UPDATE SET is_active=true,updated_at=pg_catalog.clock_timestamp();

  INSERT INTO public.organization_invitations(organization_id,email,role,note,invited_by_user_id)
  VALUES(p_organization_id,v_email,p_role,p_note,p_actor_user_id)
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_inv;
  IF v_inv IS NULL THEN
    SELECT i.id INTO v_inv FROM public.organization_invitations i
     WHERE i.organization_id=p_organization_id AND lower(i.email)=v_email AND i.status='pending'
     FOR UPDATE;
  END IF;

  INSERT INTO public.audit_logs(organization_id,actor_user_id,action,entity_type,entity_id,metadata)
  VALUES(p_organization_id,p_actor_user_id,'organization_invitation.created_or_refreshed',
    'organization_invitation',v_inv::text,
    pg_catalog.jsonb_build_object('email',v_email,'role',p_role,'note',p_note));
  RETURN QUERY SELECT v_inv,NULL::uuid,'pending'::text;
END;
$invite_organization_member$;
ALTER FUNCTION public.invite_organization_member(uuid,uuid,text,text,text) OWNER TO microapp_migrator;

CREATE OR REPLACE FUNCTION public.list_user_pending_invitations(p_user_id uuid)
RETURNS TABLE(
  id uuid, organization_id uuid, organization_name text, organization_slug text,
  role text, note text, created_at timestamptz
)
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog, public
AS $list_user_pending_invitations$
  SELECT i.id,i.organization_id,o.name,o.slug,i.role,i.note,i.created_at
    FROM public.app_users u
    JOIN public.organization_invitations i ON lower(i.email)=lower(u.email)
    JOIN public.organizations o ON o.id=i.organization_id
   WHERE u.id=p_user_id AND u.is_active AND u.google_sub IS NOT NULL
     AND i.status='pending' AND o.is_active
   ORDER BY i.created_at,i.id
$list_user_pending_invitations$;
ALTER FUNCTION public.list_user_pending_invitations(uuid) OWNER TO microapp_migrator;
REVOKE ALL ON FUNCTION public.list_user_pending_invitations(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_user_pending_invitations(uuid) TO microapp_runtime;

CREATE OR REPLACE FUNCTION public.respond_organization_invitation(
  p_user_id uuid,p_invitation_id uuid,p_accept boolean
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog, public
AS $respond_organization_invitation$
DECLARE
  v_user public.app_users%ROWTYPE;
  v_inv public.organization_invitations%ROWTYPE;
  v_old_role text;
  v_old_active boolean;
BEGIN
  IF p_accept IS NULL THEN RAISE EXCEPTION 'ORGANIZATION_INVITATION_RESPONSE_INVALID' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_user FROM public.app_users
   WHERE id=p_user_id AND is_active AND google_sub IS NOT NULL FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORGANIZATION_INVITATION_NOT_AVAILABLE' USING ERRCODE='42501'; END IF;
  SELECT i.* INTO v_inv
    FROM public.organization_invitations i
    JOIN public.organizations o ON o.id=i.organization_id AND o.is_active
   WHERE i.id=p_invitation_id AND i.status='pending'
     AND lower(i.email)=lower(v_user.email)
   FOR UPDATE OF i;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORGANIZATION_INVITATION_NOT_AVAILABLE' USING ERRCODE='P0002'; END IF;

  IF p_accept THEN
    SELECT role,is_active INTO v_old_role,v_old_active
      FROM public.organization_members
     WHERE organization_id=v_inv.organization_id AND user_id=p_user_id
     FOR UPDATE;
    IF FOUND THEN
      IF v_old_role='owner' THEN RAISE EXCEPTION 'ORGANIZATION_OWNER_ROLE_IMMUTABLE' USING ERRCODE='42501'; END IF;
      IF v_old_active THEN RAISE EXCEPTION 'ORGANIZATION_MEMBER_ALREADY_ACTIVE' USING ERRCODE='23505'; END IF;
      UPDATE public.organization_members SET role=v_inv.role,is_active=true,updated_at=pg_catalog.clock_timestamp()
       WHERE organization_id=v_inv.organization_id AND user_id=p_user_id;
    ELSE
      INSERT INTO public.organization_members(organization_id,user_id,role,is_active)
      VALUES(v_inv.organization_id,p_user_id,v_inv.role,true);
    END IF;
    UPDATE public.organization_invitations
       SET status='accepted',accepted_user_id=p_user_id,accepted_at=pg_catalog.clock_timestamp(),
           updated_at=pg_catalog.clock_timestamp()
     WHERE id=p_invitation_id;
    INSERT INTO public.audit_logs(organization_id,actor_user_id,action,entity_type,entity_id,metadata)
    VALUES(v_inv.organization_id,p_user_id,'organization_invitation.accepted','organization_invitation',
      p_invitation_id::text,pg_catalog.jsonb_build_object('role',v_inv.role,'email',v_inv.email));
  ELSE
    UPDATE public.organization_invitations SET status='declined',updated_at=pg_catalog.clock_timestamp()
     WHERE id=p_invitation_id;
    -- A decliner is not yet a member, and audit_logs deliberately requires
    -- non-null actors to belong to the organization. Keep the event without
    -- inventing membership or attributing it to the inviter.
    INSERT INTO public.audit_logs(organization_id,actor_user_id,action,entity_type,entity_id,metadata)
    VALUES(v_inv.organization_id,NULL,'organization_invitation.declined','organization_invitation',
      p_invitation_id::text,pg_catalog.jsonb_build_object('responding_user_id',p_user_id,'role',v_inv.role,'email',v_inv.email));
  END IF;
END;
$respond_organization_invitation$;
ALTER FUNCTION public.respond_organization_invitation(uuid,uuid,boolean) OWNER TO microapp_migrator;
REVOKE ALL ON FUNCTION public.respond_organization_invitation(uuid,uuid,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.respond_organization_invitation(uuid,uuid,boolean) TO microapp_runtime;

CREATE OR REPLACE FUNCTION public.set_organization_member_access(
 p_organization_id uuid,p_actor_user_id uuid,p_target_user_id uuid,p_role text,p_is_active boolean
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog, public
AS $set_organization_member_access$
DECLARE v_email text; v_old_role text; v_old_active boolean;
BEGIN
  PERFORM 1 FROM public.organization_members m JOIN public.app_users u ON u.id=m.user_id
   WHERE m.organization_id=p_organization_id AND m.user_id=p_actor_user_id
     AND m.role='owner' AND m.is_active AND u.is_active FOR UPDATE OF m,u;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORGANIZATION_MEMBER_MANAGEMENT_FORBIDDEN' USING ERRCODE='42501'; END IF;
  IF p_role IS NULL OR p_role NOT IN ('admin','cashier','inventory') THEN RAISE EXCEPTION 'ORGANIZATION_MEMBER_ROLE_INVALID' USING ERRCODE='22023'; END IF;
  IF p_target_user_id=p_actor_user_id THEN RAISE EXCEPTION 'ORGANIZATION_MEMBER_SELF_MODIFICATION_FORBIDDEN' USING ERRCODE='42501'; END IF;
  SELECT u.email,m.role,m.is_active INTO v_email,v_old_role,v_old_active
    FROM public.app_users u JOIN public.organization_members m ON m.user_id=u.id
   WHERE m.organization_id=p_organization_id AND m.user_id=p_target_user_id FOR UPDATE OF u,m;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORGANIZATION_MEMBER_NOT_FOUND' USING ERRCODE='P0002'; END IF;
  IF v_old_role='owner' THEN RAISE EXCEPTION 'ORGANIZATION_OWNER_ROLE_IMMUTABLE' USING ERRCODE='42501'; END IF;
  IF NOT p_is_active
     AND EXISTS(SELECT 1 FROM public.register_shifts s WHERE s.organization_id=p_organization_id
       AND s.cashier_user_id=p_target_user_id AND s.closed_at IS NULL) THEN
    RAISE EXCEPTION 'ORGANIZATION_MEMBER_HAS_OPEN_REGISTER_SHIFT' USING ERRCODE='23514';
  END IF;
  IF v_old_role IN ('owner','admin','cashier') AND p_role NOT IN ('owner','admin','cashier')
     AND EXISTS(SELECT 1 FROM public.register_shifts s WHERE s.organization_id=p_organization_id
       AND s.cashier_user_id=p_target_user_id AND s.closed_at IS NULL) THEN
    RAISE EXCEPTION 'REGISTER_SHIFT_OPEN_OWNER_ROLE_CANNOT_BE_DOWNGRADED' USING ERRCODE='23514';
  END IF;
  UPDATE public.organization_members SET role=p_role,is_active=p_is_active,updated_at=pg_catalog.clock_timestamp()
   WHERE organization_id=p_organization_id AND user_id=p_target_user_id;
  IF NOT p_is_active THEN
    UPDATE public.branch_memberships SET is_active=false,updated_at=pg_catalog.clock_timestamp()
     WHERE organization_id=p_organization_id AND user_id=p_target_user_id AND is_active;
    IF NOT EXISTS(SELECT 1 FROM public.organization_members m JOIN public.organizations o ON o.id=m.organization_id
      WHERE m.user_id=p_target_user_id AND m.is_active AND o.is_active)
      AND NOT EXISTS(SELECT 1 FROM public.platform_admins pa JOIN public.app_users u ON u.id=pa.user_id
        WHERE pa.user_id=p_target_user_id AND pa.is_active AND u.is_active) THEN
      UPDATE public.auth_sessions SET revoked_at=pg_catalog.clock_timestamp()
       WHERE user_id=p_target_user_id AND revoked_at IS NULL;
    END IF;
    IF NOT EXISTS(SELECT 1 FROM public.organization_members m JOIN public.organizations o ON o.id=m.organization_id
      WHERE m.user_id=p_target_user_id AND m.is_active AND o.is_active)
      AND NOT EXISTS(SELECT 1 FROM public.platform_admins pa JOIN public.app_users u ON u.id=pa.user_id
        WHERE pa.user_id=p_target_user_id AND pa.is_active AND u.is_active)
      AND NOT EXISTS(SELECT 1 FROM public.organization_invitations i WHERE lower(i.email)=lower(v_email)
        AND i.status='pending' AND i.organization_id<>p_organization_id) THEN
      UPDATE public.auth_allowlist SET is_active=false,updated_at=pg_catalog.clock_timestamp()
       WHERE lower(email)=lower(v_email);
    END IF;
  ELSE
    UPDATE public.auth_allowlist SET is_active=true,updated_at=pg_catalog.clock_timestamp()
     WHERE lower(email)=lower(v_email);
  END IF;
  INSERT INTO public.audit_logs(organization_id,actor_user_id,action,entity_type,entity_id,metadata)
  VALUES(p_organization_id,p_actor_user_id,'organization_member.access_updated','organization_member',p_target_user_id::text,
    pg_catalog.jsonb_build_object('old_role',v_old_role,'new_role',p_role,'old_active',v_old_active,'new_active',p_is_active));
END;
$set_organization_member_access$;
ALTER FUNCTION public.set_organization_member_access(uuid,uuid,uuid,text,boolean) OWNER TO microapp_migrator;

-- Retain all original scope protections. Only the platform RPC can opt into
-- organization suspension while a shift remains open.
CREATE OR REPLACE FUNCTION public.prevent_scope_deactivation_with_open_register_shift()
RETURNS trigger LANGUAGE plpgsql
AS $prevent_scope_deactivation_with_open_register_shift$
DECLARE
  old_row jsonb := pg_catalog.to_jsonb(OLD);
  new_row jsonb := pg_catalog.to_jsonb(NEW);
  has_open_shift boolean := false;
BEGIN
  IF TG_TABLE_NAME='organizations' THEN
    IF pg_catalog.current_setting('microapp.allow_platform_org_suspension',true) IS DISTINCT FROM 'on'
       AND (old_row->>'is_active')::boolean AND NOT (new_row->>'is_active')::boolean THEN
      SELECT EXISTS(SELECT 1 FROM public.register_shifts s
        WHERE s.organization_id=(old_row->>'id')::uuid AND s.closed_at IS NULL) INTO has_open_shift;
    END IF;
  ELSIF TG_TABLE_NAME='registers' THEN
    IF (old_row->>'is_active')::boolean AND NOT (new_row->>'is_active')::boolean THEN
      SELECT EXISTS(SELECT 1 FROM public.register_shifts s WHERE s.organization_id=(old_row->>'organization_id')::uuid
        AND s.branch_id=(old_row->>'branch_id')::uuid AND s.register_id=(old_row->>'id')::uuid AND s.closed_at IS NULL) INTO has_open_shift;
    END IF;
  ELSIF TG_TABLE_NAME='branches' THEN
    IF (old_row->>'is_active')::boolean AND NOT (new_row->>'is_active')::boolean THEN
      SELECT EXISTS(SELECT 1 FROM public.register_shifts s WHERE s.organization_id=(old_row->>'organization_id')::uuid
        AND s.branch_id=(old_row->>'id')::uuid AND s.closed_at IS NULL) INTO has_open_shift;
    END IF;
  ELSIF TG_TABLE_NAME='branch_memberships' THEN
    IF (old_row->>'is_active')::boolean AND NOT (new_row->>'is_active')::boolean THEN
      SELECT EXISTS(SELECT 1 FROM public.register_shifts s WHERE s.organization_id=(old_row->>'organization_id')::uuid
        AND s.branch_id=(old_row->>'branch_id')::uuid AND s.cashier_user_id=(old_row->>'user_id')::uuid AND s.closed_at IS NULL) INTO has_open_shift;
    END IF;
  ELSIF TG_TABLE_NAME='organization_members' THEN
    IF ((old_row->>'is_active')::boolean AND NOT (new_row->>'is_active')::boolean)
       OR ((old_row->>'role') IN ('owner','admin','cashier') AND (new_row->>'role') NOT IN ('owner','admin','cashier')) THEN
      SELECT EXISTS(SELECT 1 FROM public.register_shifts s WHERE s.organization_id=(old_row->>'organization_id')::uuid
        AND s.cashier_user_id=(old_row->>'user_id')::uuid AND s.closed_at IS NULL) INTO has_open_shift;
    END IF;
  ELSIF TG_TABLE_NAME='app_users' THEN
    IF (old_row->>'is_active')::boolean AND NOT (new_row->>'is_active')::boolean THEN
      SELECT EXISTS(SELECT 1 FROM public.register_shifts s WHERE s.cashier_user_id=(old_row->>'id')::uuid AND s.closed_at IS NULL) INTO has_open_shift;
    END IF;
  END IF;
  IF has_open_shift THEN
    RAISE EXCEPTION 'REGISTER_SHIFT_OPEN_SCOPE_CANNOT_BE_DEACTIVATED' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END;
$prevent_scope_deactivation_with_open_register_shift$;
ALTER FUNCTION public.prevent_scope_deactivation_with_open_register_shift() OWNER TO microapp_migrator;

CREATE OR REPLACE FUNCTION public.platform_set_organization_active(
 p_actor_user_id uuid,p_organization_id uuid,p_is_active boolean,p_reason text DEFAULT NULL
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog, public
AS $platform_set_organization_active$
DECLARE v_old boolean;
BEGIN
  PERFORM 1 FROM public.platform_admins pa JOIN public.app_users u ON u.id=pa.user_id
   WHERE pa.user_id=p_actor_user_id AND pa.is_active AND u.is_active AND u.google_sub IS NOT NULL
   FOR UPDATE OF pa,u;
  IF NOT FOUND THEN RAISE EXCEPTION 'PLATFORM_ADMIN_FORBIDDEN' USING ERRCODE='42501'; END IF;
  IF p_is_active IS NULL OR (p_reason IS NOT NULL AND length(p_reason)>500) THEN
    RAISE EXCEPTION 'PLATFORM_ORGANIZATION_INPUT_INVALID' USING ERRCODE='22023';
  END IF;
  SELECT is_active INTO v_old FROM public.organizations WHERE id=p_organization_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'PLATFORM_ORGANIZATION_NOT_FOUND' USING ERRCODE='P0002'; END IF;

  PERFORM pg_catalog.set_config('microapp.allow_platform_org_suspension','on',true);
  UPDATE public.organizations SET is_active=p_is_active,updated_at=pg_catalog.clock_timestamp()
   WHERE id=p_organization_id;
  PERFORM pg_catalog.set_config('microapp.allow_platform_org_suspension','off',true);

  IF NOT p_is_active THEN
    UPDATE public.auth_sessions s SET revoked_at=pg_catalog.clock_timestamp()
     WHERE s.revoked_at IS NULL
       AND s.user_id IN (SELECT m.user_id FROM public.organization_members m WHERE m.organization_id=p_organization_id)
       AND NOT EXISTS (
         SELECT 1 FROM public.organization_members m JOIN public.organizations o ON o.id=m.organization_id AND o.is_active
          WHERE m.user_id=s.user_id AND m.is_active AND m.organization_id<>p_organization_id
       )
       AND NOT EXISTS (
         SELECT 1 FROM public.platform_admins pa JOIN public.app_users u ON u.id=pa.user_id
          WHERE pa.user_id=s.user_id AND pa.is_active AND u.is_active
       );
  END IF;
  INSERT INTO public.platform_audit_logs(actor_user_id,action,target_organization_id,metadata)
  VALUES(p_actor_user_id,CASE WHEN p_is_active THEN 'organization.activated' ELSE 'organization.suspended' END,
    p_organization_id,pg_catalog.jsonb_build_object('old_is_active',v_old,'new_is_active',p_is_active,'reason',p_reason));
  INSERT INTO public.audit_logs(organization_id,actor_user_id,action,entity_type,entity_id,metadata)
  VALUES(p_organization_id,NULL,'organization.platform_status_updated','organization',p_organization_id::text,
    pg_catalog.jsonb_build_object('platform_admin',true,'platform_actor_user_id',p_actor_user_id,
      'old_is_active',v_old,'new_is_active',p_is_active,'reason',p_reason));
END;
$platform_set_organization_active$;
ALTER FUNCTION public.platform_set_organization_active(uuid,uuid,boolean,text) OWNER TO microapp_migrator;

COMMIT;
