import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
describe("catalog import authorization order",()=>it("rate-limits and authorizes before parsing CSV",()=>{
 const source=readFileSync(new URL("./catalog-import.ts",import.meta.url).pathname,"utf8");
 const rate=source.indexOf('mode === "preview" ? "catalog:import:preview"');
 const auth=source.indexOf('authorizeTenantOperation(tx, sessionToken, organizationId, "catalog.product.manage")');
 const body=source.indexOf("readBodyWithinLimit(c.req.raw.body, MAX_BODY_BYTES)");
 const parse=source.indexOf("parseCatalogCsv(payload.csv, payload.delimiter)");
 expect(rate).toBeGreaterThan(-1);expect(auth).toBeGreaterThan(rate);expect(body).toBeGreaterThan(auth);expect(parse).toBeGreaterThan(body);
}));
