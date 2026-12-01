import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
describe("catalog import authorization order",()=>it("rate-limits and authorizes before parsing CSV",()=>{
 const source=readFileSync(fileURLToPath(new URL("./catalog-import.ts",import.meta.url)),"utf8");
 const rate=source.indexOf('mode === "preview" ? "catalog:import:preview"');
 const auth=source.indexOf('authorizeTenantOperation(tx, sessionToken, organizationId, "catalog.product.manage")');
 const parse=source.indexOf("parseCatalogCsv(payload.csv, payload.delimiter)");
 expect(rate).toBeGreaterThan(-1);expect(auth).toBeGreaterThan(rate);expect(parse).toBeGreaterThan(auth);
}));
