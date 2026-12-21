// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import InventoryPanel from "./InventoryPanel";
vi.mock("./BarcodeScanner", () => ({ default: ({ onDetected, onClose }: { onDetected: (code: string) => void; onClose: () => void }) => <div role="dialog"><button type="button" onClick={() => onDetected("750123")}>Entregar código de prueba</button><button type="button" onClick={onClose}>Cerrar</button></div> }));

let container: HTMLDivElement;
let root: Root;

const ORG = "11111111-2222-4333-8444-555555555555";
const BRANCH_A = "22222222-3333-4444-8555-666666666666";
const BRANCH_B = "22222222-3333-4444-8555-777777777777";
const WAREHOUSE = "33333333-4444-4555-8666-777777777777";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

async function flush() {
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
}

async function renderPanel(canManageInventory = false) {
  await act(async () => { root.render(<InventoryPanel organizationId={ORG} canManageInventory={canManageInventory} />); });
  await flush();
  await flush();
  await flush();
}

const balance = (overrides: Record<string, unknown> = {}) => ({
  product_id: "00000000-0000-4000-8000-000000000001",
  is_active: true,
  sku: "SKU-1",
  name: "Harina",
  unit: "kg",
  quantity_mode: "fractional",
  price_usd: "2.0000",
  minimum_stock: "2.000",
  on_hand_quantity: "15.000",
  reserved_quantity: "2.000",
  available_quantity: "13.000",
  balance_version: "1",
  ...overrides,
});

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

describe("inventory panel", () => {
  it("loads the only branch and warehouse and renders exact quantities, showing cost only when returned", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({
        items: [
          balance({ cost_usd: "4.2500" }),
          balance({ product_id: "00000000-0000-4000-8000-000000000002", sku: "SKU-2", name: "Azúcar", on_hand_quantity: "2.000", reserved_quantity: "0.000", available_quantity: "2.000" }),
        ],
        nextCursor: null,
        limit: 25,
      }));
    await renderPanel();

    const urls = vi.mocked(fetch).mock.calls.map((call) => String(call[0]));
    expect(urls[0]).toContain(`/api/orgs/${ORG}/branches`);
    expect(urls[1]).toContain(`/branches/${BRANCH_A}/warehouses`);
    expect(urls[2]).toContain(`/warehouses/${WAREHOUSE}/inventory?limit=25&sort=name`);
    expect(container.textContent).toContain("Sucursal: Central");
    expect(container.textContent).toContain("Almacén: Principal");
    expect(container.textContent).toContain("Harina");
    expect(container.textContent).toContain("15");
    expect(container.textContent).toContain("13");
    expect(container.textContent).toContain("US$ 4,25");
    expect(container.textContent).toContain("Stock bajo");
    expect(container.textContent).toContain("Normal");
  });

  it("shows receipt and physical count operations only when inventory management is authorized", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }));
    await renderPanel(false);
    expect(container.textContent).not.toContain("Recibir mercancía");
    expect(container.textContent).not.toContain("Conteo físico / ajuste");
    expect(container.textContent).not.toContain("Importar CSV");
    await renderPanel(true);
    expect(container.textContent).toContain("Recibir mercancía");
    expect(container.textContent).toContain("Conteo físico / ajuste");
    expect(container.textContent).toContain("Importar CSV");
  });

  it("opens the CSV import workflow for an inventory manager", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }));
    await renderPanel(true);
    const importButton = [...container.querySelectorAll<HTMLButtonElement>("button")].find(button => button.textContent?.trim() === "Importar CSV");
    expect(importButton).toBeTruthy();
    await act(async () => { importButton!.click(); });
    expect(container.querySelector("#inventory-import-title")?.textContent).toBe("Importar CSV");
    expect(container.textContent).toContain("Previsualizar importación");
    expect(container.textContent).toContain("Motivo obligatorio");
  });

  it("starts receipt and count quantities empty with their placeholders", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }));
    await renderPanel(true);
    const forms=[...container.querySelectorAll<HTMLFormElement>(".inventory-operation-form")];
    expect(forms).toHaveLength(2);
    const receiptInputs=forms[0]!.querySelectorAll<HTMLInputElement>("input");
    const countInput=forms[1]!.querySelector<HTMLInputElement>('input[placeholder="0"]');
    expect(receiptInputs[0]!.value).toBe(""); expect(receiptInputs[0]!.placeholder).toBe("1"); expect(receiptInputs[0]!.required).toBe(true);
    expect(receiptInputs[1]!.value).toBe(""); expect(receiptInputs[1]!.placeholder).toBe("0.00"); expect(receiptInputs[1]!.required).toBe(true);
    expect(countInput?.value).toBe(""); expect(countInput?.placeholder).toBe("0"); expect(countInput?.required).toBe(true);
  });

  it("searches inventory by barcode and shows a no-results message", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({branches:[{id:BRANCH_A,name:"Central",slug:"central"}]}))
      .mockResolvedValueOnce(jsonResponse({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
      .mockResolvedValueOnce(jsonResponse({items:[],nextCursor:null,limit:100}))
      .mockResolvedValueOnce(jsonResponse({receipts:[]}))
      .mockResolvedValueOnce(jsonResponse({items:[],nextCursor:null,limit:100}));
    await renderPanel();
    const input=container.querySelector<HTMLInputElement>("#inventory-quick-search");
    if(!input)throw new Error("Inventory search missing");
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")?.set;
    await act(async()=>{setter?.call(input,"750123");input.dispatchEvent(new Event("input",{bubbles:true}));});
    await act(async()=>{container.querySelector<HTMLFormElement>(".catalog-search")?.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));});
    await flush();
    expect(String(vi.mocked(fetch).mock.calls[4]?.[0])).toContain("q=750123");
    expect(container.textContent).toContain("No se encontraron productos.");
  });

  it("returns a barcode search result for quick receipt/count product selection", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({branches:[{id:BRANCH_A,name:"Central",slug:"central"}]}))
      .mockResolvedValueOnce(jsonResponse({warehouses:[{id:WAREHOUSE,code:"main",name:"Principal",is_active:true}]}))
      .mockResolvedValueOnce(jsonResponse({items:[],nextCursor:null,limit:100}))
      .mockResolvedValueOnce(jsonResponse({receipts:[]}))
      .mockResolvedValueOnce(jsonResponse({items:[balance({barcode:"750123",name:"Café molido",sku:"CAF-01"})],nextCursor:null,limit:100}));
    await renderPanel(true);
    const input=container.querySelector<HTMLInputElement>("#inventory-quick-search");
    if(!input)throw new Error("Inventory search missing");
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")?.set;
    await act(async()=>{setter?.call(input,"750123");input.dispatchEvent(new Event("input",{bubbles:true}));});
    await act(async()=>{container.querySelector<HTMLFormElement>(".catalog-search")?.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));});
    await flush();
    expect(String(vi.mocked(fetch).mock.calls[4]?.[0])).toContain("q=750123");
    expect(container.textContent).toContain("Café molido");
    expect(container.textContent).toContain("750123");
    expect([...container.querySelectorAll("option")].some((option)=>option.textContent?.includes("Café molido"))).toBe(true);
  });

  it("preserves the active search after receiving merchandise and confirming a physical count", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ items: [], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ id: "receipt-1", replayed: false }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }))
      .mockResolvedValueOnce(jsonResponse({ id: "count-1" }))
      .mockResolvedValueOnce(jsonResponse({ confirmed: true }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }));
    await renderPanel(true);

    const search = container.querySelector<HTMLInputElement>("#inventory-quick-search")!;
    const setValue = (input: HTMLInputElement, value: string) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    await act(async () => { setValue(search, "Harina"); });
    await act(async () => { container.querySelector<HTMLFormElement>(".catalog-search")?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    await flush();
    expect(String(vi.mocked(fetch).mock.calls[4]?.[0])).toContain("q=Harina");

    const receiptForm = container.querySelectorAll<HTMLFormElement>(".inventory-operation-form")[0]!;
    const receiptInputs = receiptForm.querySelectorAll<HTMLInputElement>("input");
    await act(async () => {
      setValue(receiptInputs[0]!, "2");
      setValue(receiptInputs[1]!, "4.25");
      setValue(receiptInputs[2]!, "Reposición");
      receiptForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await flush();
    expect(String(vi.mocked(fetch).mock.calls[6]?.[0])).toContain("q=Harina");

    const countForm = container.querySelectorAll<HTMLFormElement>(".inventory-operation-form")[1]!;
    const countInputs = countForm.querySelectorAll<HTMLInputElement>("input");
    await act(async () => {
      setValue(countInputs[0]!, "17");
      setValue(countInputs[1]!, "Conteo de verificación");
      countForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await flush();
    expect(String(vi.mocked(fetch).mock.calls[10]?.[0])).toContain("q=Harina");
    expect(container.querySelector<HTMLInputElement>("#inventory-quick-search")?.value).toBe("Harina");
  });

  it("refreshes a pending receipt with the newest active search filter", async () => {
    let resolveReceipt!: (response: Response) => void;
    const pendingReceipt = new Promise<Response>((resolve) => { resolveReceipt = resolve; });
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }))
      .mockImplementationOnce(() => pendingReceipt)
      .mockResolvedValueOnce(jsonResponse({ items: [balance({ name: "Azúcar" })], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance({ name: "Azúcar" })], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }));
    await renderPanel(true);

    const setValue = (input: HTMLInputElement, value: string) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const receiptForm = container.querySelectorAll<HTMLFormElement>(".inventory-operation-form")[0]!;
    const receiptInputs = receiptForm.querySelectorAll<HTMLInputElement>("input");
    await act(async () => {
      setValue(receiptInputs[0]!, "2");
      setValue(receiptInputs[1]!, "4.25");
      setValue(receiptInputs[2]!, "Reposición pendiente");
      receiptForm.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });

    const search = container.querySelector<HTMLInputElement>("#inventory-quick-search")!;
    await act(async () => { setValue(search, "Azúcar"); });
    await act(async () => {
      container.querySelector<HTMLFormElement>(".catalog-search")?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await flush();
    expect(String(vi.mocked(fetch).mock.calls[5]?.[0])).toContain("q=Az%C3%BAcar");

    await act(async () => { resolveReceipt(jsonResponse({ id: "receipt-pending", replayed: false })); });
    await flush();
    expect(String(vi.mocked(fetch).mock.calls[6]?.[0])).toContain("q=Az%C3%BAcar");
    expect(container.querySelector<HTMLInputElement>("#inventory-quick-search")?.value).toBe("Azúcar");
  });

  it("explains when the member has no branch assigned without calling other endpoints", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ branches: [] }));
    await renderPanel();
    expect(container.textContent).toContain("No tienes sucursales asignadas.");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("shows the API message when inventory reads are not enabled in the database", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ error: "INVENTORY_READ_NOT_ENABLED", message: "La lectura de inventario todavía no está habilitada en esta base de datos." }, 503));
    await renderPanel();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("todavía no está habilitada");
  });

  it("offers a branch selector only when several branches are in scope and ignores inactive warehouses", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [
        { id: BRANCH_A, name: "Central", slug: "central" },
        { id: BRANCH_B, name: "Norte", slug: "norte" },
      ] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "old", name: "Cerrado", is_active: false }] }));
    await renderPanel();
    expect(container.querySelector('select[aria-label="Sucursal"]')).not.toBeNull();
    expect(container.textContent).toContain("todavía no tiene almacenes activos");
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it("scans a barcode into the inventory search and immediately filters the selected warehouse", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ items: [], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }))
      .mockResolvedValueOnce(jsonResponse({ items: [], nextCursor: null, limit: 25 }));
    await renderPanel();
    await act(async () => { [...container.querySelectorAll("button")].find(button => button.textContent === "Escanear")?.click(); });
    await act(async () => { [...container.querySelectorAll("button")].find(button => button.textContent === "Entregar código de prueba")?.click(); });
    await flush();
    expect(container.querySelector<HTMLInputElement>("#inventory-quick-search")?.value).toBe("750123");
    expect(String(vi.mocked(fetch).mock.calls[4]?.[0])).toContain("q=750123");
  });

  it("reuses a receipt Idempotency-Key after a transient failure and rotates it after success or draft edits", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }))
      .mockRejectedValueOnce(new TypeError("network unavailable"))
      .mockResolvedValueOnce(jsonResponse({ id: "receipt-1", replayed: false }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }))
      .mockResolvedValueOnce(jsonResponse({ id: "receipt-2", replayed: false }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }));
    await renderPanel(true);
    const form = container.querySelectorAll<HTMLFormElement>(".inventory-operation-form")[0]!;
    const inputs = form.querySelectorAll<HTMLInputElement>("input");
    const setValue = (input: HTMLInputElement, value: string) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    await act(async () => {
      setValue(inputs[0]!, "2");
      setValue(inputs[1]!, "4.25");
      setValue(inputs[2]!, "Reposición");
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await flush();
    const key = (index: number) => new Headers(vi.mocked(fetch).mock.calls[index]?.[1]?.headers).get("Idempotency-Key");
    const firstKey = key(4);
    expect(firstKey).toBeTruthy();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("No se pudo conectar con la API");

    await act(async () => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    await flush();
    expect(key(5)).toBe(firstKey);

    await act(async () => {
      setValue(inputs[2]!, "Reposición posterior");
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await flush();
    expect(key(8)).not.toBe(firstKey);
  });

  it("reuses the physical-count key when confirmation fails so retry recovers the same count", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }))
      .mockResolvedValueOnce(jsonResponse({ id: "count-stable" }))
      .mockRejectedValueOnce(new TypeError("temporary confirm failure"))
      .mockResolvedValueOnce(jsonResponse({ id: "count-stable", replayed: true }))
      .mockResolvedValueOnce(jsonResponse({ confirmed: true }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }))
      .mockResolvedValueOnce(jsonResponse({ id: "count-next" }))
      .mockResolvedValueOnce(jsonResponse({ confirmed: true }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }));
    await renderPanel(true);
    const form = container.querySelectorAll<HTMLFormElement>(".inventory-operation-form")[1]!;
    const inputs = form.querySelectorAll<HTMLInputElement>("input");
    const setValue = (input: HTMLInputElement, value: string) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    await act(async () => {
      setValue(inputs[0]!, "17");
      setValue(inputs[1]!, "Conteo de verificación");
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await flush();
    const key = (index: number) => new Headers(vi.mocked(fetch).mock.calls[index]?.[1]?.headers).get("Idempotency-Key");
    const firstKey = key(4);
    expect(firstKey).toBeTruthy();
    expect(String(vi.mocked(fetch).mock.calls[5]?.[0])).toContain("/counts/count-stable/confirm");

    await act(async () => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    await flush();
    expect(key(6)).toBe(firstKey);
    expect(String(vi.mocked(fetch).mock.calls[7]?.[0])).toContain("/counts/count-stable/confirm");

    await act(async () => {
      setValue(inputs[0]!, "18");
      setValue(inputs[1]!, "Segundo conteo");
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await flush();
    expect(key(10)).not.toBe(firstKey);
  });

  it("rotates the physical-count idempotency key after a stale-count conflict", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(jsonResponse({ branches: [{ id: BRANCH_A, name: "Central", slug: "central" }] }))
      .mockResolvedValueOnce(jsonResponse({ warehouses: [{ id: WAREHOUSE, code: "main", name: "Principal", is_active: true }] }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }))
      .mockResolvedValueOnce(jsonResponse({ id: "count-stale" }))
      .mockResolvedValueOnce(jsonResponse({
        error: "COUNT_STALE",
        message: "El inventario cambió desde que se creó este conteo.",
      }, 409))
      .mockResolvedValueOnce(jsonResponse({ id: "count-fresh" }))
      .mockResolvedValueOnce(jsonResponse({ confirmed: true }))
      .mockResolvedValueOnce(jsonResponse({ items: [balance()], nextCursor: null, limit: 25 }))
      .mockResolvedValueOnce(jsonResponse({ receipts: [] }));
    await renderPanel(true);
    const form = container.querySelectorAll<HTMLFormElement>(".inventory-operation-form")[1]!;
    const inputs = form.querySelectorAll<HTMLInputElement>("input");
    const setValue = (input: HTMLInputElement, value: string) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };

    await act(async () => {
      setValue(inputs[0]!, "17");
      setValue(inputs[1]!, "Conteo de verificación");
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    await flush();

    const physicalPost = (index: number) => String(vi.mocked(fetch).mock.calls[index]?.[0]);
    const key = (index: number) => new Headers(vi.mocked(fetch).mock.calls[index]?.[1]?.headers).get("Idempotency-Key");
    expect(physicalPost(4)).toContain("/counts/physical");
    expect(String(vi.mocked(fetch).mock.calls[5]?.[0])).toContain("/counts/count-stale/confirm");
    const firstKey = key(4);
    expect(firstKey).toBeTruthy();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("El inventario cambió desde que se creó este conteo.");

    await act(async () => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    await flush();

    expect(physicalPost(6)).toContain("/counts/physical");
    expect(key(6)).toBeTruthy();
    expect(key(6)).not.toBe(firstKey);
  });

 it("offers alphabetical and recent ordering for inventory",async()=>{
  await renderPanel(false);
  const select=container.querySelector<HTMLSelectElement>("#inventory-sort-order");
  expect(select?.value).toBe("name");expect(select?.textContent).toContain("Más recientes");
 });

});
