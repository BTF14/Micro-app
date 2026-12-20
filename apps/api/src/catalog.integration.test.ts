import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Client } from "pg";
import { buildCatalogQuery } from "./catalog";

// Exercise the real PostgreSQL protocol against the disposable CI database.
vi.mock("@neondatabase/serverless", async () => {
  const postgres = await import("pg");
  return {
    Client: class extends postgres.Client {
      constructor(connectionString: string) {
        super({ connectionString });
      }
    },
  };
});

const app = (await import("./index")).default;
const databaseUrl = (globalThis as typeof globalThis & {
  process?: { env?: Record<string, string | undefined> };
}).process?.env?.DATABASE_URL;
const databaseUrlAdmin = (globalThis as typeof globalThis & {
  process?: { env?: Record<string, string | undefined> };
}).process?.env?.DATABASE_URL_ADMIN ?? databaseUrl;
const isCi = Boolean((globalThis as typeof globalThis & {
  process?: { env?: Record<string, string | undefined> };
}).process?.env?.CI);

if (isCi && !databaseUrl) {
  throw new Error("DATABASE_URL is required in CI; refusing to skip catalog PostgreSQL integration tests.");
}

type Role = "owner" | "admin" | "inventory" | "cashier";
type MemberFixture = { userId: string; token: string };

describe.skipIf(!databaseUrl)("catalog route against PostgreSQL", () => {
  let cleanupClient: Client | undefined;
  let organizationA = "";
  let organizationB = "";
  let inactiveOrganization = "";
  const organizationIds: string[] = [];
  const userIds: string[] = [];
  const members = {} as Record<Role, MemberFixture>;
  let inactiveMember: MemberFixture;
  let inactiveUser: MemberFixture;
  let expiredMember: MemberFixture;
  let revokedMember: MemberFixture;
  let inactiveOrganizationMember: MemberFixture;

  async function sha256Hex(value: string): Promise<string> {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  async function createOrganization(name: string, active: boolean): Promise<string> {
    const client = cleanupClient;
    if (!client) throw new Error("Integration database is not connected.");
    const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
    const result = await client.query<{ id: string }>(
      "INSERT INTO organizations (name, slug, is_active) VALUES ($1, $2, $3) RETURNING id",
      [name + " " + suffix, "catalog-" + suffix, active],
    );
    const id = result.rows[0]!.id;
    organizationIds.push(id);
    return id;
  }

  async function createMember(
    organizationId: string,
    role: Role,
    options: { membershipActive?: boolean; userActive?: boolean; expired?: boolean; revoked?: boolean } = {},
  ): Promise<MemberFixture> {
    const client = cleanupClient;
    if (!client) throw new Error("Integration database is not connected.");

    const suffix = crypto.randomUUID();
    const userResult = await client.query<{ id: string }>(
      "INSERT INTO app_users (email, display_name, is_active) VALUES ($1, $2, $3) RETURNING id",
      ["catalog-" + suffix + "@example.test", "Catalog Integration " + role, options.userActive ?? true],
    );
    const userId = userResult.rows[0]!.id;
    userIds.push(userId);

    await client.query(
      "INSERT INTO organization_members (organization_id, user_id, role, is_active) VALUES ($1, $2, $3, $4)",
      [organizationId, userId, role, options.membershipActive ?? true],
    );

    const token = "catalog-session-" + crypto.randomUUID();
    const tokenHash = await sha256Hex(token);
    await client.query(
      "INSERT INTO auth_sessions (user_id, token_hash, created_at, expires_at, revoked_at)" +
        " VALUES ($1, $2," +
        " CASE WHEN $3 THEN now() - interval '2 hours' ELSE now() - interval '1 minute' END," +
        " CASE WHEN $3 THEN now() - interval '1 hour' ELSE now() + interval '1 day' END," +
        " CASE WHEN $4 THEN now() ELSE NULL END)",
      [userId, tokenHash, options.expired ?? false, options.revoked ?? false],
    );

    return { userId, token };
  }

  async function requestCatalog(
    token: string,
    targetOrganizationId: string,
    query = "",
  ): Promise<Response> {
    return app.fetch(
      new Request("https://api.example/api/orgs/" + targetOrganizationId + "/catalog" + query, {
        headers: { Cookie: "microapp_session=" + token },
      }),
      { DATABASE_URL: databaseUrl },
    );
  }


  async function requestCatalogExport(token: string, targetOrganizationId: string, query = ""): Promise<Response> {
    return app.fetch(new Request("https://api.example/api/orgs/" + targetOrganizationId + "/catalog/export" + query, {
      headers: { Cookie: "microapp_session=" + token },
    }), { DATABASE_URL: databaseUrl });
  }

  beforeAll(async () => {
    cleanupClient = new Client({ connectionString: databaseUrlAdmin });
    await cleanupClient.connect();

    organizationA = await createOrganization("Catalog Tenant A", true);
    organizationB = await createOrganization("Catalog Tenant B", true);
    inactiveOrganization = await createOrganization("Catalog Inactive Tenant", false);

    for (const role of ["owner", "admin", "inventory", "cashier"] as const) {
      members[role] = await createMember(organizationA, role);
    }
    inactiveMember = await createMember(organizationA, "owner", { membershipActive: false });
    inactiveUser = await createMember(organizationA, "owner", { userActive: false });
    expiredMember = await createMember(organizationA, "owner", { expired: true });
    revokedMember = await createMember(organizationA, "owner", { revoked: true });
    inactiveOrganizationMember = await createMember(inactiveOrganization, "owner");

    await cleanupClient.query(
      "INSERT INTO products (id, organization_id, sku, name, description, unit, cost_usd, price_usd, stock_quantity, is_active)" +
        " VALUES" +
        " ('10000000-0000-4000-8000-000000000001', $1, 'A-001', 'Tenant A Product One', 'Synthetic item one', 'unidad', 5.2500, 12.5000, 987, true)," +
        " ('10000000-0000-4000-8000-000000000002', $1, 'A-002', 'Tenant A Product Two', NULL, 'unidad', 6.0000, 15.0000, 654, false)," +
        " ('20000000-0000-4000-8000-000000000001', $2, 'B-001', 'Tenant B Secret Product', NULL, 'unidad', 90.0000, 190.0000, 321, true)",
      [organizationA, organizationB],
    );
  });

  afterAll(async () => {
    if (!cleanupClient) return;
    if (userIds.length > 0) {
      await cleanupClient.query("DELETE FROM auth_sessions WHERE user_id = ANY($1::uuid[])", [userIds]);
    }
    if (organizationIds.length > 0) {
      await cleanupClient.query("DELETE FROM products WHERE organization_id = ANY($1::uuid[])", [organizationIds]);
      await cleanupClient.query("DELETE FROM organization_members WHERE organization_id = ANY($1::uuid[])", [organizationIds]);
      await cleanupClient.query("DELETE FROM organizations WHERE id = ANY($1::uuid[])", [organizationIds]);
    }
    if (userIds.length > 0) {
      await cleanupClient.query("DELETE FROM app_users WHERE id = ANY($1::uuid[])", [userIds]);
    }
    await cleanupClient.end();
  });

  it.each(["owner", "admin", "inventory"] as const)(
    "%s receives catalog, sale price and cost",
    async (role) => {
      const response = await requestCatalog(members[role].token, organizationA);
      expect(response.status).toBe(200);
      const body = await response.json() as {
        items: Array<Record<string, unknown>>;
        nextCursor: string | null;
      };
      expect(body.items).toHaveLength(2);
      expect(body.items[0]).toHaveProperty("price_usd");
      expect(body.items[0]).toHaveProperty("cost_usd");
      expect(body.items.some((item) => item.is_active === false)).toBe(true);
      expect(JSON.stringify(body)).not.toContain("stock_quantity");
      expect(JSON.stringify(body)).not.toContain("Tenant B Secret Product");
    },
  );

  it("Cashier receives sale prices but neither cost_usd nor stock fields", async () => {
    const response = await requestCatalog(members.cashier.token, organizationA);
    expect(response.status).toBe(200);
    const body = await response.json() as { items: Array<Record<string, unknown>> };
    expect(body.items).toHaveLength(2);
    expect(body.items[0]).toHaveProperty("price_usd");
    expect(body.items.some((item) => item.is_active === false)).toBe(true);
    expect(body.items[0]).not.toHaveProperty("cost_usd");
    expect(JSON.stringify(body)).not.toContain("cost_usd");
    expect(JSON.stringify(body)).not.toContain("stock_quantity");
  });

  it("does not allow an organization A member to read organization B by changing the URL ID", async () => {
    const response = await requestCatalog(members.owner.token, organizationB);
    expect(response.status).toBe(401);
    const body = await response.json() as Record<string, unknown>;
    expect(body).toMatchObject({ error: "UNAUTHENTICATED" });
    expect(JSON.stringify(body)).not.toContain("Tenant B Secret Product");
  });

  it("rejects invalid, expired and revoked sessions", async () => {
    const invalid = await requestCatalog("unknown-session-token", organizationA);
    const expired = await requestCatalog(expiredMember.token, organizationA);
    const revoked = await requestCatalog(revokedMember.token, organizationA);

    expect(invalid.status).toBe(401);
    expect(expired.status).toBe(401);
    expect(revoked.status).toBe(401);
  });

  it("rejects inactive users, inactive memberships and inactive organizations", async () => {
    const inactiveMembership = await requestCatalog(inactiveMember.token, organizationA);
    const inactiveUserResponse = await requestCatalog(inactiveUser.token, organizationA);
    const inactiveOrg = await requestCatalog(inactiveOrganizationMember.token, inactiveOrganization);

    expect(inactiveMembership.status).toBe(401);
    expect(inactiveUserResponse.status).toBe(401);
    expect(inactiveOrg.status).toBe(401);
  });

  it("paginates catalog rows by normalized name and id", async () => {
    const firstResponse = await requestCatalog(members.owner.token, organizationA, "?limit=1&sort=name");
    expect(firstResponse.status).toBe(200);
    const first = await firstResponse.json() as { items: Array<{ id: string; name: string }>; nextCursor: string | null };
    expect(first.items[0]?.name).toBe("Tenant A Product One");
    expect(first.nextCursor).not.toBe(first.items[0]?.id);
    expect(first.nextCursor).toMatch(/^[A-Za-z0-9_-]+$/);
    const secondResponse = await requestCatalog(members.owner.token, organizationA, "?limit=1&sort=name&cursor=" + first.nextCursor);
    expect(secondResponse.status).toBe(200);
    const second = await secondResponse.json() as { items: Array<{ id: string; name: string }>; nextCursor: string | null };
    expect(second.items[0]?.name).toBe("Tenant A Product Two");
    expect(second.items[0]?.id).not.toBe(first.items[0]?.id);
    expect(second.nextCursor).toBeNull();
  });

  it("keeps the catalog page boundary stable when an exact-match barcode changes", async () => {
    const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
    const boundary = await cleanupClient!.query<{ id: string }>(
      "INSERT INTO products (organization_id, sku, barcode, name, unit, cost_usd, price_usd, stock_quantity, is_active) VALUES ($1, $2, 'CURSOR-42', 'Zulu Boundary', 'unidad', 1.0000, 2.0000, 0, true) RETURNING id",
      [organizationA, "BOUNDARY-" + suffix],
    );
    const intermediate = await cleanupClient!.query<{ id: string }>(
      "INSERT INTO products (organization_id, sku, name, unit, cost_usd, price_usd, stock_quantity, is_active) VALUES ($1, $2, 'Alpha Intermediate', 'unidad', 1.0000, 2.0000, 0, true) RETURNING id",
      [organizationA, "PART-CURSOR-42-" + suffix],
    );

    const firstResponse = await requestCatalog(members.owner.token, organizationA, "?limit=1&sort=name&q=CURSOR-42");
    expect(firstResponse.status).toBe(200);
    const first = await firstResponse.json() as { items: Array<{ id: string; name: string }>; nextCursor: string | null };
    expect(first.items[0]?.name).toBe("Zulu Boundary");
    expect(first.nextCursor).not.toBeNull();

    await cleanupClient!.query("UPDATE products SET barcode = 'CHANGED-42' WHERE organization_id = $1 AND id = $2", [organizationA, boundary.rows[0]!.id]);

    const secondResponse = await requestCatalog(members.owner.token, organizationA, "?limit=1&sort=name&q=CURSOR-42&cursor=" + first.nextCursor);
    expect(secondResponse.status).toBe(200);
    const second = await secondResponse.json() as { items: Array<{ id: string; name: string }>; nextCursor: string | null };
    expect(second.items[0]?.name).toBe("Alpha Intermediate");
    await cleanupClient!.query("DELETE FROM products WHERE organization_id = $1 AND id = ANY($2::uuid[])", [organizationA, [boundary.rows[0]!.id, intermediate.rows[0]!.id]]);
  });

  it("paginates with a validated UUID cursor and does not return extra rows", async () => {
    const firstResponse = await requestCatalog(members.owner.token, organizationA, "?limit=1");
    expect(firstResponse.status).toBe(200);
    const first = await firstResponse.json() as {
      items: Array<{ id: string }>;
      nextCursor: string | null;
    };
    expect(first.items).toHaveLength(1);
    expect(first.nextCursor).toBe(first.items[0]!.id);

    const secondResponse = await requestCatalog(
      members.owner.token,
      organizationA,
      "?limit=1&cursor=" + first.nextCursor,
    );
    expect(secondResponse.status).toBe(200);
    const second = await secondResponse.json() as {
      items: Array<{ id: string }>;
      nextCursor: string | null;
    };
    expect(second.items).toHaveLength(1);
    expect(second.items[0]!.id).not.toBe(first.items[0]!.id);
    expect(second.nextCursor).toBeNull();
  });
  it("paginates recent catalog products with an opaque tenant-scoped timestamp cursor",async()=>{
    const firstResponse=await requestCatalog(members.owner.token,organizationA,"?limit=1&sort=recent");
    expect(firstResponse.status).toBe(200);
    const first=await firstResponse.json() as {items:Array<{id:string}>;nextCursor:string|null};
    expect(first.items).toHaveLength(1);expect(first.nextCursor).toMatch(/^[A-Za-z0-9_-]+$/);expect(first.nextCursor).not.toBe(first.items[0]!.id);
    const secondResponse=await requestCatalog(members.owner.token,organizationA,"?limit=1&sort=recent&cursor="+first.nextCursor);
    expect(secondResponse.status).toBe(200);
    const second=await secondResponse.json() as {items:Array<{id:string}>;nextCursor:string|null};
    expect(second.items).toHaveLength(1);expect(second.items[0]!.id).not.toBe(first.items[0]!.id);
  });


  it("exports CSV pages by SKU/id cursor, omits header on continuation, and preserves tenant isolation", async () => {
    await cleanupClient!.query("UPDATE products SET name=$1 WHERE id=$2", ["=1+1", "10000000-0000-4000-8000-000000000001"]);
    try {
      expect((await requestCatalogExport(members.cashier.token, organizationA, "?limit=1")).status).toBe(403);
      const first = await requestCatalogExport(members.owner.token, organizationA, "?limit=1");
      expect(first.status).toBe(200);
      expect(first.headers.get("Cache-Control")).toBe("private, no-store");
      expect(first.headers.get("X-Row-Count")).toBe("1");
      const cursor = first.headers.get("X-Next-Cursor");
      expect(cursor).toMatch(/^[A-Za-z0-9_-]+$/);
      const bytes = new Uint8Array(await first.arrayBuffer());
      expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
      const csv = new TextDecoder("utf-8").decode(bytes);
      expect(csv.split("\r\n")[0]).toBe("sku,name,barcode,unit_label,quantity_mode,price_usd,cost_usd,is_active");
      expect(csv).toContain("'=1+1");
      expect(csv).not.toContain("Tenant B Secret Product");
      const second = await requestCatalogExport(members.owner.token, organizationA, "?limit=1&cursor=" + cursor + "&include_header=false");
      expect(second.status).toBe(200);
      expect(second.headers.get("X-Row-Count")).toBe("1");
      expect(second.headers.get("X-Next-Cursor")).toBeNull();
      const secondCsv = await second.text();
      expect(secondCsv.startsWith("\uFEFF")).toBe(false);
      expect(secondCsv.startsWith("sku,name")).toBe(false);
      expect(secondCsv).toContain("A-002");
      expect((await requestCatalogExport(members.owner.token, organizationA, "?cursor=%%%")).status).toBe(400);
      expect((await requestCatalogExport(members.owner.token, organizationA, "?limit=1001")).status).toBe(400);
      expect((await requestCatalogExport(members.owner.token, organizationB)).status).toBe(401);
    } finally {
      await cleanupClient!.query("UPDATE products SET name=$1 WHERE id=$2", ["Tenant A Product One", "10000000-0000-4000-8000-000000000001"]);
    }
  });



  it("uses PostgreSQL 18 catalog indexes for large-tenant keyset pagination and exact lookups", async () => {
    const tenantSeed = await cleanupClient!.query<{ id: string }>(
      `INSERT INTO products
        (organization_id, sku, barcode, name, unit, cost_usd, price_usd, stock_quantity, is_active)
       SELECT $1,
         CASE WHEN n = 1 THEN 'MiXeD-SKU-Catalog' ELSE 'IDX-CATALOG-' || lpad(n::text, 5, '0') END,
         CASE WHEN n = 2 THEN 'CATALOG-BARCODE-EXACT' ELSE NULL END,
         'Index Catalog Product ' || lpad(n::text, 5, '0'),
         'unidad', 1.0000, 2.0000, 0, true
       FROM generate_series(1, 1100) AS g(n)
       RETURNING id`,
      [organizationA],
    );
    await cleanupClient!.query(
      `INSERT INTO products (organization_id, sku, name, unit, cost_usd, price_usd, stock_quantity, is_active)
       SELECT $1, 'FOREIGN-CATALOG-' || n, 'Foreign Catalog Product ' || n,
              'unidad', 1.0000, 2.0000, 0, true
         FROM generate_series(1, 8) AS g(n)`,
      [organizationB],
    );
    await cleanupClient!.query("ANALYZE public.products");
    const expectedIds = new Set([
      ...tenantSeed.rows.map((row) => row.id),
      "10000000-0000-4000-8000-000000000001",
      "10000000-0000-4000-8000-000000000002",
    ]);
    const collectAll = async (sort: "name" | "recent"): Promise<string[]> => {
      const ids: string[] = [];
      let cursor: string | null = null;
      for (let page = 0; page < 20; page += 1) {
        const query = "?limit=100&sort=" + sort + (cursor ? "&cursor=" + encodeURIComponent(cursor) : "");
        const response = await requestCatalog(members.owner.token, organizationA, query);
        expect(response.status, await response.clone().text()).toBe(200);
        const body = await response.json() as { items: Array<{ id: string }>; nextCursor: string | null };
        ids.push(...body.items.map((item) => item.id));
        cursor = body.nextCursor;
        if (cursor === null) return ids;
      }
      throw new Error("Catalog pagination did not terminate within 20 pages.");
    };
    for (const sort of ["name", "recent"] as const) {
      const ids = await collectAll(sort);
      expect(ids).toHaveLength(expectedIds.size);
      expect(new Set(ids).size).toBe(expectedIds.size);
      expect(new Set(ids)).toEqual(expectedIds);
    }
    const skuSearch = await requestCatalog(members.owner.token, organizationA, "?q=MiXeD-SKU-Catalog");
    expect(skuSearch.status).toBe(200);
    const skuBody = await skuSearch.json() as { items: Array<{ id: string; sku: string }> };
    expect(skuBody.items).toHaveLength(1);
    expect(skuBody.items[0]).toMatchObject({ id: tenantSeed.rows[0]!.id, sku: "MiXeD-SKU-Catalog" });
    const barcodeSearch = await requestCatalog(members.owner.token, organizationA, "?q=CATALOG-BARCODE-EXACT");
    expect(barcodeSearch.status).toBe(200);
    const barcodeBody = await barcodeSearch.json() as { items: Array<{ id: string; barcode: string }> };
    expect(barcodeBody.items).toHaveLength(1);
    expect(barcodeBody.items[0]).toMatchObject({ id: tenantSeed.rows[1]!.id, barcode: "CATALOG-BARCODE-EXACT" });

    const assertIndexPlan = async (statement: string, values: unknown[], indexName: string): Promise<void> => {
      const result = await cleanupClient!.query("EXPLAIN (FORMAT JSON) " + statement, values);
      const document = result.rows[0]?.["QUERY PLAN"] as Array<{ Plan: Record<string, unknown> }>;
      const nodes: Record<string, unknown>[] = [];
      const visit = (node: Record<string, unknown>): void => {
        nodes.push(node);
        const children = node["Plans"];
        if (Array.isArray(children)) for (const child of children) visit(child as Record<string, unknown>);
      };
      visit(document[0]!.Plan);
      expect(nodes.some((node) => node["Index Name"] === indexName), JSON.stringify(document)).toBe(true);
      expect(nodes.some((node) => node["Node Type"] === "Sort"), JSON.stringify(document)).toBe(false);
    };
    for (const sort of ["name", "recent"] as const) {
      const query = buildCatalogQuery("owner", organizationA, undefined, 100, undefined, sort);
      await assertIndexPlan(query.statement, query.values,
        sort === "name" ? "products_org_lower_name_id_idx" : "products_org_created_at_id_idx");
    }
    await assertIndexPlan(
      "SELECT p.id FROM public.products p WHERE p.organization_id=$1 AND lower(p.sku)=lower($2) LIMIT 1",
      [organizationA, "mixed-sku-catalog"], "products_org_lower_sku_idx");
    await assertIndexPlan(
      "SELECT p.id FROM public.products p WHERE p.organization_id=$1 AND lower(p.sku)=ANY($2::text[]) LIMIT 1",
      [organizationA, ["mixed-sku-catalog"]], "products_org_lower_sku_idx");
    await assertIndexPlan(
      "SELECT p.id FROM public.products p WHERE p.organization_id=$1 AND p.barcode=$2 LIMIT 1",
      [organizationA, "CATALOG-BARCODE-EXACT"], "products_organization_id_barcode_key");
  });

  it("paginates recent search results across rank, created_at and id without gaps or duplicates", async () => {
    const term = "RECENT-CURSOR-" + crypto.randomUUID().replace(/-/g, "").slice(0, 10);
    const seeded = await cleanupClient!.query<{ id: string }>(
      `INSERT INTO products
        (organization_id, sku, barcode, name, unit, cost_usd, price_usd, stock_quantity, is_active, created_at)
       VALUES
        ($1, $2, $3, 'Zulu exact barcode', 'unidad', 1.0000, 2.0000, 0, true, '2026-01-01T00:00:00Z'),
        ($1, $4, NULL, 'Zulu exact SKU', 'unidad', 1.0000, 2.0000, 0, true, '2026-01-01T00:00:00Z'),
        ($1, $5, NULL, 'Partial tie A ' || $6, 'unidad', 1.0000, 2.0000, 0, true, '2026-01-03T00:00:00Z'),
        ($1, $7, NULL, 'Partial tie B ' || $6, 'unidad', 1.0000, 2.0000, 0, true, '2026-01-03T00:00:00Z')
       RETURNING id`,
      [organizationA, "SKU-" + term, term, term, "PART-A-" + term, term, "PART-B-" + term],
    );
    const expectedIds = [
      seeded.rows[0]!.id,
      seeded.rows[1]!.id,
      ...[seeded.rows[2]!.id, seeded.rows[3]!.id].sort().reverse(),
    ];
    const actualIds: string[] = [];
    let cursor: string | null = null;
    for (let page = 0; page < 8; page += 1) {
      const query = "?limit=1&sort=recent&q=" + encodeURIComponent(term) +
        (cursor ? "&cursor=" + encodeURIComponent(cursor) : "");
      const response = await requestCatalog(members.owner.token, organizationA, query);
      expect(response.status, await response.clone().text()).toBe(200);
      const body = await response.json() as { items: Array<{ id: string }>; nextCursor: string | null };
      expect(body.items).toHaveLength(1);
      actualIds.push(body.items[0]!.id);
      cursor = body.nextCursor;
      if (cursor === null) break;
    }
    expect(actualIds).toEqual(expectedIds);
    expect(new Set(actualIds).size).toBe(expectedIds.length);
    expect(cursor).toBeNull();
  });

});
