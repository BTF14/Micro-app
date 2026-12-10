import { Client } from "@neondatabase/serverless";
import {
  withDatabaseClient,
  type DatabaseClient,
  type DatabaseClientFactory,
} from "./database";
import { BCV_SOURCE_ID, safeBcvSyncErrorCode, syncBcvOfficialRate } from "./exchange-rates";

type IdentityRow = { current_user: string; session_user: string };
type StateRow = { singleton: boolean; last_outcome: string | null };
type RateRow = { id: string; validation_status: "valid" | "stale" };

export const BCV_SYNC_MAX_ATTEMPTS = 3;
export const BCV_SYNC_CONNECTION_TIMEOUT_MS = 10_000;
export const BCV_SYNC_STATEMENT_TIMEOUT_MS = 15_000;
export const BCV_SYNC_QUERY_TIMEOUT_MS = 20_000;
const BCV_SYNC_RETRY_BACKOFF_MS = [150, 350] as const;

export function isRetryableBcvSyncFailure(error: unknown): boolean {
  const code = safeBcvSyncErrorCode(error);
  return code === "BCV_SOURCE_TIMEOUT" ||
    code === "BCV_SOURCE_TLS_OR_NETWORK_ERROR" ||
    code === "BCV_SOURCE_HTTP_5XX" ||
    code === "BCV_SYNC_DATABASE_TIMEOUT" ||
    code === "BCV_SYNC_DATABASE_CONNECTION_FAILED" ||
    code === "BCV_SYNC_DATABASE_TRANSIENT";
}

export async function runWithBcvSyncRetries<T>(
  operation: () => Promise<T>,
  wait: (milliseconds: number) => Promise<void> = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
): Promise<T> {
  for (let attempt = 1; attempt <= BCV_SYNC_MAX_ATTEMPTS; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= BCV_SYNC_MAX_ATTEMPTS || !isRetryableBcvSyncFailure(error)) {
        throw new Error(safeBcvSyncErrorCode(error));
      }
      await wait(BCV_SYNC_RETRY_BACKOFF_MS[attempt - 1]!);
    }
  }
  throw new Error("BCV_SYNC_UNKNOWN");
}

export type BcvNodeSyncResult =
  | { status: "skipped"; outcome: "inserted" | "unchanged" }
  | { status: "synced"; outcome: "inserted" | "unchanged" | "older" | "superseded" };

export function caracasHour(now = new Date()): number {
  const hour = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Caracas",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now).find((part) => part.type === "hour")?.value;
  return Number(hour ?? "0");
}

export function isCaracasWeekend(now = new Date()): boolean {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Caracas",
    weekday: "short",
  }).format(now);
  return weekday === "Sat" || weekday === "Sun";
}

export function caracasCalendarDate(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Caracas",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (name: string) => parts.find((entry) => entry.type === name)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** Verify the effective PostgreSQL identity on every connection before any application query. */
export function createVerifiedBcvDatabaseClientFactory(
  createClient?: DatabaseClientFactory,
): DatabaseClientFactory {
  const underlying: DatabaseClientFactory = createClient ?? ((databaseUrl) =>
    new Client({
      connectionString: databaseUrl,
      connectionTimeoutMillis: BCV_SYNC_CONNECTION_TIMEOUT_MS,
      statement_timeout: BCV_SYNC_STATEMENT_TIMEOUT_MS,
      query_timeout: BCV_SYNC_QUERY_TIMEOUT_MS,
    }) as unknown as DatabaseClient);
  return (databaseUrl) => {
    const client = underlying(databaseUrl);
    return {
      async connect() {
        await client.connect();
        const identity = await client.query<IdentityRow>(
          "SELECT current_user, session_user",
        );
        if (
          identity.rows.length !== 1 ||
          identity.rows[0]?.current_user !== "microapp_bcv_sync" ||
          identity.rows[0]?.session_user !== "microapp_bcv_sync"
        ) {
          throw new Error("BCV_SYNC_DATABASE_ROLE_INVALID");
        }
      },
      query<Row = unknown>(statement: string, values?: unknown[]) {
        return client.query<Row>(statement, values);
      },
      end() {
        return client.end();
      },
    };
  };
}

/** Read only the columns explicitly granted to microapp_bcv_sync by migration 0022. */
export async function shouldSkipBcvNodeSync(
  databaseUrl: string,
  forceSync = false,
  now = new Date(),
  createClient: DatabaseClientFactory = createVerifiedBcvDatabaseClientFactory(),
): Promise<boolean> {
  if (forceSync) return false;
  const today = caracasCalendarDate(now);
  const useFutureRate = isCaracasWeekend(now) || caracasHour(now) >= 16;
  return withDatabaseClient(databaseUrl, async (client) => {
    const state = await client.query<StateRow>(
      "SELECT singleton, last_outcome FROM public.bcv_sync_state WHERE singleton = true",
    );
    const outcome = state.rows[0]?.last_outcome;
    if (outcome !== "inserted" && outcome !== "unchanged") return false;

    const rate = useFutureRate
      ? await client.query<RateRow>(
          `SELECT id, validation_status
             FROM public.exchange_rates
            WHERE source = $1
              AND effective_date > $2::date
              AND effective_date <= ($2::date + 5)
            LIMIT 1`,
          [BCV_SOURCE_ID, today],
        )
      : await client.query<RateRow>(
          `SELECT id, validation_status
             FROM public.exchange_rates
            WHERE source = $1 AND effective_date = $2::date
            LIMIT 1`,
          [BCV_SOURCE_ID, today],
        );
    return rate.rows.some((row) => row.validation_status === "valid");
  }, createClient);
}

/**
 * Production defaults to Neon Client + Node 24 WebSocket. CI injects pg through
 * the same factory contract. Identity verification wraps either transport.
 */
export async function runBcvNodeSync(
  databaseUrl: string | undefined,
  forceSync = false,
  createClient?: DatabaseClientFactory,
  now = new Date(),
  wait: (milliseconds: number) => Promise<void> = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
): Promise<BcvNodeSyncResult> {
  if (!databaseUrl) throw new Error("BCV_SYNC_DATABASE_URL_MISSING");
  const verifiedFactory = createVerifiedBcvDatabaseClientFactory(createClient);
  return runWithBcvSyncRetries(async () => {
    const shouldSkip = await shouldSkipBcvNodeSync(databaseUrl, forceSync, now, verifiedFactory);
    if (shouldSkip) {
      const state = await withDatabaseClient(databaseUrl, async (client) =>
        client.query<StateRow>(
          "SELECT singleton, last_outcome FROM public.bcv_sync_state WHERE singleton = true",
        ), verifiedFactory);
      const outcome = state.rows[0]?.last_outcome;
      if (outcome === "inserted" || outcome === "unchanged") {
        return { status: "skipped", outcome } as const;
      }
    }
    return {
      status: "synced",
      outcome: await syncBcvOfficialRate(databaseUrl, verifiedFactory),
    } as const;
  }, wait);
}
