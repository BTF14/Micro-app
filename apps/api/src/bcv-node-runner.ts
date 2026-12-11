import { Client } from "@neondatabase/serverless";
import {
  withDatabaseClient,
  type DatabaseClient,
  type DatabaseClientFactory,
} from "./database";
import { safeBcvSyncErrorCode, syncBcvOfficialRate } from "./exchange-rates";

type IdentityRow = { current_user: string; session_user: string };
type StateRow = { singleton: boolean; last_outcome: string | null };

export const BCV_SYNC_MAX_ATTEMPTS = 3;
export const BCV_SYNC_CONNECTION_TIMEOUT_MS = 10_000;
export const BCV_SYNC_STATEMENT_TIMEOUT_MS = 15_000;
export const BCV_SYNC_QUERY_TIMEOUT_MS = 20_000;
const BCV_SYNC_RETRY_BACKOFF_MS = [150, 350] as const;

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
  | { status: "skipped"; outcome: "inserted" | "unchanged"; operationDate: string; effectiveDate: string; priority: string }
  | { status: "pending"; outcome: "inserted" | "unchanged" | "older"; operationDate: string; effectiveDate: string; priority: "weekday_prepublication_pending" }
  | { status: "synced"; outcome: "inserted" | "unchanged" | "older" | "superseded" };

type ApplicableBcvRateRow = { operation_date: string; effective_date: string; priority: string };
type SkipCandidate = {
  outcome: "inserted" | "unchanged";
  operationDate: string;
  effectiveDate: string;
  priority: string;
};

/** Read the same durable, fail-closed applicability decision used by checkout. */
async function readApplicableBcvRate(
  client: DatabaseClient,
  now?: Date,
): Promise<ApplicableBcvRateRow | null> {
  const result = now
    ? await client.query<ApplicableBcvRateRow>(
      `SELECT operation_date::text AS operation_date,
              effective_date::text AS effective_date, priority
         FROM public.get_bcv_applicable_rate_for_sync($1::timestamptz)`,
      [now.toISOString()],
    )
    : await client.query<ApplicableBcvRateRow>(
      `SELECT operation_date::text AS operation_date,
              effective_date::text AS effective_date, priority
         FROM public.get_bcv_applicable_rate_for_sync()`,
    );
  return result.rows[0] ?? null;
}

async function findSkipCandidate(
  databaseUrl: string,
  forceSync = false,
  now?: Date,
  createClient: DatabaseClientFactory = createVerifiedBcvDatabaseClientFactory(),
): Promise<SkipCandidate | null> {
  if (forceSync) return null;
  return withDatabaseClient(databaseUrl, async (client) => {
    const state = await client.query<StateRow>(
      "SELECT singleton, last_outcome FROM public.bcv_sync_state WHERE singleton = true",
    );
    const outcome = state.rows[0]?.last_outcome;
    // A failed/running/older latest attempt must be retried even if an older
    // durable observation still allows checkout to continue.
    if (outcome !== "inserted" && outcome !== "unchanged") return null;

    // The helper uses PostgreSQL's Caracas clock in production (and an
    // injected timestamp only in deterministic tests), so runner clock skew
    // cannot disagree with the API's operation date.
    // It delegates to the same selector used by sale triggers and validates
    // the append-only success observation rather than trusting a valid row.
    const applicable = await readApplicableBcvRate(client, now);
    if (!applicable) return null;
    return {
      outcome,
      operationDate: applicable.operation_date,
      effectiveDate: applicable.effective_date,
      priority: applicable.priority,
    };
  }, createClient);
}

async function readPendingPrepublication(
  client: DatabaseClient,
  now?: Date,
): Promise<{ operation_date: string; effective_date: string } | null> {
  const result = now
    ? await client.query<{ operation_date: string; effective_date: string }>(
      `SELECT operation_date::text AS operation_date,
              effective_date::text AS effective_date
         FROM public.get_bcv_pending_prepublication_for_sync($1::timestamptz)`,
      [now.toISOString()],
    )
    : await client.query<{ operation_date: string; effective_date: string }>(
      `SELECT operation_date::text AS operation_date,
              effective_date::text AS effective_date
         FROM public.get_bcv_pending_prepublication_for_sync()`,
    );
  return result.rows[0] ?? null;
}

async function markCurrentBcvAttemptUnusable(
  databaseUrl: string,
  createClient: DatabaseClientFactory,
): Promise<void> {
  await withDatabaseClient(databaseUrl, async (client) => {
    const state = await client.query<{
      attempt_id: string | null;
      last_outcome: string | null;
    }>(
      `SELECT attempt_id::text AS attempt_id, last_outcome
         FROM public.bcv_sync_state
        WHERE singleton = true`,
    );
    const row = state.rows[0];
    if (!row?.attempt_id ||
        !["inserted", "unchanged", "older"].includes(row.last_outcome ?? "")) return;
    // Compare the attempt identity so a concurrent newer run
    // cannot be overwritten by this postcondition failure.
    await client.query(
      `UPDATE public.bcv_sync_state
          SET last_outcome = 'failed',
              last_error_code = 'BCV_RATE_NOT_APPLICABLE_AFTER_SYNC',
              updated_at = clock_timestamp()
        WHERE singleton = true
          AND attempt_id = $1::uuid
          AND last_outcome = $2`,
      [row.attempt_id, row.last_outcome],
    );
  }, createClient);
}

/** Public boolean preflight retained for callers/tests; false always means fetch. */
export async function shouldSkipBcvNodeSync(
  databaseUrl: string,
  forceSync = false,
  now?: Date,
  createClient: DatabaseClientFactory = createVerifiedBcvDatabaseClientFactory(),
): Promise<boolean> {
  return (await findSkipCandidate(databaseUrl, forceSync, now, createClient)) !== null;
}

/**
 * Production defaults to Neon Client + Node 24 WebSocket. CI injects pg through
 * the same factory contract. Identity verification wraps either transport.
 */
export async function runBcvNodeSync(
  databaseUrl: string | undefined,
  forceSync = false,
  createClient?: DatabaseClientFactory,
  now?: Date,
  wait: (milliseconds: number) => Promise<void> = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
): Promise<BcvNodeSyncResult> {
  if (!databaseUrl) throw new Error("BCV_SYNC_DATABASE_URL_MISSING");
  const verifiedFactory = createVerifiedBcvDatabaseClientFactory(createClient);

  // Retry each database/network phase independently. In particular, a
  // transient postcondition or state-write failure must never repeat the
  // already completed official BCV HTTP fetch and persistence transaction.
  const skipCandidate = await runWithBcvSyncRetries(
    () => findSkipCandidate(databaseUrl, forceSync, now, verifiedFactory),
    wait,
  );
  if (skipCandidate) return { status: "skipped", ...skipCandidate } as const;

  const outcome = await runWithBcvSyncRetries(
    () => syncBcvOfficialRate(databaseUrl, verifiedFactory),
    wait,
  );
  // A superseded attempt no longer owns the singleton state. Never let its
  // postcondition inspect or invalidate the newer attempt that replaced it.
  if (outcome === "superseded") return { status: "synced", outcome } as const;

  // A completed fetch is not operational success unless the authoritative
  // selector can now provide an applicable, durably confirmed rate. Retry
  // only this read if Neon has a transient failure; do not fetch BCV again.
  const applicable = await runWithBcvSyncRetries(
    () => withDatabaseClient(databaseUrl, (client) => readApplicableBcvRate(client, now), verifiedFactory),
    wait,
  );
  if (!applicable) {
    // A valid, durable future BCV publication can be recorded before a
    // weekday operation date begins. Keep it successful-but-pending; this
    // metadata never authorizes checkout. A later same-day sync observation
    // will satisfy the unchanged authoritative selector.
    const pending = await runWithBcvSyncRetries(
      () => withDatabaseClient(databaseUrl, (client) => readPendingPrepublication(client, now), verifiedFactory),
      wait,
    );
    if (pending && (outcome === "inserted" || outcome === "unchanged" || outcome === "older")) {
      return {
        status: "pending",
        outcome,
        operationDate: pending.operation_date,
        effectiveDate: pending.effective_date,
        priority: "weekday_prepublication_pending",
      } as const;
    }
    try {
      await runWithBcvSyncRetries(
        () => markCurrentBcvAttemptUnusable(databaseUrl, verifiedFactory),
        wait,
      );
    } catch (markError) {
      if (isRetryableBcvSyncFailure(markError)) {
        throw new Error(safeBcvSyncErrorCode(markError));
      }
    }
    throw new Error("BCV_RATE_NOT_APPLICABLE_AFTER_SYNC");
  }
  return { status: "synced", outcome } as const;
}
