import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Client } from "pg";

vi.mock("@neondatabase/serverless", async () => {
  const postgres = await import("pg");
  return { Client: class extends postgres.Client { constructor(connectionString: string) { super({ connectionString }); } } };
});

const app = (await import("./index")).default;
const env = (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process?.env;
const adminUrl = env?.DATABASE_URL_ADMIN ?? env?.DATABASE_URL;
const runtimeUrl = env?.DATABASE_URL_RUNTIME ?? env?.DATABASE_URL;
const isCi = Boolean(env?.CI);
if (isCi && (!adminUrl || !runtimeUrl)) throw new Error("CI requires direct admin and runtime PostgreSQL logins for organization structure integration tests.");

let syntheticIpCounter = 1;

type Role = "owner" | "admin" | "cashier" | "inventory";
type UserFixture = { id: string; token: string };
type Fixture = { organizationId: string; users: Record<Role, UserFixture>; branchId?: string; registerId?: string };
const frontendOrigin = "https://frontend.example";

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

describe.skipIf(!adminUrl || !runtimeUrl)("owner-only organization structure API on PostgreSQL runtime LOGIN", () => {
  let admin: Client;
  let runtime: Client;
  const organizations: string[] = [];
  const userIds: string[] = [];
  const allowlistEmails: string[] = [];

  beforeAll(async () => {
    admin = new Client({ connectionString: adminUrl });
    runtime = new Client({ connectionString: runtimeUrl });
    await Promise.all([admin.connect(), runtime.connect()]);
  });

  afterAll(async () => {
    if (runtime) await runtime.end();
    if (admin) {
      await admin.query("ALTER TABLE public.register_shifts DISABLE TRIGGER USER");
      await admin.query("ALTER TABLE public.audit_logs DISABLE TRIGGER USER");
      try {
        for (const organizationId of organizations) {
          await admin.query("DELETE FROM auth_sessions WHERE user_id IN (SELECT user_id FROM organization_members WHERE organization_id=$1)", [organizationId]);
          await admin.query("DELETE FROM register_shifts WHERE organization_id=$1", [organizationId]);
          await admin.query("DELETE FROM audit_logs WHERE organization_id=$1", [organizationId]);
          await admin.query("DELETE FROM organization_invitations WHERE organization_id=$1", [organizationId]);
          await admin.query("DELETE FROM warehouses WHERE organization_id=$1", [organizationId]);
          await admin.query("DELETE FROM registers WHERE organization_id=$1", [organizationId]);
          await admin.query("DELETE FROM branch_memberships WHERE organization_id=$1", [organizationId]);
          await admin.query("DELETE FROM branches WHERE organization_id=$1", [organizationId]);
          await admin.query("DELETE FROM organization_members WHERE organization_id=$1", [organizationId]);
          await admin.query("DELETE FROM organizations WHERE id=$1", [organizationId]);
        }
      } finally {
        await admin.query("ALTER TABLE public.audit_logs ENABLE TRIGGER USER");
        await admin.query("ALTER TABLE public.register_shifts ENABLE TRIGGER USER");
      }
      if (allowlistEmails.length) await admin.query("DELETE FROM auth_allowlist WHERE lower(email)=ANY($1::text[])", [allowlistEmails.map((email) => email.toLowerCase())]);
      if (userIds.length) {
        await admin.query("DELETE FROM auth_sessions WHERE user_id = ANY($1::uuid[])", [userIds]);
        await admin.query("DELETE FROM app_users WHERE id = ANY($1::uuid[])", [userIds]);
      }
      await admin.end();
    }
  });

  async function seed(): Promise<Fixture> {
    const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 14);
    const org = await admin.query<{ id: string }>(
      "INSERT INTO organizations (name,slug) VALUES ($1,$2) RETURNING id",
      ["Structure API " + suffix, "structure-api-" + suffix],
    );
    const organizationId = org.rows[0]!.id;
    organizations.push(organizationId);
    const users = {} as Record<Role, UserFixture>;
    for (const role of ["owner", "admin", "cashier", "inventory"] as const) {
      const user = await admin.query<{ id: string }>(
        "INSERT INTO app_users (email,display_name) VALUES ($1,$2) RETURNING id",
        [role + "-" + suffix + "@example.test", role + " " + suffix],
      );
      const id = user.rows[0]!.id;
      userIds.push(id);
      await admin.query(
        "INSERT INTO organization_members (organization_id,user_id,role,is_active) VALUES ($1,$2,$3,true)",
        [organizationId,id,role],
      );
      const token = "structure-session-" + crypto.randomUUID();
      await admin.query(
        "INSERT INTO auth_sessions (user_id,token_hash,expires_at) VALUES ($1,$2,now()+interval '1 day')",
        [id,await sha256Hex(token)],
      );
      users[role] = { id, token };
    }
    return { organizationId, users };
  }

  function request(f: Fixture, role: Role | UserFixture, method: string, path: string, body?: unknown, origin = frontendOrigin) {
    const user = typeof role === "string" ? f.users[role] : role;
    return app.fetch(new Request("https://api.example" + path, {
      method,
      headers: {
        Cookie: "microapp_session=" + user.token,
        "CF-Connecting-IP": `198.51.100.${syntheticIpCounter++}`,
        ...(method === "GET" ? {} : { Origin: origin, "Content-Type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }), { DATABASE_URL: runtimeUrl, FRONTEND_ORIGIN: frontendOrigin, GOOGLE_CLIENT_SECRET: "test-google-client-secret" });
  }

  it("completes branch → warehouse → register → member assignment and exposes immediate reads", async () => {
    const f = await seed();
    const root = "/api/orgs/" + f.organizationId;
    const empty = await request(f, "owner", "GET", root + "/structure");
    expect(empty.status).toBe(200);
    expect(await empty.json()).toMatchObject({ branches: [], members: expect.any(Array) });

    const createdBranch = await request(f, "owner", "POST", root + "/branches", { name: "North Branch", slug: "North Branch" });
    expect(createdBranch.status).toBe(201);
    const branchBody = await createdBranch.json() as { branch: { id: string; slug: string } };
    expect(branchBody.branch.slug).toBe("north-branch");
    f.branchId = branchBody.branch.id;

    const ownerAssignment = await admin.query(
      "SELECT is_active FROM branch_memberships WHERE organization_id=$1 AND branch_id=$2 AND user_id=$3",
      [f.organizationId,f.branchId,f.users.owner.id],
    );
    expect(ownerAssignment.rows).toEqual([{ is_active: true }]);

    const warehouse = await request(f, "owner", "POST", root + "/branches/" + f.branchId + "/warehouses", { name: "Main Warehouse", code: "Main Warehouse" });
    expect(warehouse.status).toBe(201);
    expect(await warehouse.json()).toMatchObject({ warehouse: { name: "Main Warehouse", code: "main-warehouse" } });

    const register = await request(f, "owner", "POST", root + "/branches/" + f.branchId + "/registers", { name: "Main Register", code: "Main Register" });
    expect(register.status).toBe(201);
    const registerBody = await register.json() as { register: { id: string; code: string } };
    expect(registerBody.register.code).toBe("main-register");
    f.registerId = registerBody.register.id;

    const assigned = await request(f, "owner", "PATCH", root + "/branches/" + f.branchId + "/members/" + f.users.cashier.id, { is_active: true });
    expect(assigned.status).toBe(200);
    const read = await request(f, "owner", "GET", root + "/structure");
    expect(read.status).toBe(200);
    await expect(read.json()).resolves.toMatchObject({
      branches: [{ id: f.branchId, warehouses: [{ code: "main-warehouse" }], registers: [{ code: "main-register" }] }],
      members: expect.arrayContaining([expect.objectContaining({
        user_id: f.users.cashier.id,
        branch_memberships: { [f.branchId]: true },
      })]),
    });
  });

  it("rejects duplicate codes, cross-tenant branches, and non-owner roles", async () => {
    const f = await seed();
    const root = "/api/orgs/" + f.organizationId;
    const branchResponse = await request(f, "owner", "POST", root + "/branches", { name: "Branch", slug: "branch" });
    const branchId = (await branchResponse.json() as { branch: { id: string } }).branch.id;
    const firstWarehouse = await request(f, "owner", "POST", root + "/branches/" + branchId + "/warehouses", { name: "One", code: "one" });
    expect(firstWarehouse.status).toBe(201);
    const duplicate = await request(f, "owner", "POST", root + "/branches/" + branchId + "/warehouses", { name: "Duplicate", code: "ONE" });
    expect(duplicate.status).toBe(409);
    expect(await duplicate.json()).toMatchObject({ error: "STRUCTURE_DUPLICATE" });

    const other = await admin.query<{ id: string; branch_id: string }>(
      `WITH org AS (
         INSERT INTO organizations (name,slug) VALUES ($1,$2) RETURNING id
       ), branch AS (
         INSERT INTO branches (organization_id,name,slug)
         SELECT id,'Foreign','foreign' FROM org RETURNING id,organization_id
       )
       SELECT org.id, branch.id AS branch_id FROM org JOIN branch ON branch.organization_id=org.id`,
      ["Foreign Structure " + crypto.randomUUID(), "foreign-" + crypto.randomUUID().replace(/-/g, "").slice(0, 10)],
    );
    const foreignOrgId = other.rows[0]!.id;
    const foreignBranchId = other.rows[0]!.branch_id;
    organizations.push(foreignOrgId);
    const crossBranch = await request(f, "owner", "POST", root + "/branches/" + foreignBranchId + "/registers", { name: "Foreign", code: "foreign" });
    expect(crossBranch.status).toBe(403);

    for (const role of ["admin", "cashier", "inventory"] as const) {
      expect((await request(f, role, "GET", root + "/structure")).status).toBe(403);
      expect((await request(f, role, "POST", root + "/branches", { name: "Denied", slug: "denied-" + role })).status).toBe(403);
    }
  });

  it("requires trusted origin and refuses to revoke a cashier assignment with an open shift", async () => {
    const f = await seed();
    const root = "/api/orgs/" + f.organizationId;
    const branchResponse = await request(f, "owner", "POST", root + "/branches", { name: "Branch", slug: "branch" });
    const branchId = (await branchResponse.json() as { branch: { id: string } }).branch.id;
    const registerResponse = await request(f, "owner", "POST", root + "/branches/" + branchId + "/registers", { name: "Till", code: "till" });
    const registerId = (await registerResponse.json() as { register: { id: string } }).register.id;

    const untrusted = await request(f, "owner", "POST", root + "/branches", { name: "Bad", slug: "bad" }, "https://attacker.example");
    expect(untrusted.status).toBe(403);
    expect(untrusted.headers.get("Cache-Control")).toContain("no-store");

    expect((await request(f, "owner", "PATCH", root + "/branches/" + branchId + "/members/" + f.users.cashier.id, { is_active: true })).status).toBe(200);
    const opened = await request(f, "cashier", "POST", root + "/branches/" + branchId + "/register-shifts", {
      register_id: registerId, opening_cash_usd: "0.0000", opening_cash_ves: "0.00",
    });
    expect(opened.status).toBe(201);
    const deactivate = await request(f, "owner", "PATCH", root + "/members/" + f.users.cashier.id, { role: "cashier", is_active: false });
    expect(deactivate.status).toBe(409);
    expect(await deactivate.json()).toMatchObject({ error: "STRUCTURE_CONFLICT", message: "No se puede desactivar o cambiar el rol porque este cajero tiene un turno de caja abierto." });
  });

  it("keeps open-shift protection branch-scoped instead of blocking another branch", async () => {
    const f = await seed();
    const root = "/api/orgs/" + f.organizationId;
    const createBranch = async (name: string, slug: string) => {
      const response = await request(f, "owner", "POST", root + "/branches", { name, slug });
      expect(response.status).toBe(201);
      return (await response.json() as { branch: { id: string } }).branch.id;
    };
    const northBranch = await createBranch("North", "north");
    const southBranch = await createBranch("South", "south");
    const registerResponse = await request(f, "owner", "POST", root + "/branches/" + northBranch + "/registers", {
      name: "North Register", code: "north-register",
    });
    expect(registerResponse.status).toBe(201);
    const registerId = (await registerResponse.json() as { register: { id: string } }).register.id;

    for (const branchId of [northBranch, southBranch]) {
      expect((await request(f, "owner", "PATCH", root + "/branches/" + branchId + "/members/" + f.users.cashier.id, {
        is_active: true,
      })).status).toBe(200);
    }
    const opened = await request(f, "cashier", "POST", root + "/branches/" + northBranch + "/register-shifts", {
      register_id: registerId, opening_cash_usd: "0.0000", opening_cash_ves: "0.00",
    });
    expect(opened.status).toBe(201);

    const deactivateSouth = await request(f, "owner", "PATCH", root + "/branches/" + southBranch + "/members/" + f.users.cashier.id, {
      is_active: false,
    });
    expect(deactivateSouth.status).toBe(200);
    const read = await request(f, "owner", "GET", root + "/structure");
    expect(read.status).toBe(200);
    await expect(read.json()).resolves.toMatchObject({
      members: expect.arrayContaining([expect.objectContaining({
        user_id: f.users.cashier.id,
        branch_memberships: { [northBranch]: true, [southBranch]: false },
      })]),
    });
  });

  it("renames the organization and manages invitations and linked member access as Owner only", async () => {
    const f = await seed();
    const root = "/api/orgs/" + f.organizationId;
    const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
    const renamedName = "Renamed Structure " + suffix;
    const renamedSlug = "renamed-structure-" + suffix;
    const rename = await request(f, "owner", "PATCH", root, { name: renamedName, slug: renamedSlug });
    expect(rename.status).toBe(200);
    expect(await rename.json()).toMatchObject({ organization: { name: renamedName, slug: renamedSlug, is_active: true } });
    const deniedRename = await request(f, "admin", "PATCH", root, { name: "Forbidden", slug: "forbidden-" + suffix });
    expect(deniedRename.status).toBe(403);

    const pendingEmail = "pending-" + suffix + "@example.test";
    allowlistEmails.push(pendingEmail);
    const invite = await request(f, "owner", "POST", root + "/members/invite", {
      email: pendingEmail.toUpperCase(), role: "cashier", note: "Invitación de integración",
    });
    expect(invite.status).toBe(201);
    const invitation = await invite.json() as { invitation_id: string; user_id: string | null; status: string };
    expect(invitation).toMatchObject({ invitation_id: expect.any(String), user_id: null, status: "pending" });
    const structure = await request(f, "owner", "GET", root + "/structure");
    expect(structure.status).toBe(200);
    expect(structure.headers.get("Cache-Control")).toContain("no-store");
    expect(await structure.json()).toMatchObject({
      invitations: expect.arrayContaining([expect.objectContaining({ id: invitation.invitation_id, email: pendingEmail, role: "cashier" })]),
    });
    const duplicatePending = await request(f, "owner", "POST", root + "/members/invite", {
      email: pendingEmail, role: "cashier",
    });
    expect(duplicatePending.status).toBe(201);
    expect(await duplicatePending.json()).toMatchObject({
      invitation_id: invitation.invitation_id, user_id: null, status: "pending",
    });
    expect((await request(f, "admin", "POST", root + "/members/invite", {
      email: "denied-" + suffix + "@example.test", role: "cashier",
    })).status).toBe(403);
    const revoke = await request(f, "owner", "POST", root + "/invitations/" + invitation.invitation_id + "/revoke", {});
    expect(revoke.status).toBe(200);
    const revokedAllowlist = await admin.query<{ is_active: boolean }>(
      "SELECT is_active FROM auth_allowlist WHERE lower(email)=lower($1)", [pendingEmail],
    );
    expect(revokedAllowlist.rows).toEqual([{ is_active: false }]);

    const linkedEmail = "linked-" + suffix + "@example.test";
    allowlistEmails.push(linkedEmail);
    const linked = await admin.query<{ id: string }>(
      "INSERT INTO app_users (email,display_name,google_sub,email_verified_at) VALUES ($1,$2,$3,now()) RETURNING id",
      [linkedEmail, "Linked User", "google-sub-" + suffix],
    );
    userIds.push(linked.rows[0]!.id);
    const linkedToken = "structure-linked-session-" + crypto.randomUUID();
    await admin.query(
      "INSERT INTO auth_sessions (user_id,token_hash,expires_at) VALUES ($1,$2,now()+interval '1 day')",
      [linked.rows[0]!.id,await sha256Hex(linkedToken)],
    );
    const linkedSession: UserFixture = { id: linked.rows[0]!.id, token: linkedToken };
    const added = await request(f, "owner", "POST", root + "/members/invite", {
      email: linkedEmail, role: "inventory",
    });
    expect(added.status).toBe(201);
    const linkedInvitation = await added.json() as { invitation_id: string; user_id: string | null; status: string };
    expect(linkedInvitation).toMatchObject({ user_id: null, status: "pending" });
    const linkedMembershipBeforeAccept = await admin.query(
      "SELECT 1 FROM organization_members WHERE organization_id=$1 AND user_id=$2",
      [f.organizationId, linked.rows[0]!.id],
    );
    expect(linkedMembershipBeforeAccept.rows).toEqual([]);
    const linkedPending = await request(f, linkedSession, "GET", "/api/auth/invitations");
    expect(linkedPending.status).toBe(200);
    expect(await linkedPending.json()).toMatchObject({
      invitations: expect.arrayContaining([expect.objectContaining({ id: linkedInvitation.invitation_id, role: "inventory" })]),
    });
    const accepted = await request(f, linkedSession, "POST", "/api/auth/invitations/" + linkedInvitation.invitation_id + "/respond", { accept: true });
    expect(accepted.status).toBe(200);
    expect(await accepted.json()).toMatchObject({ responded: true, accepted: true });
    const addedMember = await admin.query<{ role: string; is_active: boolean }>(
      "SELECT role,is_active FROM organization_members WHERE organization_id=$1 AND user_id=$2",
      [f.organizationId, linked.rows[0]!.id],
    );
    expect(addedMember.rows).toEqual([{ role: "inventory", is_active: true }]);
    const disabled = await request(f, "owner", "PATCH", root + "/members/" + linked.rows[0]!.id, {
      role: "admin", is_active: false,
    });
    expect(disabled.status).toBe(200);
    const disabledMember = await admin.query<{ role: string; is_active: boolean }>(
      "SELECT role,is_active FROM organization_members WHERE organization_id=$1 AND user_id=$2",
      [f.organizationId, linked.rows[0]!.id],
    );
    expect(disabledMember.rows).toEqual([{ role: "admin", is_active: false }]);
    const disabledAllowlist = await admin.query<{ is_active: boolean }>(
      "SELECT is_active FROM auth_allowlist WHERE lower(email)=lower($1)", [linkedEmail],
    );
    expect(disabledAllowlist.rows).toEqual([{ is_active: false }]);

    const declineEmail = "decline-" + suffix + "@example.test";
    allowlistEmails.push(declineEmail);
    const declineUser = await admin.query<{ id: string }>(
      "INSERT INTO app_users (email,display_name,google_sub,email_verified_at) VALUES ($1,$2,$3,now()) RETURNING id",
      [declineEmail, "Decline User", "google-decline-" + suffix],
    );
    userIds.push(declineUser.rows[0]!.id);
    const declineToken = "structure-decline-session-" + crypto.randomUUID();
    await admin.query(
      "INSERT INTO auth_sessions (user_id,token_hash,expires_at) VALUES ($1,$2,now()+interval '1 day')",
      [declineUser.rows[0]!.id,await sha256Hex(declineToken)],
    );
    const declineSession: UserFixture = { id: declineUser.rows[0]!.id, token: declineToken };
    const declineInvite = await request(f, "owner", "POST", root + "/members/invite", { email: declineEmail, role: "cashier" });
    expect(declineInvite.status).toBe(201);
    const declineInvitation = await declineInvite.json() as { invitation_id: string };
    const declined = await request(f, declineSession, "POST", "/api/auth/invitations/" + declineInvitation.invitation_id + "/respond", { accept: false });
    expect(declined.status).toBe(200);
    expect(await declined.json()).toMatchObject({ responded: true, accepted: false });
    const declinedRow = await admin.query<{ status: string }>(
      "SELECT status FROM organization_invitations WHERE id=$1", [declineInvitation.invitation_id],
    );
    expect(declinedRow.rows).toEqual([{ status: "declined" }]);
    const declineMembership = await admin.query(
      "SELECT 1 FROM organization_members WHERE organization_id=$1 AND user_id=$2",
      [f.organizationId, declineUser.rows[0]!.id],
    );
    expect(declineMembership.rows).toEqual([]);

    const unlinkedEmail = "unlinked-" + suffix + "@example.test";
    allowlistEmails.push(unlinkedEmail);
    const unlinked = await admin.query<{ id: string }>(
      "INSERT INTO app_users (email,display_name) VALUES ($1,$2) RETURNING id",
      [unlinkedEmail, "Unlinked Legacy User"],
    );
    userIds.push(unlinked.rows[0]!.id);
    const d7 = await request(f, "owner", "POST", root + "/members/invite", {
      email: unlinkedEmail, role: "cashier",
    });
    expect(d7.status).toBe(201);
    expect(await d7.json()).toMatchObject({ invitation_id: expect.any(String), user_id: null, status: "pending" });
    const unlinkedMembership = await admin.query(
      "SELECT 1 FROM organization_members WHERE organization_id=$1 AND user_id=$2",
      [f.organizationId, unlinked.rows[0]!.id],
    );
    expect(unlinkedMembership.rows).toEqual([]);
  });

  it("blocks organization-member deactivation while a cashier shift is open, then revokes access", async () => {
    const f = await seed();
    const root = "/api/orgs/" + f.organizationId;
    const branchResponse = await request(f, "owner", "POST", root + "/branches", { name: "Member Branch", slug: "member-branch" });
    expect(branchResponse.status).toBe(201);
    const branchId = (await branchResponse.json() as { branch: { id: string } }).branch.id;
    const registerResponse = await request(f, "owner", "POST", root + "/branches/" + branchId + "/registers", { name: "Member Till", code: "member-till" });
    expect(registerResponse.status).toBe(201);
    const registerId = (await registerResponse.json() as { register: { id: string } }).register.id;
    expect((await request(f, "owner", "PATCH", root + "/branches/" + branchId + "/members/" + f.users.cashier.id, { is_active: true })).status).toBe(200);

    const cashierEmail = await admin.query<{ email: string }>("SELECT email FROM app_users WHERE id=$1", [f.users.cashier.id]);
    allowlistEmails.push(cashierEmail.rows[0]!.email);
    await admin.query("INSERT INTO auth_allowlist (email,added_by) VALUES ($1,$2)", [cashierEmail.rows[0]!.email, f.users.owner.id]);
    const opened = await request(f, "cashier", "POST", root + "/branches/" + branchId + "/register-shifts", {
      register_id: registerId, opening_cash_usd: "0.0000", opening_cash_ves: "0.00",
    });
    expect(opened.status).toBe(201);
    const shiftId = (await opened.json() as { shift: { id: string } }).shift.id;

    const blocked = await request(f, "owner", "PATCH", root + "/members/" + f.users.cashier.id, {
      role: "inventory", is_active: false,
    });
    expect(blocked.status).toBe(409);
    expect(await blocked.json()).toMatchObject({ error: "STRUCTURE_CONFLICT" });

    const closed = await request(f, "cashier", "POST", root + "/branches/" + branchId + "/register-shifts/" + shiftId + "/close", {
      closing_cash_usd: "0.0000", closing_cash_ves: "0.00",
    });
    expect(closed.status).toBe(200);
    const deactivated = await request(f, "owner", "PATCH", root + "/members/" + f.users.cashier.id, {
      role: "inventory", is_active: false,
    });
    expect(deactivated.status).toBe(200);
    const member = await admin.query<{ role: string; is_active: boolean }>(
      "SELECT role,is_active FROM organization_members WHERE organization_id=$1 AND user_id=$2",
      [f.organizationId, f.users.cashier.id],
    );
    expect(member.rows).toEqual([{ role: "inventory", is_active: false }]);
    const branchMember = await admin.query<{ is_active: boolean }>(
      "SELECT is_active FROM branch_memberships WHERE organization_id=$1 AND branch_id=$2 AND user_id=$3",
      [f.organizationId, branchId, f.users.cashier.id],
    );
    expect(branchMember.rows).toEqual([{ is_active: false }]);
    const access = await admin.query<{ is_active: boolean; revoked: boolean }>(
      `SELECT a.is_active,s.revoked_at IS NOT NULL AS revoked
         FROM auth_allowlist a JOIN auth_sessions s ON s.user_id=$2
        WHERE lower(a.email)=lower($1) ORDER BY s.created_at DESC LIMIT 1`,
      [cashierEmail.rows[0]!.email, f.users.cashier.id],
    );
    expect(access.rows).toEqual([{ is_active: false, revoked: true }]);
  });

  it("keeps runtime direct DML denied on organization structure tables", async () => {
    const privileges = await admin.query<{ allowed: boolean }>(
      `SELECT NOT EXISTS (
        SELECT 1 FROM unnest(ARRAY['public.branches','public.warehouses','public.registers','public.branch_memberships','public.organization_members']) AS t(name)
        WHERE has_table_privilege('microapp_runtime',t.name,'INSERT')
           OR has_table_privilege('microapp_runtime',t.name,'UPDATE')
           OR has_table_privilege('microapp_runtime',t.name,'DELETE')
           OR has_table_privilege('microapp_runtime',t.name,'TRUNCATE')
      ) AS allowed`,
    );
    expect(privileges.rows[0]?.allowed).toBe(true);
    await expect(runtime.query("INSERT INTO public.branches (organization_id,name,slug) VALUES ($1,'Denied','runtime-denied')", [crypto.randomUUID()])).rejects.toMatchObject({ code: "42501" });
  });
});
