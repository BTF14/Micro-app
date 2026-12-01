
-- Run after migration 0034 on disposable PostgreSQL 18. Always roll back fixtures.
BEGIN;
-- Assertion functions write append-only audit rows; PostgreSQL sequences are
-- non-transactional, so preserve their exact pre-test state across ROLLBACK.
CREATE TEMP TABLE _0034_sequence_state AS
SELECT 'audit_logs_id_seq'::text AS sequence_name,last_value,is_called FROM public.audit_logs_id_seq
UNION ALL
SELECT 'platform_audit_logs_id_seq'::text AS sequence_name,last_value,is_called FROM public.platform_audit_logs_id_seq;

DO $contract$
DECLARE fn oid; cfg text[]; definer boolean; owner_name text;
BEGIN
 IF pg_catalog.has_table_privilege('microapp_runtime','public.organization_members','INSERT')
 OR pg_catalog.has_table_privilege('microapp_runtime','public.organization_members','UPDATE')
 OR pg_catalog.has_table_privilege('microapp_runtime','public.organization_members','DELETE')
 THEN RAISE EXCEPTION '0034_RUNTIME_MEMBER_TABLE_DML_NOT_REVOKED'; END IF;
 IF EXISTS (
   SELECT 1 FROM pg_catalog.pg_attribute a
    WHERE a.attrelid='public.organization_members'::regclass
      AND a.attnum>0 AND NOT a.attisdropped
      AND (pg_catalog.has_column_privilege('microapp_runtime',a.attrelid,a.attname,'INSERT')
        OR pg_catalog.has_column_privilege('microapp_runtime',a.attrelid,a.attname,'UPDATE'))
 ) THEN RAISE EXCEPTION '0034_RUNTIME_MEMBER_COLUMN_DML_NOT_REVOKED'; END IF;
 fn:=pg_catalog.to_regprocedure('public.guard_bcv_exchange_rate_producer()');
 SELECT proconfig,prosecdef,pg_catalog.pg_get_userbyid(proowner) INTO cfg,definer,owner_name FROM pg_catalog.pg_proc WHERE oid=fn;
 IF fn IS NULL OR definer OR owner_name<>'microapp_migrator' OR NOT(cfg @> ARRAY['search_path=pg_catalog, public'])
 OR pg_catalog.pg_get_functiondef(fn) NOT ILIKE '%current_user = ''microapp_bcv_sync'' OR session_user = ''microapp_bcv_sync''%'
 THEN RAISE EXCEPTION '0034_BCV_TRIGGER_SECURITY_CONTRACT_INVALID'; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_catalog.pg_trigger WHERE tgrelid='public.exchange_rates'::regclass AND tgname='exchange_rates_bcv_producer_insert_guard' AND NOT tgisinternal)
 OR NOT EXISTS(SELECT 1 FROM pg_catalog.pg_trigger WHERE tgrelid='public.exchange_rates'::regclass AND tgname='exchange_rates_bcv_producer_update_guard' AND NOT tgisinternal)
 THEN RAISE EXCEPTION '0034_BCV_TRIGGERS_MISSING'; END IF;
 IF pg_catalog.pg_get_functiondef('public.invite_organization_member(uuid,uuid,text,text,text)'::regprocedure) NOT ILIKE '%p_role NOT IN (''admin'',''cashier'',''inventory'')%'
 OR pg_catalog.pg_get_functiondef('public.invite_organization_member(uuid,uuid,text,text,text)'::regprocedure) ILIKE '%INVITED_USER_REQUIRES_GOOGLE_LINK%'
 OR pg_catalog.pg_get_functiondef('public.invite_organization_member(uuid,uuid,text,text,text)'::regprocedure) ILIKE '%INVITED_USER_INACTIVE%'
 THEN RAISE EXCEPTION '0034_INVITATION_ORACLE_REMAINS'; END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_catalog.pg_constraint WHERE conrelid='public.organization_invitations'::regclass AND conname='organization_invitations_status_check' AND pg_catalog.pg_get_constraintdef(oid) ILIKE '%declined%')
 THEN RAISE EXCEPTION '0034_DECLINED_STATE_MISSING'; END IF;
 IF NOT pg_catalog.has_function_privilege('microapp_runtime','public.list_user_pending_invitations(uuid)','EXECUTE')
 OR NOT pg_catalog.has_function_privilege('microapp_runtime','public.respond_organization_invitation(uuid,uuid,boolean)','EXECUTE')
 OR EXISTS(SELECT 1 FROM pg_catalog.aclexplode((SELECT proacl FROM pg_catalog.pg_proc WHERE oid='public.respond_organization_invitation(uuid,uuid,boolean)'::regprocedure)) a WHERE a.grantee=0 AND a.privilege_type='EXECUTE')
 THEN RAISE EXCEPTION '0034_INVITATION_RPC_ACL_INVALID'; END IF;
 IF pg_catalog.pg_get_functiondef('public.set_organization_member_access(uuid,uuid,uuid,text,boolean)'::regprocedure) NOT ILIKE '%v_old_role IN (''owner'',''admin'',''cashier'') AND p_role NOT IN (''owner'',''admin'',''cashier'')%'
 THEN RAISE EXCEPTION '0034_ROLE_TRANSITION_RULE_MISSING'; END IF;
 IF pg_catalog.pg_get_functiondef('public.platform_set_organization_active(uuid,uuid,boolean,text)'::regprocedure) NOT ILIKE '%microapp.allow_platform_org_suspension%'
 OR pg_catalog.pg_get_functiondef('public.platform_set_organization_active(uuid,uuid,boolean,text)'::regprocedure) NOT ILIKE '%auth_sessions%'
 THEN RAISE EXCEPTION '0034_PLATFORM_SUSPENSION_CONTRACT_MISSING'; END IF;
END;
$contract$;

DO $invitation_flow$
DECLARE org_id uuid; owner_id uuid; linked_id uuid; cross_id uuid; unlinked_id uuid; accept_id uuid; decline_id uuid;
 inv_id uuid; returned_user uuid; returned_status text;
BEGIN
 INSERT INTO public.organizations(name,slug) VALUES('0034 Invite Org','test-0034-invite') RETURNING id INTO org_id;
 INSERT INTO public.organizations(name,slug) VALUES('0034 Other Org','test-0034-other') RETURNING id INTO cross_id;
 INSERT INTO public.app_users(email,display_name,google_sub) VALUES('owner-0034@test.invalid','Owner','g-owner-0034') RETURNING id INTO owner_id;
 INSERT INTO public.app_users(email,display_name,google_sub) VALUES('cross-0034@test.invalid','Cross','g-cross-0034') RETURNING id INTO linked_id;
 INSERT INTO public.app_users(email,display_name) VALUES('unlinked-0034@test.invalid','Unlinked') RETURNING id INTO unlinked_id;
 INSERT INTO public.app_users(email,display_name,google_sub) VALUES('accept-0034@test.invalid','Accept','g-accept-0034') RETURNING id INTO accept_id;
 INSERT INTO public.app_users(email,display_name,google_sub) VALUES('decline-0034@test.invalid','Decline','g-decline-0034') RETURNING id INTO decline_id;
 INSERT INTO public.organization_members(organization_id,user_id,role) VALUES(org_id,owner_id,'owner'),(cross_id,linked_id,'owner');
 SELECT invitation_id,user_id,status INTO inv_id,returned_user,returned_status
 FROM public.invite_organization_member(org_id,owner_id,'cross-0034@test.invalid','cashier',NULL);
 IF inv_id IS NULL OR returned_user IS NOT NULL OR returned_status<>'pending'
 OR EXISTS(SELECT 1 FROM public.organization_members WHERE organization_id=org_id AND user_id=linked_id)
 THEN RAISE EXCEPTION '0034_CROSS_TENANT_INVITATION_ORACLE'; END IF;
 SELECT invitation_id,user_id,status INTO inv_id,returned_user,returned_status
 FROM public.invite_organization_member(org_id,owner_id,'unlinked-0034@test.invalid','inventory',NULL);
 IF inv_id IS NULL OR returned_user IS NOT NULL OR returned_status<>'pending'
 OR EXISTS(SELECT 1 FROM public.organization_members WHERE organization_id=org_id AND user_id=unlinked_id)
 THEN RAISE EXCEPTION '0034_UNLINKED_INVITATION_ORACLE'; END IF;
 SELECT invitation_id INTO inv_id FROM public.invite_organization_member(org_id,owner_id,'accept-0034@test.invalid','cashier',NULL);
 IF NOT EXISTS(SELECT 1 FROM public.list_user_pending_invitations(accept_id) WHERE id=inv_id)
 THEN RAISE EXCEPTION '0034_PENDING_INVITATION_LIST_FAILED'; END IF;
 PERFORM public.respond_organization_invitation(accept_id,inv_id,true);
 IF NOT EXISTS(SELECT 1 FROM public.organization_members WHERE organization_id=org_id AND user_id=accept_id AND role='cashier' AND is_active)
 OR NOT EXISTS(SELECT 1 FROM public.organization_invitations WHERE id=inv_id AND status='accepted' AND accepted_user_id=accept_id)
 THEN RAISE EXCEPTION '0034_INVITATION_ACCEPT_FAILED'; END IF;
 SELECT invitation_id INTO inv_id FROM public.invite_organization_member(org_id,owner_id,'decline-0034@test.invalid','inventory',NULL);
 PERFORM public.respond_organization_invitation(decline_id,inv_id,false);
 IF NOT EXISTS(SELECT 1 FROM public.organization_invitations WHERE id=inv_id AND status='declined')
 OR EXISTS(SELECT 1 FROM public.organization_members WHERE organization_id=org_id AND user_id=decline_id)
 OR NOT EXISTS(SELECT 1 FROM public.audit_logs WHERE action='organization_invitation.declined'
   AND entity_id=inv_id::text AND metadata->>'responding_user_id'=decline_id::text)
 THEN RAISE EXCEPTION '0034_INVITATION_DECLINE_FAILED'; END IF;
END;
$invitation_flow$;

-- Exercise the invoker trigger only when the current session may SET ROLE.
-- This keeps the assertion usable by microapp_migrator, which intentionally has
-- no membership in the BCV producer role, while privileged CI still tests it.
DO $bcv_producer_integration$
DECLARE
  v_today date := (pg_catalog.clock_timestamp() AT TIME ZONE 'America/Caracas')::date;
  v_free_dates date[];
  v_baseline_date date;
  v_stale_date date;
  v_failed boolean;
BEGIN
  IF pg_catalog.pg_has_role(current_user, 'microapp_bcv_sync', 'SET') THEN
    SELECT pg_catalog.array_agg(free_day ORDER BY free_day)
      INTO v_free_dates
      FROM (
        SELECT candidate_day::date AS free_day
          FROM pg_catalog.generate_series(v_today - 6, v_today + 4, interval '1 day') AS days(candidate_day)
         WHERE NOT EXISTS (
           SELECT 1
             FROM public.exchange_rates er
            WHERE er.source = 'BCV_OFFICIAL_HTML_V1'
              AND er.effective_date = candidate_day::date
         )
         ORDER BY candidate_day
         LIMIT 2
      ) available_days;

    IF pg_catalog.coalesce(pg_catalog.cardinality(v_free_dates), 0) < 2 THEN
      RAISE EXCEPTION '0034_BCV_ASSERTION_REQUIRES_TWO_FREE_DATES';
    END IF;

    v_baseline_date := v_free_dates[1];
    v_stale_date := v_free_dates[2];

    INSERT INTO public.exchange_rates(base_currency,quote_currency,rate,source,effective_date,fetched_at,validation_status)
    VALUES('USD','VES',100,'BCV_OFFICIAL_HTML_V1',v_baseline_date,pg_catalog.clock_timestamp(),'valid');
    INSERT INTO public.exchange_rates(id,base_currency,quote_currency,rate,source,effective_date,fetched_at,validation_status)
    VALUES('34000000-0000-4000-8000-000000000001','USD','VES',100,'BCV_OFFICIAL_HTML_V1',v_stale_date,pg_catalog.clock_timestamp(),'stale');

    EXECUTE 'SET LOCAL ROLE microapp_bcv_sync';

    v_failed:=false;
    BEGIN
      INSERT INTO public.exchange_rates(base_currency,quote_currency,rate,source,effective_date,fetched_at,validation_status)
      VALUES('USD','VES',136,'BCV_OFFICIAL_HTML_V1',v_stale_date,pg_catalog.clock_timestamp(),'valid');
    EXCEPTION WHEN SQLSTATE '23514' THEN v_failed:=true; END;
    IF NOT v_failed THEN RAISE EXCEPTION '0034_BCV_RATE_OUTSIDE_35_PERCENT_ACCEPTED'; END IF;
    v_failed:=false;
    BEGIN
      INSERT INTO public.exchange_rates(base_currency,quote_currency,rate,source,effective_date,fetched_at,validation_status)
      VALUES('USD','VES',101,'UNTRUSTED_SOURCE',v_stale_date,pg_catalog.clock_timestamp(),'valid');
    EXCEPTION WHEN SQLSTATE '23514' THEN v_failed:=true; END;
    IF NOT v_failed THEN RAISE EXCEPTION '0034_BCV_INVALID_SOURCE_ACCEPTED'; END IF;
    v_failed:=false;
    BEGIN
      INSERT INTO public.exchange_rates(base_currency,quote_currency,rate,source,effective_date,fetched_at,validation_status)
      VALUES('USD','VES',101,'BCV_OFFICIAL_HTML_V1',v_today-8,pg_catalog.clock_timestamp(),'valid');
    EXCEPTION WHEN SQLSTATE '23514' THEN v_failed:=true; END;
    IF NOT v_failed THEN RAISE EXCEPTION '0034_BCV_INVALID_EFFECTIVE_DATE_ACCEPTED'; END IF;
    v_failed:=false;
    BEGIN
      UPDATE public.exchange_rates SET validation_status='valid'
       WHERE id='34000000-0000-4000-8000-000000000001';
    EXCEPTION WHEN SQLSTATE '23514' THEN v_failed:=true; END;
    IF NOT v_failed THEN RAISE EXCEPTION '0034_BCV_STALE_TO_VALID_ACCEPTED'; END IF;

    EXECUTE 'RESET ROLE';
  END IF;
END;
$bcv_producer_integration$;

DO $shift_and_suspension_integration$
DECLARE
  org_id uuid; other_org uuid; owner_id uuid; cashier_id uuid; shared_id uuid;
  branch_id uuid; register_id uuid; shift_id uuid; orphan_session uuid;
  shared_session uuid; platform_session uuid; failed boolean;
BEGIN
  INSERT INTO public.organizations(name,slug) VALUES('0034 Shift Guard','test-0034-shift-guard') RETURNING id INTO org_id;
  INSERT INTO public.organizations(name,slug) VALUES('0034 Shared Tenant','test-0034-shared-tenant') RETURNING id INTO other_org;
  INSERT INTO public.app_users(email,display_name,google_sub) VALUES('platform-0034@test.invalid','Platform Admin','g-platform-0034') RETURNING id INTO owner_id;
  INSERT INTO public.app_users(email,display_name,google_sub) VALUES('cashier-0034@test.invalid','Cashier','g-cashier-0034') RETURNING id INTO cashier_id;
  INSERT INTO public.app_users(email,display_name,google_sub) VALUES('shared-0034@test.invalid','Shared Member','g-shared-0034') RETURNING id INTO shared_id;
  INSERT INTO public.organization_members(organization_id,user_id,role) VALUES
    (org_id,owner_id,'owner'),(org_id,cashier_id,'cashier'),(org_id,shared_id,'inventory'),(other_org,shared_id,'inventory');
  INSERT INTO public.platform_admins(user_id,is_active,note,granted_by_user_id) VALUES(owner_id,true,'0034 test',owner_id);
  INSERT INTO public.branches(organization_id,name,slug) VALUES(org_id,'0034 Branch','test-0034-branch') RETURNING id INTO branch_id;
  INSERT INTO public.branch_memberships(organization_id,branch_id,user_id) VALUES(org_id,branch_id,cashier_id);
  INSERT INTO public.registers(organization_id,branch_id,name,code) VALUES(org_id,branch_id,'0034 Register','test-0034-register') RETURNING id INTO register_id;
  INSERT INTO public.register_shifts(organization_id,branch_id,register_id,cashier_user_id)
  VALUES(org_id,branch_id,register_id,cashier_id) RETURNING id INTO shift_id;
  INSERT INTO public.auth_sessions(user_id,token_hash,expires_at)
  VALUES(cashier_id,repeat('a',64),pg_catalog.clock_timestamp()+interval '1 day') RETURNING id INTO orphan_session;
  INSERT INTO public.auth_sessions(user_id,token_hash,expires_at)
  VALUES(shared_id,repeat('b',64),pg_catalog.clock_timestamp()+interval '1 day') RETURNING id INTO shared_session;
  INSERT INTO public.auth_sessions(user_id,token_hash,expires_at)
  VALUES(owner_id,repeat('c',64),pg_catalog.clock_timestamp()+interval '1 day') RETURNING id INTO platform_session;

  PERFORM public.set_organization_member_access(org_id,owner_id,cashier_id,'admin',true);
  failed:=false;
  BEGIN
    PERFORM public.set_organization_member_access(org_id,owner_id,cashier_id,'inventory',true);
  EXCEPTION WHEN SQLSTATE '23514' THEN failed:=true; END;
  IF NOT failed THEN RAISE EXCEPTION '0034_ADMIN_TO_INVENTORY_WITH_OPEN_SHIFT_ACCEPTED'; END IF;
  PERFORM public.set_organization_member_access(org_id,owner_id,cashier_id,'cashier',true);

  PERFORM public.platform_set_organization_active(owner_id,org_id,false,'0034 integration test');
  IF (SELECT is_active FROM public.organizations WHERE id=org_id)
     OR NOT EXISTS(SELECT 1 FROM public.register_shifts WHERE id=shift_id AND closed_at IS NULL)
     OR NOT EXISTS(SELECT 1 FROM public.auth_sessions WHERE id=orphan_session AND revoked_at IS NOT NULL)
     OR NOT EXISTS(SELECT 1 FROM public.auth_sessions WHERE id=shared_session AND revoked_at IS NULL)
     OR NOT EXISTS(SELECT 1 FROM public.auth_sessions WHERE id=platform_session AND revoked_at IS NULL)
  THEN RAISE EXCEPTION '0034_PLATFORM_SUSPENSION_OR_SESSION_REVOCATION_FAILED'; END IF;
END;
$shift_and_suspension_integration$;

-- Restore non-transactional sequence state so the assertion suite is invisible
-- to source/restore schema-data manifests and subsequent test runs.
SELECT pg_catalog.setval('public.audit_logs_id_seq'::regclass,last_value,is_called)
  FROM pg_temp._0034_sequence_state WHERE sequence_name='audit_logs_id_seq';
SELECT pg_catalog.setval('public.platform_audit_logs_id_seq'::regclass,last_value,is_called)
  FROM pg_temp._0034_sequence_state WHERE sequence_name='platform_audit_logs_id_seq';
ROLLBACK;
