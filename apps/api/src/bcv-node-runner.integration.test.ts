import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Client } from "pg";
import type { DatabaseClient, DatabaseClientFactory } from "./database";
import { runBcvNodeSync, shouldSkipBcvNodeSync } from "./bcv-node-runner";

const processEnv = (globalThis as typeof globalThis & {
  process?: { env?: Record<string, string | undefined> };
}).process?.env;
const producerUrl = processEnv?.DATABASE_URL_BCV_SYNC ?? processEnv?.BCV_DATABASE_URL;
const adminUrl = processEnv?.DATABASE_URL_ADMIN;
const runtimeUrl = processEnv?.DATABASE_URL_RUNTIME ?? processEnv?.RUNTIME_DATABASE_URL;
const isCi = Boolean(processEnv?.CI);
const disposable = (() => {
  if (!producerUrl || !adminUrl || !runtimeUrl) return false;
  try {
    const urls = [producerUrl, adminUrl, runtimeUrl].map((value) => new URL(value));
    return urls.every((url) =>
      (url.hostname === "localhost" || url.hostname === "127.0.0.1") &&
      url.pathname === "/microapp_test") &&
      urls[0]!.username === "microapp_bcv_sync" &&
      urls[2]!.username === "microapp_runtime";
  } catch {
    return false;
  }
})();
if (isCi && !disposable) {
  throw new Error("BCV Node runner integration requires disposable localhost PostgreSQL 18 and dedicated producer/runtime roles.");
}

const pgFactory: DatabaseClientFactory = (url) =>
  new Client({ connectionString: url }) as unknown as DatabaseClient;

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function isoWeekday(isoDate: string): number {
  const weekday = new Date(`${isoDate}T00:00:00.000Z`).getUTCDay();
  return weekday === 0 ? 7 : weekday;
}

function formatDateLabel(isoDate: string): string {
  return new Intl.DateTimeFormat("es-VE", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
    timeZone: "America/Caracas",
  }).format(new Date(`${isoDate}T16:00:00.000Z`));
}

describe.skipIf(!disposable)("BCV Node runner PostgreSQL 18 least-privilege preflight", () => {
  let admin: Client;
  const source = "BCV_OFFICIAL_HTML_V1";

  async function clearBcvFixtures(): Promise<void> {
    await admin.query("ALTER TABLE public.bcv_sync_success_observations DISABLE TRIGGER ALL");
    try {
      await admin.query("DELETE FROM public.bcv_sync_success_observations");
    } finally {
      await admin.query("ALTER TABLE public.bcv_sync_success_observations ENABLE TRIGGER ALL");
      await admin.query("ALTER TABLE public.bcv_sync_success_observations ENABLE ALWAYS TRIGGER bcv_sync_success_observations_10_append_only_rows");
      await admin.query("ALTER TABLE public.bcv_sync_success_observations ENABLE ALWAYS TRIGGER bcv_sync_success_observations_20_append_only_truncate");
    }
    await admin.query("DELETE FROM public.exchange_rates WHERE source = $1", [source]);
    // Reset the operational watermark between scenarios; deleting rate rows
    // alone would leave a later test vulnerable to a prior future-date sync.
    await admin.query(
      `UPDATE public.bcv_sync_state
          SET attempt_id = NULL, last_attempt_at = NULL, last_success_at = NULL,
              last_outcome = NULL, last_error_code = NULL, last_effective_date = NULL,
              updated_at = now()
        WHERE singleton = true`,
    );
  }

  beforeAll(async () => {
    if (!adminUrl) throw new Error("Disposable admin URL is missing.");
    admin = new Client({ connectionString: adminUrl });
    await admin.connect();
  });

  afterAll(async () => {
    try {
      await clearBcvFixtures();
      await admin.query(
        `UPDATE public.bcv_sync_state
            SET attempt_id = NULL, last_attempt_at = NULL, last_success_at = NULL,
                last_outcome = NULL, last_error_code = NULL, last_effective_date = NULL,
                updated_at = now()
          WHERE singleton = true`,
      );
    } finally {
      await admin.end();
    }
  });

  it("skips after today's successful state and valid rate without mutating bcv_sync_state", async () => {
    const weekdayMorningUtc = new Date("2026-11-20T15:00:00.000Z");
    const today = "2026-11-20";
    await clearBcvFixtures();
    await admin.query(
      `INSERT INTO public.exchange_rates
         (base_currency, quote_currency, rate, source, effective_date, fetched_at, validation_status)
       VALUES ('USD','VES',895.1,$1,$2::date,now(),'valid')`,
      [source, today],
    );
    await admin.query(
      `UPDATE public.bcv_sync_state
          SET attempt_id = gen_random_uuid(), last_attempt_at = now() - interval '1 hour',
              last_success_at = now() - interval '1 hour', last_outcome = 'unchanged',
              last_error_code = NULL, last_effective_date = $1::date, updated_at = now()
        WHERE singleton = true`,
      [today],
    );
    const before = await admin.query(
      `SELECT attempt_id::text, last_attempt_at::text, last_success_at::text,
              last_outcome, last_error_code, last_effective_date::text, updated_at::text
         FROM public.bcv_sync_state WHERE singleton = true`,
    );

    const result = await runBcvNodeSync(producerUrl, false, pgFactory, weekdayMorningUtc);
    expect(result).toMatchObject({ status: "skipped", outcome: "unchanged" });
    const after = await admin.query(
      `SELECT attempt_id::text, last_attempt_at::text, last_success_at::text,
              last_outcome, last_error_code, last_effective_date::text, updated_at::text
         FROM public.bcv_sync_state WHERE singleton = true`,
    );
    expect(after.rows).toEqual(before.rows);
  });

  it("retries at the weekday evening window until a future valid rate is captured, then skips without mutating producer state", async () => {
    const evening = new Date("2026-11-20T22:23:00.000Z");
    const today = "2026-11-20";
    const monday = "2026-11-23";
    await clearBcvFixtures();
    await admin.query("INSERT INTO public.exchange_rates (base_currency, quote_currency, rate, source, effective_date, fetched_at, validation_status) VALUES ('USD','VES',895.1,$1,$2::date,now(),'valid')", [source, today]);
    await admin.query("UPDATE public.bcv_sync_state SET attempt_id = gen_random_uuid(), last_attempt_at = now() - interval '1 hour', last_success_at = now() - interval '1 hour', last_outcome = 'unchanged', last_error_code = NULL, last_effective_date = $1::date, updated_at = now() WHERE singleton = true", [today]);
    await expect(shouldSkipBcvNodeSync(producerUrl!, false, evening, pgFactory)).resolves.toBe(false);
    await admin.query("INSERT INTO public.exchange_rates (base_currency, quote_currency, rate, source, effective_date, fetched_at, validation_status) VALUES ('USD','VES',895.2,$1,$2::date,now(),'valid')", [source, monday]);
    await admin.query("UPDATE public.bcv_sync_state SET last_success_at = clock_timestamp(), last_outcome = 'unchanged', last_error_code = NULL, last_effective_date = $1::date WHERE singleton = true", [monday]);
    const before = await admin.query("SELECT attempt_id::text, last_attempt_at::text, last_success_at::text, last_outcome, last_error_code, last_effective_date::text, updated_at::text FROM public.bcv_sync_state WHERE singleton = true");
    const result = await runBcvNodeSync(producerUrl, false, pgFactory, evening);
    expect(result).toMatchObject({ status: "skipped", outcome: "unchanged", operationDate: "2026-11-21", effectiveDate: monday, priority: "weekend_prepublished" });
    const after = await admin.query("SELECT attempt_id::text, last_attempt_at::text, last_success_at::text, last_outcome, last_error_code, last_effective_date::text, updated_at::text FROM public.bcv_sync_state WHERE singleton = true");
    expect(after.rows).toEqual(before.rows);
  });
  it("does not skip a valid rate when its append-only success observation is absent", async () => {
    const todayResult = await admin.query<{ today: string }>(
      "SELECT (now() AT TIME ZONE 'America/Caracas')::date::text AS today",
    );
    const today = todayResult.rows[0]!.today;
    await clearBcvFixtures();
    await admin.query(
      `INSERT INTO public.exchange_rates
         (base_currency, quote_currency, rate, source, effective_date, fetched_at, validation_status)
       VALUES ('USD','VES',895.1,$1,$2::date,now(),'valid')`,
      [source, today],
    );
    await admin.query(
      `UPDATE public.bcv_sync_state
          SET attempt_id = gen_random_uuid(), last_attempt_at = now(),
              last_success_at = now(), last_outcome = 'inserted',
              last_error_code = NULL, last_effective_date = $1::date, updated_at = now()
        WHERE singleton = true`,
      [today],
    );
    await admin.query("ALTER TABLE public.bcv_sync_success_observations DISABLE TRIGGER ALL");
    try {
      await admin.query("DELETE FROM public.bcv_sync_success_observations");
    } finally {
      await admin.query("ALTER TABLE public.bcv_sync_success_observations ENABLE TRIGGER ALL");
      await admin.query("ALTER TABLE public.bcv_sync_success_observations ENABLE ALWAYS TRIGGER bcv_sync_success_observations_10_append_only_rows");
      await admin.query("ALTER TABLE public.bcv_sync_success_observations ENABLE ALWAYS TRIGGER bcv_sync_success_observations_20_append_only_truncate");
    }

    await expect(shouldSkipBcvNodeSync(producerUrl!, false, new Date(), pgFactory)).resolves.toBe(false);
  });

  it("fails the workflow and marks the attempt failed when BCV returns only an older effective date", async () => {
    const todayResult = await admin.query<{ today: string }>(
      "SELECT (now() AT TIME ZONE 'America/Caracas')::date::text AS today",
    );
    const today = todayResult.rows[0]!.today;
    const yesterday = new Date(Date.parse(`${today}T00:00:00.000Z`) - 86_400_000).toISOString().slice(0, 10);
    const dateLabel = formatDateLabel(yesterday);
    await clearBcvFixtures();
    await admin.query(
      `UPDATE public.bcv_sync_state
          SET attempt_id = gen_random_uuid(), last_attempt_at = now(),
              last_success_at = NULL, last_outcome = 'failed',
              last_error_code = 'BCV_SOURCE_HTTP_ERROR',
              last_effective_date = NULL, updated_at = now()
        WHERE singleton = true`,
    );
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      `<html><body><div id="dolar"><div class="col-sm-6"><span>USD</span></div><div class="col-sm-6"><strong>895,10000000</strong></div></div><p>Fecha Valor: ${dateLabel}</p></body></html>`,
      { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
    )));
    try {
      const injectedNow = new Date();
      await expect(runBcvNodeSync(producerUrl, false, pgFactory, injectedNow))
        .rejects.toThrow("BCV_RATE_NOT_APPLICABLE_AFTER_SYNC");
      const state = await admin.query<{ last_outcome: string; last_error_code: string | null }>(
        "SELECT last_outcome, last_error_code FROM public.bcv_sync_state WHERE singleton = true",
      );
      expect(state.rows[0]).toEqual({
        last_outcome: "failed",
        last_error_code: "BCV_RATE_NOT_APPLICABLE_AFTER_SYNC",
      });
    } finally {
      vi.unstubAllGlobals();
      await clearBcvFixtures();
    }
  });

  it("recovers a failed state by confirming the current official rate", async () => {
    const dateResult = await admin.query<{ today: string }>(
      "SELECT (now() AT TIME ZONE 'America/Caracas')::date::text AS today",
    );
    const today = dateResult.rows[0]!.today;
    const dateLabel = new Intl.DateTimeFormat("es-VE", {
      weekday: "long", day: "2-digit", month: "long", year: "numeric",
      timeZone: "America/Caracas",
    }).format(new Date(`${today}T16:00:00.000Z`));
    await clearBcvFixtures();
    await admin.query(
      `INSERT INTO public.exchange_rates
         (base_currency, quote_currency, rate, source, effective_date, fetched_at, validation_status)
       VALUES ('USD','VES',895.1,$1,$2::date,now(),'valid')`,
      [source, today],
    );
    await admin.query(
      `UPDATE public.bcv_sync_state
          SET attempt_id = gen_random_uuid(), last_attempt_at = now() - interval '1 hour',
              last_success_at = now() - interval '1 hour', last_outcome = 'failed',
              last_error_code = 'BCV_SOURCE_TLS_OR_NETWORK_ERROR',
              last_effective_date = $1::date, updated_at = now()
        WHERE singleton = true`,
      [today],
    );
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      `<html><body><div id="dolar"><div class="col-sm-6"><span>USD</span></div><div class="col-sm-6"><strong>895,10000000</strong></div></div><p>Fecha Valor: ${dateLabel}</p></body></html>`,
      { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
    )));
    try {
      const result = await runBcvNodeSync(producerUrl, false, pgFactory);
      expect(result).toMatchObject({ status: "synced", outcome: "unchanged" });
      const state = await admin.query<{ last_outcome: string; last_error_code: string | null }>(
        "SELECT last_outcome, last_error_code FROM public.bcv_sync_state WHERE singleton = true",
      );
      expect(state.rows[0]).toEqual({ last_outcome: "unchanged", last_error_code: null });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("refreshes a prepublished next-business-day rate on the prior weekday and confirms current checkout", async () => {
    const todayResult = await admin.query<{ today: string }>(
      "SELECT (now() AT TIME ZONE 'America/Caracas')::date::text AS today",
    );
    const dbToday = todayResult.rows[0]!.today;
    let opDate = addDays(dbToday, -1);
    while (isoWeekday(opDate) !== 3) opDate = addDays(opDate, -1);
    const effectiveDate = addDays(opDate, 5);
    const dateLabel = formatDateLabel(effectiveDate);
    const injectedNow = new Date(`${opDate}T22:23:00.000Z`);
    await clearBcvFixtures();
    await admin.query(
      `INSERT INTO public.exchange_rates
         (base_currency, quote_currency, rate, source, effective_date, fetched_at, validation_status)
       VALUES ('USD','VES',895.3,$1,$2::date,now(),'valid')`,
      [source, effectiveDate],
    );
    await admin.query(
      `UPDATE public.bcv_sync_state
          SET attempt_id = gen_random_uuid(), last_attempt_at = '${opDate}T22:00:00Z',
              last_success_at = '${opDate}T22:00:00Z', last_outcome = 'unchanged',
              last_error_code = NULL, last_effective_date = $1::date, updated_at = now()
        WHERE singleton = true`,
      [effectiveDate],
    );
    const before = await admin.query(
      "SELECT * FROM public.get_bcv_applicable_rate_for_sync($1::timestamptz)",
      [injectedNow.toISOString()],
    );
    expect(before.rows).toHaveLength(0);

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      `<html><body><div id="dolar"><div class="col-sm-6"><span>USD</span></div><div class="col-sm-6"><strong>895,30000000</strong></div></div><p>Fecha Valor: ${dateLabel}</p></body></html>`,
      { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
    )));
    let failPostconditionOnce = true;
    const flakyPostconditionFactory: DatabaseClientFactory = (url) => {
      const client = pgFactory(url);
      return {
        connect: () => client.connect(),
        end: () => client.end(),
        query: async <Row = unknown>(statement: string, values?: unknown[]) => {
          if (failPostconditionOnce && statement.includes("public.get_bcv_current_applicable_rate_for_sync")) {
            failPostconditionOnce = false;
            throw Object.assign(new Error("transient postcondition socket failure"), { code: "ECONNRESET" });
          }
          return client.query<Row>(statement, values);
        },
      };
    };
    try {
      const result = await runBcvNodeSync(producerUrl, false, flakyPostconditionFactory, injectedNow, async () => undefined);
      expect(vi.mocked(fetch)).toHaveBeenCalledTimes(1);
      expect(result).toMatchObject({
        status: "synced",
        outcome: "unchanged",
        operationDate: opDate,
        effectiveDate,
        syncedEffectiveDate: effectiveDate,
        priority: "weekday_same_day_sync",
      });
      const checkout = await admin.query(
        "SELECT * FROM public.select_bcv_rate_for_operation($1::date)",
        [opDate],
      );
      expect(checkout.rows).toHaveLength(1);
      expect(new Date(checkout.rows[0].effective_date).toISOString().slice(0, 10)).toBe(effectiveDate);
      expect(checkout.rows[0].priority).toBe("weekday_same_day_sync");
    } finally {
      vi.unstubAllGlobals();
      await clearBcvFixtures();
    }
  });

  it("rejects an older cached BCV page without regressing today's confirmed state", async () => {
    const todayResult = await admin.query<{ today: string }>(
      "SELECT (now() AT TIME ZONE 'America/Caracas')::date::text AS today",
    );
    const today = todayResult.rows[0]!.today;
    const yesterday = addDays(today, -1);
    const injectedNow = new Date(`${today}T22:23:00.000Z`);
    const dateLabel = formatDateLabel(yesterday);
    await clearBcvFixtures();
    await admin.query(
      `INSERT INTO public.exchange_rates
         (base_currency, quote_currency, rate, source, effective_date, fetched_at, validation_status)
       VALUES ('USD','VES',895.0,$1,$2::date,now(),'valid'),
              ('USD','VES',896.0,$1,$3::date,now(),'valid')`,
      [source, yesterday, today],
    );
    await admin.query(
      `UPDATE public.bcv_sync_state
          SET attempt_id = gen_random_uuid(), last_attempt_at = now() - interval '1 hour',
              last_success_at = now() - interval '1 hour', last_outcome = 'unchanged',
              last_error_code = NULL, last_effective_date = $1::date, updated_at = now()
        WHERE singleton = true`,
      [today],
    );
    const observationsBefore = await admin.query<{ count: string }>(
      "SELECT count(*)::text AS count FROM public.bcv_sync_success_observations",
    );
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      `<html><body><div id="dolar"><div class="col-sm-6"><span>USD</span></div><div class="col-sm-6"><strong>895,00000000</strong></div></div><p>Fecha Valor: ${dateLabel}</p></body></html>`,
      { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
    )));
    try {
      await expect(runBcvNodeSync(producerUrl, true, pgFactory, injectedNow, async () => undefined))
        .rejects.toThrow("BCV_SOURCE_EFFECTIVE_DATE_REGRESSION");
      expect(vi.mocked(fetch)).toHaveBeenCalledTimes(1);
      const state = await admin.query<{ last_outcome: string; last_error_code: string; last_effective_date: string }>(
        `SELECT last_outcome, last_error_code, last_effective_date::text
           FROM public.bcv_sync_state WHERE singleton = true`,
      );
      expect(state.rows[0]).toEqual({
        last_outcome: "failed",
        last_error_code: "BCV_SOURCE_EFFECTIVE_DATE_REGRESSION",
        last_effective_date: today,
      });
      const observationsAfter = await admin.query<{ count: string }>(
        "SELECT count(*)::text AS count FROM public.bcv_sync_success_observations",
      );
      expect(observationsAfter.rows[0]?.count).toBe(observationsBefore.rows[0]?.count);
      const checkout = await admin.query(
        "SELECT * FROM public.select_bcv_rate_for_operation($1::date)",
        [today],
      );
      expect(checkout.rows).toHaveLength(1);
      expect(new Date(checkout.rows[0].effective_date).toISOString().slice(0, 10)).toBe(today);
    } finally {
      vi.unstubAllGlobals();
      await clearBcvFixtures();
    }
  });

  it("reconciles a committed transaction after a lost COMMIT response without refetching BCV", async () => {
    const todayResult = await admin.query<{ today: string }>(
      "SELECT (now() AT TIME ZONE 'America/Caracas')::date::text AS today",
    );
    const today = todayResult.rows[0]!.today;
    const injectedNow = new Date(`${today}T15:17:00.000Z`);
    const dateLabel = formatDateLabel(today);
    await clearBcvFixtures();
    let loseCommitResponse = true;
    const ambiguousCommitFactory: DatabaseClientFactory = (url) => {
      const client = pgFactory(url);
      return {
        connect: () => client.connect(),
        end: () => client.end(),
        query: async <Row = unknown>(statement: string, values?: unknown[]) => {
          const result = await client.query<Row>(statement, values);
          if (loseCommitResponse && /^COMMIT$/i.test(statement.trim())) {
            loseCommitResponse = false;
            throw Object.assign(new Error("simulated lost COMMIT response"), { code: "ECONNRESET" });
          }
          return result;
        },
      };
    };
    const fetchMock = vi.fn().mockImplementation(() => new Response(
      `<html><body><div id="dolar"><div class="col-sm-6"><span>USD</span></div><div class="col-sm-6"><strong>896,10000000</strong></div></div><p>Fecha Valor: ${dateLabel}</p></body></html>`,
      { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
    ));
    vi.stubGlobal("fetch", fetchMock);
    try {
      const result = await runBcvNodeSync(producerUrl, true, ambiguousCommitFactory, injectedNow, async () => undefined);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(result).toMatchObject({
        status: "synced",
        outcome: "inserted",
        operationDate: today,
        effectiveDate: today,
        syncedEffectiveDate: today,
        priority: "today_exact",
      });
      const state = await admin.query<{ last_outcome: string; last_effective_date: string }>(
        `SELECT last_outcome, last_effective_date::text
           FROM public.bcv_sync_state WHERE singleton = true`,
      );
      expect(state.rows[0]).toEqual({ last_outcome: "inserted", last_effective_date: today });
    } finally {
      vi.unstubAllGlobals();
      await clearBcvFixtures();
    }
  });

  it("rejects the runtime principal before reading producer-only state", async () => {
    await expect(runBcvNodeSync(runtimeUrl, false, pgFactory))
      .rejects.toThrow("BCV_SYNC_DATABASE_ROLE_INVALID");
  });
});
