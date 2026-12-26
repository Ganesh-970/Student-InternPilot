// Polite HTTP fetcher: max ~1 req/sec per host, jitter, exponential backoff, short response cache

const lastRequestByHost = new Map<string, number>();
const responseCache = new Map<string, { data: unknown; expiresAt: number }>();

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface PoliteFetchOptions {
  timeoutMs?: number;
  maxRetries?: number;
  cacheTtlMs?: number;
  minIntervalMs?: number;
}

export async function politeFetchJson<T>(
  url: string,
  options: PoliteFetchOptions = {}
): Promise<T> {
  const {
    timeoutMs = 12000,
    maxRetries = 2,
    cacheTtlMs = 5 * 60 * 1000,
    minIntervalMs = 1000,
  } = options;

  const cached = responseCache.get(url);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data as T;
  }

  const host = new URL(url).host;
  let lastErr: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const now = Date.now();
    const last = lastRequestByHost.get(host) ?? 0;
    const waitMs = Math.max(0, minIntervalMs - (now - last));
    const jitter = Math.floor(Math.random() * 250);
    if (waitMs > 0 || attempt > 0) {
      await sleep(waitMs + jitter);
    }
    lastRequestByHost.set(host, Date.now());

    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "Student-InternPilot/1.0 (+official-ats-aggregator; polite-bot)",
        },
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (res.status === 404 || res.status === 410) {
        const err = new Error(`BOARD_NOT_FOUND: HTTP ${res.status} for ${url}`);
        (err as Error & { status?: number }).status = res.status;
        throw err;
      }

      if (res.status === 429 || res.status >= 500) {
        const backoff = Math.pow(2, attempt) * 1200 + Math.floor(Math.random() * 400);
        lastErr = new Error(`HTTP ${res.status} for ${url}`);
        if (attempt < maxRetries) {
          await sleep(backoff);
          continue;
        }
        throw lastErr;
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }

      const data = (await res.json()) as T;
      responseCache.set(url, { data, expiresAt: Date.now() + cacheTtlMs });
      return data;
    } catch (err) {
      lastErr = err;
      if (err instanceof Error && err.message.startsWith("BOARD_NOT_FOUND")) {
        throw err;
      }
      if (attempt < maxRetries) {
        const backoff = Math.pow(2, attempt) * 1000 + Math.floor(Math.random() * 400);
        await sleep(backoff);
      }
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error(`Failed to fetch ${url}`);
}

export function clearHttpCache() {
  responseCache.clear();
}
