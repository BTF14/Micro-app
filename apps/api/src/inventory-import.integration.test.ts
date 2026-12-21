import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Client } from "pg";

vi.mock("@neondatabase/serverless", async () => {
  const postgres = await import("pg");
  return { Client: class extends postgres.Client {
    constructor(connectionString: string) { super({ connectionString }); }
  } };
});

const app = (await import("./index")).default;
const env = (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process?.env;
const databaseUrl = env?.DATABASE_URL;
const databaseUrlAdmin = env?.DATABASE_URL_ADMIN ?? databaseUrl;
const runtimeUrl = env?.RUNTIME_DATABASE_URL ?? databaseUrl;
const isCi = Boolean(env?.CI);
if (isCi && (!databaseUrl || !databaseUrlAdmin || !runtimeUrl)) throw new Error("PostgreSQL runtime/admin URLs are required in CI; refusing to skip inventory CSV integration tests.");

type Fixture = { token: string; userId: string };
let ipCounter = 1;

describe.skipIf(!databaseUrl || !databaseUrlAdmin || !runtimeUrl)("inventory CSV import API — PostgreSQL runtime LOGIN", () => {
  let admin: Client;
  let runtime: Client;
  let organizationId = "";
  let branchId = "";
  let otherBranchId = "";
  let warehouseId = "";
  let otherWarehouseId = "";
  let fractionalProductId = "";
  let integerProductId = "";
  let inactiveProductId = "";
  let owner: Fixture;
  let inventory: Fixture;
  let cashier: Fixture;

  async function member(role: "owner" | "inventory" | "cashier", suffix: string): Promise<Fixture> {
    const user = await admin.query<{ id: string }>(
      "INSERT INTO public.app_users(email,display_name) VALUES($1,$2) RETURNING id",
      [`inventory-csv-${role}-${suffix}@example.test`, `CSV ${role}`],
    );
    const userId = user.rows[0]!.id;
    await admin.query("INSERT INTO public.organization_members(organization_id,user_id,role) VALUES($1,$2,$3)", [organizationId, userId, role]);
    const token = `inventory-csv-session-${role}-${suffix}`;
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    const tokenHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    await admin.query("INSERT INTO public.auth_sessions(user_id,token_hash,expires_at) VALUES($1,$2,pg_catalog.now()+interval '1 day')", [userId, tokenHash]);
    return { token, userId };
  }

  function path(branch = branchId, warehouse = warehouseId, action: "preview" | "apply" = "preview") {
    return `/api/orgs/${organizationId}/branches/${branch}/warehouses/${warehouse}/inventory/imports/${action}`;
  }

  async function request(fixture: Fixture, action: "preview" | "apply", mode: "receipt" | "physical", csv: string, options: {
    branch?: string; warehouse?: string; reason?: string; key?: string; hash?: string; snapshotToken?: string; delimiter?: "auto" | "," | ";";
  } = {}): Promise<Response> {
    return app.fetch(new Request("https://api.example" + path(options.branch, options.warehouse, action), {
      method: "POST",
      headers: {
        Cookie: "microapp_session=" + fixture.token,
        Origin: "https://frontend.example",
        "Content-Type": "application/json",
        "CF-Connecting-IP": `198.51.100.${(ipCounter++ % 240) + 1}`,
        ...(action === "apply" ? { "Idempotency-Key": options.key ?? "csv-" + crypto.randomUUID() } : {}),
      },
      body: JSON.stringify({
        mode, reason: options.reason ?? "Carga masiva de prueba", csv,
        delimiter: options.delimiter ?? "auto",
        ...(action === "apply" ? { expected_hash: options.hash ?? "0".repeat(64), ...(options.snapshotToken ? { snapshot_token: options.snapshotToken } : {}) } : {}),
      }),
    }), {
      DATABASE_URL: runtimeUrl,
      FRONTEND_ORIGIN: "https://frontend.example",
      GOOGLE_CLIENT_SECRET: "inventory-csv-test-secret-long-enough",
    });
  }

  async function previewApply(fixture: Fixture, mode: "receipt" | "physical", csv: string, key: string) {
    const preview = await request(fixture, "preview", mode, csv);
    expect(preview.status).toBe(200);
    const plan = await preview.json() as { canonical_hash: string; snapshot_token?: string | null; can_apply: boolean; errors: unknown[]; warnings: unknown[] };
    expect(plan.can_apply).toBe(true);
    const applied = await request(fixture, "apply", mode, csv, { key, hash: plan.canonical_hash, ...(plan.snapshot_token ? { snapshotToken: plan.snapshot_token } : {}) });
    return { preview: plan, applied };
  }

  beforeAll(async () => {
    admin = new Client({ connectionString: databaseUrlAdmin });
    await admin.connect();
    runtime = new Client({ connectionString: runtimeUrl });
    await runtime.connect();
    const runtimeRole = await runtime.query<{ current_user: string }>("SELECT current_user");
    expect(runtimeRole.rows[0]!.current_user).toBe("microapp_runtime");
    const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
    const organization = await admin.query<{ id: string }>(
      "INSERT INTO public.organizations(name,slug) VALUES($1,$2) RETURNING id",
      ["Inventory CSV " + suffix, "inventory-csv-" + suffix],
    );
    organizationId = organization.rows[0]!.id;
    owner = await member("owner", suffix);
    inventory = await member("inventory", suffix);
    cashier = await member("cashier", suffix);

    const branch = await admin.query<{ id: string }>(
      "INSERT INTO public.branches(organization_id,name,slug) VALUES($1,'CSV Branch',$2) RETURNING id",
      [organizationId, "csv-branch-" + suffix],
    );
    branchId = branch.rows[0]!.id;
    const otherBranch = await admin.query<{ id: string }>(
      "INSERT INTO public.branches(organization_id,name,slug) VALUES($1,'Other CSV Branch',$2) RETURNING id",
      [organizationId, "csv-other-branch-" + suffix],
    );
    otherBranchId = otherBranch.rows[0]!.id;
    await admin.query("INSERT INTO public.branch_memberships(organization_id,branch_id,user_id,is_active) VALUES($1,$2,$3,true)", [organizationId, branchId, inventory.userId]);

    const warehouse = await admin.query<{ id: string }>(
      "INSERT INTO public.warehouses(organization_id,branch_id,code,name) VALUES($1,$2,'csv-main','CSV Main') RETURNING id",
      [organizationId, branchId],
    );
    warehouseId = warehouse.rows[0]!.id;
    const otherWarehouse = await admin.query<{ id: string }>(
      "INSERT INTO public.warehouses(organization_id,branch_id,code,name) VALUES($1,$2,'csv-other','CSV Other') RETURNING id",
      [organizationId, otherBranchId],
    );
    otherWarehouseId = otherWarehouse.rows[0]!.id;

    const fractional = await admin.query<{ id: string }>(
      "INSERT INTO public.products(organization_id,sku,name,price_usd,cost_usd,quantity_mode) VALUES($1,'CSV-FRACTIONAL','Fractional product',10,1,'fractional') RETURNING id",
      [organizationId],
    );
    fractionalProductId = fractional.rows[0]!.id;
    const integer = await admin.query<{ id: string }>(
      "INSERT INTO public.products(organization_id,sku,name,price_usd,cost_usd,quantity_mode) VALUES($1,'CSV-INTEGER','Integer product',10,1,'integer') RETURNING id",
      [organizationId],
    );
    integerProductId = integer.rows[0]!.id;
    const inactive = await admin.query<{ id: string }>(
      "INSERT INTO public.products(organization_id,sku,name,price_usd,cost_usd,quantity_mode,is_active) VALUES($1,'CSV-INACTIVE','Inactive product',10,1,'fractional',false) RETURNING id",
      [organizationId],
    );
    inactiveProductId = inactive.rows[0]!.id;
  });

  afterAll(async () => {
    if (admin && organizationId) {
      await admin.query("BEGIN");
      try {
        for (const table of ["warehouse_inventory_movements", "inventory_balances", "inventory_count_lines", "inventory_counts", "inventory_receipt_lines", "inventory_receipts", "audit_logs"]) {
          await admin.query(`ALTER TABLE public.${table} DISABLE TRIGGER USER`);
        }
        await admin.query("DELETE FROM public.audit_logs WHERE organization_id=$1", [organizationId]);
        await admin.query("DELETE FROM public.warehouse_inventory_movements WHERE organization_id=$1", [organizationId]);
        await admin.query("DELETE FROM public.inventory_balances WHERE organization_id=$1", [organizationId]);
        await admin.query("DELETE FROM public.inventory_count_lines WHERE organization_id=$1", [organizationId]);
        await admin.query("DELETE FROM public.inventory_counts WHERE organization_id=$1", [organizationId]);
        await admin.query("DELETE FROM public.inventory_receipt_lines WHERE organization_id=$1", [organizationId]);
        await admin.query("DELETE FROM public.inventory_receipts WHERE organization_id=$1", [organizationId]);
        for (const table of ["warehouse_inventory_movements", "inventory_balances", "inventory_count_lines", "inventory_counts", "inventory_receipt_lines", "inventory_receipts", "audit_logs"]) {
          await admin.query(`ALTER TABLE public.${table} ENABLE TRIGGER USER`);
        }
        await admin.query("COMMIT");
      } catch (error) { await admin.query("ROLLBACK"); throw error; }
      await admin.query("DELETE FROM public.branch_memberships WHERE organization_id=$1", [organizationId]);
      await admin.query("DELETE FROM public.auth_sessions WHERE user_id=ANY($1::uuid[])", [[owner.userId, inventory.userId, cashier.userId]]);
      await admin.query("DELETE FROM public.products WHERE organization_id=$1", [organizationId]);
      await admin.query("DELETE FROM public.warehouses WHERE organization_id=$1", [organizationId]);
      await admin.query("DELETE FROM public.branches WHERE organization_id=$1", [organizationId]);
      await admin.query("DELETE FROM public.organization_members WHERE organization_id=$1", [organizationId]);
      await admin.query("DELETE FROM public.organizations WHERE id=$1", [organizationId]);
      await admin.query("DELETE FROM public.app_users WHERE id=ANY($1::uuid[])", [[owner.userId, inventory.userId, cashier.userId]]);
    }
    if (runtime) await runtime.end();
    if (admin) await admin.end();
  });

  it("previews read-only with current, entered, delta and estimated stock and returns resolved row errors", async () => {
    const before = await admin.query<{ receipts: string; counts: string; movements: string }>(
      "SELECT (SELECT count(*)::text FROM public.inventory_receipts WHERE organization_id=$1) receipts,(SELECT count(*)::text FROM public.inventory_counts WHERE organization_id=$1) counts,(SELECT count(*)::text FROM public.warehouse_inventory_movements WHERE organization_id=$1) movements",
      [organizationId],
    );
    const preview = await request(owner, "preview", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,2.500,1.2500\nUNKNOWN,1,1");
    expect(preview.status).toBe(200);
    const result = await preview.json() as { can_apply: boolean; items: Array<{ sku: string; current_quantity: string; delta: string; estimated_quantity: string }>; errors: Array<{ code: string }> };
    expect(result.can_apply).toBe(false);
    expect(result.items[0]).toMatchObject({ sku: "CSV-FRACTIONAL", current_quantity: "0.000", delta: "2.500", estimated_quantity: "2.500" });
    expect(result.errors.some((error) => error.code === "SKU_NOT_FOUND")).toBe(true);
    const after = await admin.query<{ receipts: string; counts: string; movements: string }>(
      "SELECT (SELECT count(*)::text FROM public.inventory_receipts WHERE organization_id=$1) receipts,(SELECT count(*)::text FROM public.inventory_counts WHERE organization_id=$1) counts,(SELECT count(*)::text FROM public.warehouse_inventory_movements WHERE organization_id=$1) movements",
      [organizationId],
    );
    expect(after.rows).toEqual(before.rows);
  });

  it("keeps preview free of exclusive product and warehouse locks and validates apply guards", async () => {
    await admin.query("BEGIN");
    try {
      await admin.query("SELECT id FROM public.warehouses WHERE id=$1 FOR UPDATE", [warehouseId]);
      await admin.query("SELECT id FROM public.products WHERE id=$1 FOR UPDATE", [fractionalProductId]);
      const preview = await request(owner, "preview", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,1,0");
      expect(preview.status).toBe(200);
    } finally {
      await admin.query("ROLLBACK");
    }
    const missingKey = await request(owner, "apply", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,1,0", { key: "" });
    expect(missingKey.status).toBe(400);
    await expect(missingKey.json()).resolves.toMatchObject({ error: "INVALID_IDEMPOTENCY_KEY" });
    const invalidReason = await request(owner, "preview", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,1,0", { reason: "Motivo\u0001inválido" });
    expect(invalidReason.status).toBe(400);
  });

  it("records receipt lines through create_inventory_receipt under microapp_runtime and replays idempotently", async () => {
    const key = "csv-receipt-" + crypto.randomUUID();
    const { preview, applied } = await previewApply(owner, "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,2.500,1.2500", key);
    expect(preview.canonical_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(applied.status).toBe(201);
    const first = await applied.json() as { id: string; replayed: boolean };
    expect(first.replayed).toBe(false);
    const replay = await request(owner, "apply", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,2.500,1.2500", { key, hash: preview.canonical_hash });
    expect(replay.status).toBe(200);
    await expect(replay.json()).resolves.toMatchObject({ replayed: true });
    const conflictPreview = await request(owner, "preview", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,3.500,1.2500");
    const conflictPlan = await conflictPreview.json() as { canonical_hash: string };
    const conflict = await request(owner, "apply", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,3.500,1.2500", { key, hash: conflictPlan.canonical_hash });
    expect(conflict.status).toBe(409);
    const persisted = await admin.query<{ receipts: string; movements: string; balance: string }>(
      `SELECT (SELECT count(*)::text FROM public.inventory_receipts WHERE organization_id=$1 AND id=$2) receipts,
        (SELECT count(*)::text FROM public.warehouse_inventory_movements WHERE organization_id=$1 AND reference_id=$2 AND reference_type='inventory_receipt') movements,
        (SELECT on_hand_quantity::text FROM public.inventory_balances WHERE organization_id=$1 AND warehouse_id=$3 AND product_id=$4) balance`,
      [organizationId, first.id, warehouseId, fractionalProductId],
    );
    expect(persisted.rows[0]).toEqual({ receipts: "1", movements: "1", balance: "2.500" });
  });

  it("allows assigned inventory role and blocks cashier and inventory role outside its branch", async () => {
    const allowed = await previewApply(inventory, "receipt", "sku,quantity,unit_cost_usd\nCSV-INTEGER,2,0", "inventory-allowed-" + crypto.randomUUID());
    expect(allowed.applied.status).toBe(201);
    const inventoryCount = await previewApply(inventory, "physical", "sku,quantity\nCSV-INTEGER,3", "inventory-adjust-" + crypto.randomUUID());
    expect(inventoryCount.applied.status).toBe(201);
    const cashierPreview = await request(cashier, "preview", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,1,0");
    expect(cashierPreview.status).toBe(403);
    const cashierApply = await request(cashier, "apply", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,1,0", { key: "cashier-denied-" + crypto.randomUUID() });
    expect(cashierApply.status).toBe(403);
    const cashierAdjust = await request(cashier, "preview", "physical", "sku,quantity\nCSV-FRACTIONAL,1");
    expect(cashierAdjust.status).toBe(403);
    const outside = await request(inventory, "preview", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,1,0", { branch: otherBranchId, warehouse: otherWarehouseId });
    expect(outside.status).toBe(403);
    const wrongWarehouse = await request(owner, "preview", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,1,0", { branch: branchId, warehouse: otherWarehouseId });
    expect(wrongWarehouse.status).toBe(404);
  });

  it("rejects inactive products and fractional quantities for integer products", async () => {
    const inactive = await request(owner, "preview", "receipt", "sku,quantity,unit_cost_usd\nCSV-INACTIVE,1,0");
    expect(inactive.status).toBe(200);
    await expect(inactive.json()).resolves.toMatchObject({ can_apply: false, errors: [expect.objectContaining({ code: "PRODUCT_INACTIVE" })] });
    const integer = await request(owner, "preview", "physical", "sku,quantity\nCSV-INTEGER,1.250");
    expect(integer.status).toBe(200);
    await expect(integer.json()).resolves.toMatchObject({ can_apply: false, errors: [expect.objectContaining({ code: "INTEGER_QUANTITY_REQUIRED" })] });
    expect(integerProductId).toBeTruthy();
    expect(inactiveProductId).toBeTruthy();
  });

  it("rejects a changed preview hash before creating any inventory document", async () => {
    const before = await admin.query<{ count: string }>("SELECT count(*)::text AS count FROM public.inventory_counts WHERE organization_id=$1", [organizationId]);
    const response = await request(owner, "apply", "physical", "sku,quantity\nCSV-FRACTIONAL,2", { key: "hash-mismatch-" + crypto.randomUUID(), hash: "f".repeat(64) });
    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({ error: "HASH_MISMATCH" });
    const counts = await admin.query<{ count: string }>("SELECT count(*)::text AS count FROM public.inventory_counts WHERE organization_id=$1", [organizationId]);
    expect(counts.rows[0]!.count).toBe(before.rows[0]!.count);
  });

  it("rejects missing or tampered physical snapshot tokens without creating count documents", async () => {
    const csv = "sku,quantity\nCSV-FRACTIONAL,2";
    const preview = await request(owner, "preview", "physical", csv);
    expect(preview.status).toBe(200);
    const plan = await preview.json() as { canonical_hash: string; snapshot_token?: string | null };
    expect(plan.snapshot_token).toEqual(expect.any(String));
    const before = await admin.query<{ counts: string; lines: string; movements: string }>(
      "SELECT (SELECT count(*)::text FROM public.inventory_counts WHERE organization_id=$1) counts,(SELECT count(*)::text FROM public.inventory_count_lines WHERE organization_id=$1) lines,(SELECT count(*)::text FROM public.warehouse_inventory_movements WHERE organization_id=$1) movements",
      [organizationId],
    );
    const missing = await request(owner, "apply", "physical", csv, { key: "snapshot-missing-" + crypto.randomUUID(), hash: plan.canonical_hash });
    expect(missing.status).toBe(409);
    await expect(missing.json()).resolves.toMatchObject({ error: "HASH_MISMATCH" });
    const token = plan.snapshot_token!;
    const [encodedPayload, signature] = token.split(".");
    expect(encodedPayload).toBeTruthy();
    expect(signature).toBeTruthy();
    const alteredSignature = (signature![0] === "A" ? "B" : "A") + signature!.slice(1);
    const tampered = await request(owner, "apply", "physical", csv, { key: "snapshot-altered-" + crypto.randomUUID(), hash: plan.canonical_hash, snapshotToken: encodedPayload + "." + alteredSignature });
    expect(tampered.status).toBe(409);
    await expect(tampered.json()).resolves.toMatchObject({ error: "HASH_MISMATCH" });
    const b64u = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const lastIndex = b64u.indexOf(signature!.at(-1)!);
    expect(lastIndex).toBeGreaterThanOrEqual(0);
    const nonCanonicalSignature = signature!.slice(0, -1) + b64u[lastIndex ^ 1]!;
    const nonCanonical = await request(owner, "apply", "physical", csv, { key: "snapshot-noncanonical-" + crypto.randomUUID(), hash: plan.canonical_hash, snapshotToken: encodedPayload + "." + nonCanonicalSignature });
    expect(nonCanonical.status).toBe(409);
    await expect(nonCanonical.json()).resolves.toMatchObject({ error: "HASH_MISMATCH" });
    const after = await admin.query<{ counts: string; lines: string; movements: string }>(
      "SELECT (SELECT count(*)::text FROM public.inventory_counts WHERE organization_id=$1) counts,(SELECT count(*)::text FROM public.inventory_count_lines WHERE organization_id=$1) lines,(SELECT count(*)::text FROM public.warehouse_inventory_movements WHERE organization_id=$1) movements",
      [organizationId],
    );
    expect(after.rows).toEqual(before.rows);
  });

  it("returns COUNT_STALE and rolls back every count write when stock changes after physical preview", async () => {
    const initial = await admin.query<{ balance: string | null }>(
      "SELECT on_hand_quantity::text AS balance FROM public.inventory_balances WHERE organization_id=$1 AND warehouse_id=$2 AND product_id=$3",
      [organizationId, warehouseId, fractionalProductId],
    );
    const seed = await previewApply(owner, "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,5,1", "stale-seed-" + crypto.randomUUID());
    expect(seed.applied.status).toBe(201);
    const csv = "sku,quantity\nCSV-FRACTIONAL,6";
    const preview = await request(owner, "preview", "physical", csv);
    expect(preview.status).toBe(200);
    const plan = await preview.json() as { canonical_hash: string; snapshot_token?: string | null };
    expect(plan.snapshot_token).toEqual(expect.any(String));
    const mutation = await previewApply(owner, "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,2,1", "stale-mutation-" + crypto.randomUUID());
    expect(mutation.applied.status).toBe(201);
    const before = await admin.query<{ counts: string; lines: string; movements: string; balance: string }>(
      `SELECT
        (SELECT count(*)::text FROM public.inventory_counts WHERE organization_id=$1) counts,
        (SELECT count(*)::text FROM public.inventory_count_lines WHERE organization_id=$1) lines,
        (SELECT count(*)::text FROM public.warehouse_inventory_movements WHERE organization_id=$1) movements,
        (SELECT on_hand_quantity::text FROM public.inventory_balances WHERE organization_id=$1 AND warehouse_id=$2 AND product_id=$3) balance`,
      [organizationId, warehouseId, fractionalProductId],
    );
    expect(Number(before.rows[0]!.balance)).toBeCloseTo(Number(initial.rows[0]?.balance ?? "0") + 7, 3);
    const key = "stale-apply-" + crypto.randomUUID();
    const applied = await request(owner, "apply", "physical", csv, { key, hash: plan.canonical_hash, snapshotToken: plan.snapshot_token ?? undefined });
    expect(applied.status).toBe(409);
    await expect(applied.json()).resolves.toMatchObject({ error: "COUNT_STALE", sku: "CSV-FRACTIONAL", product_id: fractionalProductId });
    const after = await admin.query<{ counts: string; lines: string; movements: string; balance: string }>(
      `SELECT
        (SELECT count(*)::text FROM public.inventory_counts WHERE organization_id=$1) counts,
        (SELECT count(*)::text FROM public.inventory_count_lines WHERE organization_id=$1) lines,
        (SELECT count(*)::text FROM public.warehouse_inventory_movements WHERE organization_id=$1) movements,
        (SELECT on_hand_quantity::text FROM public.inventory_balances WHERE organization_id=$1 AND warehouse_id=$2 AND product_id=$3) balance`,
      [organizationId, warehouseId, fractionalProductId],
    );
    expect(after.rows[0]).toEqual(before.rows[0]);
  });

  it("replays a confirmed physical request before catalog and balance revalidation after mutation", async () => {
    const csv = "sku,quantity\nCSV-FRACTIONAL,4";
    const key = "physical-replay-mutated-" + crypto.randomUUID();
    const preview = await request(owner, "preview", "physical", csv);
    expect(preview.status).toBe(200);
    const plan = await preview.json() as { canonical_hash: string; snapshot_token?: string | null };
    const original = { key, hash: plan.canonical_hash, snapshotToken: plan.snapshot_token ?? undefined };
    const first = await request(owner, "apply", "physical", csv, original);
    expect(first.status).toBe(201);
    const count = await first.json() as { id: string };
    const receiptMutation = await previewApply(owner, "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,1,1", "physical-replay-stock-" + crypto.randomUUID());
    expect(receiptMutation.applied.status).toBe(201);
    await admin.query("UPDATE public.products SET is_active=false WHERE organization_id=$1 AND id=$2", [organizationId, fractionalProductId]);
    try {
      const replay = await request(owner, "apply", "physical", csv, original);
      expect(replay.status).toBe(200);
      await expect(replay.json()).resolves.toMatchObject({ id: count.id, replayed: true, status: "confirmed" });
      const otherReason = await request(owner, "apply", "physical", csv, { ...original, reason: "Otro motivo" });
      expect(otherReason.status).toBe(409);
      await expect(otherReason.json()).resolves.toMatchObject({ error: "IDEMPOTENCY_KEY_REUSED" });
      const otherCsv = "sku,quantity\nCSV-FRACTIONAL,5";
      const changedPreview = await request(owner, "preview", "physical", otherCsv);
      expect(changedPreview.status).toBe(200);
      const changedPlan = await changedPreview.json() as { canonical_hash: string; snapshot_token?: string | null };
      const changed = await request(owner, "apply", "physical", otherCsv, { ...original, hash: changedPlan.canonical_hash, snapshotToken: changedPlan.snapshot_token ?? undefined });
      expect(changed.status).toBe(409);
      await expect(changed.json()).resolves.toMatchObject({ error: "IDEMPOTENCY_KEY_REUSED" });
    } finally {
      await admin.query("UPDATE public.products SET is_active=true WHERE organization_id=$1 AND id=$2", [organizationId, fractionalProductId]);
    }
  });

  it("atomically confirms a physical count, rejects below-reserved stock, and replays a confirmed request", async () => {
    const seed = await previewApply(owner, "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,5,1", "seed-" + crypto.randomUUID());
    expect(seed.applied.status).toBe(201);
    await admin.query("ALTER TABLE public.inventory_balances DISABLE TRIGGER inventory_balances_direct_write_guard");
    try {
      await admin.query("UPDATE public.inventory_balances SET reserved_quantity=4 WHERE organization_id=$1 AND branch_id=$2 AND warehouse_id=$3 AND product_id=$4", [organizationId, branchId, warehouseId, fractionalProductId]);
    } finally {
      await admin.query("ALTER TABLE public.inventory_balances ENABLE TRIGGER inventory_balances_direct_write_guard");
    }
    const belowPreview = await request(owner, "preview", "physical", "sku,quantity\nCSV-FRACTIONAL,2");
    expect(belowPreview.status).toBe(200);
    const belowPlan = await belowPreview.json() as { can_apply: boolean; warnings: Array<{ code: string }>; canonical_hash: string };
    expect(belowPlan.can_apply).toBe(false);
    expect(belowPlan.warnings).toEqual([expect.objectContaining({ code: "COUNT_BELOW_RESERVED_STOCK" })]);
    const freshPreview = await request(owner, "preview", "physical", "sku,quantity\nCSV-FRACTIONAL,2");
    const freshPlan = await freshPreview.json() as { canonical_hash: string; snapshot_token?: string | null };
    const below = await request(owner, "apply", "physical", "sku,quantity\nCSV-FRACTIONAL,2", { key: "below-reserved-" + crypto.randomUUID(), hash: freshPlan.canonical_hash, snapshotToken: freshPlan.snapshot_token ?? undefined });
    expect(below.status).toBe(409);
    await expect(below.json()).resolves.toMatchObject({ error: "COUNT_BELOW_RESERVED_STOCK" });
    const noDraft = await admin.query<{ count: string }>("SELECT count(*)::text AS count FROM public.inventory_counts WHERE organization_id=$1 AND idempotency_key LIKE 'below-reserved-%'", [organizationId]);
    expect(noDraft.rows[0]!.count).toBe("0");

    const key = "physical-confirmed-" + crypto.randomUUID();
    const { preview, applied } = await previewApply(owner, "physical", "sku,quantity\nCSV-FRACTIONAL,6", key);
    expect(applied.status).toBe(201);
    const count = await applied.json() as { id: string; replayed: boolean };
    expect(count.replayed).toBe(false);
    const replay = await request(owner, "apply", "physical", "sku,quantity\nCSV-FRACTIONAL,6", { key, hash: preview.canonical_hash, snapshotToken: preview.snapshot_token ?? undefined });
    expect(replay.status).toBe(200);
    await expect(replay.json()).resolves.toMatchObject({ id: count.id, replayed: true, status: "confirmed" });
    const changedPreview = await request(owner, "preview", "physical", "sku,quantity\nCSV-FRACTIONAL,7");
    const changedPlan = await changedPreview.json() as { canonical_hash: string; snapshot_token?: string | null };
    const changedKey = await request(owner, "apply", "physical", "sku,quantity\nCSV-FRACTIONAL,7", { key, hash: changedPlan.canonical_hash, snapshotToken: changedPlan.snapshot_token ?? undefined });
    expect(changedKey.status).toBe(409);
    const stored = await admin.query<{ status: string; lines: string; movements: string; balance: string }>(
      `SELECT c.status,
        (SELECT count(*)::text FROM public.inventory_count_lines l WHERE l.organization_id=c.organization_id AND l.count_id=c.id) lines,
        (SELECT count(*)::text FROM public.warehouse_inventory_movements m WHERE m.organization_id=c.organization_id AND m.count_id=c.id) movements,
        (SELECT on_hand_quantity::text FROM public.inventory_balances b WHERE b.organization_id=c.organization_id AND b.warehouse_id=c.warehouse_id AND b.product_id=$3) balance
       FROM public.inventory_counts c WHERE c.organization_id=$1 AND c.id=$2`,
      [organizationId, count.id, fractionalProductId],
    );
    expect(stored.rows[0]).toEqual({ status: "confirmed", lines: "1", movements: "1", balance: "6.000" });
  });

  it("rolls back all count rows, movements, audit and balance changes when a late movement fails", async () => {
    const products = await admin.query<{ id: string; sku: string }>(
      "INSERT INTO public.products(organization_id,sku,name,price_usd,quantity_mode) VALUES($1,'CSV-ROLLBACK-A','Rollback A',1,'fractional'),($1,'CSV-ROLLBACK-B','Rollback B',1,'fractional') RETURNING id,sku",
      [organizationId],
    );
    const ordered = [...products.rows].sort((a, b) => a.id.localeCompare(b.id));
    const failProduct = ordered[1]!.id;
    await admin.query(`CREATE OR REPLACE FUNCTION public.inventory_csv_rollback_fail() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN IF NEW.product_id = '${failProduct}'::uuid AND NEW.movement_type='count_adjustment' THEN
        RAISE EXCEPTION 'INVENTORY_CSV_LATE_FAILURE' USING ERRCODE='23514';
      END IF; RETURN NEW; END $$`);
    await admin.query("CREATE TRIGGER inventory_csv_rollback_fail BEFORE INSERT ON public.warehouse_inventory_movements FOR EACH ROW EXECUTE FUNCTION public.inventory_csv_rollback_fail()");
    const key = "rollback-" + crypto.randomUUID();
    try {
      const source = "sku,quantity\n" + ordered.map((product) => product.sku + ",2").join("\n");
      const preview = await request(owner, "preview", "physical", source);
      const plan = await preview.json() as { canonical_hash: string; snapshot_token?: string | null };
      const apply = await request(owner, "apply", "physical", source, { key, hash: plan.canonical_hash, snapshotToken: plan.snapshot_token ?? undefined });
      expect(apply.status).toBe(400);
      const state = await admin.query<{ counts: string; lines: string; movements: string; audits: string; balances: string }>(
        `SELECT
          (SELECT count(*)::text FROM public.inventory_counts WHERE organization_id=$1 AND idempotency_key=$2) counts,
          (SELECT count(*)::text FROM public.inventory_count_lines l JOIN public.inventory_counts c ON c.id=l.count_id WHERE c.organization_id=$1 AND c.idempotency_key=$2) lines,
          (SELECT count(*)::text FROM public.warehouse_inventory_movements m WHERE m.organization_id=$1 AND m.reason='Carga masiva de prueba' AND m.product_id=ANY($3::uuid[])) movements,
          (SELECT count(*)::text FROM public.audit_logs a WHERE a.organization_id=$1 AND a.action='inventory.count.confirmed' AND a.metadata->>'idempotency_key'=$2) audits,
          (SELECT count(*)::text FROM public.inventory_balances b WHERE b.organization_id=$1 AND b.product_id=ANY($3::uuid[])) balances`,
        [organizationId, key, ordered.map((product) => product.id)],
      );
      expect(state.rows[0]).toEqual({ counts: "0", lines: "0", movements: "0", audits: "0", balances: "0" });
    } finally {
      await admin.query("DROP TRIGGER IF EXISTS inventory_csv_rollback_fail ON public.warehouse_inventory_movements");
      await admin.query("DROP FUNCTION IF EXISTS public.inventory_csv_rollback_fail()");
    }
  });

  it("rejects case-insensitive inventory SKU resolution when multiple products match", async () => {
    const duplicate = await admin.query<{ id: string }>(
      "INSERT INTO public.products(organization_id,sku,name,price_usd,cost_usd,quantity_mode) VALUES($1,'csv-fractional','Case duplicate',10,1,'fractional') RETURNING id",
      [organizationId],
    );
    try {
      const preview = await request(owner, "preview", "receipt", "sku,quantity,unit_cost_usd\nCSV-FRACTIONAL,1,1");
      expect(preview.status).toBe(200);
      const result = await preview.json() as { can_apply: boolean; errors: Array<{ code: string }> };
      expect(result.can_apply).toBe(false);
      expect(result.errors.some((error) => error.code === "AMBIGUOUS_SKU_CASE")).toBe(true);
    } finally {
      await admin.query("DELETE FROM public.products WHERE id=$1", [duplicate.rows[0]!.id]);
    }
  });

});
