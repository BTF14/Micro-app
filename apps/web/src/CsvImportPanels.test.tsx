// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./auth";
import CatalogCsvImportPanel from "./CatalogCsvImportPanel";
import InventoryCsvImportPanel from "./InventoryCsvImportPanel";

vi.mock("./auth", () => ({ ApiError: class ApiError extends Error { data: unknown; constructor(message: string, data?: unknown) { super(message); this.data = data; } }, apiRequest: vi.fn() }));

let container: HTMLDivElement;
let root: Root;
const csvFile = () => {
  const file = new File(["sku,name,price_usd\nGOOD,Good product,1.00\nBAD,,2.00"], "catalog.csv", { type: "text/csv" });
  Object.defineProperty(file, "arrayBuffer", { value: async () => new TextEncoder().encode("sku,name,price_usd\nGOOD,Good product,1.00\nBAD,,2.00").buffer });
  return file;
};
async function settle() { await act(async () => { for (let index = 0; index < 10; index += 1) await Promise.resolve(); await new Promise(resolve => setTimeout(resolve, 30)); for (let index = 0; index < 10; index += 1) await Promise.resolve(); }); }
async function attachFile() {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(input, "files", { configurable: true, value: [csvFile()] });
  await act(async () => input.dispatchEvent(new Event("change", { bubbles: true })));
}
async function setInventoryReason() {
  const input = container.querySelector<HTMLInputElement>('input[placeholder="Ej. Recepción de proveedor / conteo mensual"]')!;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  await act(async () => { setter?.call(input, "Conteo mensual"); input.dispatchEvent(new Event("input", { bubbles: true })); });
}
async function preview() {
  const button = [...container.querySelectorAll("button")].find(item => item.textContent?.includes("Previsualizar importación"))!;
  await act(async () => button.click());
  await settle();
  await vi.waitFor(() => expect(container.querySelector(".catalog-import-preview")).not.toBeNull());
}
beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  vi.mocked(apiRequest).mockReset();
  vi.stubGlobal('crypto', { randomUUID: () => 'test-csv-idempotency' });
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("CSV import preview filters", () => {
  it("shows catalog errors before rows, filters only invalid rows and keeps confirmation disabled", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({
      delimiter: ",", canonical_hash: "a".repeat(64), can_apply: false,
      summary: { total_rows: 2, creates: 1, updates: 0, unchanged: 0, errors: 1 },
      items: [
        { row: 2, sku: "GOOD", action: "create" },
        { row: 3, sku: "BAD", action: "invalid", errors: [{ row: 3, field: "name", message: "name obligatorio" }] },
      ],
      errors: [{ row: 3, field: "name", message: "name obligatorio" }],
    } as never);
    await act(async () => root.render(<CatalogCsvImportPanel organizationId="org-1" onCancel={vi.fn()} onImported={vi.fn()} />));
    await attachFile();
    await preview();
    expect(container.innerHTML.indexOf('catalog-import-errors')).toBeLessThan(container.innerHTML.indexOf('catalog-import-rows'));
    const confirm = [...container.querySelectorAll("button")].find(button => button.textContent?.includes("Confirmar importación"));
    expect(confirm?.disabled).toBe(true);
    const onlyErrors = [...container.querySelectorAll("button")].find(item => item.textContent === "Solo errores")!;
    await act(async () => onlyErrors.click());
    expect(container.querySelectorAll(".catalog-import-row")).toHaveLength(1);
    expect(container.textContent).toContain("BAD");
    expect(container.textContent).not.toContain("GOOD");
  });

  it("shows inventory errors and warnings above the table and filters to error rows", async () => {
    vi.mocked(apiRequest).mockResolvedValueOnce({
      delimiter: ",", canonical_hash: "b".repeat(64), can_apply: false,
      summary: { total_rows: 2, errors: 1, warnings: 1 },
      items: [
        { row: 2, sku: "GOOD", name: "Good", current_quantity: "0.000", reserved_quantity: "0.000", entered_quantity: "1.000", delta: "1.000", estimated_quantity: "1.000", action: "ready", errors: [] },
        { row: 3, sku: "BAD", name: null, current_quantity: "0.000", reserved_quantity: "0.000", entered_quantity: "1.000", delta: "0.000", estimated_quantity: "0.000", action: "invalid", errors: [{ row: 3, field: "sku", code: "SKU_NOT_FOUND", message: "SKU no existe" }] },
      ],
      errors: [{ row: 3, field: "sku", code: "SKU_NOT_FOUND", message: "SKU no existe" }],
      warnings: [{ row: 2, field: "quantity", code: "LOW_STOCK", message: "Revisar cantidad" }],
    } as never);
    await act(async () => root.render(<InventoryCsvImportPanel organizationId="org-1" branchId="branch-1" warehouseId="warehouse-1" onCancel={vi.fn()} onImported={vi.fn()} />));
    await setInventoryReason();
    await attachFile();
    await preview();
    expect(container.innerHTML.indexOf('catalog-import-errors')).toBeLessThan(container.innerHTML.indexOf('inventory-import-table'));
    expect(container.innerHTML.indexOf('inventory-import-warnings')).toBeLessThan(container.innerHTML.indexOf('inventory-import-table'));
    const onlyErrors = [...container.querySelectorAll("button")].find(item => item.textContent === "Solo errores")!;
    await act(async () => onlyErrors.click());
    expect(container.querySelectorAll(".inventory-import-table tbody tr")).toHaveLength(1);
    expect(container.textContent).toContain("BAD");
    expect(container.textContent).not.toContain("Good");
    const confirm = [...container.querySelectorAll("button")].find(button => button.textContent?.includes("Confirmar importación"));
    expect(confirm?.disabled).toBe(true);
  });
});
