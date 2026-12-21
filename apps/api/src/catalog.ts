import { getCookie } from "hono/cookie";
import type { Hono } from "hono";
import type { Bindings } from "./bindings";
import { withDatabaseClient, withDatabaseTransaction } from "./database";
import { authorizeCommercialOperation, authorizeTenantOperation } from "./authorization";
import { clearSessionCookie } from "./auth";
import type { OrganizationRole } from "./tenant-context";
import { formatSafeCsvCell } from "./catalog-csv";

const SESSION_COOKIE = "microapp_session";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type NameCursor = { id: string; name: string; rank?: 0 | 1 | 2 };
type RecentCursor = { id:string; created_at:string; rank?:0|1|2 };
function encodeRecentCursor(value:RecentCursor):string { const bytes=new TextEncoder().encode(JSON.stringify(value));let binary="";for(const byte of bytes)binary+=String.fromCharCode(byte);return btoa(binary).replaceAll("+","-").replaceAll("/","_").replace(/=+$/g,""); }
function decodeRecentCursor(value:string,hasSearch:boolean):RecentCursor|null { if(value.length>2048||!/^[A-Za-z0-9_-]+$/.test(value))return null;try{const base64=value.replace(/-/g,"+").replace(/_/g,"/");const binary=atob(base64+"=".repeat((4-base64.length%4)%4));const parsed:unknown=JSON.parse(new TextDecoder("utf-8",{fatal:true,ignoreBOM:false}).decode(Uint8Array.from(binary,c=>c.charCodeAt(0))));if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return null;const x=parsed as Record<string,unknown>;if(Object.keys(x).sort().join(",")!==(hasSearch?"created_at,id,rank":"created_at,id")||typeof x.id!=="string"||!UUID_PATTERN.test(x.id)||typeof x.created_at!=="string"||x.created_at.length>64||!Number.isFinite(Date.parse(x.created_at))||(hasSearch&&x.rank!==0&&x.rank!==1&&x.rank!==2))return null;return {id:x.id,created_at:x.created_at,...(hasSearch?{rank:x.rank as 0|1|2}:{})};}catch{return null;} }

function encodeNameCursor(cursor: NameCursor): string {
  const bytes = new TextEncoder().encode(JSON.stringify(cursor));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

function decodeNameCursor(value: string, hasSearch: boolean): NameCursor | null {
  if (value.length > 2048 || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const candidate = parsed as Record<string, unknown>;
    const keys = Object.keys(candidate).sort().join(",");
    if (keys !== (hasSearch ? "id,name,rank" : "id,name")) return null;
    if (typeof candidate.id !== "string" || !UUID_PATTERN.test(candidate.id)) return null;
    if (typeof candidate.name !== "string" || candidate.name.trim().length === 0 || candidate.name.length > 240 || candidate.name.includes("\u0000")) return null;
    if (hasSearch && candidate.rank !== 0 && candidate.rank !== 1 && candidate.rank !== 2) return null;
    return hasSearch
      ? { id: candidate.id, name: candidate.name, rank: candidate.rank as 0 | 1 | 2 }
      : { id: candidate.id, name: candidate.name };
  } catch {
    return null;
  }
}
const DEFAULT_PAGE_SIZE = 100;
const MAX_PAGE_SIZE = 200;

type CatalogRow = {
  id: string;
  is_active: boolean;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  unit: string;
  quantity_mode: "integer" | "fractional";
  price_usd: string;
  cost_usd?: string;
  cursor_name?: string;
  cursor_rank?: number;
  cursor_created_at?: string;
};

type CatalogItem = Omit<CatalogRow, "cost_usd"> & { cost_usd?: string };


type CatalogQuery = {
  statement: string;
  values: unknown[];
  canReadCost: boolean;
};

export function buildCatalogQuery(
  role: OrganizationRole,
  organizationId: string,
  cursor: string | undefined,
  pageSize: number,
  search?: string,
  sort: "id" | "name" | "recent" = "id",
  cursorName?: string,
  cursorRank?: number,
  cursorCreatedAt?: string,
): CatalogQuery {
  // Keep the SQL projection tied to the same central policy used by route authorization.
  const canReadCost = authorizeCommercialOperation(role, "catalog.read_costs");

  const normalizedSearch = search?.trim() ?? "";
  const columns =
    "id, is_active, sku, barcode, name, description, unit, quantity_mode, price_usd::text AS price_usd" +
    (sort === "name" ? ", lower(p.name) AS cursor_name" +
      (normalizedSearch ? ", CASE WHEN p.barcode = $2 THEN 0 WHEN lower(p.sku) = lower($2) THEN 1 ELSE 2 END AS cursor_rank" : "") : sort === "recent" ? ", p.created_at::text AS cursor_created_at" + (normalizedSearch ? ", CASE WHEN p.barcode = $2 THEN 0 WHEN lower(p.sku) = lower($2) THEN 1 ELSE 2 END AS cursor_rank" : "") : "") +
    (canReadCost ? ", p.cost_usd::text AS cost_usd" : "");
  const escapedSearch = normalizedSearch.replace(/[\\%_]/g, (character) => "\\" + character);
  const values: unknown[] = [organizationId];
  const filters: string[] = [];
  if (normalizedSearch) {
    values.push(normalizedSearch, `%${escapedSearch}%`);
    filters.push("(barcode = $2 OR lower(sku) = lower($2) OR name ILIKE $3 ESCAPE '\\' OR sku ILIKE $3 ESCAPE '\\' OR barcode ILIKE $3 ESCAPE '\\')");
  }
  if (cursor) {
    if (sort === "name") {
      if (cursorName === undefined) throw new Error("A name cursor requires its normalized name.");
      if (normalizedSearch) {
        if (cursorRank === undefined) throw new Error("A searched name cursor requires its search rank.");
        values.push(cursorRank);
        const rankParameter = values.length;
        values.push(cursorName);
        const nameParameter = values.length;
        values.push(cursor);
        filters.push("(CASE WHEN p.barcode = $2 THEN 0 WHEN lower(p.sku) = lower($2) THEN 1 ELSE 2 END, lower(p.name), p.id) > ($" + rankParameter + ", $" + nameParameter + ", $" + values.length + ")");
        filters.push("p.id <> $" + values.length);
      } else {
        values.push(cursorName);
        const nameParameter = values.length;
        values.push(cursor);
        filters.push("(lower(p.name), p.id) > ($" + nameParameter + ", $" + values.length + ")");
        filters.push("p.id <> $" + values.length);
      }
    } else if (sort === "recent") {
      if (!cursorCreatedAt) throw new Error("A recent cursor requires its creation timestamp.");
      if (normalizedSearch) { if (cursorRank === undefined) throw new Error("A searched recent cursor requires its search rank."); values.push(cursorRank); const rank=values.length; values.push(cursorCreatedAt); const created=values.length; values.push(cursor); filters.push(`((CASE WHEN p.barcode = $2 THEN 0 WHEN lower(p.sku) = lower($2) THEN 1 ELSE 2 END) > $${rank} OR ((CASE WHEN p.barcode = $2 THEN 0 WHEN lower(p.sku) = lower($2) THEN 1 ELSE 2 END) = $${rank} AND (p.created_at,p.id) < ($${created},$${values.length})))`); }
      else { values.push(cursorCreatedAt); const created=values.length; values.push(cursor); filters.push(`(p.created_at,p.id) < ($${created},$${values.length})`); }
    } else { values.push(cursor); filters.push(`id > $${values.length}`); }
  }
  values.push(pageSize + 1);
  const order = sort === "recent" ? (normalizedSearch ? "CASE WHEN p.barcode = $2 THEN 0 WHEN lower(p.sku) = lower($2) THEN 1 ELSE 2 END ASC, p.created_at DESC, p.id DESC" : "p.created_at DESC, p.id DESC") : sort === "name"
    ? (normalizedSearch
      ? "CASE WHEN p.barcode = $2 THEN 0 WHEN lower(p.sku) = lower($2) THEN 1 ELSE 2 END, lower(p.name) ASC, p.id ASC"
      : "lower(name) ASC, id ASC")
    : (normalizedSearch
      ? "CASE WHEN barcode = $2 OR lower(sku) = lower($2) THEN 0 ELSE 1 END, id ASC"
      : "id ASC");
  const statement = "SELECT " + columns + " FROM products p WHERE " +
    ["organization_id = $1", ...filters].join(" AND ") +
    " ORDER BY " + order + ` LIMIT $${values.length}`;

  return { statement, values, canReadCost };
}

function parsePageSize(value: string | undefined): number | null {
  if (value === undefined) return DEFAULT_PAGE_SIZE;
  if (!/^[1-9][0-9]*$/.test(value)) return null;

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed > MAX_PAGE_SIZE) return null;
  return parsed;
}

function encodeCatalogExportCursor(cursor: { sku: string; id: string }): string {
  const bytes = new TextEncoder().encode(JSON.stringify(cursor));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

export function registerCatalogRoutes(app: Hono<{ Bindings: Bindings }>): void {
  app.get("/api/orgs/:organizationId/catalog", async (c) => {
    // Tenant-specific catalog and price data must never enter a shared cache.
    c.header("Cache-Control", "private, no-store");

    const organizationId = c.req.param("organizationId");
    if (!UUID_PATTERN.test(organizationId)) {
      return c.json(
        { error: "INVALID_ORGANIZATION_ID", message: "El identificador de organización no es válido." },
        400,
      );
    }

    const pageSize = parsePageSize(c.req.query("limit"));
    const cursor = c.req.query("cursor");
    const search = c.req.query("q")?.trim() ?? "";
    const sortValue = c.req.query("sort");
    const sort: "id" | "name" | "recent" = sortValue === undefined ? "id" : sortValue as "id" | "name" | "recent";
    if (search.length > 120) return c.json({ error: "INVALID_CATALOG_QUERY", message: "La búsqueda no puede superar 120 caracteres." }, 400);
    const nameCursor = cursor !== undefined && sort === "name" ? decodeNameCursor(cursor, search.length > 0) : null;
    const recentCursor = cursor !== undefined && sort === "recent" ? decodeRecentCursor(cursor,search.length>0) : null;
    if (pageSize === null ||
        (cursor !== undefined && (sort === "name" ? nameCursor === null : sort === "recent" ? recentCursor === null : !UUID_PATTERN.test(cursor))) ||
        (sortValue !== undefined && sortValue !== "id" && sortValue !== "name" && sortValue !== "recent")) {
      return c.json(
        { error: "INVALID_CATALOG_QUERY", message: "Los parámetros de paginación no son válidos." },
        400,
      );
    }

    const sessionToken = getCookie(c, SESSION_COOKIE);
    if (!sessionToken || sessionToken.length > 128) {
      clearSessionCookie(c);
      return c.json(
        { error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." },
        401,
      );
    }

    try {
      const result = await withDatabaseClient(c.env.DATABASE_URL, (client) =>
        withDatabaseTransaction(client, async (transaction) => {
          // Hold the active session, user, organization and membership locks
          // through the tenant-scoped catalog read so revocation serializes.
          const authorization = await authorizeTenantOperation(transaction, sessionToken, organizationId, "catalog.read");
          if (!authorization.allowed) {
            return authorization.reason === "operation_denied"
              ? { kind: "forbidden" as const }
              : { kind: "unauthenticated" as const };
          }
          const tenant = authorization.context;

          // Validate cursor ownership, but keep its page-boundary sort tuple immutable.
          let cursorName: string | undefined;
          let cursorRank: number | undefined;
          let cursorCreatedAt: string | undefined;
          const cursorId = sort === "name" ? nameCursor?.id : sort === "recent" ? recentCursor?.id : cursor;
          if (cursorId && sort !== "id") {
            const cursorRow = await transaction.query<{ cursor_exists: number }>(
              "SELECT 1 AS cursor_exists FROM products WHERE organization_id = $1 AND id = $2",
              [tenant.organizationId, cursorId],
            );
            if (!cursorRow.rows[0]) return { kind: "invalid_cursor" as const };
            if(sort==="name"&&nameCursor){cursorName=nameCursor.name;cursorRank=nameCursor.rank;}
            if(sort==="recent"&&recentCursor){cursorCreatedAt=recentCursor.created_at;cursorRank=recentCursor.rank;}
          }
          // Do not select cost_usd at all for Cashier. Do not select stock,
          // stock_quantity, branch or register data in this catalog-only phase.
          const query = buildCatalogQuery(tenant.role, tenant.organizationId, cursorId, pageSize, search, sort, cursorName, cursorRank, cursorCreatedAt);
          const queryResult = await transaction.query<CatalogRow>(query.statement, query.values);
          const hasMore = queryResult.rows.length > pageSize;
          const pageRows = queryResult.rows.slice(0, pageSize);

          const items: CatalogItem[] = pageRows.map((row) => {
            const item = {
              id: row.id,
              is_active: row.is_active,
              sku: row.sku,
              barcode: row.barcode,
              name: row.name,
              description: row.description,
              unit: row.unit,
              quantity_mode: row.quantity_mode,
              price_usd: row.price_usd,
            };
            return query.canReadCost ? { ...item, cost_usd: row.cost_usd! } : item;
          });

          return {
            kind: "ok" as const,
            body: {
              items,
              nextCursor: hasMore
                ? sort === "name"
                  ? encodeNameCursor({
                    id: pageRows[pageRows.length - 1]!.id,
                    name: pageRows[pageRows.length - 1]!.cursor_name!,
                    ...(search ? { rank: pageRows[pageRows.length - 1]!.cursor_rank as 0 | 1 | 2 } : {}),
                  })
                  : sort === "recent" ? encodeRecentCursor({id:pageRows[pageRows.length-1]!.id,created_at:pageRows[pageRows.length-1]!.cursor_created_at!,...(search?{rank:pageRows[pageRows.length-1]!.cursor_rank as 0|1|2}:{})})
                  : pageRows[pageRows.length - 1]!.id
                : null,
              limit: pageSize,
            },
          };
        }),
      );

      if (result.kind === "unauthenticated") {
        return c.json(
          { error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." },
          401,
        );
      }
      if (result.kind === "invalid_cursor") return c.json({ error: "INVALID_CATALOG_CURSOR", message: "El cursor no pertenece a esta organización." }, 400);
      if (result.kind === "forbidden") {
        return c.json({ error: "FORBIDDEN", message: "No tienes permiso para consultar el catálogo." }, 403);
      }
      return c.json(result.body, 200);
    } catch {
      // Never expose database errors, SQL, session material or product costs.
      return c.json(
        { error: "CATALOG_LOOKUP_FAILED", message: "No se pudo consultar el catálogo." },
        500,
      );
    }
  });

  app.get("/api/orgs/:organizationId/catalog/export", async (c) => {
    c.header("Cache-Control", "private, no-store");
    const organizationId = c.req.param("organizationId");
    if (!UUID_PATTERN.test(organizationId)) return c.json({ error: "INVALID_ORGANIZATION_ID", message: "El identificador de organización no es válido." }, 400);
    const limitValue = c.req.query("limit");
    const limit = limitValue === undefined ? 1000 : (/^[1-9][0-9]*$/.test(limitValue) ? Number(limitValue) : NaN);
    const cursorValue = c.req.query("cursor");
    const includeHeaderValue = c.req.query("include_header");
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1000 ||
        (includeHeaderValue !== undefined && includeHeaderValue !== "true" && includeHeaderValue !== "false")) {
      return c.json({ error: "INVALID_CATALOG_EXPORT_QUERY", message: "Los parámetros de exportación no son válidos." }, 400);
    }
    let cursor: { sku: string; id: string } | null = null;
    if (cursorValue !== undefined) {
      if (cursorValue.length > 512 || !/^[A-Za-z0-9_-]+$/.test(cursorValue)) return c.json({ error: "INVALID_CATALOG_EXPORT_CURSOR", message: "El cursor de exportación no es válido." }, 400);
      try {
        const base64 = cursorValue.replace(/-/g, "+").replace(/_/g, "/");
        const bytes = Uint8Array.from(atob(base64 + "=".repeat((4 - base64.length % 4) % 4)), (ch) => ch.charCodeAt(0));
        const decoded = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
        const parsed: unknown = JSON.parse(decoded);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid cursor");
        const candidate = parsed as Record<string, unknown>;
        const canonical = btoa(Array.from(new TextEncoder().encode(decoded), (byte) => String.fromCharCode(byte)).join("")).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
        if (Object.keys(candidate).sort().join(",") !== "id,sku" ||
            typeof candidate.sku !== "string" || candidate.sku.trim().length === 0 || candidate.sku.length > 120 ||
            candidate.sku.includes("\u0000") || typeof candidate.id !== "string" || !UUID_PATTERN.test(candidate.id) ||
            canonical !== cursorValue) throw new Error("invalid cursor");
        cursor = { sku: candidate.sku, id: candidate.id };
      } catch {
        return c.json({ error: "INVALID_CATALOG_EXPORT_CURSOR", message: "El cursor de exportación no es válido." }, 400);
      }
    }
    const includeHeader = includeHeaderValue !== "false";
    const sessionToken = getCookie(c, SESSION_COOKIE);
    if (!sessionToken || sessionToken.length > 128) { clearSessionCookie(c); return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401); }
    try {
      const result = await withDatabaseClient(c.env.DATABASE_URL, (client) => withDatabaseTransaction(client, async (transaction) => {
        const authorization = await authorizeTenantOperation(transaction, sessionToken, organizationId, "catalog.product.manage");
        if (!authorization.allowed) return authorization.reason === "operation_denied" ? { kind: "forbidden" as const } : { kind: "unauthenticated" as const };
        const values: unknown[] = [organizationId];
        let cursorFilter = "";
        if (cursor) { values.push(cursor.sku, cursor.id); cursorFilter = " AND (sku, id) > ($2, $3::uuid)"; }
        values.push(limit + 1);
        const rows = await transaction.query<{sku:string;id:string;name:string;barcode:string|null;unit:string;quantity_mode:"integer"|"fractional";price_usd:string;cost_usd:string;is_active:boolean}>(
          "SELECT sku,id,name,barcode,unit,quantity_mode,price_usd::text AS price_usd,cost_usd::text AS cost_usd,is_active FROM public.products WHERE organization_id=$1" + cursorFilter + " ORDER BY sku ASC,id ASC LIMIT $" + values.length,
          values,
        );
        const hasMore = rows.rows.length > limit;
        const pageRows = rows.rows.slice(0, limit);
        const headers = ["sku","name","barcode","unit_label","quantity_mode","price_usd","cost_usd","is_active"];
        const lines = [...(includeHeader ? [headers] : []), ...pageRows.map(row => [row.sku,row.name,row.barcode ?? "",row.unit,row.quantity_mode,row.price_usd,row.cost_usd,row.is_active ? "true" : "false"])]
          .map(line => line.map(value => formatSafeCsvCell(String(value))).join(","));
        const last = pageRows[pageRows.length - 1];
        const nextCursor = hasMore && last ? encodeCatalogExportCursor({ sku: last.sku, id: last.id }) : null;
        return { kind: "ok" as const, csv: (includeHeader ? "\uFEFF" : "") + (lines.length ? lines.join("\r\n") + "\r\n" : ""), nextCursor, rowCount: pageRows.length };
      }));
      if (result.kind === "unauthenticated") return c.json({ error: "UNAUTHENTICATED", message: "Inicia sesión para continuar." }, 401);
      if (result.kind === "forbidden") return c.json({ error: "FORBIDDEN", message: "No tienes permiso para exportar el catálogo." }, 403);
      c.header("X-Row-Count", String(result.rowCount));
      if (result.nextCursor) c.header("X-Next-Cursor", result.nextCursor);
      return c.body(result.csv, 200, { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="catalogo-productos.csv"' });
    } catch {
      return c.json({ error: "CATALOG_EXPORT_FAILED", message: "No se pudo exportar el catálogo." }, 500);
    }
  });

}
