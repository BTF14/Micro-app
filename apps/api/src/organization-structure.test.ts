import { describe, expect, it } from "vitest";
import app from "./index";
import { organizationStructureConstraintMessage } from "./organization-structure";

const organizationId = "11111111-2222-4333-8444-555555555555";
const branchId = "22222222-2222-4333-8444-555555555555";

async function request(path: string, init: RequestInit = {}, origin = "https://frontend.example"): Promise<Response> {
  const headers = new Headers(init.headers);
  if (origin) headers.set("Origin", origin);
  return app.fetch(new Request("https://api.example" + path, { ...init, headers }), {
    FRONTEND_ORIGIN: "https://frontend.example",
  });
}

describe("organization structure route guards", () => {
  it("rejects malformed organization and branch UUIDs before database access", async () => {
    const structure = await request("/api/orgs/not-a-uuid/structure", { headers: { Cookie: "microapp_session=token" } });
    expect(structure.status).toBe(400);
    expect(await structure.json()).toMatchObject({ error: "INVALID_ORGANIZATION_ID" });

    const assignment = await request(`/api/orgs/${organizationId}/branches/not-a-uuid/members/${branchId}`, {
      method: "PATCH", headers: { Cookie: "microapp_session=token", "Content-Type": "application/json" }, body: JSON.stringify({ is_active: true }),
    });
    expect(assignment.status).toBe(400);
    expect(await assignment.json()).toMatchObject({ error: "INVALID_RESOURCE" });
  });

  it("rejects untrusted origins before session or database access", async () => {
    const response = await request(`/api/orgs/${organizationId}/branches`, {
      method: "POST", headers: { Cookie: "microapp_session=token", "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Centro", slug: "centro" }),
    }, "https://attacker.example");
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "ORIGIN_NOT_ALLOWED" });
    expect(response.headers.get("Cache-Control")).toContain("no-store");
  });

  it("rejects invalid JSON, unsupported media types and oversized bodies", async () => {
    const base = `/api/orgs/${organizationId}/branches`;
    const invalidJson = await request(base, {
      method: "POST", headers: { Cookie: "microapp_session=token", "Content-Type": "application/json" }, body: "{",
    });
    expect(invalidJson.status).toBe(400);
    expect(await invalidJson.json()).toMatchObject({ error: "INVALID_JSON" });

    const media = await request(base, {
      method: "POST", headers: { Cookie: "microapp_session=token", "Content-Type": "text/plain" }, body: "x",
    });
    expect(media.status).toBe(415);

    const large = await request(base, {
      method: "POST", headers: { Cookie: "microapp_session=token", "Content-Type": "application/json" },
      body: "x".repeat(4097),
    });
    expect(large.status).toBe(413);
  });

  it("requires a session for owner-only reads and mutations", async () => {
    const read = await request(`/api/orgs/${organizationId}/structure`);
    expect(read.status).toBe(401);
    expect(read.headers.get("Cache-Control")).toContain("no-store");
    const write = await request(`/api/orgs/${organizationId}/branches`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Centro", slug: "centro" }),
    });
    expect(write.status).toBe(401);
  });
  it("requires authentication for pending invitation reads and responses",async()=>{
    const read=await request("/api/auth/invitations");
    expect(read.status).toBe(401);
    const respond=await request("/api/auth/invitations/11111111-2222-4333-8444-555555555555/respond",{
      method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({accept:true}),
    });
    expect(respond.status).toBe(401);
  });

  it("maps distinct 23514 organization constraints to actionable Spanish messages",()=>{
    expect(organizationStructureConstraintMessage("23514","REGISTER_SHIFT_OPEN_OWNER_ROLE_CANNOT_BE_DOWNGRADED")).toContain("turno de caja abierto");
    expect(organizationStructureConstraintMessage("23514","ORGANIZATION_MEMBER_HAS_OPEN_REGISTER_SHIFT")).toBe("No se puede desactivar o cambiar el rol porque este cajero tiene un turno de caja abierto.");
    expect(organizationStructureConstraintMessage("23514","INVITED_USER_REQUIRES_GOOGLE_LINK")).toBe("Esta cuenta ya existe sin vinculación con Google y requiere recuperación segura.");
    expect(organizationStructureConstraintMessage("23514","OTHER_CONSTRAINT")).toBe("No se puede completar el cambio por una regla de seguridad.");
    expect(organizationStructureConstraintMessage("23505","OTHER_CONSTRAINT")).toBeNull();
  });

});
