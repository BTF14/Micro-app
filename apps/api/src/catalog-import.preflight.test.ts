import { describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
vi.mock("./database", () => ({ withDatabaseClient: vi.fn(async () => { throw new Error("private database details"); }), withDatabaseTransaction: vi.fn() }));
vi.mock("./runtime-write-rate-limit", () => ({ enforceRuntimeWriteRateLimit: vi.fn(async () => null) }));
import { registerCatalogImportRoutes } from "./catalog-import";
describe("catalog import preflight failure", () => {
  it("returns a generic 500 without exposing database details", async () => {
    const app = new Hono(); registerCatalogImportRoutes(app as never);
    const response = await app.request("/api/orgs/11111111-2222-4333-8444-555555555555/catalog/imports/preview", {
      method:"POST", headers:{Cookie:"microapp_session=valid-session-token",Origin:"https://frontend.example","Content-Type":"application/json"},
      body:JSON.stringify({csv:"sku,name,price_usd\nA-1,Producto,1"})
    }, {DATABASE_URL:"postgres://invalid",FRONTEND_ORIGIN:"https://frontend.example"} as never);
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({error:"CATALOG_IMPORT_FAILED",message:"No se pudo verificar los permisos de importación."});
  });
});
