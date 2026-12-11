import { describe, expect, it, vi } from "vitest";
import type { DatabaseClientFactory } from "./database";
import { isRetryableBcvSyncFailure, runBcvNodeSync, runWithBcvSyncRetries, shouldSkipBcvNodeSync } from "./bcv-node-runner";
import { safeBcvSyncErrorCode } from "./exchange-rates";

describe("BCV Node runner safety contract", () => {
  it("fails closed before opening a connection when the dedicated URL is missing", async () => {
    const createClient = vi.fn() as unknown as DatabaseClientFactory;
    await expect(runBcvNodeSync(undefined, false, createClient)).rejects.toThrow(
      "BCV_SYNC_DATABASE_URL_MISSING",
    );
    expect(createClient).not.toHaveBeenCalled();
  });

  it("force_sync bypasses the skip preflight without opening a database connection", async () => {
    const createClient = vi.fn() as unknown as DatabaseClientFactory;
    await expect(shouldSkipBcvNodeSync("postgres://unused", true, new Date(), createClient))
      .resolves.toBe(false);
    expect(createClient).not.toHaveBeenCalled();
  });

  it("classifies nested timeout causes without exposing raw messages", () => {
    const cause = Object.assign(new Error("private timeout detail"), {
      name: "TimeoutError",
      code: "UND_ERR_CONNECT_TIMEOUT",
    });
    const error = new Error("BCV_SOURCE_FETCH_FAILED", { cause });
    expect(safeBcvSyncErrorCode(error)).toBe("BCV_SOURCE_TIMEOUT");
    expect(safeBcvSyncErrorCode(error)).not.toContain("private");
  });

  it("classifies TLS and network causes through an allowlist", () => {
    const cause = Object.assign(new Error("private socket detail"), { code: "ECONNRESET" });
    expect(safeBcvSyncErrorCode(new Error("BCV_SOURCE_FETCH_FAILED", { cause })))
      .toBe("BCV_SOURCE_TLS_OR_NETWORK_ERROR");
    expect(safeBcvSyncErrorCode(new Error("private database detail"))).toBe("BCV_SYNC_UNKNOWN");
  });

  it("classifies transient database failures separately from BCV source failures", () => {
    const timeout = Object.assign(new Error("private database timeout"), {
      name: "TimeoutError",
      code: "ETIMEDOUT",
    });
    expect(safeBcvSyncErrorCode(timeout)).toBe("BCV_SYNC_DATABASE_TIMEOUT");
    expect(isRetryableBcvSyncFailure(timeout)).toBe(true);

    const statementTimeout = Object.assign(new Error("canceling statement due to statement timeout"), { code: "57014" });
    expect(safeBcvSyncErrorCode(statementTimeout)).toBe("BCV_SYNC_DATABASE_TIMEOUT");
    expect(isRetryableBcvSyncFailure(statementTimeout)).toBe(true);

    const socket = Object.assign(new Error("private database socket"), { code: "ECONNRESET" });
    const connectionError = new Error("DATABASE_QUERY_FAILED", { cause: socket });
    expect(safeBcvSyncErrorCode(connectionError)).toBe("BCV_SYNC_DATABASE_CONNECTION_FAILED");
    expect(isRetryableBcvSyncFailure(connectionError)).toBe(true);

    const serialization = Object.assign(new Error("private database serialization"), { code: "40001" });
    expect(safeBcvSyncErrorCode(serialization)).toBe("BCV_SYNC_DATABASE_TRANSIENT");
    expect(isRetryableBcvSyncFailure(serialization)).toBe(true);
  });

  it("retries a transient Neon failure during the preflight before returning a confirmed skip", async () => {
    let failFirstIdentityCheck = true;
    const createClient = (() => ({
      connect: async () => undefined,
      end: async () => undefined,
      query: async (statement: string) => {
        if (statement.includes("SELECT current_user, session_user")) {
          if (failFirstIdentityCheck) {
            failFirstIdentityCheck = false;
            throw Object.assign(new Error("private database socket"), { code: "ECONNRESET" });
          }
          return { rows: [{ current_user: "microapp_bcv_sync", session_user: "microapp_bcv_sync" }] };
        }
        if (statement.includes("FROM public.bcv_sync_state")) {
          return { rows: [{ singleton: true, last_outcome: "unchanged" }] };
        }
        if (statement.includes("public.get_bcv_applicable_rate_for_sync")) {
          return { rows: [{ operation_date: "2026-11-20", effective_date: "2026-11-20", priority: "today_exact" }] };
        }
        throw new Error("Unexpected SQL in transient preflight test");
      },
    })) as unknown as DatabaseClientFactory;
    const wait = vi.fn().mockResolvedValue(undefined);

    await expect(runBcvNodeSync(
      "postgres://mock:mock@localhost:5432/microapp_test",
      false,
      createClient,
      new Date("2026-11-20T15:00:00.000Z"),
      wait,
    )).resolves.toEqual({
      status: "skipped",
      outcome: "unchanged",
      operationDate: "2026-11-20",
      effectiveDate: "2026-11-20",
      syncedEffectiveDate: null,
      priority: "today_exact",
    });
    expect(wait.mock.calls).toEqual([[150]]);
  });
});


describe("BCV Node runner Caracas schedule preflight", () => {
  function mockDatabase(
    lastOutcome: string,
    applicableRows: Array<{ operation_date: string; effective_date: string; priority: string }>,
  ) {
    const statements: string[] = [];
    const values: unknown[][] = [];
    const createClient = (() => ({
      connect: async () => undefined,
      end: async () => undefined,
      query: async (statement: string, parameters?: unknown[]) => {
        statements.push(statement);
        values.push(parameters ?? []);
        if (statement.includes("FROM public.bcv_sync_state")) {
          return { rows: [{ singleton: true, last_outcome: lastOutcome }] };
        }
        if (statement.includes("public.get_bcv_applicable_rate_for_sync")) {
          return { rows: applicableRows };
        }
        throw new Error("Unexpected SQL in BCV preflight test");
      },
    })) as unknown as DatabaseClientFactory;
    return { createClient, statements, values };
  }

  it("passes the injected timestamp to the database-side Caracas target-date policy", async () => {
    const mock = mockDatabase("unchanged", [{
      operation_date: "2026-11-21",
      effective_date: "2026-11-23",
      priority: "weekend_prepublished",
    }]);
    await expect(shouldSkipBcvNodeSync(
      "postgres://mock:mock@localhost:5432/microapp_test",
      false,
      new Date("2026-11-20T22:23:00.000Z"),
      mock.createClient,
    )).resolves.toBe(true);
    expect(mock.values[1]).toEqual(["2026-11-20T22:23:00.000Z"]);
  });

  it("does not skip a valid stored rate when its durable success observation is missing", async () => {
    const mock = mockDatabase("inserted", []);
    await expect(shouldSkipBcvNodeSync(
      "postgres://mock:mock@localhost:5432/microapp_test",
      false,
      new Date("2026-11-20T15:00:00.000Z"),
      mock.createClient,
    )).resolves.toBe(false);
    expect(mock.statements.some((statement) => statement.includes("public.get_bcv_applicable_rate_for_sync"))).toBe(true);
    expect(mock.statements.some((statement) => statement.includes("FROM public.exchange_rates"))).toBe(false);
    expect(mock.values.at(-1)).toEqual(["2026-11-20T15:00:00.000Z"]);
  });

  it("skips only when the authoritative SQL selector confirms an applicable rate", async () => {
    const mock = mockDatabase("unchanged", [{
      operation_date: "2026-11-21",
      effective_date: "2026-11-23",
      priority: "weekend_prepublished",
    }]);
    await expect(shouldSkipBcvNodeSync(
      "postgres://mock:mock@localhost:5432/microapp_test",
      false,
      new Date("2026-11-20T22:23:00.000Z"),
      mock.createClient,
    )).resolves.toBe(true);
    expect(mock.statements[1]).toContain("public.get_bcv_applicable_rate_for_sync");
    expect(mock.values[1]).toEqual(["2026-11-20T22:23:00.000Z"]);
  });

  it("does not skip a failed, running, or older latest attempt", async () => {
    for (const outcome of ["failed", "running", "older"]) {
      const mock = mockDatabase(outcome, [{
        operation_date: "2026-11-20",
        effective_date: "2026-11-20",
        priority: "today_exact",
      }]);
      await expect(shouldSkipBcvNodeSync(
        "postgres://mock:mock@localhost:5432/microapp_test",
        false,
        new Date("2026-11-20T15:00:00.000Z"),
        mock.createClient,
      )).resolves.toBe(false);
      expect(mock.statements).toHaveLength(1);
    }
  });

  it("force_sync bypasses both state and applicability preflight", async () => {
    const createClient = vi.fn() as unknown as DatabaseClientFactory;
    await expect(shouldSkipBcvNodeSync(
      "postgres://unused",
      true,
      new Date("2026-11-20T15:00:00.000Z"),
      createClient,
    )).resolves.toBe(false);
    expect(createClient).not.toHaveBeenCalled();
  });
});


describe("BCV bounded transient retries", () => {
  it("retries only transient network and upstream 5xx failures, then succeeds", async () => {
    const operation = vi.fn()
      .mockRejectedValueOnce(new Error("BCV_SOURCE_TIMEOUT"))
      .mockRejectedValueOnce(new Error("BCV_SOURCE_HTTP_5XX"))
      .mockResolvedValue("inserted");
    const wait = vi.fn().mockResolvedValue(undefined);

    await expect(runWithBcvSyncRetries(operation, wait)).resolves.toBe("inserted");
    expect(operation).toHaveBeenCalledTimes(3);
    expect(wait.mock.calls).toEqual([[150], [350]]);
  });

  it("retries a transient database timeout and then succeeds", async () => {
    const operation = vi.fn()
      .mockRejectedValueOnce(new Error("BCV_SYNC_DATABASE_TIMEOUT"))
      .mockResolvedValue("inserted");
    const wait = vi.fn().mockResolvedValue(undefined);

    await expect(runWithBcvSyncRetries(operation, wait)).resolves.toBe("inserted");
    expect(operation).toHaveBeenCalledTimes(2);
    expect(wait.mock.calls).toEqual([[150]]);
  });

  it("stops after three attempts when transient failures persist", async () => {
    const operation = vi.fn().mockRejectedValue(new Error("BCV_SOURCE_TLS_OR_NETWORK_ERROR"));
    const wait = vi.fn().mockResolvedValue(undefined);

    await expect(runWithBcvSyncRetries(operation, wait))
      .rejects.toThrow("BCV_SOURCE_TLS_OR_NETWORK_ERROR");
    expect(operation).toHaveBeenCalledTimes(3);
    expect(wait.mock.calls).toEqual([[150], [350]]);
  });

  it.each([
    "BCV_SYNC_DATABASE_ROLE_INVALID",
    "BCV_RATE_FORMAT_INVALID",
    "BCV_RATE_VALUE_INVALID",
    "BCV_EFFECTIVE_DATE_INVALID",
    "BCV_SOURCE_HTTP_ERROR",
    "BCV_RATE_CHANGED_FOR_EXISTING_EFFECTIVE_DATE",
    "BCV_RATE_NOT_APPLICABLE_AFTER_SYNC",
    "BCV_SOURCE_EFFECTIVE_DATE_REGRESSION",
    "BCV_SYNC_COMMIT_OUTCOME_UNKNOWN",
  ])("does not retry non-transient failure %s", async (code) => {
    const operation = vi.fn().mockRejectedValue(new Error(code));
    const wait = vi.fn().mockResolvedValue(undefined);

    await expect(runWithBcvSyncRetries(operation, wait)).rejects.toThrow(code);
    expect(operation).toHaveBeenCalledTimes(1);
    expect(wait).not.toHaveBeenCalled();
  });
});
