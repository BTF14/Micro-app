import {
  calculateLineUsd,
  convertUsdToVes,
  formatNumeric,
  parseNumeric,
  sumNumeric,
} from "@micro-app/money";
import type { Hono } from "hono";
import { getCookie } from "hono/cookie";
import type { Bindings } from "./bindings";
import { clearSessionCookie, isTrustedOrigin } from "./auth";
import { consumeAuthRateLimit } from "./auth-rate-limit";
import { authorizeBranchOperation } from "./authorization";
import { readBodyWithinLimit } from "./bounded-body";
import { withDatabaseClient, withDatabaseTransaction } from "./database";
import { lockBranchScopes } from "./branch-context";
import { resolveOpenCashierRegisterShift } from "./cashier-open-shift";
import { lockInventoryBalances, lockInventoryWarehouses } from "./inventory-locks";
import { bcvCaracasDate, selectApplicableBcvRate } from "./bcv-0027";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9._:-]{1,128}$/;
const MAX_BODY_BYTES = 64 * 1024;
const MAX_LINES = 100;
const MAX_PAYMENTS = 10;
const CHECKOUT_RATE_LIMIT_MAX = 60;
const CHECKOUT_RATE_LIMIT_WINDOW_SECONDS = 60;
const BCV_SOURCE = "BCV_OFFICIAL_HTML_V1";
const PAYMENT_METHODS = ["cash", "card", "transfer", "mobile_payment", "other"] as const;

type Currency = "USD" | "VES";
type PaymentMethod = (typeof PAYMENT_METHODS)[number];

type CheckoutLine = { productId: string; quantity: string };
type CheckoutPayment = { method: PaymentMethod; currency: Currency; amount: string; reference: string | null };
type CheckoutInput = { warehouseId: string; lines: CheckoutLine[]; payments: CheckoutPayment[]; currency: Currency; manualFxAcknowledged: boolean; manualFxAcknowledgedRate: string | null };

type ProductRow = {
  id: string;
  sku: string;
  name: string;
  price_usd: string;
  cost_usd: string;
  unit: string;
  quantity_mode: "integer" | "fractional";
};
type RateRow = { id: string; rate: string; effective_date: string; validation_status: "valid" | "stale" };
type ManualFxAuthorizationRow = { id: string; rate: string; starts_at: string; expires_at: string };
type ExistingSale = { id: string; status: string; request_hash: string | null };
type SaleHeader = {
  id: string;
  sale_number: string;
  status: string;
  settlement_currency: Currency;
  subtotal_usd: string;
  total_usd: string;
  total_ves_snapshot: string;
  exchange_rate_snapshot: string;
  fx_source: 'bcv_official' | 'manual_contingency';
  fx_authorization_id: string | null;
  manual_fx_acknowledged_at: string | null;
  operation_date: string | null;
  exchange_rate_effective_date: string | null;
  created_at: string;
  completed_at: string | null;
};
type SaleLineRow = {
  product_id: string;
  product_name_snapshot: string;
  sku_snapshot: string;
  unit_snapshot: string;
  quantity_mode_snapshot: "integer" | "fractional";
  quantity: string;
  unit_price_usd: string;
  line_total_usd: string;
  line_total_ves: string;
};
type SalePaymentRow = {
  method: PaymentMethod;
  currency: Currency;
  amount: string;
  usd_equivalent_snapshot: string;
  exchange_rate_snapshot: string | null;
  reference: string | null;
};

type CheckoutResult =
  | { kind: "created" | "replayed"; sale: Record<string, unknown> }
  | { kind: "unauthenticated" | "forbidden" | "branch_denied" | "warehouse_not_found" |
      "shift_required" | "rate_unavailable" | "bcv_rate_unavailable" | "manual_ack_required" | "invalid_products" | "insufficient_stock" |
      "idempotency_conflict" | "invalid_payment" | "invalid_quantity" };

function caracasDate(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Caracas", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}
/**
 * The BCV sync-state lock is acquired first by findApplicableCheckoutRate.
 * This migrator-owned helper then takes a share lock on the active FX row;
 * runtime deliberately has SELECT-only table access.
 */
async function findActiveManualFxAuthorization(
  tx: import("./database").DatabaseClient, organizationId: string, branchId: string,
): Promise<ManualFxAuthorizationRow | null> {
  const result = await tx.query<ManualFxAuthorizationRow>(
    `SELECT id,rate::text,starts_at::text,expires_at::text
       FROM public.lock_active_fx_contingency_authorization($1::uuid,$2::uuid)`,
    [organizationId, branchId],
  );
  return result.rows[0] ?? null;
}

/**
 * A new sale requires the BCV row selected by the 0027 Caracas-date priority
 * policy and a durable successful observation covering that effective date.
 * lock_bcv_sync_state_with_error() retains the producer/checkout FOR SHARE lock
 * order, but its mutable last_outcome/last_error_code are not success evidence.
 * The append-only observation and its exact exchange_rates row remain usable
 * after a later attempt is failed or running. The lock is never held during HTTP.
 */
export async function findApplicableCheckoutRate(tx: import("./database").DatabaseClient, now = new Date()): Promise<RateRow | null> {
  const fallbackToday = bcvCaracasDate(now);
  const syncState = await tx.query<{
    operation_date: string;
    last_success_at: string | Date | null;
    last_outcome: string | null;
    last_effective_date: string | null;
    last_error_code: string | null;
  }>(
    `SELECT (pg_catalog.clock_timestamp() AT TIME ZONE 'America/Caracas')::date::text AS operation_date,
            obs.last_success_at, obs.last_outcome,
            obs.last_effective_date::text AS last_effective_date,
            obs.last_error_code
       FROM public.lock_bcv_sync_state_with_error() sync_state
       CROSS JOIN LATERAL (
         SELECT observation.last_success_at, observation.last_outcome,
                observation.last_effective_date, observation.last_error_code
           FROM public.bcv_sync_success_observations observation
           JOIN public.exchange_rates rate_row
             ON rate_row.id = observation.exchange_rate_id
            AND rate_row.source = 'BCV_OFFICIAL_HTML_V1'
            AND rate_row.base_currency = 'USD' AND rate_row.quote_currency = 'VES'
            AND rate_row.effective_date = observation.last_effective_date
            AND rate_row.rate = observation.rate_snapshot
            AND rate_row.fetched_at = observation.rate_fetched_at
            AND rate_row.validation_status = 'valid'
          WHERE observation.last_error_code IS NULL
            AND observation.last_outcome IN ('inserted','unchanged')
            AND observation.validation_status = 'valid'
            AND observation.exchange_rate_id IS NOT NULL
            AND observation.rate_snapshot > 0
            AND observation.observed_at >= observation.last_success_at
            AND observation.last_success_at <= pg_catalog.clock_timestamp()
          ORDER BY observation.observed_at DESC
          LIMIT 1
       ) obs`,
  );
  const state = syncState.rows[0];
  if (!state) return null;
  const today = state.operation_date ?? fallbackToday;
  const result = await tx.query<RateRow>(
    `SELECT id, rate::text AS rate, effective_date::text AS effective_date, validation_status
       FROM public.exchange_rates
      WHERE source = $1
        AND base_currency = 'USD' AND quote_currency = 'VES' AND rate > 0
        AND effective_date >= $2::date
        AND effective_date <= ($2::date + 5)
      ORDER BY effective_date ASC, fetched_at DESC`,
    [BCV_SOURCE, today],
  );
  const selection = selectApplicableBcvRate(today, state, result.rows);
  return selection ? selection.row as RateRow : null;
}
function normalizeDecimal(value: unknown, precision: number, scale: number, positive: boolean): string | null {
  if (typeof value !== "string") return null;
  try {
    const parsed = parseNumeric(value, precision, scale);
    if (positive ? parsed <= 0n : parsed < 0n) return null;
    return formatNumeric(parsed, precision, scale);
  } catch {
    return null;
  }
}

function boundedText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  if (!normalized || normalized.length > maxLength || /[\u0000-\u001F\u007F]/.test(normalized)) return null;
  return normalized;
}

export function parseCheckoutInput(value: unknown): CheckoutInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  if (Object.keys(body).some((key) => !["warehouse_id", "lines", "payments", "manual_fx_acknowledged", "manual_fx_acknowledged_rate"].includes(key))) return null;
  if (body.manual_fx_acknowledged !== undefined && typeof body.manual_fx_acknowledged !== "boolean") return null;
  const manualFxAcknowledged = body.manual_fx_acknowledged === true;
  const manualFxAcknowledgedRate = manualFxAcknowledged
    ? normalizeDecimal(body.manual_fx_acknowledged_rate, 18, 8, true)
    : null;
  if (manualFxAcknowledged && manualFxAcknowledgedRate === null) return null;
  if (!manualFxAcknowledged && body.manual_fx_acknowledged_rate !== undefined && body.manual_fx_acknowledged_rate !== null) return null;
  if (typeof body.warehouse_id !== "string" || !UUID_PATTERN.test(body.warehouse_id)) return null;
  if (!Array.isArray(body.lines) || body.lines.length < 1 || body.lines.length > MAX_LINES) return null;
  if (!Array.isArray(body.payments) || body.payments.length < 1 || body.payments.length > MAX_PAYMENTS) return null;

  const quantities = new Map<string, bigint>();
  for (const raw of body.lines) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const line = raw as Record<string, unknown>;
    if (Object.keys(line).some((key) => !["product_id", "quantity"].includes(key))) return null;
    if (typeof line.product_id !== "string" || !UUID_PATTERN.test(line.product_id)) return null;
    const quantity = normalizeDecimal(line.quantity, 14, 3, true);
    if (quantity === null) return null;
    const scaled = parseNumeric(quantity, 14, 3);
    const productId = line.product_id.toLowerCase();
    quantities.set(productId, (quantities.get(productId) ?? 0n) + scaled);
  }

  if (quantities.size < 1 || quantities.size > MAX_LINES) return null;
  let lines: CheckoutLine[];
  try {
    lines = [...quantities.entries()]
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([productId, quantity]) => ({
        productId,
        quantity: formatNumeric(quantity, 14, 3),
      }));
  } catch {
    return null;
  }

  const payments: CheckoutPayment[] = [];
  for (const raw of body.payments) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const payment = raw as Record<string, unknown>;
    if (Object.keys(payment).some((key) => !["method", "currency", "amount", "reference"].includes(key))) return null;
    if (typeof payment.method !== "string" || !PAYMENT_METHODS.includes(payment.method as PaymentMethod)) return null;
    if (payment.currency !== "USD" && payment.currency !== "VES") return null;
    const precision = payment.currency === "USD" ? 14 : 12;
    const scale = payment.currency === "USD" ? 4 : 2;
    const amount = normalizeDecimal(payment.amount, precision, scale, true);
    if (amount === null) return null;
    const reference = payment.reference === undefined || payment.reference === null
      ? null : boundedText(payment.reference, 128);
    if (payment.reference !== undefined && payment.reference !== null && reference === null) return null;
    payments.push({
      method: payment.method as PaymentMethod,
      currency: payment.currency,
      amount,
      reference,
    });
  }

  const currency = payments[0]!.currency;
  if (payments.some((payment) => payment.currency !== currency)) return null;
  payments.sort((a, b) => {
    const left = JSON.stringify(a);
    const right = JSON.stringify(b);
    return left < right ? -1 : left > right ? 1 : 0;
  });
  try {
    sumNumeric(
      payments.map((payment) => payment.amount),
      14,
      currency === "USD" ? 4 : 2,
    );
  } catch {
    return null;
  }

  return { warehouseId: body.warehouse_id.toLowerCase(), lines, payments, currency, manualFxAcknowledged, manualFxAcknowledgedRate };
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function canonicalRequestHash(
  organizationId: string,
  branchId: string,
  userId: string,
  input: CheckoutInput,
): Promise<string> {
  return sha256Hex(JSON.stringify({
    organizationId: organizationId.toLowerCase(),
    branchId: branchId.toLowerCase(),
    userId: userId.toLowerCase(),
    warehouseId: input.warehouseId,
    currency: input.currency,
    lines: input.lines,
    payments: input.payments,
    manualFxAcknowledged: input.manualFxAcknowledged,
    manualFxAcknowledgedRate: input.manualFxAcknowledgedRate,
  }));
}

function divideProportionFloor(numerator: bigint, denominator: bigint): bigint {
  if (numerator < 0n || denominator <= 0n) throw new RangeError("Proportion must be non-negative with a positive denominator.");
  return numerator / denominator;
}

export function allocateUsdEquivalents(
  payments: readonly CheckoutPayment[],
  currency: Currency,
  totalUsd: string,
  totalVes: string,
  rate: string,
): Array<{ amount: string; usdEquivalent: string; rateSnapshot: string | null }> {
  if (currency === "USD") {
    return payments.map((payment) => ({
      amount: payment.amount,
      usdEquivalent: payment.amount,
      rateSnapshot: null,
    }));
  }

  const totalVesUnits = parseNumeric(totalVes, 16, 2);
  const totalUsdUnits = parseNumeric(totalUsd, 14, 4);
  if (totalVesUnits <= 0n) throw new RangeError("VES settlement total must be positive.");

  let allocatedUsd = 0n;
  return payments.map((payment, index) => {
    const equivalent = index === payments.length - 1
      ? totalUsdUnits - allocatedUsd
      : divideProportionFloor(
          parseNumeric(payment.amount, 14, 2) * totalUsdUnits,
          totalVesUnits,
        );
    allocatedUsd += equivalent;
    return {
      amount: payment.amount,
      usdEquivalent: formatNumeric(equivalent, 14, 4),
      rateSnapshot: rate,
    };
  });
}

function postgresCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object" || !("code" in error)) return undefined;
  return typeof error.code === "string" ? error.code : undefined;
}

function postgresMessage(error: unknown): string {
  return error && typeof error === "object" && "message" in error && typeof error.message === "string"
    ? error.message : "";
}

async function loadSaleResponse(
  tx: import("./database").DatabaseClient,
  organizationId: string,
  saleId: string,
): Promise<Record<string, unknown> | null> {
  const header = await tx.query<SaleHeader>(
    `SELECT id, sale_number::text, status, settlement_currency,
            subtotal_usd::text, total_usd::text, total_ves_snapshot::text,
            exchange_rate_snapshot::text, fx_source, fx_authorization_id,
            operation_date::text, exchange_rate_effective_date::text,
            manual_fx_acknowledged_at::text, created_at::text, completed_at::text
       FROM public.sales
      WHERE organization_id = $1 AND id = $2`,
    [organizationId, saleId],
  );
  const sale = header.rows[0];
  if (!sale) return null;
  const lines = await tx.query<SaleLineRow>(
    `SELECT product_id, product_name_snapshot, sku_snapshot, unit_snapshot, quantity_mode_snapshot, quantity::text,
            unit_price_usd::text, line_total_usd::text, line_total_ves::text
       FROM public.sale_items
      WHERE organization_id = $1 AND sale_id = $2
      ORDER BY product_id ASC`,
    [organizationId, saleId],
  );
  const payments = await tx.query<SalePaymentRow>(
    `SELECT method, currency, amount::text, usd_equivalent_snapshot::text,
            exchange_rate_snapshot::text, reference
       FROM public.payments
      WHERE organization_id = $1 AND sale_id = $2
      ORDER BY allocation_position ASC`,
    [organizationId, saleId],
  );
  return {
    id: sale.id,
    sale_number: sale.sale_number,
    status: sale.status,
    currency: sale.settlement_currency,
    subtotal_usd: sale.subtotal_usd,
    total_usd: sale.total_usd,
    total_ves: sale.total_ves_snapshot,
    bcv_rate: sale.fx_source === 'bcv_official' ? sale.exchange_rate_snapshot : null,
    fx_rate: sale.exchange_rate_snapshot,
    fx_source: sale.fx_source,
    fx_authorization_id: sale.fx_authorization_id,
    manual_fx_acknowledged_at: sale.manual_fx_acknowledged_at,
    operation_date: sale.operation_date,
    exchange_rate_effective_date: sale.exchange_rate_effective_date,
    fx_receipt_label: sale.fx_source === 'manual_contingency' ? 'Tasa manual de contingencia (no oficial BCV)' : 'Tasa BCV',
    created_at: sale.created_at,
    completed_at: sale.completed_at,
    lines: lines.rows,
    payments: payments.rows.map((payment) => {
      const amountUnits = parseNumeric(payment.amount, 14, 4);
      return {
        ...payment,
        amount: payment.currency === "VES"
          ? formatNumeric(amountUnits / 100n, 14, 2)
          : formatNumeric(amountUnits, 14, 4),
      };
    }),
  };
}

async function findExistingSale(
  tx: import("./database").DatabaseClient,
  organizationId: string,
  idempotencyKey: string,
  requestHash: string,
): Promise<CheckoutResult | null> {
  const result = await tx.query<ExistingSale>(
    `SELECT id, status, request_hash
       FROM public.sales
      WHERE organization_id = $1 AND idempotency_key = $2
      LIMIT 1`,
    [organizationId, idempotencyKey],
  );
  const existing = result.rows[0];
  if (!existing) return null;
  if (existing.request_hash !== requestHash || existing.status !== "completed") {
    return { kind: "idempotency_conflict" };
  }
  const sale = await loadSaleResponse(tx, organizationId, existing.id);
  return sale ? { kind: "replayed", sale } : { kind: "idempotency_conflict" };
}

export function registerSalesCheckoutRoutes(app: Hono<{ Bindings: Bindings }>): void {

  app.get("/api/orgs/:organizationId/branches/:branchId/sales/:saleId", async (c) => {
    c.header("Cache-Control", "private, no-store");
    const organizationId = c.req.param("organizationId");
    const branchId = c.req.param("branchId");
    const saleId = c.req.param("saleId");
    if (![organizationId, branchId, saleId].every((value) => UUID_PATTERN.test(value))) {
      return c.json({ error: "INVALID_RESOURCE_ID", message: "El identificador del recurso no es válido." }, 400);
    }
    const sessionToken = getCookie(c, "microapp_session");
    if (!sessionToken || sessionToken.length > 128) {
      clearSessionCookie(c);
      return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
    }
    try {
      const result = await withDatabaseClient(c.env.DATABASE_URL, (client) =>
        withDatabaseTransaction(client, async (tx) => {
          const authorization = await authorizeBranchOperation(
            tx, sessionToken, organizationId, branchId, "reports.sales.own_shift",
          );
          if (!authorization.allowed) {
            if (authorization.reason === "operation_denied") return { kind: "forbidden" as const };
            if (authorization.reason === "branch_out_of_scope") return { kind: "branch_denied" as const };
            return { kind: "unauthenticated" as const };
          }
          const canReadBranchSales = authorization.context.organizationRole === "owner"
            || authorization.context.organizationRole === "admin";
          const scopedSale = await tx.query<{ id: string }>(
            `SELECT id FROM public.sales
              WHERE organization_id=$1 AND branch_id=$2 AND id=$3 AND status='completed'
                AND ($4::boolean OR created_by=$5)`,
            [organizationId, branchId, saleId, canReadBranchSales, authorization.context.userId],
          );
          if (!scopedSale.rows[0]) return { kind: "not_found" as const };
          const sale = await loadSaleResponse(tx, organizationId, saleId);
          return sale ? { kind: "ok" as const, sale } : { kind: "not_found" as const };
        }),
      );
      if (result.kind === "unauthenticated") return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
      if (result.kind === "forbidden") return c.json({ error: "FORBIDDEN", message: "No tienes permiso para consultar ventas." }, 403);
      if (result.kind === "branch_denied") return c.json({ error: "BRANCH_FORBIDDEN", message: "No tienes acceso a esta sucursal." }, 403);
      if (result.kind === "not_found") return c.json({ error: "SALE_NOT_FOUND", message: "No se encontró la venta." }, 404);
      return c.json(result.sale, 200);
    } catch {
      return c.json({ error: "SALE_READ_FAILED", message: "No se pudo consultar la venta." }, 500);
    }
  });

  app.post("/api/orgs/:organizationId/branches/:branchId/checkout", async (c) => {
    c.header("Cache-Control", "private, no-store");
    const organizationId = c.req.param("organizationId");
    const branchId = c.req.param("branchId");
    if (!UUID_PATTERN.test(organizationId) || !UUID_PATTERN.test(branchId)) {
      return c.json({ error: "INVALID_RESOURCE_ID", message: "El identificador del recurso no es válido." }, 400);
    }
    if (!isTrustedOrigin(c.req.header("Origin"), c.env.FRONTEND_ORIGIN)) {
      return c.json({ error: "ORIGIN_NOT_ALLOWED", message: "Origen no autorizado." }, 403);
    }
    if (!/^application\/json(?:\s*;|$)/i.test(c.req.header("Content-Type") ?? "")) {
      return c.json({ error: "UNSUPPORTED_MEDIA_TYPE", message: "Se requiere application/json." }, 415);
    }
    const declaredLength = c.req.header("Content-Length");
    if (declaredLength !== undefined &&
        (!/^\d+$/.test(declaredLength) || Number(declaredLength) > MAX_BODY_BYTES)) {
      return c.json({ error: "PAYLOAD_TOO_LARGE", message: "El cuerpo de la solicitud excede el límite." }, 413);
    }

    // Cloudflare overwrites CF-Connecting-IP at the edge. HMAC the address
    // before persistence; fail closed if the trusted edge identity or pepper
    // is missing rather than silently disabling the checkout abuse control.
    const clientIp = c.req.header("CF-Connecting-IP")?.trim();
    const rateLimitPepper = c.env.GOOGLE_CLIENT_SECRET;
    if (!clientIp || clientIp.length > 64 || !rateLimitPepper) {
      return c.json({ error: "RATE_LIMIT_UNAVAILABLE", message: "No se pudo verificar el límite de solicitudes." }, 503);
    }
    let rateLimit;
    try {
      rateLimit = await withDatabaseClient(c.env.DATABASE_URL, (client) =>
        consumeAuthRateLimit(
          client,
          `sales-checkout:ip:${clientIp}`,
          CHECKOUT_RATE_LIMIT_MAX,
          CHECKOUT_RATE_LIMIT_WINDOW_SECONDS,
          rateLimitPepper,
        ),
      );
    } catch {
      return c.json({ error: "RATE_LIMIT_UNAVAILABLE", message: "No se pudo verificar el límite de solicitudes." }, 503);
    }
    if (!rateLimit.allowed) {
      c.header("Retry-After", String(rateLimit.retryAfterSeconds));
      return c.json({ error: "RATE_LIMITED", message: "Demasiadas solicitudes de checkout. Inténtalo de nuevo más tarde." }, 429);
    }

    const sessionToken = getCookie(c, "microapp_session");
    if (!sessionToken || sessionToken.length > 128) {
      clearSessionCookie(c);
      return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
    }
    const idempotencyKey = c.req.header("Idempotency-Key");
    if (!idempotencyKey || !IDEMPOTENCY_KEY_PATTERN.test(idempotencyKey)) {
      return c.json({ error: "IDEMPOTENCY_KEY_REQUIRED", message: "Se requiere una clave de idempotencia válida." }, 400);
    }

    const body = await readBodyWithinLimit(c.req.raw.body, MAX_BODY_BYTES);
    if (body.kind === "too_large") return c.json({ error: "PAYLOAD_TOO_LARGE", message: "El cuerpo excede el límite." }, 413);
    if (body.kind !== "ok") return c.json({ error: "INVALID_BODY", message: "El cuerpo no es válido." }, 400);
    let parsed: unknown;
    try { parsed = JSON.parse(body.text); } catch {
      return c.json({ error: "INVALID_JSON", message: "El JSON no es válido." }, 400);
    }
    const input = parseCheckoutInput(parsed);
    if (!input) {
      return c.json({ error: "INVALID_CHECKOUT", message: "Los datos del checkout no cumplen el contrato." }, 400);
    }

    try {
      const result = await withDatabaseClient(c.env.DATABASE_URL, (client) =>
        withDatabaseTransaction(client, async (tx): Promise<CheckoutResult> => {
          const authorization = await authorizeBranchOperation(
            tx, sessionToken, organizationId, branchId, "sales.create_list_price",
          );
          if (!authorization.allowed) {
            if (authorization.reason === "operation_denied") return { kind: "forbidden" };
            if (authorization.reason === "branch_out_of_scope") return { kind: "branch_denied" };
            return { kind: "unauthenticated" };
          }
          const branch = authorization.context;
          const hash = await canonicalRequestHash(branch.organizationId, branch.branchId, branch.userId, input);

          const membershipLocked = await lockBranchScopes(tx, branch.organizationId, [{
            branchId: branch.branchId,
            userId: branch.userId,
            requiresMembership: true,
          }]);
          if (!membershipLocked) return { kind: "branch_denied" };

          const existingBeforeLocks = await findExistingSale(tx, branch.organizationId, idempotencyKey, hash);
          if (existingBeforeLocks) return existingBeforeLocks;

          const warehouses = await lockInventoryWarehouses(tx, branch.organizationId, [{
            warehouseId: input.warehouseId,
            branchId: branch.branchId,
          }]);
          if (!warehouses) return { kind: "warehouse_not_found" };

          const existingAfterWarehouseLock = await findExistingSale(tx, branch.organizationId, idempotencyKey, hash);
          if (existingAfterWarehouseLock) return existingAfterWarehouseLock;

          const shift = await resolveOpenCashierRegisterShift(tx, branch);
          if (!shift) return { kind: "shift_required" };

          const bcvRate = await findApplicableCheckoutRate(tx);
          let rate: { id: string | null; rate: string; effective_date: string; validation_status: "valid" };
          let fxSource: "bcv_official" | "manual_contingency" = "bcv_official";
          let fxAuthorizationId: string | null = null;
          if (bcvRate) {
            rate = { id: bcvRate.id, rate: bcvRate.rate, effective_date: bcvRate.effective_date, validation_status: "valid" };
          } else {
            // AC-6 remains a commercial gate: this flag is absent/false by
            // default and must not be enabled until written legal/accounting approval.
            if (c.env.FX_CONTINGENCY_ENABLED !== "true") {
              return { kind: input.manualFxAcknowledged ? "rate_unavailable" : "bcv_rate_unavailable" };
            }
            const manual = await findActiveManualFxAuthorization(tx, branch.organizationId, branch.branchId);
            if (!manual) return { kind: "rate_unavailable" };
            if (!input.manualFxAcknowledged || input.manualFxAcknowledgedRate !== manual.rate) return { kind: "manual_ack_required" };
            rate = { id: null, rate: manual.rate, effective_date: caracasDate(new Date()), validation_status: "valid" };
            fxSource = "manual_contingency";
            fxAuthorizationId = manual.id;
          }

          const productIds = input.lines.map((line) => line.productId);
          const productsResult = await tx.query<ProductRow>(
            `SELECT id, sku, name, price_usd::text, cost_usd::text, unit, quantity_mode
               FROM public.products
              WHERE organization_id = $1
                AND id = ANY($2::uuid[])
                AND is_active = true
              ORDER BY id ASC
              FOR SHARE`,
            [branch.organizationId, productIds],
          );
          if (productsResult.rows.length !== input.lines.length) return { kind: "invalid_products" };
          if (productsResult.rows.some((product) => parseNumeric(product.price_usd, 14, 4) <= 0n)) {
            return { kind: "invalid_products" };
          }
          const productById = new Map(productsResult.rows.map((product) => [product.id, product]));
          try {
            if (input.lines.some((line) => productById.get(line.productId)?.quantity_mode === "integer" &&
              parseNumeric(line.quantity, 14, 3) % 1000n !== 0n)) return { kind: "invalid_quantity" as const };
          } catch {
            return { kind: "invalid_quantity" as const };
          }

          let computedLines: Array<{
            productId: string; name: string; sku: string; unit: string; quantityMode: "integer" | "fractional"; quantity: string;
            unitPriceUsd: string; unitCostUsd: string; lineUsd: string; lineVes: string;
          }>;
          let subtotalUsd: string;
          let totalVes: string;
          try {
            computedLines = input.lines.map((line) => {
              const product = productById.get(line.productId)!;
              const lineUsd = calculateLineUsd(line.quantity, product.price_usd);
              const lineVes = convertUsdToVes(lineUsd, rate.rate);
              return {
                productId: product.id,
                name: product.name,
                sku: product.sku,
                unit: product.unit,
                quantityMode: product.quantity_mode,
                quantity: line.quantity,
                unitPriceUsd: formatNumeric(parseNumeric(product.price_usd, 14, 4), 14, 4),
                unitCostUsd: formatNumeric(parseNumeric(product.cost_usd, 14, 4), 14, 4),
                lineUsd,
                lineVes,
              };
            });
            subtotalUsd = sumNumeric(computedLines.map((line) => line.lineUsd), 14, 4);
            totalVes = sumNumeric(computedLines.map((line) => line.lineVes), 16, 2);
          } catch {
            return { kind: "invalid_payment" };
          }
          if (parseNumeric(subtotalUsd, 14, 4) <= 0n || parseNumeric(totalVes, 16, 2) <= 0n) {
            return { kind: "invalid_payment" };
          }

          const paymentTotal = input.currency === "USD"
            ? sumNumeric(input.payments.map((payment) => payment.amount), 14, 4)
            : sumNumeric(input.payments.map((payment) => payment.amount), 14, 2);
          const expectedPaymentTotal = input.currency === "USD" ? subtotalUsd : totalVes;
          if (paymentTotal !== expectedPaymentTotal) return { kind: "invalid_payment" };

          const equivalents = allocateUsdEquivalents(
            input.payments, input.currency, subtotalUsd, totalVes, rate.rate,
          );

          // Lock and validate every required balance before claiming the sale.
          // No early return after the draft row is inserted may commit a draft.
          const balances = await lockInventoryBalances(
            tx, branch.organizationId, [{ warehouseId: input.warehouseId, branchId: branch.branchId }], productIds,
          );
          if (!balances) throw new Error("INVENTORY_BALANCE_LOCK_FAILED");
          const balanceByProduct = new Map(balances.map((balance) => [balance.product_id, balance]));
          for (const line of computedLines) {
            const balance = balanceByProduct.get(line.productId);
            if (!balance) return { kind: "insufficient_stock" };
            const available = parseNumeric(balance.on_hand_quantity, 14, 3) -
              parseNumeric(balance.reserved_quantity, 14, 3);
            if (available < parseNumeric(line.quantity, 14, 3)) return { kind: "insufficient_stock" };
          }

          const insertedSale = await tx.query<{ id: string }>(
            `INSERT INTO public.sales (
               organization_id, idempotency_key, status, subtotal_usd, total_usd,
               exchange_rate_id, exchange_rate_snapshot, total_ves_snapshot, created_by,
               branch_id, register_shift_id, warehouse_id, settlement_currency, request_hash,
               fx_source, fx_authorization_id, manual_fx_acknowledged_at, manual_fx_acknowledged_by_user_id
             ) VALUES (
               $1, $2, 'draft', $3::numeric, $3::numeric,
               $4, $5::numeric, $6::numeric, $7, $8, $9, $10, $11, $12,
               $13, $14, CASE WHEN $13='manual_contingency' THEN pg_catalog.clock_timestamp() ELSE NULL END,
               CASE WHEN $13='manual_contingency' THEN $7::uuid ELSE NULL END
             )
             ON CONFLICT (organization_id, idempotency_key) DO NOTHING
             RETURNING id`,
            [
              branch.organizationId, idempotencyKey, subtotalUsd, rate.id, rate.rate, totalVes,
              branch.userId, branch.branchId, shift.id, input.warehouseId, input.currency, hash,
              fxSource, fxAuthorizationId,
            ],
          );
          const saleId = insertedSale.rows[0]?.id;
          if (!saleId) {
            const raced = await findExistingSale(tx, branch.organizationId, idempotencyKey, hash);
            return raced ?? { kind: "idempotency_conflict" };
          }

          // The movement guard requires the draft sale's immutable lines to exist first.
          // Sort by UUID for deterministic batching, while retaining decimal values as strings.
          const orderedLines = [...computedLines].sort((left, right) => left.productId.localeCompare(right.productId));
          const saleItemRows = orderedLines.map((line) => ({
            product_id: line.productId,
            product_name_snapshot: line.name,
            sku_snapshot: line.sku,
            unit_snapshot: line.unit,
            quantity_mode_snapshot: line.quantityMode,
            quantity: line.quantity,
            unit_price_usd: line.unitPriceUsd,
            unit_cost_usd: line.unitCostUsd,
            line_total_usd: line.lineUsd,
            line_total_ves: line.lineVes,
          }));
          await tx.query(
            `INSERT INTO public.sale_items (
               organization_id, sale_id, product_id, product_name_snapshot, sku_snapshot, unit_snapshot, quantity_mode_snapshot,
               quantity, unit_price_usd, unit_cost_usd, line_total_usd, line_total_ves
             )
             SELECT $1, $2, line.product_id::uuid, line.product_name_snapshot, line.sku_snapshot,
                    line.unit_snapshot, line.quantity_mode_snapshot, line.quantity::numeric,
                    line.unit_price_usd::numeric, line.unit_cost_usd::numeric,
                    line.line_total_usd::numeric, line.line_total_ves::numeric
               FROM jsonb_to_recordset($3::jsonb) AS line(
                 product_id text, product_name_snapshot text, sku_snapshot text, unit_snapshot text,
                 quantity_mode_snapshot text, quantity text, unit_price_usd text, unit_cost_usd text,
                 line_total_usd text, line_total_ves text
               )
              ORDER BY line.product_id::uuid ASC`,
            [branch.organizationId, saleId, JSON.stringify(saleItemRows)],
          );

          // Keep this ledger INSERT after sale_items: guard_sale_inventory_movement()
          // validates each movement against its already-persisted draft sale line.
          const movementRows = orderedLines.map((line) => ({
            product_id: line.productId,
            quantity: line.quantity,
            unit_cost_usd: line.unitCostUsd,
          }));
          await tx.query(
            `INSERT INTO public.warehouse_inventory_movements (
               organization_id, branch_id, warehouse_id, product_id, movement_type,
               quantity_delta, unit_cost_usd, reason, reference_type, reference_id, actor_user_id
             )
             SELECT $1, $2, $3, line.product_id::uuid, 'sale', -(line.quantity::numeric),
                    line.unit_cost_usd::numeric, 'Sale checkout', 'sale', $4, $6
               FROM jsonb_to_recordset($5::jsonb) AS line(
                 product_id text, quantity text, unit_cost_usd text
               )
              ORDER BY line.product_id::uuid ASC`,
            [branch.organizationId, branch.branchId, input.warehouseId, saleId, JSON.stringify(movementRows), branch.userId],
          );

          const paymentRows = input.payments.map((payment, index) => ({
            method: payment.method,
            currency: payment.currency,
            amount: payment.amount,
            usd_equivalent_snapshot: equivalents[index]!.usdEquivalent,
            exchange_rate_snapshot: equivalents[index]!.rateSnapshot,
            reference: payment.reference,
            allocation_position: index + 1,
          }));
          await tx.query(
            `INSERT INTO public.payments (
               organization_id, sale_id, method, currency, amount,
               usd_equivalent_snapshot, exchange_rate_snapshot, reference, received_by,
               allocation_position
             )
             SELECT $1, $2, p.method, p.currency, p.amount::numeric,
                    p.usd_equivalent_snapshot::numeric, p.exchange_rate_snapshot::numeric,
                    p.reference, $3, p.allocation_position
               FROM jsonb_to_recordset($4::jsonb) AS p(
                 method text, currency text, amount text, usd_equivalent_snapshot text,
                 exchange_rate_snapshot text, reference text, allocation_position smallint
               )
              ORDER BY p.allocation_position ASC`,
            [branch.organizationId, saleId, branch.userId, JSON.stringify(paymentRows)],
          );

          await tx.query(
            `INSERT INTO public.audit_logs (
               organization_id, actor_user_id, action, entity_type, entity_id, metadata
             ) VALUES ($1, $2, 'sale.completed', 'sale', $3, $4::jsonb)`,
            [
              branch.organizationId, branch.userId, saleId,
              JSON.stringify({
                branch_id: branch.branchId,
                warehouse_id: input.warehouseId,
                register_shift_id: shift.id,
                currency: input.currency,
                line_count: computedLines.length,
                idempotency_key: idempotencyKey,
                request_hash: hash,
                total_usd: subtotalUsd,
                total_ves: totalVes,
              }),
            ],
          );

          const completedSale = await tx.query<{ id: string }>(
            `UPDATE public.sales
                SET status = 'completed', completed_at = now()
              WHERE organization_id = $1 AND id = $2 AND status = 'draft'
              RETURNING id`,
            [branch.organizationId, saleId],
          );
          if (!completedSale.rows[0]) throw new Error("SALE_FINALIZATION_FAILED");

          const sale = await loadSaleResponse(tx, branch.organizationId, saleId);
          if (!sale) throw new Error("COMPLETED_SALE_RESPONSE_MISSING");
          return { kind: "created", sale };
        }),
      );

      switch (result.kind) {
        case "unauthenticated": return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
        case "forbidden": return c.json({ error: "FORBIDDEN", message: "No tienes permiso para registrar ventas." }, 403);
        case "branch_denied": return c.json({ error: "BRANCH_FORBIDDEN", message: "No tienes acceso a esta sucursal." }, 403);
        case "warehouse_not_found": return c.json({ error: "WAREHOUSE_NOT_FOUND", message: "El almacén no existe o no pertenece a esta sucursal." }, 404);
        case "shift_required": return c.json({ error: "OPEN_SHIFT_REQUIRED", message: "Debes tener tu propio turno abierto para registrar la venta." }, 409);
        case "bcv_rate_unavailable": return c.json({ error: "BCV_RATE_NOT_CURRENT", message: "No existe una tasa BCV vigente para la fecha operativa." }, 409);
        case "rate_unavailable": return c.json({ error: "FX_RATE_NOT_AVAILABLE", message: "No existe una tasa BCV vigente ni una autorización de contingencia activa." }, 409);
        case "manual_ack_required": return c.json({ error: "MANUAL_FX_ACK_REQUIRED", message: "Confirma que comunicaste al cliente la tasa manual de contingencia antes de continuar." }, 409);
        case "invalid_products": return c.json({ error: "PRODUCT_NOT_AVAILABLE", message: "Uno o más productos no existen o están inactivos." }, 409);
        case "insufficient_stock": return c.json({ error: "INSUFFICIENT_STOCK", message: "La existencia disponible del almacén es insuficiente." }, 409);
        case "invalid_payment": return c.json({ error: "PAYMENT_TOTAL_INVALID", message: "Los pagos deben cubrir exactamente el total en una sola moneda." }, 400);
        case "invalid_quantity": return c.json({ error: "INTEGER_PRODUCT_QUANTITY_MUST_BE_WHOLE", message: "Los productos de unidad entera solo admiten cantidades enteras." }, 400);
        case "idempotency_conflict": return c.json({ error: "IDEMPOTENCY_CONFLICT", message: "La clave ya fue utilizada con otra solicitud o una venta no finalizada." }, 409);
        case "replayed": return c.json(result.sale, 200);
        case "created": return c.json(result.sale, 201);
      }
    } catch (error) {
      const code = postgresCode(error);
      if (code === "40P01") return c.json({ error: "CHECKOUT_DEADLOCK", message: "Otra operación modificó los mismos registros al mismo tiempo. Vuelve a intentar la venta." }, 409);
      if (code === "22003") return c.json({ error: "CHECKOUT_NUMERIC_OUT_OF_RANGE", message: "Uno de los montos o cantidades excede el límite numérico permitido." }, 400);
      if (code === "55P03") return c.json({ error: "CHECKOUT_LOCK_TIMEOUT", message: "El inventario o la caja están siendo actualizados por otra operación. Espera unos segundos e inténtalo de nuevo." }, 409);
      if (code === "23514" && postgresMessage(error).includes("MANUAL_FX_CONTINGENCY_BCV_RESTORED")) {
        // The checkout transaction has rolled back. Recheck in a separate
        // transaction using the required BCV -> FX lock order and durable
        // observation evidence before committing the bcv_restored event.
        let transitioned = false;
        try {
          transitioned = await withDatabaseClient(c.env.DATABASE_URL, (client) =>
            withDatabaseTransaction(client, async (tx) => {
              await tx.query("SELECT * FROM public.lock_bcv_sync_state()");
              const active = await tx.query<{
                id: string; starts_at: Date | string;
                authorized_by_user_id: string; authorized_by_role: "owner" | "admin";
              }>(
                "SELECT * FROM public.lock_active_fx_contingency_authorization_for_transition($1::uuid,$2::uuid)",
                [organizationId, branchId],
              );
              const auth = active.rows[0];
              if (!auth) return false;
              const recovery = await tx.query<{ id: string }>(
                `WITH operation AS (
                   SELECT (pg_catalog.clock_timestamp() AT TIME ZONE 'America/Caracas')::date AS operation_date
                 )
                 SELECT obs.id
                   FROM public.bcv_sync_success_observations obs
                   CROSS JOIN operation op
                   JOIN public.bcv_sync_state current_state ON current_state.singleton=true
                   JOIN public.exchange_rates rate ON rate.id=obs.exchange_rate_id
                  WHERE current_state.last_success_at IS NOT NULL
                    AND current_state.last_success_at = obs.last_success_at
                    AND current_state.last_outcome = obs.last_outcome
                    AND current_state.last_effective_date = obs.last_effective_date
                    AND obs.observed_at >= obs.last_success_at
                    AND current_state.last_outcome IN ('inserted','unchanged')
                    AND current_state.last_error_code IS NULL
                    AND current_state.last_effective_date >= rate.effective_date
                    AND obs.observed_at > $1::timestamptz
                    AND obs.last_outcome IN ('inserted','unchanged')
                    AND obs.last_error_code IS NULL
                    AND obs.validation_status='valid'
                    AND rate.source=$2
                    AND rate.base_currency='USD' AND rate.quote_currency='VES' AND rate.rate > 0
                    AND rate.validation_status='valid'
                    AND rate.effective_date=obs.last_effective_date
                    AND obs.rate_snapshot=rate.rate
                    AND rate.effective_date <= op.operation_date + 5
                    AND (rate.effective_date=op.operation_date OR NOT EXISTS (
                      SELECT 1 FROM public.exchange_rates exact
                       WHERE exact.source=$2 AND exact.validation_status='valid'
                         AND exact.base_currency='USD' AND exact.quote_currency='VES' AND exact.rate > 0
                         AND exact.effective_date=op.operation_date
                    ))
                    AND (
                      rate.effective_date=op.operation_date
                      OR (
                        rate.effective_date > op.operation_date
                        AND (
                          EXTRACT(ISODOW FROM op.operation_date) IN (6,7)
                          OR current_state.last_success_at >= (op.operation_date::timestamp AT TIME ZONE 'America/Caracas')
                        )
                      )
                    )
                    AND NOT EXISTS (
                      SELECT 1 FROM public.exchange_rates earlier
                       WHERE earlier.source=$2 AND earlier.validation_status='valid'
                         AND earlier.base_currency='USD' AND earlier.quote_currency='VES' AND earlier.rate > 0
                         AND earlier.effective_date > op.operation_date
                         AND earlier.effective_date < rate.effective_date
                         AND earlier.effective_date <= op.operation_date + 5
                    )
                    AND (obs.last_outcome <> 'inserted' OR obs.rate_fetched_at > $1::timestamptz)
                  LIMIT 1`,
                [auth.starts_at, BCV_SOURCE],
              );
              if (!recovery.rows[0]) return false;
              await tx.query(
                `SELECT public.transition_fx_contingency_authorization(
                   $1::uuid,$2::uuid,$3::uuid,'bcv_restored',$4::uuid,$5::text,
                   'official BCV rate recovered after authorization start'
                 )`,
                [organizationId, branchId, auth.id, auth.authorized_by_user_id, auth.authorized_by_role],
              );
              return true;
            }),
          );
        } catch {
          console.error({ event: "FX_BCV_RESTORATION_TRANSITION_FAILED" });
        }
        if (transitioned) {
          return c.json({ error: "BCV_RATE_RESTORED", message: "BCV recuperó una tasa oficial aplicable. La contingencia fue cerrada; vuelve a intentar la venta." }, 409);
        }
        return c.json({ error: "FX_RATE_NOT_AVAILABLE", message: "No existe una tasa oficial aplicable ni una autorización manual vigente." }, 409);
      }
      if (code === "23505") return c.json({ error: "IDEMPOTENCY_CONFLICT", message: "La clave de idempotencia ya fue utilizada." }, 409);
      const databaseMessage = error instanceof Error ? error.message : String(error);
      if (databaseMessage.includes("SALE_REQUIRES_CURRENT_BCV_RATE") ||
          databaseMessage.includes("SALE_REQUIRES_LATEST_SUCCESSFUL_BCV_SYNC") ||
          databaseMessage.includes("SALE_BCV_DATE_SNAPSHOT_INVALID")) {
        return c.json({ error: "BCV_RATE_NOT_CURRENT", message: "La tasa BCV dejó de ser aplicable a la fecha operativa; vuelve a consultar la tasa." }, 409);
      }
      if (code === "23503" || code === "23514" || code === "22P02") {
        return c.json({ error: "CHECKOUT_REJECTED", message: "La operación no cumple las reglas de integridad." }, 409);
      }
      return c.json({ error: "CHECKOUT_FAILED", message: "No se pudo completar la venta." }, 500);
    }
  });
}
