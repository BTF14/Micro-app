export type BcvDispatchBindings = {
  APP_ENV?: string;
  GITHUB_BCV_DISPATCH_TOKEN?: string;
};

const EXPECTED_CRON = "5,25 4 * * *";
const WORKFLOW_DISPATCH_URL =
  "https://api.github.com/repos/BTF14/Micro-app/actions/workflows/bcv-sync.yml/dispatches";

export async function dispatchBcvWorkflow(
  env: BcvDispatchBindings,
  cron: string,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  if (cron !== EXPECTED_CRON || env.APP_ENV !== "production") return;

  const token = env.GITHUB_BCV_DISPATCH_TOKEN;
  if (!token?.trim()) {
    console.error({ event: "BCV_DISPATCH_FAILED", code: "GITHUB_TOKEN_MISSING" });
    throw new Error("BCV_DISPATCH_FAILED");
  }

  let response: Response;
  try {
    response = await fetchImpl(WORKFLOW_DISPATCH_URL, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token.trim()}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "micro-app-bcv-dispatch",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ref: "main" }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    console.error({ event: "BCV_DISPATCH_FAILED", code: "FETCH_ERROR" });
    throw new Error("BCV_DISPATCH_FAILED");
  }

  if (response.status !== 204) {
    console.error({ event: "BCV_DISPATCH_FAILED", code: response.status });
    throw new Error("BCV_DISPATCH_FAILED");
  }

  console.info({ event: "BCV_DISPATCH_OK", cron });
}

export default {
  async scheduled(
    controller: ScheduledController,
    env: BcvDispatchBindings,
  ): Promise<void> {
    await dispatchBcvWorkflow(env, controller.cron);
  },
};
