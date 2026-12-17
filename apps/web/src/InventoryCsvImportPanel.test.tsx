// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import InventoryCsvImportPanel from "./InventoryCsvImportPanel";

const ORG = "11111111-2222-4333-8444-555555555555";
const BRANCH = "22222222-3333-4444-8555-666666666666";
const WAREHOUSE = "33333333-4444-4555-8666-777777777777";
let container: HTMLDivElement;
let root: Root;

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
async function flush() {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
}
function setValue(element: HTMLInputElement | HTMLSelectElement, value: string) {
  const prototype = element instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(element, value);
  element.dispatchEvent(new Event(element instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
}

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(async () => {
  await act(async () => { root.unmount(); });
  container.remove();
  vi.unstubAllGlobals();
});

describe("InventoryCsvImportPanel", () => {
  it("shows the exact headers for each mode and applies only after a valid preview", async () => {
    const onImported = vi.fn();
    vi.mocked(fetch)
      .mockResolvedValueOnce(response({
        delimiter: ",", canonical_hash: "a".repeat(64), can_apply: true,
        summary: { total_rows: 1, errors: 0, warnings: 0 },
        items: [{ row: 2, sku: "SKU-1", name: "Harina", current_quantity: "2.000", reserved_quantity: "0.000", entered_quantity: "3.000", delta: "3.000", estimated_quantity: "5.000", action: "ready", errors: [] }],
        errors: [], warnings: [],
      }))
      .mockResolvedValueOnce(response({ id: "receipt-1", status: "recorded", mode: "receipt", replayed: false }, 201));
    await act(async () => { root.render(<InventoryCsvImportPanel organizationId={ORG} branchId={BRANCH} warehouseId={WAREHOUSE} onCancel={vi.fn()} onImported={onImported} />); });
    expect(container.textContent).toContain("sku,quantity,unit_cost_usd");
    const mode = container.querySelector<HTMLSelectElement>("select")!;
    await act(async () => { setValue(mode, "physical"); });
    expect(container.textContent).toContain("sku,quantity");
    expect(container.textContent).toContain("Encabezado opcional adicional: unit_cost_usd");
    await act(async () => { setValue(mode, "receipt"); });
    const reason = container.querySelector<HTMLInputElement>('input[maxlength="500"]')!;
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await act(async () => {
      setValue(reason, "Recepción de proveedor");
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "files");
      const file = new File(["sku,quantity,unit_cost_usd\nSKU-1,3.000,1.2500"], "stock.csv", { type: "text/csv" });
      Object.defineProperty(fileInput, "files", { configurable: true, value: [file] });
      fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await act(async () => { container.querySelector<HTMLButtonElement>("button.catalog-import-primary")!.click(); });
    await flush();
    expect(String(vi.mocked(fetch).mock.calls[0]?.[0])).toContain(`/api/orgs/${ORG}/branches/${BRANCH}/warehouses/${WAREHOUSE}/inventory/imports/preview`);
    const previewRequest = JSON.parse(String(vi.mocked(fetch).mock.calls[0]?.[1]?.body));
    expect(previewRequest).toMatchObject({ mode: "receipt", reason: "Recepción de proveedor", delimiter: "auto" });
    expect(container.textContent).toContain("Harina");
    expect(container.textContent).toContain("Nuevo saldo");
    const applyButton = [...container.querySelectorAll<HTMLButtonElement>("button")].find(button => button.textContent?.includes("Confirmar importación"))!;
    expect(applyButton.disabled).toBe(false);
    await act(async () => { applyButton.click(); });
    await flush();
    expect(String(vi.mocked(fetch).mock.calls[1]?.[0])).toContain("/inventory/imports/apply");
    const headers = new Headers(vi.mocked(fetch).mock.calls[1]?.[1]?.headers);
    expect(headers.get("Idempotency-Key")).toMatch(/^inventory-csv-/);
    const applyRequest = JSON.parse(String(vi.mocked(fetch).mock.calls[1]?.[1]?.body));
    expect(applyRequest).toMatchObject({ mode: "receipt", expected_hash: "a".repeat(64), reason: "Recepción de proveedor" });
    expect(onImported).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain("Recepción registrada.");
  });

  it("sends physical snapshot tokens and requires a fresh preview and idempotency key after COUNT_STALE", async () => {
    const onImported = vi.fn();
    const previewBody = (hash: string, snapshotToken: string) => ({
      delimiter: ",", canonical_hash: hash, snapshot_token: snapshotToken, can_apply: true,
      summary: { total_rows: 1, errors: 0, warnings: 0 },
      items: [{ row: 2, sku: "SKU-PHYSICAL", name: "Producto", current_quantity: "2.000", reserved_quantity: "0.000", entered_quantity: "3.000", delta: "1.000", estimated_quantity: "3.000", action: "ready", errors: [] }],
      errors: [], warnings: [],
    });
    vi.mocked(fetch)
      .mockResolvedValueOnce(response(previewBody("a".repeat(64), "signed-snapshot-first")))
      .mockResolvedValueOnce(response({ error: "COUNT_STALE", message: "El inventario cambió desde la previsualización." }, 409))
      .mockResolvedValueOnce(response(previewBody("b".repeat(64), "signed-snapshot-second")))
      .mockResolvedValueOnce(response({ id: "count-physical-1", status: "confirmed", mode: "physical", replayed: false }, 201));

    await act(async () => { root.render(<InventoryCsvImportPanel organizationId={ORG} branchId={BRANCH} warehouseId={WAREHOUSE} onCancel={vi.fn()} onImported={onImported} />); });
    const mode = container.querySelector<HTMLSelectElement>("select")!;
    const reason = container.querySelector<HTMLInputElement>('input[maxlength="500"]')!;
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await act(async () => {
      setValue(mode, "physical");
      setValue(reason, "Conteo físico mensual");
      Object.defineProperty(fileInput, "files", { configurable: true, value: [new File(["sku,quantity\\nSKU-PHYSICAL,3"], "physical.csv", { type: "text/csv" })] });
      fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    });

    const previewButton = () => container.querySelector<HTMLButtonElement>("button.catalog-import-primary")!;
    const confirmButton = () => [...container.querySelectorAll<HTMLButtonElement>("button")].find(button => button.textContent?.includes("Confirmar importación"))!;
    await act(async () => { previewButton().click(); });
    await flush();
    expect(container.textContent).toContain("Producto");
    await act(async () => { confirmButton().click(); });
    await flush();

    const firstApplyCall = vi.mocked(fetch).mock.calls[1]!;
    const firstApplyHeaders = new Headers(firstApplyCall[1]?.headers);
    const firstApplyBody = JSON.parse(String(firstApplyCall[1]?.body));
    const firstKey = firstApplyHeaders.get("Idempotency-Key");
    expect(firstKey).toMatch(/^inventory-csv-/);
    expect(firstApplyBody).toMatchObject({ mode: "physical", expected_hash: "a".repeat(64), snapshot_token: "signed-snapshot-first" });
    expect(container.textContent).toContain("El inventario cambió desde la previsualización.");
    expect(confirmButton()).toBeUndefined();

    await act(async () => { previewButton().click(); });
    await flush();
    expect(container.textContent).toContain("Producto");
    await act(async () => { confirmButton().click(); });
    await flush();

    const secondApplyCall = vi.mocked(fetch).mock.calls[3]!;
    const secondApplyHeaders = new Headers(secondApplyCall[1]?.headers);
    const secondApplyBody = JSON.parse(String(secondApplyCall[1]?.body));
    const secondKey = secondApplyHeaders.get("Idempotency-Key");
    expect(secondKey).toMatch(/^inventory-csv-/);
    expect(secondKey).not.toBe(firstKey);
    expect(secondApplyBody).toMatchObject({ mode: "physical", expected_hash: "b".repeat(64), snapshot_token: "signed-snapshot-second" });
    expect(container.textContent).toContain("Conteo físico confirmado.");
    expect(onImported).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it("disables confirmation and lists row errors and reserved-stock warnings", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(response({
      delimiter: ";", canonical_hash: "b".repeat(64), can_apply: false,
      summary: { total_rows: 1, errors: 1, warnings: 1 },
      items: [{ row: 2, sku: "BAD", name: null, current_quantity: "0.000", reserved_quantity: "4.000", entered_quantity: "2.000", delta: "2.000", estimated_quantity: "2.000", action: "invalid", errors: [{ row: 2, field: "sku", code: "SKU_NOT_FOUND", message: "El SKU no existe." }] }],
      errors: [{ row: 2, field: "sku", code: "SKU_NOT_FOUND", message: "El SKU no existe." }],
      warnings: [{ row: 2, field: "quantity", code: "COUNT_BELOW_RESERVED_STOCK", message: "Menor que reservado." }],
    }));
    await act(async () => { root.render(<InventoryCsvImportPanel organizationId={ORG} branchId={BRANCH} warehouseId={WAREHOUSE} onCancel={vi.fn()} onImported={vi.fn()} />); });
    await act(async () => { setValue(container.querySelectorAll<HTMLSelectElement>("select")[0]!, "physical"); });
    const reason = container.querySelector<HTMLInputElement>('input[maxlength="500"]')!;
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await act(async () => {
      setValue(reason, "Conteo físico");
      Object.defineProperty(fileInput, "files", { configurable: true, value: [new File(["sku,quantity\nBAD,2"], "count.csv", { type: "text/csv" })] });
      fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await act(async () => { container.querySelector<HTMLButtonElement>("button.catalog-import-primary")!.click(); });
    await flush();
    expect(container.textContent).toContain("El SKU no existe.");
    expect(container.textContent).toContain("Menor que reservado.");
    const confirm = [...container.querySelectorAll<HTMLButtonElement>("button")].find(button => button.textContent?.includes("Confirmar importación"));
    expect(confirm?.disabled).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
