import { afterEach, describe, expect, it, vi } from "vitest";
import { dispatchBcvWorkflow, type BcvDispatchBindings } from "./bcv-dispatch";

const CRON = "5,25 4 * * *";
const TOKEN = "test-token-never-log";
const URL =
  "https://api.github.com/repos/BTF14/Micro-app/actions/workflows/bcv-sync.yml/dispatches";
const productionEnv: BcvDispatchBindings = {
  APP_ENV: "production",
  GITHUB_BCV_DISPATCH_TOKEN: TOKEN,
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BCV workflow dispatcher", () => {
  it("does not fetch for a different cron", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    await dispatchBcvWorkflow(productionEnv, "0 4 * * *", fetchMock);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not fetch outside production", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    await dispatchBcvWorkflow(
      { ...productionEnv, APP_ENV: "staging" },
      CRON,
      fetchMock,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([undefined, "", "   "])(
    "fails closed without a nonblank token (%s)",
    async (token) => {
      const fetchMock = vi.fn<typeof fetch>();
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      await expect(
        dispatchBcvWorkflow(
          { APP_ENV: "production", GITHUB_BCV_DISPATCH_TOKEN: token },
          CRON,
          fetchMock,
        ),
      ).rejects.toThrow("BCV_DISPATCH_FAILED");
      expect(fetchMock).not.toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledWith({
        event: "BCV_DISPATCH_FAILED",
        code: "GITHUB_TOKEN_MISSING",
      });
    },
  );

  it("dispatches the workflow with the exact request and accepts HTTP 204", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(null, { status: 204 }),
    );
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});

    await dispatchBcvWorkflow(productionEnv, CRON, fetchMock);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [requestUrl, requestInit] = fetchMock.mock.calls[0]!;
    expect(requestUrl).toBe(URL);
    expect(requestInit?.method).toBe("POST");
    expect(requestInit?.headers).toEqual({
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "micro-app-bcv-dispatch",
      "Content-Type": "application/json",
    });
    expect(requestInit?.body).toBe(JSON.stringify({ ref: "main" }));
    expect(requestInit?.signal).toBeInstanceOf(AbortSignal);
    expect(infoSpy).toHaveBeenCalledWith({
      event: "BCV_DISPATCH_OK",
      cron: CRON,
    });
  });

  it.each([403, 500])(
    "fails on HTTP %i without leaking the token",
    async (status) => {
      const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
        new Response(null, { status }),
      );
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      let thrown: unknown;

      try {
        await dispatchBcvWorkflow(productionEnv, CRON, fetchMock);
      } catch (error) {
        thrown = error;
      }

      expect(thrown).toBeInstanceOf(Error);
      expect((thrown as Error).message).toBe("BCV_DISPATCH_FAILED");
      expect(errorSpy).toHaveBeenCalledWith({
        event: "BCV_DISPATCH_FAILED",
        code: status,
      });
      expect(JSON.stringify(errorSpy.mock.calls)).not.toContain(TOKEN);
      expect(String(thrown)).not.toContain(TOKEN);
    },
  );

  it("fails on fetch rejection without leaking the token", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(
      new Error(`network failed with ${TOKEN}`),
    );
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      dispatchBcvWorkflow(productionEnv, CRON, fetchMock),
    ).rejects.toThrow("BCV_DISPATCH_FAILED");
    expect(errorSpy).toHaveBeenCalledWith({
      event: "BCV_DISPATCH_FAILED",
      code: "FETCH_ERROR",
    });
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain(TOKEN);
  });
});
