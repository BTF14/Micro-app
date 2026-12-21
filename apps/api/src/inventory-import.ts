import { getCookie } from "hono/cookie";
import type { Hono } from "hono";
import { enforceRuntimeWriteRateLimit } from "./runtime-write-rate-limit";
import type { Bindings } from "./bindings";
import { clearSessionCookie, isTrustedOrigin } from "./auth";
import { authorizeBranchOperation } from "./authorization";
import { withDatabaseClient, withDatabaseTransaction, type DatabaseClient } from "./database";
import { lockInventoryBalances, lockInventoryWarehouses } from "./inventory-locks";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IDEMPOTENCY_PATTERN = /^[A-Za-z0-9._:-]{1,128}$/;
const HASH_PATTERN = /^[a-f0-9]{64}$/;
export const INVENTORY_IMPORT_MAX_CSV_BYTES = 256 * 1024;
export const INVENTORY_IMPORT_MAX_ROWS = 500;
const MAX_JSON_BYTES = 2 * 1024 * 1024;
type Mode = "receipt" | "physical";
type Delimiter = "auto" | "," | ";";
type ResolvedDelimiter = "," | ";";
type ImportRow = { row: number; sku: string; quantity: string; unit_cost_usd: string | null; product_id?: string; quantity_mode?: "integer" | "fractional"; name?: string; current_quantity?: string; current_balance_version?: string; reserved_quantity?: string; delta?: string; estimated_quantity?: string };
type RowError = { row: number; field: string; code: string; message: string };
type ParsedCsv = { delimiter: ResolvedDelimiter; rows: ImportRow[]; errors: RowError[] };
type ProductRow = { id: string; sku: string; name: string; quantity_mode: "integer" | "fractional"; is_active: boolean };
type BalanceRow = { product_id: string; on_hand_quantity: string; reserved_quantity: string; balance_version: string };

export class InventoryImportCsvError extends Error {
  constructor(readonly code: string, message: string) { super(message); this.name = "InventoryImportCsvError"; }
}
class CountStaleError extends Error {
  constructor(readonly sku: string, readonly productId: string, readonly expectedOnHand: string, readonly currentOnHand: string, readonly expectedVersion: string, readonly currentVersion: string) { super("COUNT_STALE"); this.name = "CountStaleError"; }
}
class CountBelowReservedError extends Error {
  constructor(readonly sku: string, readonly reserved: string) { super("COUNT_BELOW_RESERVED_STOCK"); this.name = "CountBelowReservedError"; }
}

function postgresCode(error: unknown): string | undefined {
  return error && typeof error === "object" && "code" in error && typeof error.code === "string" ? error.code : undefined;
}
function isValidUnicode(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      i += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) return false;
  }
  return true;
}
function parseRecords(text: string, delimiter: ResolvedDelimiter): string[][] {
  const records: string[][] = [];
  let record: string[] = [], field = "", quoted = false, afterQuote = false;
  const pushField = () => { record.push(field); field = ""; afterQuote = false; };
  const pushRecord = () => { pushField(); records.push(record); record = []; };
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]!;
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 1; }
        else { quoted = false; afterQuote = true; }
      } else field += char;
      continue;
    }
    if (afterQuote) {
      if (char === delimiter) pushField();
      else if (char === "\r" || char === "\n") { pushRecord(); if (char === "\r" && text[i + 1] === "\n") i += 1; }
      else throw new InventoryImportCsvError("MALFORMED_CSV", "Hay caracteres inesperados después de una comilla de cierre.");
      continue;
    }
    if (char === '"') {
      if (field.length) throw new InventoryImportCsvError("MALFORMED_CSV", "Una comilla solo puede iniciar un campo.");
      quoted = true;
    } else if (char === delimiter) pushField();
    else if (char === "\r" || char === "\n") { pushRecord(); if (char === "\r" && text[i + 1] === "\n") i += 1; }
    else field += char;
  }
  if (quoted) throw new InventoryImportCsvError("UNCLOSED_QUOTE", "El CSV contiene una comilla sin cerrar.");
  if (field.length || record.length || afterQuote) pushRecord();
  return records.filter((cells) => cells.some((cell) => cell.trim() !== ""));
}
function resolveDelimiter(text: string, requested: Delimiter): ResolvedDelimiter {
  if (requested === "," || requested === ";") return requested;
  const header = text.split(/\r\n|\n|\r/, 1)[0] ?? "";
  let quoted = false, commas = 0, semicolons = 0;
  for (let i = 0; i < header.length; i += 1) {
    const char = header[i]!;
    if (char === '"') { if (quoted && header[i + 1] === '"') i += 1; else quoted = !quoted; }
    else if (!quoted && char === ",") commas += 1;
    else if (!quoted && char === ";") semicolons += 1;
  }
  if (quoted || (commas > 0 && semicolons > 0) || (commas === 0 && semicolons === 0)) {
    throw new InventoryImportCsvError("AMBIGUOUS_DELIMITER", "No se puede determinar el separador; selecciona coma o punto y coma.");
  }
  return commas > 0 ? "," : ";";
}
function canonicalDecimal(value: string, scale: number): string {
  const [whole, fraction = ""] = value.split(".");
  return whole + "." + fraction.padEnd(scale, "0");
}
function parseDecimal(raw: string, delimiter: ResolvedDelimiter, scale: 3 | 4): string | null {
  const value = raw.trim();
  if (!value || (delimiter === ";" && value.includes("."))) return null;
  const canonical = delimiter === ";" ? value.replace(",", ".") : value;
  const maxIntegerDigits = scale === 4 ? 10 : 11;
  const pattern = new RegExp("^(?:0|[1-9][0-9]{0," + (maxIntegerDigits - 1) + "})(?:\\.[0-9]{1," + scale + "})?$");
  if (!pattern.test(canonical)) return null;
  return canonicalDecimal(canonical, scale);
}
function decimalUnits(value: string, scale: number): bigint {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole!) * 10n ** BigInt(scale) + BigInt(fraction.padEnd(scale, "0"));
}
function formatMilli(value: bigint): string {
  const sign = value < 0n ? "-" : "";
  const absolute = value < 0n ? -value : value;
  return sign + (absolute / 1000n).toString() + "." + (absolute % 1000n).toString().padStart(3, "0");
}

export function parseInventoryImportCsv(csv: string, mode: Mode, requestedDelimiter: Delimiter = "auto"): ParsedCsv {
  if (typeof csv !== "string" || !isValidUnicode(csv)) throw new InventoryImportCsvError("INVALID_UTF8", "El CSV no contiene texto UTF-8 válido.");
  if (new TextEncoder().encode(csv).byteLength > INVENTORY_IMPORT_MAX_CSV_BYTES) throw new InventoryImportCsvError("CSV_TOO_LARGE", "El archivo CSV excede 256 KiB.");
  if (csv.includes("\u0000")) throw new InventoryImportCsvError("NUL_BYTE", "El CSV contiene un byte NUL no permitido.");
  const text = csv.charCodeAt(0) === 0xfeff ? csv.slice(1) : csv;
  const delimiter = resolveDelimiter(text, requestedDelimiter);
  const records = parseRecords(text, delimiter);
  if (!records.length) throw new InventoryImportCsvError("MISSING_HEADER", "El CSV debe incluir encabezados.");
  const headers = records[0]!.map((value) => value.normalize("NFKC").trim().toLowerCase());
  const allowed = new Set(["sku", "quantity", "unit_cost_usd"]);
  const seen = new Set<string>();
  for (const header of headers) {
    if (!header) throw new InventoryImportCsvError("EMPTY_HEADER", "El CSV contiene un encabezado vacío.");
    if (seen.has(header)) throw new InventoryImportCsvError("DUPLICATE_HEADER", "El CSV contiene encabezados duplicados.");
    seen.add(header);
    if (!allowed.has(header)) throw new InventoryImportCsvError("UNKNOWN_COLUMN", "El encabezado " + header + " no está permitido.");
  }
  if (!seen.has("sku") || !seen.has("quantity")) throw new InventoryImportCsvError("REQUIRED_HEADER_MISSING", "Los encabezados sku y quantity son obligatorios.");
  if (mode === "receipt" && !seen.has("unit_cost_usd")) throw new InventoryImportCsvError("UNIT_COST_REQUIRED", "unit_cost_usd es obligatorio para recepciones.");
  const data = records.slice(1);
  if (data.length > INVENTORY_IMPORT_MAX_ROWS) throw new InventoryImportCsvError("TOO_MANY_ROWS", "El CSV excede 500 filas de datos.");
  if (data.length === 0) throw new InventoryImportCsvError("EMPTY_IMPORT", "El CSV debe contener al menos una fila de datos.");
  const errors: RowError[] = [];
  const rows: ImportRow[] = [];
  const firstSkuRow = new Map<string, number>();
  data.forEach((cells, index) => {
    const rowNumber = index + 2;
    if (cells.length > headers.length) errors.push({ row: rowNumber, field: "_row", code: "TOO_MANY_CELLS", message: "La fila contiene más celdas que encabezados." });
    const values = new Map(headers.map((header, cellIndex) => [header, cells[cellIndex] ?? ""]));
    const sku = (values.get("sku") ?? "").trim();
    if (!sku || sku.length > 80 || /[\u0000-\u001f\u007f]/.test(sku)) errors.push({ row: rowNumber, field: "sku", code: "INVALID_SKU", message: "sku es obligatorio y debe tener hasta 80 caracteres sin controles." });
    if (sku) {
      const key = sku.toLocaleLowerCase("en-US");
      const first = firstSkuRow.get(key);
      if (first !== undefined) errors.push({ row: rowNumber, field: "sku", code: "DUPLICATE_SKU", message: "SKU repetido en el archivo (primera aparición en fila " + first + ")." });
      else firstSkuRow.set(key, rowNumber);
    }
    const quantity = parseDecimal(values.get("quantity") ?? "", delimiter, 3);
    if (quantity === null) errors.push({ row: rowNumber, field: "quantity", code: "INVALID_QUANTITY", message: "quantity debe ser un decimal válido de hasta 3 posiciones." });
    else if (mode === "receipt" ? decimalUnits(quantity, 3) <= 0n : decimalUnits(quantity, 3) < 0n) {
      errors.push({ row: rowNumber, field: "quantity", code: "QUANTITY_OUT_OF_RANGE", message: mode === "receipt" ? "quantity debe ser mayor que cero." : "quantity no puede ser negativa." });
    }
    const rawCost = values.get("unit_cost_usd") ?? "";
    const costIsNull = rawCost.trim() === "" || rawCost.trim().toLowerCase() === "null";
    const unitCost = costIsNull ? null : parseDecimal(rawCost, delimiter, 4);
    if (mode === "receipt" && costIsNull) errors.push({ row: rowNumber, field: "unit_cost_usd", code: "UNIT_COST_REQUIRED", message: "unit_cost_usd es obligatorio y debe ser mayor o igual que cero." });
    if (!costIsNull && unitCost === null) errors.push({ row: rowNumber, field: "unit_cost_usd", code: "INVALID_UNIT_COST", message: "unit_cost_usd debe ser un decimal no negativo de hasta 4 posiciones." });
    rows.push({ row: rowNumber, sku, quantity: quantity ?? "", unit_cost_usd: unitCost });
  });
  return { delimiter, rows, errors };
}

function stableCanonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return "[" + value.map(stableCanonical).join(",") + "]";
  const object = value as Record<string, unknown>;
  return "{" + Object.keys(object).sort().map((key) => JSON.stringify(key) + ":" + stableCanonical(object[key])).join(",") + "}";
}
async function canonicalHash(input: { organizationId: string; branchId: string; warehouseId: string; mode: Mode; reason: string; rows: ImportRow[] }): Promise<string> {
  const canonical = {
    organizationId: input.organizationId.toLowerCase(), branchId: input.branchId.toLowerCase(),
    warehouseId: input.warehouseId.toLowerCase(), mode: input.mode, reason: input.reason,
    rows: [...input.rows].sort((a, b) => a.sku.toLocaleLowerCase("en-US").localeCompare(b.sku.toLocaleLowerCase("en-US"))).map((row) => ({
      sku: row.sku, quantity: row.quantity, unit_cost_usd: row.unit_cost_usd,
    })),
  };
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(stableCanonical(canonical)));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function base64UrlDecode(value: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("INVALID_BASE64URL");
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  if (base64UrlEncode(bytes) !== value) throw new Error("NON_CANONICAL_BASE64URL");
  return bytes;
}
async function snapshotSigningKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", new TextEncoder().encode("inventory-csv-snapshot-v1:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
type SnapshotPayload = { v: 1; organization_id: string; branch_id: string; warehouse_id: string; request_hash: string; balances: Array<{ product_id: string; on_hand_quantity: string; balance_version: string }> };
async function createSnapshotToken(secret: string, payload: SnapshotPayload): Promise<string> {
  const encoded = base64UrlEncode(new TextEncoder().encode(stableCanonical(payload)));
  const signature = await crypto.subtle.sign("HMAC", await snapshotSigningKey(secret), new TextEncoder().encode(encoded));
  return encoded + "." + base64UrlEncode(new Uint8Array(signature));
}
async function verifySnapshotToken(secret: string, token: string, expected: { organizationId: string; branchId: string; warehouseId: string; requestHash: string }): Promise<SnapshotPayload | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
    const valid = await crypto.subtle.verify("HMAC", await snapshotSigningKey(secret), base64UrlDecode(parts[1]!), new TextEncoder().encode(parts[0]!));
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0]!))) as SnapshotPayload;
    if (payload.v !== 1 || payload.organization_id !== expected.organizationId || payload.branch_id !== expected.branchId || payload.warehouse_id !== expected.warehouseId || payload.request_hash !== expected.requestHash || !Array.isArray(payload.balances)) return null;
    return payload;
  } catch { return null; }
}
async function readBoundedBody(request: Request): Promise<string | null> {
  if (!request.body) return null;
  const reader = request.body.getReader(), chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > MAX_JSON_BYTES) { await reader.cancel(); return null; }
      chunks.push(part.value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
  } catch {
    try { await reader.cancel(); } catch { /* no-op */ }
    return null;
  } finally { reader.releaseLock(); }
}
type Input = { mode: Mode; reason: string; csv: string; delimiter: Delimiter; expected_hash?: string; snapshot_token?: string };
function parseInput(value: unknown, applying: boolean): Input | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const allowed = applying ? ["mode", "reason", "csv", "delimiter", "expected_hash", "snapshot_token"] : ["mode", "reason", "csv", "delimiter"];
  if (Object.keys(body).some((key) => !allowed.includes(key))) return null;
  if (body.mode !== "receipt" && body.mode !== "physical") return null;
  if (typeof body.reason !== "string" || body.reason.trim().length < 1 || body.reason.trim().length > 500 || /[\u0000-\u001f\u007f]/.test(body.reason)) return null;
  if (typeof body.csv !== "string" || !isValidUnicode(body.csv) || new TextEncoder().encode(body.csv).byteLength > INVENTORY_IMPORT_MAX_CSV_BYTES) return null;
  if (body.delimiter !== undefined && body.delimiter !== "auto" && body.delimiter !== "," && body.delimiter !== ";") return null;
  if (applying && (typeof body.expected_hash !== "string" || !HASH_PATTERN.test(body.expected_hash))) return null;
  if (applying && body.snapshot_token !== undefined && (typeof body.snapshot_token !== "string" || body.snapshot_token.length < 3 || body.snapshot_token.length > 262144 || !/^[A-Za-z0-9_.-]+$/.test(body.snapshot_token))) return null;
  return { mode: body.mode, reason: body.reason.trim(), csv: body.csv, delimiter: (body.delimiter ?? "auto") as Delimiter, ...(applying ? { expected_hash: body.expected_hash as string, ...(typeof body.snapshot_token === "string" ? { snapshot_token: body.snapshot_token } : {}) } : {}) };
}
function addError(errors: RowError[], row: number, field: string, code: string, message: string): void {
  errors.push({ row, field, code, message });
}
async function resolveRows(tx: DatabaseClient, organizationId: string, branchId: string, warehouseId: string, mode: Mode, parsed: ParsedCsv, lockProducts: boolean, includeBalances: boolean): Promise<{ rows: ImportRow[]; errors: RowError[]; warnings: RowError[]; warehouseExists: boolean }> {
  const errors = [...parsed.errors], warnings: RowError[] = [];
  const skus = [...new Set(parsed.rows.map((row) => row.sku.toLocaleLowerCase("en-US")).filter(Boolean))];
  const products = await tx.query<ProductRow>(
    "SELECT id,sku,name,quantity_mode,is_active FROM public.products WHERE organization_id=$1 AND lower(sku)=ANY($2::text[]) ORDER BY id ASC" + (lockProducts ? " FOR SHARE" : ""),
    [organizationId, skus],
  );
  const productsBySku = new Map<string, ProductRow[]>();
  for (const product of products.rows) {
    const key = product.sku.toLocaleLowerCase("en-US");
    const matches = productsBySku.get(key) ?? [];
    matches.push(product);
    productsBySku.set(key, matches);
  }
  const warehouse = await tx.query<{ id: string }>(
    "SELECT id FROM public.warehouses WHERE organization_id=$1 AND branch_id=$2 AND id=$3 AND is_active=true",
    [organizationId, branchId, warehouseId],
  );
  if (!warehouse.rows[0]) return { rows: [], errors: [{ row: 0, field: "warehouse", code: "WAREHOUSE_NOT_FOUND", message: "El almacén no existe o está inactivo en esta sucursal." }, ...errors], warnings, warehouseExists: false };
  const rows = parsed.rows.map((row) => {
    const skuMatches = productsBySku.get(row.sku.toLocaleLowerCase("en-US")) ?? [];
    const product = skuMatches.length === 1 ? skuMatches[0] : undefined;
    const result: ImportRow = { ...row };
    if (skuMatches.length > 1) addError(errors, row.row, "sku", "AMBIGUOUS_SKU_CASE", "Hay varios productos cuyo SKU coincide sin distinguir mayúsculas; corrige el catálogo antes de importar.");
    else if (!product) addError(errors, row.row, "sku", "SKU_NOT_FOUND", "El SKU no existe en esta organización.");
    else {
      result.product_id = product.id; result.name = product.name; result.quantity_mode = product.quantity_mode;
      if (!product.is_active) addError(errors, row.row, "sku", "PRODUCT_INACTIVE", "El producto está inactivo.");
      if (product.quantity_mode === "integer" && row.quantity && decimalUnits(row.quantity, 3) % 1000n !== 0n) addError(errors, row.row, "quantity", "INTEGER_QUANTITY_REQUIRED", "El producto de unidad entera solo admite cantidades enteras.");
    }
    return result;
  });
  const ids = rows.map((row) => row.product_id).filter((id): id is string => Boolean(id));
  const balances = includeBalances && ids.length ? await tx.query<BalanceRow>(
    "SELECT product_id,on_hand_quantity::text,reserved_quantity::text,balance_version::text FROM public.inventory_balances WHERE organization_id=$1 AND branch_id=$2 AND warehouse_id=$3 AND product_id=ANY($4::uuid[])",
    [organizationId, branchId, warehouseId, ids],
  ) : { rows: [] as BalanceRow[] };
  const byProduct = new Map(balances.rows.map((balance) => [balance.product_id, balance]));
  for (const row of rows) {
    const balance = row.product_id ? byProduct.get(row.product_id) : undefined;
    const current = balance?.on_hand_quantity ?? "0.000";
    const reserved = balance?.reserved_quantity ?? "0.000";
    const entered = row.quantity ? decimalUnits(row.quantity, 3) : 0n;
    const currentUnits = decimalUnits(current, 3);
    const delta = mode === "physical" ? entered - currentUnits : entered;
    row.current_quantity = current; row.current_balance_version = balance?.balance_version ?? "0"; row.reserved_quantity = reserved;
    row.delta = formatMilli(delta); row.estimated_quantity = formatMilli(currentUnits + delta);
    if (mode === "physical" && row.product_id && row.quantity && entered < decimalUnits(reserved, 3)) {
      warnings.push({ row: row.row, field: "quantity", code: "COUNT_BELOW_RESERVED_STOCK", message: "La cantidad contada es inferior a las existencias reservadas; no se podrá aplicar." });
    }
  }
  return { rows, errors, warnings, warehouseExists: true };
}

export function registerInventoryImportRoutes(app: Hono<{ Bindings: Bindings }>): void {
  const root = "/api/orgs/:organizationId/branches/:branchId/warehouses/:warehouseId/inventory/imports";
  for (const action of ["preview", "apply"] as const) {
    app.post(root + "/" + action, async (c) => {
      c.header("Cache-Control", "private, no-store");
      const { organizationId, branchId, warehouseId } = c.req.param() as { organizationId: string; branchId: string; warehouseId: string };
      if (![organizationId, branchId, warehouseId].every((id) => UUID_PATTERN.test(id))) return c.json({ error: "INVALID_RESOURCE", message: "Los identificadores no son válidos." }, 400);
      if (!isTrustedOrigin(c.req.header("Origin"), c.env.FRONTEND_ORIGIN)) return c.json({ error: "ORIGIN_NOT_ALLOWED", message: "Origen no autorizado." }, 403);
      if (!/^application\/json(?:\s*;|$)/i.test(c.req.header("Content-Type") ?? "")) return c.json({ error: "UNSUPPORTED_MEDIA_TYPE", message: "Se requiere application/json." }, 415);
      const token = getCookie(c, "microapp_session");
      if (!token || token.length > 128) { clearSessionCookie(c); return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401); }
      const idempotencyKey = action === "apply" ? c.req.header("Idempotency-Key") : undefined;
      if (action === "apply" && (!idempotencyKey || !IDEMPOTENCY_PATTERN.test(idempotencyKey))) return c.json({ error: "INVALID_IDEMPOTENCY_KEY", message: "Se requiere una clave de idempotencia válida." }, 400);
      const length = c.req.header("Content-Length");
      if (length !== undefined && (!/^\d+$/.test(length) || Number(length) > MAX_JSON_BYTES)) return c.json({ error: "PAYLOAD_TOO_LARGE", message: "El cuerpo excede el límite permitido." }, 413);
      const raw = await readBoundedBody(c.req.raw);
      if (raw === null) return c.json({ error: "PAYLOAD_TOO_LARGE", message: "El cuerpo no es válido o excede el límite permitido." }, 413);
      let body: unknown;
      try { body = JSON.parse(raw); } catch { return c.json({ error: "INVALID_JSON", message: "El JSON no es válido." }, 400); }
      const input = parseInput(body, action === "apply");
      if (!input) return c.json({ error: "INVALID_IMPORT", message: "El modo, motivo, CSV, separador o hash no son válidos." }, 400);
      let parsed: ParsedCsv;
      try { parsed = parseInventoryImportCsv(input.csv, input.mode, input.delimiter); }
      catch (error) {
        if (error instanceof InventoryImportCsvError) return c.json({ error: error.code, message: error.message }, 400);
        return c.json({ error: "INVALID_CSV", message: "No se pudo interpretar el CSV." }, 400);
      }
      if (action === "apply") {
        const rateLimitError = await enforceRuntimeWriteRateLimit(c, "inventory:csv:apply", 10);
        if (rateLimitError) return rateLimitError;
      }
      try {
        const result = await withDatabaseClient(c.env.DATABASE_URL, (db) => withDatabaseTransaction(db, async (tx) => {
          const operation = input.mode === "receipt" ? "inventory.receive" : "inventory.adjust";
          const auth = await authorizeBranchOperation(tx, token, organizationId, branchId, operation, action === "apply");
          if (!auth.allowed) {
            if (auth.reason === "unauthenticated_or_out_of_scope") return { kind: "unauthenticated" as const };
            if (auth.reason === "branch_out_of_scope") return { kind: "branch_denied" as const };
            return { kind: "forbidden" as const };
          }
          const branch = auth.context as { organizationId: string; branchId: string; userId: string };
          const reqHash = await canonicalHash({ organizationId: branch.organizationId, branchId: branch.branchId, warehouseId, mode: input.mode, reason: input.reason, rows: parsed.rows });
          if (action === "apply" && input.mode === "receipt") {
            const existing = await tx.query<{ id: string; request_hash: string; branch_id: string; warehouse_id: string; reason: string }>(
              "SELECT id,request_hash,branch_id,warehouse_id,reason FROM public.inventory_receipts WHERE organization_id=$1 AND created_by=$2 AND idempotency_key=$3",
              [branch.organizationId, branch.userId, idempotencyKey],
            );
            const replay = existing.rows[0];
            if (replay) {
              if (replay.request_hash !== reqHash || replay.branch_id !== branch.branchId || replay.warehouse_id !== warehouseId || replay.reason !== input.reason || input.expected_hash !== reqHash) return { kind: "idempotency_conflict" as const };
              return { kind: "applied" as const, id: replay.id, replayed: true, mode: input.mode };
            }
          }
          let snapshot: SnapshotPayload | null = null;
          if (action === "apply" && input.mode === "physical") {
            const existing = await tx.query<{ id: string; status: string; request_hash: string; count_type: string; branch_id: string; warehouse_id: string; reason: string }>(
              "SELECT id,status,request_hash,count_type,branch_id,warehouse_id,reason FROM public.inventory_counts WHERE organization_id=$1 AND created_by=$2 AND idempotency_key=$3 FOR UPDATE",
              [branch.organizationId, branch.userId, idempotencyKey],
            );
            const replay = existing.rows[0];
            if (replay) {
              if (replay.request_hash !== reqHash || replay.count_type !== "physical" || replay.branch_id !== branch.branchId || replay.warehouse_id !== warehouseId || replay.reason !== input.reason || input.expected_hash !== reqHash || replay.status !== "confirmed") return { kind: "idempotency_conflict" as const };
              return { kind: "replayed" as const, id: replay.id, mode: input.mode };
            }
          }
          if (action === "apply" && input.expected_hash !== reqHash) return { kind: "hash_mismatch" as const };
          if (action === "apply" && input.mode === "physical") {
            const secret = c.env.GOOGLE_CLIENT_SECRET?.trim() || c.env.DATABASE_URL;
            if (!secret || !input.snapshot_token) return { kind: "hash_mismatch" as const };
            snapshot = await verifySnapshotToken(secret, input.snapshot_token, { organizationId: branch.organizationId, branchId: branch.branchId, warehouseId, requestHash: reqHash });
            if (!snapshot) return { kind: "hash_mismatch" as const };
          }
          if (action === "apply" && input.mode === "physical") {
            const warehouseLocks = await lockInventoryWarehouses(tx, branch.organizationId, [{ warehouseId, branchId: branch.branchId }]);
            if (!warehouseLocks) return { kind: "warehouse_not_found" as const, errors: [] as RowError[] };
          }
          const resolved = await resolveRows(tx, branch.organizationId, branch.branchId, warehouseId, input.mode, parsed, action === "apply" && input.mode === "physical", action === "preview");
          if (!resolved.warehouseExists) return { kind: "warehouse_not_found" as const, errors: resolved.errors };
          const rows = resolved.rows;
          const hash = reqHash;
          if (action === "preview") {
            let snapshotToken: string | null = null;
            if (input.mode === "physical" && resolved.errors.length === 0) {
              const secret = c.env.GOOGLE_CLIENT_SECRET?.trim() || c.env.DATABASE_URL;
              if (!secret) throw new Error("INVENTORY_SNAPSHOT_SECRET_MISSING");
              const balances = rows.map((row) => ({ product_id: row.product_id!, on_hand_quantity: row.current_quantity ?? "0.000", balance_version: row.current_balance_version ?? "0" })).sort((a, b) => a.product_id.localeCompare(b.product_id));
              snapshotToken = await createSnapshotToken(secret, { v: 1, organization_id: branch.organizationId, branch_id: branch.branchId, warehouse_id: warehouseId, request_hash: hash, balances });
            }
            return { kind: "preview" as const, rows, errors: resolved.errors, warnings: resolved.warnings, hash, delimiter: parsed.delimiter, snapshotToken };
          }
          if (resolved.errors.length) return { kind: "invalid_rows" as const, rows, errors: resolved.errors, warnings: resolved.warnings };
          const ordered = [...rows].sort((a, b) => a.product_id!.localeCompare(b.product_id!));
          if (input.mode === "physical" && (!snapshot || ordered.some((row) => !snapshot!.balances.some((balance) => balance.product_id === row.product_id)))) return { kind: "hash_mismatch" as const };
          if (input.mode === "receipt") {
            const lines = ordered.map((row) => ({ product_id: row.product_id!, quantity: canonicalDecimal(row.quantity, 3), unit_cost_usd: canonicalDecimal(row.unit_cost_usd!, 4) }));
            const created = await tx.query<{ receipt_id: string; replayed: boolean }>(
              "SELECT receipt_id,replayed FROM public.create_inventory_receipt($1,$2,$3,$4,$5,$6,$7,$8::jsonb)",
              [branch.organizationId, branch.branchId, warehouseId, branch.userId, input.reason, idempotencyKey!, hash, JSON.stringify(lines)],
            );
            if (!created.rows[0]) throw new Error("INVENTORY_RECEIPT_RESULT_MISSING");
            return { kind: "applied" as const, id: created.rows[0].receipt_id, replayed: created.rows[0].replayed, mode: input.mode };
          }
          const inserted = await tx.query<{ id: string }>(
            `INSERT INTO public.inventory_counts
              (organization_id,branch_id,warehouse_id,count_type,reason,created_by,idempotency_key,request_hash)
             VALUES ($1,$2,$3,'physical',$4,$5,$6,$7)
             ON CONFLICT (organization_id,created_by,idempotency_key) WHERE idempotency_key IS NOT NULL
             DO NOTHING RETURNING id`,
            [branch.organizationId, branch.branchId, warehouseId, input.reason, branch.userId, idempotencyKey, hash],
          );
          if (!inserted.rows[0]) {
            const existing = await tx.query<{ id: string; status: string; request_hash: string; count_type: string; branch_id: string; warehouse_id: string; reason: string }>(
              "SELECT id,status,request_hash,count_type,branch_id,warehouse_id,reason FROM public.inventory_counts WHERE organization_id=$1 AND created_by=$2 AND idempotency_key=$3 FOR UPDATE",
              [branch.organizationId, branch.userId, idempotencyKey],
            );
            const replay = existing.rows[0];
            if (!replay) throw new Error("INVENTORY_COUNT_IDEMPOTENCY_RECORD_MISSING");
            if (replay.request_hash !== hash || replay.count_type !== "physical" || replay.branch_id !== branch.branchId || replay.warehouse_id !== warehouseId || replay.reason !== input.reason) return { kind: "idempotency_conflict" as const };
            if (replay.status !== "confirmed") return { kind: "idempotency_incomplete" as const };
            return { kind: "replayed" as const, id: replay.id, mode: input.mode };
          }
          const productIds = ordered.map((row) => row.product_id!);
          const lockedBalances = await lockInventoryBalances(tx, branch.organizationId, [{ warehouseId, branchId: branch.branchId }], productIds);
          if (lockedBalances === null) throw new Error("INVENTORY_LOCK_INVALID_SCOPE");
          const balanceByProduct = new Map(lockedBalances.map((balance) => [balance.product_id, balance]));
          const expectedBalances = new Map((snapshot?.balances ?? []).map((balance) => [balance.product_id, balance]));
          for (const row of ordered) {
            const expected = expectedBalances.get(row.product_id!);
            if (!expected) throw new Error("INVENTORY_SNAPSHOT_PRODUCT_MISSING");
            const balance = balanceByProduct.get(row.product_id!);
            const currentOnHand = balance?.on_hand_quantity ?? "0.000";
            const currentVersion = balance?.balance_version ?? "0";
            if (BigInt(expected.balance_version) !== BigInt(currentVersion) || decimalUnits(expected.on_hand_quantity, 3) !== decimalUnits(currentOnHand, 3)) {
              throw new CountStaleError(row.sku, row.product_id!, expected.on_hand_quantity, currentOnHand, expected.balance_version, currentVersion);
            }
            const reserved = balance?.reserved_quantity ?? "0.000";
            if (decimalUnits(row.quantity, 3) < decimalUnits(reserved, 3)) throw new CountBelowReservedError(row.sku, reserved);
          }
          for (const row of ordered) {
            const balance = balanceByProduct.get(row.product_id!);
            const previous = balance?.on_hand_quantity ?? "0.000";
            const version = balance?.balance_version ?? "0";
            const cost = row.unit_cost_usd === null ? null : canonicalDecimal(row.unit_cost_usd, 4);
            await tx.query(
              `INSERT INTO public.inventory_count_lines
                (organization_id,branch_id,warehouse_id,count_id,product_id,counted_quantity,unit_cost_usd,expected_on_hand_quantity,expected_balance_version)
               VALUES ($1,$2,$3,$4,$5,$6::numeric,$7::numeric,$8::numeric,$9::bigint)`,
              [branch.organizationId, branch.branchId, warehouseId, inserted.rows[0]!.id, row.product_id, canonicalDecimal(row.quantity, 3), cost, previous, version],
            );
          }
          await tx.query(
            "UPDATE public.inventory_counts SET status='confirmed',confirmed_by=$1,confirmed_at=pg_catalog.now() WHERE organization_id=$2 AND id=$3",
            [branch.userId, branch.organizationId, inserted.rows[0]!.id],
          );
          const changes: Array<{ sku: string; previous_quantity: string; counted_quantity: string; delta: string }> = [];
          for (const row of ordered) {
            const previous = balanceByProduct.get(row.product_id!)?.on_hand_quantity ?? "0.000";
            const delta = decimalUnits(row.quantity, 3) - decimalUnits(previous, 3);
            if (delta !== 0n) {
              await tx.query(
                `INSERT INTO public.warehouse_inventory_movements
                  (organization_id,branch_id,warehouse_id,product_id,movement_type,quantity_delta,unit_cost_usd,reason,count_id,actor_user_id)
                 VALUES ($1,$2,$3,$4,'count_adjustment',$5::numeric,$6::numeric,$7,$8,$9)`,
                [branch.organizationId, branch.branchId, warehouseId, row.product_id, formatMilli(delta), row.unit_cost_usd === null ? null : canonicalDecimal(row.unit_cost_usd, 4), input.reason, inserted.rows[0]!.id, branch.userId],
              );
            }
            changes.push({ sku: row.sku, previous_quantity: previous, counted_quantity: row.quantity, delta: formatMilli(delta) });
          }
          await tx.query(
            `INSERT INTO public.audit_logs (organization_id,actor_user_id,action,entity_type,entity_id,metadata)
             VALUES ($1,$2,'inventory.count.confirmed','inventory_count',$3,$4::jsonb)`,
            [branch.organizationId, branch.userId, inserted.rows[0]!.id, JSON.stringify({ branch_id: branch.branchId, warehouse_id: warehouseId, count_type: "physical", reason: input.reason, changes, line_count: ordered.length, idempotency_key: idempotencyKey })],
          );
          return { kind: "applied" as const, id: inserted.rows[0]!.id, replayed: false, mode: input.mode };
        }));
        if (result.kind === "unauthenticated") return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
        if (result.kind === "forbidden") return c.json({ error: "FORBIDDEN", message: "No tienes permiso para operar inventario." }, 403);
        if (result.kind === "branch_denied") return c.json({ error: "BRANCH_FORBIDDEN", message: "No tienes acceso a esta sucursal." }, 403);
        if (result.kind === "warehouse_not_found") return c.json({ error: "WAREHOUSE_NOT_FOUND", message: "El almacén no existe o está inactivo." }, 404);
        if (result.kind === "invalid_rows") return c.json({ error: "INVALID_IMPORT_ROWS", message: "Corrige los errores indicados antes de continuar.", errors: result.errors, rows: result.rows }, 400);
        if (result.kind === "hash_mismatch") return c.json({ error: "HASH_MISMATCH", message: "Los datos cambiaron desde la previsualización. Vuelve a previsualizar." }, 409);
        if (result.kind === "idempotency_conflict" || result.kind === "idempotency_incomplete") return c.json({ error: "IDEMPOTENCY_KEY_REUSED", message: "La clave de idempotencia ya fue utilizada por otra operación." }, 409);
        if (result.kind === "replayed") return c.json({ id: result.id, status: "confirmed", mode: result.mode, replayed: true }, 200);
        if (result.kind === "applied") return c.json({ id: result.id, status: "recorded", mode: result.mode, replayed: result.replayed }, result.replayed ? 200 : 201);
        if (result.kind === "preview") {
          return c.json({
            delimiter: result.delimiter, canonical_hash: result.hash, can_apply: result.errors.length === 0 && result.warnings.length === 0,
            summary: { total_rows: result.rows.length, errors: result.errors.length, warnings: result.warnings.length },
            items: result.rows.map((row) => ({ row: row.row, sku: row.sku, name: row.name ?? null, current_quantity: row.current_quantity ?? "0.000", reserved_quantity: row.reserved_quantity ?? "0.000", entered_quantity: row.quantity, delta: row.delta ?? "0.000", estimated_quantity: row.estimated_quantity ?? "0.000", action: result.errors.some((error) => error.row === row.row) ? "invalid" : "ready", errors: result.errors.filter((error) => error.row === row.row) })),
            errors: result.errors, warnings: result.warnings, snapshot_token: result.snapshotToken,
          }, 200);
        }
        throw new Error("INVENTORY_IMPORT_UNEXPECTED_RESULT");
      } catch (error) {
        if (error instanceof CountStaleError) return c.json({ error: "COUNT_STALE", message: "El inventario cambió desde la previsualización. Vuelve a previsualizar antes de confirmar.", sku: error.sku, product_id: error.productId, expected_on_hand_quantity: error.expectedOnHand, current_on_hand_quantity: error.currentOnHand, expected_balance_version: error.expectedVersion, current_balance_version: error.currentVersion }, 409);
        if (error instanceof CountBelowReservedError) return c.json({ error: "COUNT_BELOW_RESERVED_STOCK", message: "La cantidad contada es inferior a las existencias reservadas.", sku: error.sku, reserved_quantity: error.reserved }, 409);
        const code = postgresCode(error);
        if (code === "55P03") return c.json({ error: "INVENTORY_LOCK_TIMEOUT", message: "El inventario está siendo actualizado por otra operación. Inténtalo de nuevo." }, 409);
        if (code === "23505") return c.json({ error: "IDEMPOTENCY_KEY_REUSED", message: "La clave de idempotencia ya fue utilizada por otra operación." }, 409);
        if (code === "23514" || code === "22023") return c.json({ error: "INVENTORY_CONSTRAINT_REJECTED", message: "La base de datos rechazó una línea de inventario. No se aplicaron cambios." }, 400);
        if (code === "42501") return c.json({ error: "FORBIDDEN", message: "No tienes permiso para operar este inventario." }, 403);
        if (code === "23503") return c.json({ error: "INVALID_PRODUCTS", message: "Uno o más productos no pertenecen al alcance de esta sucursal." }, 400);
        return c.json({ error: "INVENTORY_IMPORT_FAILED", message: "No se pudo aplicar la importación. No se aplicaron cambios." }, 500);
      }
    });
  }
}
