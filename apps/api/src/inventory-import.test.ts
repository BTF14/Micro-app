import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseInventoryImportCsv } from "./inventory-import";

describe("inventory import CSV parser", () => {
  it("parses receipt and physical headers with their decimal conventions", () => {
    const receipt = parseInventoryImportCsv("sku,quantity,unit_cost_usd\nA,2.125,0.2500", "receipt");
    expect(receipt.delimiter).toBe(",");
    expect(receipt.rows[0]).toMatchObject({ sku: "A", quantity: "2.125", unit_cost_usd: "0.2500" });
    const physical = parseInventoryImportCsv("sku;quantity;unit_cost_usd\nA;2,125;null", "physical");
    expect(physical.delimiter).toBe(";");
    expect(physical.rows[0]).toMatchObject({ sku: "A", quantity: "2.125", unit_cost_usd: null });
  });

  it("allows physical imports without unit cost and zero counted stock", () => {
    expect(parseInventoryImportCsv("sku,quantity\nA,0", "physical").errors).toEqual([]);
    expect(() => parseInventoryImportCsv("sku,quantity\nA,0", "receipt")).toThrowError(
      expect.objectContaining({ code: "UNIT_COST_REQUIRED" }),
    );
  });

  it("requires a positive receipt quantity and rejects negative physical quantity", () => {
    expect(parseInventoryImportCsv("sku,quantity,unit_cost_usd\nA,0,0", "receipt").errors[0]?.code).toBe("QUANTITY_OUT_OF_RANGE");
    expect(parseInventoryImportCsv("sku,quantity\nA,-1", "physical").errors[0]?.code).toBe("INVALID_QUANTITY");
  });

  it("rejects empty data, unknown/duplicate headers, repeated SKUs and extra cells", () => {
    expect(() => parseInventoryImportCsv("sku,quantity,unit_cost_usd", "receipt")).toThrowError(
      expect.objectContaining({ code: "EMPTY_IMPORT" }),
    );
    expect(() => parseInventoryImportCsv("sku,quantity,stock\nA,1,2", "physical")).toThrowError(
      expect.objectContaining({ code: "UNKNOWN_COLUMN" }),
    );
    expect(() => parseInventoryImportCsv("sku,sku,quantity\nA,A,1", "physical")).toThrowError(
      expect.objectContaining({ code: "DUPLICATE_HEADER" }),
    );
    const duplicate = parseInventoryImportCsv("sku,quantity\nA,1\na,2", "physical");
    expect(duplicate.errors.some((error) => error.code === "DUPLICATE_SKU")).toBe(true);
    expect(parseInventoryImportCsv("sku,quantity\nA,1,extra", "physical").errors[0]?.code).toBe("TOO_MANY_CELLS");
  });

  it("rejects malformed quoting, invalid Unicode and ambiguous delimiters", () => {
    expect(() => parseInventoryImportCsv('sku,quantity\nA,"1', "physical")).toThrowError(
      expect.objectContaining({ code: "UNCLOSED_QUOTE" }),
    );
    expect(() => parseInventoryImportCsv("sku,quantity\nA,1\ud800", "physical")).toThrowError(
      expect.objectContaining({ code: "INVALID_UTF8" }),
    );
    expect(() => parseInventoryImportCsv("sku,quantity;unit_cost_usd\nA,1;2", "physical")).toThrowError(
      expect.objectContaining({ code: "AMBIGUOUS_DELIMITER" }),
    );
  });

  it("accepts exactly 256 KiB and exactly 500 data rows", () => {
    const prefix = "sku,quantity\nA,";
    const exactSize = prefix + "1".repeat(256 * 1024 - prefix.length);
    expect(new TextEncoder().encode(exactSize).byteLength).toBe(256 * 1024);
    expect(() => parseInventoryImportCsv(exactSize, "physical")).not.toThrow();
    const rows = Array.from({ length: 500 }, (_, index) => "SKU-" + index + ",1").join("\n");
    expect(parseInventoryImportCsv("sku,quantity\n" + rows, "physical").rows).toHaveLength(500);
  });

  it("enforces 256 KiB, 500 rows and exact decimal scale without floating point", () => {
    const oversized = "sku,quantity\nA," + "1".repeat(256 * 1024);
    expect(() => parseInventoryImportCsv(oversized, "physical")).toThrowError(
      expect.objectContaining({ code: "CSV_TOO_LARGE" }),
    );
    const rows = Array.from({ length: 501 }, (_, index) => "SKU" + index + ",1").join("\n");
    expect(() => parseInventoryImportCsv("sku,quantity\n" + rows, "physical")).toThrowError(
      expect.objectContaining({ code: "TOO_MANY_ROWS" }),
    );
    expect(parseInventoryImportCsv("sku,quantity\nA,99999999999.999", "physical").errors).toEqual([]);
    expect(parseInventoryImportCsv("sku,quantity\nA,1.0001", "physical").errors[0]?.code).toBe("INVALID_QUANTITY");
  });

  it("limits USD unit cost to NUMERIC(14,4) and accepts zero", () => {
    expect(parseInventoryImportCsv("sku,quantity,unit_cost_usd\nA,1,0", "receipt").errors).toEqual([]);
    expect(parseInventoryImportCsv("sku,quantity,unit_cost_usd\nA,1,10000000000", "receipt").errors[0]?.code).toBe("INVALID_UNIT_COST");
  });

  it("detects SKU duplicates without distinguishing case", () => {
    const parsed = parseInventoryImportCsv("sku,quantity\nSku-A,1\nSKU-a,2", "physical");
    expect(parsed.errors.some((error) => error.code === "DUPLICATE_SKU")).toBe(true);
  });

});
describe("inventory import snapshot token secret", () => {
  it("uses only GOOGLE_CLIENT_SECRET and never falls back to DATABASE_URL", () => {
    const source = readFileSync(new URL("./inventory-import.ts", import.meta.url).pathname, "utf8");
    expect(source.match(/const secret = c\.env\.GOOGLE_CLIENT_SECRET\?\.trim\(\);/g)).toHaveLength(2);
    expect(source).not.toContain("GOOGLE_CLIENT_SECRET?.trim() || c.env.DATABASE_URL");
  });
});
