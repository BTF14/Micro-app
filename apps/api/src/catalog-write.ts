import { parseNumeric } from "@micro-app/money";
import type { Hono } from "hono";
import { getCookie } from "hono/cookie";
import { enforceRuntimeWriteRateLimit } from "./runtime-write-rate-limit";
import type { Bindings } from "./bindings";
import { clearSessionCookie, isTrustedOrigin } from "./auth";
import { withDatabaseClient, withDatabaseTransaction } from "./database";
import { authorizeTenantOperation } from "./authorization";
import { readBodyWithinLimit } from "./bounded-body";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BODY_BYTES = 16 * 1024;

type ProductInput = {
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  unit: string;
  costUsd: string;
  priceUsd: string;
  minimumStock: string;
  quantityMode: "integer" | "fractional";
};

type ProductRow = {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  unit: string;
  cost_usd: string;
  price_usd: string;
  minimum_stock: string;
  quantity_mode: "integer" | "fractional";
  is_active: boolean;
};

function boundedText(value: unknown, maxLength: number, required: boolean): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  if ((!normalized && required) || normalized.length > maxLength || /[\u0000-\u001F\u007F]/.test(normalized)) return null;
  return normalized;
}

function decimalValue(value: unknown, precision: number, scale: number): string | null {
  // Keep money and quantities as strings; validate against the same PostgreSQL
  // NUMERIC contract used by calculations in the shared package.
  if (typeof value !== "string") return null;
  try {
    if (parseNumeric(value, precision, scale) < 0n) return null;
    return value.includes(".") ? value : value + ".0";
  } catch {
    return null;
  }
}

function parseProductInput(value: unknown): ProductInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const allowed = new Set(["sku", "barcode", "name", "description", "unit", "cost_usd", "price_usd", "minimum_stock", "quantity_mode"]);
  if (Object.keys(body).some((key) => !allowed.has(key))) return null;

  const sku = boundedText(body.sku, 80, true);
  const name = boundedText(body.name, 240, true);
  const unit = body.unit === undefined ? "unidad" : boundedText(body.unit, 40, true);
  const barcode = body.barcode === undefined || body.barcode === null ? null : boundedText(body.barcode, 128, true);
  const description = body.description === undefined || body.description === null ? null : boundedText(body.description, 2000, false);
  const costUsd = body.cost_usd === undefined ? "0.0" : decimalValue(body.cost_usd, 14, 4);
  const priceUsd = decimalValue(body.price_usd, 14, 4);
  const minimumStock = body.minimum_stock === undefined ? "0.0" : decimalValue(body.minimum_stock, 14, 3);
  const quantityMode = body.quantity_mode === undefined ? "integer" : body.quantity_mode;

  if (
    sku === null || name === null || unit === null || barcode === null && body.barcode !== undefined && body.barcode !== null ||
    description === null && body.description !== undefined && body.description !== null ||
    costUsd === null || priceUsd === null || parseNumeric(priceUsd, 14, 4) <= 0n || minimumStock === null ||
    (quantityMode !== "integer" && quantityMode !== "fractional") ||
    (quantityMode === "integer" && parseNumeric(minimumStock, 14, 3) % 1000n !== 0n)
  ) return null;

  return { sku, barcode, name, description, unit, costUsd, priceUsd, minimumStock, quantityMode };
}

type ProductPatch = {
  sku?: string;
  barcode?: string | null;
  name?: string;
  description?: string | null;
  unit?: string;
  costUsd?: string;
  priceUsd?: string;
  minimumStock?: string;
  quantityMode?: "integer" | "fractional";
  isActive?: boolean;
};

function parseProductPatch(value: unknown): ProductPatch | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const allowed = new Set(["sku", "barcode", "name", "description", "unit", "cost_usd", "price_usd", "minimum_stock", "quantity_mode", "is_active"]);
  const keys = Object.keys(body);
  if (keys.length === 0 || keys.some((key) => !allowed.has(key))) return null;

  const patch: ProductPatch = {};
  for (const key of keys) {
    switch (key) {
      case "sku": {
        const parsed = boundedText(body[key], 80, true);
        if (parsed === null) return null;
        patch.sku = parsed;
        break;
      }
      case "name": {
        const parsed = boundedText(body[key], 240, true);
        if (parsed === null) return null;
        patch.name = parsed;
        break;
      }
      case "unit": {
        const parsed = boundedText(body[key], 40, true);
        if (parsed === null) return null;
        patch.unit = parsed;
        break;
      }
      case "barcode": {
        if (body[key] === null) patch.barcode = null;
        else {
          const parsed = boundedText(body[key], 128, true);
          if (parsed === null) return null;
          patch.barcode = parsed;
        }
        break;
      }
      case "description": {
        if (body[key] === null) patch.description = null;
        else {
          const parsed = boundedText(body[key], 2000, false);
          if (parsed === null) return null;
          patch.description = parsed;
        }
        break;
      }
      case "cost_usd": {
        const parsed = decimalValue(body[key], 14, 4);
        if (parsed === null) return null;
        patch.costUsd = parsed;
        break;
      }
      case "price_usd": {
        const parsed = decimalValue(body[key], 14, 4);
        if (parsed === null || parseNumeric(parsed, 14, 4) <= 0n) return null;
        patch.priceUsd = parsed;
        break;
      }
      case "minimum_stock": {
        const parsed = decimalValue(body[key], 14, 3);
        if (parsed === null) return null;
        patch.minimumStock = parsed;
        break;
      }
      case "quantity_mode": {
        if (body[key] !== "integer" && body[key] !== "fractional") return null;
        patch.quantityMode = body[key];
        break;
      }
      case "is_active": {
        if (typeof body[key] !== "boolean") return null;
        patch.isActive = body[key];
        break;
      }
    }
  }
  return patch;
}

function postgresMessage(error: unknown): string {
  return error instanceof Error ? error.message : "";
}

function postgresCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object" || !("code" in error)) return undefined;
  return typeof error.code === "string" ? error.code : undefined;
}

export function registerCatalogWriteRoutes(app: Hono<{ Bindings: Bindings }>): void {
  app.post("/api/orgs/:organizationId/catalog", async (c) => {
    c.header("Cache-Control", "private, no-store");

    const organizationId = c.req.param("organizationId");
    if (!UUID_PATTERN.test(organizationId)) {
      return c.json({ error: "INVALID_ORGANIZATION_ID", message: "El identificador de organización no es válido." }, 400);
    }
    if (!isTrustedOrigin(c.req.header("Origin"), c.env.FRONTEND_ORIGIN)) {
      return c.json({ error: "ORIGIN_NOT_ALLOWED", message: "Origen no autorizado." }, 403);
    }
    if (!/^application\/json(?:\s*;|$)/i.test(c.req.header("Content-Type") ?? "")) {
      return c.json({ error: "UNSUPPORTED_MEDIA_TYPE", message: "Se requiere application/json." }, 415);
    }
    const declaredLength = c.req.header("Content-Length");
    if (declaredLength !== undefined && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > MAX_BODY_BYTES)) {
      return c.json({ error: "PAYLOAD_TOO_LARGE", message: "El cuerpo de la solicitud excede el límite." }, 413);
    }

    const sessionToken = getCookie(c, "microapp_session");
    if (!sessionToken || sessionToken.length > 128) {
      clearSessionCookie(c);
      return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
    }

    const boundedBody = await readBodyWithinLimit(c.req.raw.body, MAX_BODY_BYTES);
    if (boundedBody.kind === "too_large") {
      return c.json({ error: "PAYLOAD_TOO_LARGE", message: "El cuerpo de la solicitud excede el límite." }, 413);
    }
    if (boundedBody.kind === "invalid") {
      return c.json({ error: "INVALID_JSON", message: "El cuerpo JSON no es válido." }, 400);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(boundedBody.text);
    } catch {
      return c.json({ error: "INVALID_JSON", message: "El cuerpo JSON no es válido." }, 400);
    }
    const input = parseProductInput(parsed);
    if (!input) {
      return c.json({ error: "INVALID_PRODUCT", message: "Los datos del producto no son válidos." }, 400);
    }

    const rateLimitError = await enforceRuntimeWriteRateLimit(c, "catalog:create", 30);
    if (rateLimitError) return rateLimitError;

    try {
      const result = await withDatabaseClient(c.env.DATABASE_URL, async (client) =>
        withDatabaseTransaction(client, async (transaction) => {
          const authorization = await authorizeTenantOperation(transaction, sessionToken, organizationId, "catalog.product.manage");
          if (!authorization.allowed) {
            return authorization.reason === "operation_denied"
              ? { kind: "forbidden" as const }
              : { kind: "unauthenticated" as const };
          }
          const tenant = authorization.context;

          const inserted = await transaction.query<ProductRow>(
            `INSERT INTO products
              (organization_id, sku, barcode, name, description, unit, cost_usd, price_usd, minimum_stock, quantity_mode)
             VALUES ($1, $2, $3, $4, $5, $6, $7::numeric, $8::numeric, $9::numeric, $10)
             RETURNING id, sku, barcode, name, description, unit, quantity_mode,
                       cost_usd::text AS cost_usd, price_usd::text AS price_usd,
                       minimum_stock::text AS minimum_stock, is_active`,
            [tenant.organizationId, input.sku, input.barcode, input.name, input.description, input.unit, input.costUsd, input.priceUsd, input.minimumStock, input.quantityMode],
          );
          const product = inserted.rows[0];
          if (!product) throw new Error("Product insert returned no row.");

          await transaction.query(
            `INSERT INTO audit_logs (organization_id, actor_user_id, action, entity_type, entity_id, metadata)
             VALUES ($1, $2, 'product.created', 'product', $3, $4::jsonb)`,
            [tenant.organizationId, tenant.userId, product.id, JSON.stringify({
              changed_fields: ["sku", "barcode", "name", "description", "unit", "cost_usd", "price_usd", "minimum_stock", "quantity_mode"],
              snapshot: {
                sku: product.sku, barcode: product.barcode, name: product.name,
                description: product.description, unit: product.unit, cost_usd: product.cost_usd,
                price_usd: product.price_usd, minimum_stock: product.minimum_stock, quantity_mode: product.quantity_mode, is_active: product.is_active,
              },
            })],
          );

          return {
            kind: "created" as const,
            product: {
              id: product.id, sku: product.sku, barcode: product.barcode, name: product.name,
              description: product.description, unit: product.unit, quantity_mode: product.quantity_mode, price_usd: product.price_usd,
              cost_usd: product.cost_usd, minimum_stock: product.minimum_stock, is_active: product.is_active,
            },
          };
        }),
      );

      if (result.kind === "unauthenticated") return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
      if (result.kind === "forbidden") return c.json({ error: "FORBIDDEN", message: "No tienes permiso para crear productos." }, 403);
      return c.json(result.product, 201);
    } catch (error) {
      if (postgresCode(error) === "55P03") return c.json({ error: "CATALOG_LOCK_TIMEOUT", message: "El catálogo está siendo actualizado por otra operación. Espera unos segundos e inténtalo de nuevo." }, 409);
      if (postgresCode(error) === "23505") {
        return c.json({ error: "PRODUCT_CONFLICT", message: "Ya existe un producto con ese SKU o código de barras." }, 409);
      }
      if (postgresCode(error) === "23514" || postgresCode(error) === "22P02") {
        return c.json({ error: "INVALID_PRODUCT", message: "Los datos del producto no son válidos." }, 400);
      }
      return c.json({ error: "PRODUCT_CREATE_FAILED", message: "No se pudo crear el producto." }, 500);
    }
  });

  app.patch("/api/orgs/:organizationId/catalog/:productId", async (c) => {
    c.header("Cache-Control", "private, no-store");
    const organizationId = c.req.param("organizationId");
    const productId = c.req.param("productId");
    if (!UUID_PATTERN.test(organizationId) || !UUID_PATTERN.test(productId)) {
      return c.json({ error: "INVALID_RESOURCE_ID", message: "El identificador del recurso no es válido." }, 400);
    }
    if (!isTrustedOrigin(c.req.header("Origin"), c.env.FRONTEND_ORIGIN)) {
      return c.json({ error: "ORIGIN_NOT_ALLOWED", message: "Origen no autorizado." }, 403);
    }
    if (!/^application\/json(?:\s*;|$)/i.test(c.req.header("Content-Type") ?? "")) {
      return c.json({ error: "UNSUPPORTED_MEDIA_TYPE", message: "Se requiere application/json." }, 415);
    }
    const declaredLength = c.req.header("Content-Length");
    if (declaredLength !== undefined && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > MAX_BODY_BYTES)) {
      return c.json({ error: "PAYLOAD_TOO_LARGE", message: "El cuerpo de la solicitud excede el límite." }, 413);
    }
    const sessionToken = getCookie(c, "microapp_session");
    if (!sessionToken || sessionToken.length > 128) {
      clearSessionCookie(c);
      return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
    }

    const boundedBody = await readBodyWithinLimit(c.req.raw.body, MAX_BODY_BYTES);
    if (boundedBody.kind === "too_large") {
      return c.json({ error: "PAYLOAD_TOO_LARGE", message: "El cuerpo de la solicitud excede el límite." }, 413);
    }
    if (boundedBody.kind === "invalid") {
      return c.json({ error: "INVALID_JSON", message: "El cuerpo JSON no es válido." }, 400);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(boundedBody.text);
    } catch {
      return c.json({ error: "INVALID_JSON", message: "El cuerpo JSON no es válido." }, 400);
    }
    const patch = parseProductPatch(parsed);
    if (!patch) {
      return c.json({ error: "INVALID_PRODUCT_PATCH", message: "Los cambios del producto no son válidos." }, 400);
    }

    const rateLimitError = await enforceRuntimeWriteRateLimit(c, "catalog:update", 30);
    if (rateLimitError) return rateLimitError;

    try {
      const result = await withDatabaseClient(c.env.DATABASE_URL, async (client) =>
        withDatabaseTransaction(client, async (transaction) => {
          const authorization = await authorizeTenantOperation(transaction, sessionToken, organizationId, "catalog.product.manage");
          if (!authorization.allowed) {
            return authorization.reason === "operation_denied"
              ? { kind: "forbidden" as const }
              : { kind: "unauthenticated" as const };
          }
          const tenant = authorization.context;

          const previousResult = await transaction.query<ProductRow>(
            `SELECT id, sku, barcode, name, description, unit, quantity_mode,
                    cost_usd::text AS cost_usd, price_usd::text AS price_usd,
                    minimum_stock::text AS minimum_stock, is_active
               FROM products
              WHERE organization_id = $1 AND id = $2
              FOR UPDATE`,
            [tenant.organizationId, productId],
          );
          const previous = previousResult.rows[0];
          if (!previous) return { kind: "not_found" as const };

          const nextMode = patch.quantityMode ?? previous.quantity_mode;
          const nextMinimumStock = patch.minimumStock ?? previous.minimum_stock;
          const transitioningToInteger = previous.quantity_mode === "fractional" && nextMode === "integer";
          if (nextMode === "integer" && parseNumeric(nextMinimumStock, 14, 3) % 1000n !== 0n) {
            return { kind: transitioningToInteger ? "fractional_minimum_conflict" as const : "invalid_quantity_mode" as const };
          }
          if (transitioningToInteger) {
            const fractionalBalances = await transaction.query<{ has_fractional: boolean }>(
              `SELECT (
                EXISTS (SELECT 1 FROM public.inventory_balances
                  WHERE organization_id = $1 AND product_id = $2
                    AND (on_hand_quantity <> pg_catalog.trunc(on_hand_quantity)
                      OR reserved_quantity <> pg_catalog.trunc(reserved_quantity)))
                OR EXISTS (SELECT 1 FROM public.inventory_count_lines l
                  JOIN public.inventory_counts c
                    ON c.organization_id=l.organization_id AND c.id=l.count_id
                  WHERE l.organization_id=$1 AND l.product_id=$2 AND c.status='draft'
                    AND l.counted_quantity <> pg_catalog.trunc(l.counted_quantity))
              ) AS has_fractional`,
              [tenant.organizationId, productId],
            );
            if (fractionalBalances.rows[0]?.has_fractional) return { kind: "fractional_balance_conflict" as const };
          }

          const assignments: string[] = [];
          const values: unknown[] = [tenant.organizationId, productId];
          const fields: Array<[keyof ProductPatch, string, unknown, boolean]> = [
            ["sku", "sku", patch.sku, false],
            ["barcode", "barcode", patch.barcode, false],
            ["name", "name", patch.name, false],
            ["description", "description", patch.description, false],
            ["unit", "unit", patch.unit, false],
            ["costUsd", "cost_usd", patch.costUsd, true],
            ["priceUsd", "price_usd", patch.priceUsd, true],
            ["minimumStock", "minimum_stock", patch.minimumStock, true],
            ["quantityMode", "quantity_mode", patch.quantityMode, false],
            ["isActive", "is_active", patch.isActive, false],
          ];
          for (const [key, column, value, numeric] of fields) {
            if (Object.prototype.hasOwnProperty.call(patch, key)) {
              values.push(value);
              assignments.push(`${column} = $${values.length}${numeric ? "::numeric" : ""}`);
            }
          }
          assignments.push("updated_at = now()");

          const updated = await transaction.query<ProductRow>(
            `UPDATE products
                SET ${assignments.join(", ")}
              WHERE organization_id = $1 AND id = $2
              RETURNING id, sku, barcode, name, description, unit, quantity_mode,
                        cost_usd::text AS cost_usd, price_usd::text AS price_usd,
                        minimum_stock::text AS minimum_stock, is_active`,
            values,
          );
          const product = updated.rows[0];
          if (!product) return { kind: "not_found" as const };

          const auditColumns: Array<[keyof ProductPatch, keyof ProductRow]> = [
            ["sku", "sku"], ["barcode", "barcode"], ["name", "name"],
            ["description", "description"], ["unit", "unit"], ["costUsd", "cost_usd"],
            ["priceUsd", "price_usd"], ["minimumStock", "minimum_stock"],
            ["quantityMode", "quantity_mode"], ["isActive", "is_active"],
          ];
          const changedColumns = auditColumns
            .filter(([key]) => Object.prototype.hasOwnProperty.call(patch, key))
            .map(([, column]) => column);
          const changes = Object.fromEntries(
            auditColumns
              .filter(([key]) => Object.prototype.hasOwnProperty.call(patch, key))
              .map(([, column]) => [column, { before: previous[column], after: product[column] }]),
          );
          const action = patch.isActive === false ? "product.deactivated" : "product.updated";
          await transaction.query(
            `INSERT INTO audit_logs (organization_id, actor_user_id, action, entity_type, entity_id, metadata)
             VALUES ($1, $2, $3, 'product', $4, $5::jsonb)`,
            [tenant.organizationId, tenant.userId, action, product.id, JSON.stringify({ sku: product.sku, changed_fields: changedColumns, changes })],
          );
          return {
            kind: "updated" as const,
            product: {
              id: product.id, sku: product.sku, barcode: product.barcode, name: product.name,
              description: product.description, unit: product.unit, quantity_mode: product.quantity_mode, price_usd: product.price_usd,
              cost_usd: product.cost_usd, minimum_stock: product.minimum_stock, is_active: product.is_active,
            },
          };
        }),
      );

      if (result.kind === "unauthenticated") return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
      if (result.kind === "forbidden") return c.json({ error: "FORBIDDEN", message: "No tienes permiso para editar productos." }, 403);
      if (result.kind === "not_found") return c.json({ error: "PRODUCT_NOT_FOUND", message: "No se encontró el producto." }, 404);
      if (result.kind === "invalid_quantity_mode") return c.json({ error: "INTEGER_PRODUCT_MINIMUM_STOCK_MUST_BE_WHOLE", message: "El stock mínimo debe ser un número entero para productos de unidad entera." }, 400);
      if (result.kind === "fractional_minimum_conflict") return c.json({ error: "FRACTIONAL_MINIMUM_STOCK_CONFLICT", message: "No se puede cambiar a unidad entera mientras el stock mínimo tenga decimales." }, 409);
      if (result.kind === "fractional_balance_conflict") return c.json({ error: "FRACTIONAL_INVENTORY_BALANCE_CONFLICT", message: "No se puede cambiar a unidad entera mientras exista saldo fraccionario en algún almacén." }, 409);
      return c.json(result.product, 200);
    } catch (error) {
      if (postgresCode(error) === "55P03") return c.json({ error: "CATALOG_LOCK_TIMEOUT", message: "El catálogo está siendo actualizado por otra operación. Espera unos segundos e inténtalo de nuevo." }, 409);
      if (postgresCode(error) === "23514" && (postgresMessage(error).includes("INTEGER_PRODUCT_HAS_FRACTIONAL_INVENTORY_BALANCE") || postgresMessage(error).includes("INTEGER_PRODUCT_HAS_FRACTIONAL_MINIMUM_STOCK") || postgresMessage(error).includes("INTEGER_PRODUCT_HAS_FRACTIONAL_PENDING_COUNT"))) {
        return c.json({ error: "FRACTIONAL_INVENTORY_BALANCE_CONFLICT", message: "No se puede cambiar a unidad entera mientras exista saldo, mínimo o conteo pendiente fraccionario." }, 409);
      }
      if (postgresCode(error) === "23505") {
        return c.json({ error: "PRODUCT_CONFLICT", message: "Ya existe un producto con ese SKU o código de barras." }, 409);
      }
      if (postgresCode(error) === "23514" || postgresCode(error) === "22P02" || postgresCode(error) === "22003") {
        return c.json({ error: "INVALID_PRODUCT_PATCH", message: "Los cambios del producto no son válidos." }, 400);
      }
      return c.json({ error: "PRODUCT_UPDATE_FAILED", message: "No se pudo actualizar el producto." }, 500);
    }
  });
}
