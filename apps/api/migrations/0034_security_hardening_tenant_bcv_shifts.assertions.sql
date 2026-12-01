
-- Run after migration 0034 on disposable PostgreSQL 18. Always roll back fixtures.
BEGIN;
DO $contract$
DECLARE fn oid; cfg text[]; definer boolean; owner_name text;
BEGIN
 IF pg_catalog.has_table_privilege('microapp_runtime','public.organization_members','INSERT')
 OR pg_catalog.has_table_privilege('microapp_runtime','public.organization_members','UPDATE')
 OR pg_catalog.has_table_privilege('microapp_runtime','public.organization_members','DELETE')
 THEN RAISE EXCEPTION '0034_RUNTIME_MEMBER_TABLE_DML_NOT_REVOKED'; END IF;
 IF NOT pg_catalog.has_column_privilege('microapp_runtime','public.organization_members','organization_id','INSERT')
 OR NOT pg_catalog.has_column_privilege('microapp_runtime','public.organization_members','user_id','INSERT')
 OR NOT pg_catalog.has_column_privilege('microapp_runtime','public.organization_members','role','INSERT')
 THEN RAISE EXCEPTION '0034_BOOTSTRAP_COLUMN_GRANTS_MISSING'; END IF;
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
 THEN RAISE EXCEPTION '0034_INVITATION_DECLINE_FAILED'; END IF;
END;
$invitation_flow$;
ROLLBACK;
