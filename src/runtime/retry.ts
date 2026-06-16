type FetchFn = (input: any, init?: any) => Promise<Response>;
export interface RetryOptions { retries?: number; baseMs?: number; }

const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const MAX_RETRY_DELAY_MS = 30_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Wrap fetch with exponential backoff on 429/5xx; honors Retry-After seconds. */
export function withRetry(fetchFn: FetchFn, opts: RetryOptions = {}): FetchFn {
  const retries = opts.retries ?? 3;
  const baseMs = opts.baseMs ?? 200;
  return async (input, init) => {
    let last: Response | undefined;
    for (let attempt = 0; attempt <= retries; attempt++) {
      const res = await fetchFn(input, init);
      if (!RETRYABLE.has(res.status) || attempt === retries) return res;
      last = res;
      const ra = Number(res.headers.get('retry-after'));
      const delay = Number.isFinite(ra) && ra > 0
        ? Math.min(ra * 1000, MAX_RETRY_DELAY_MS)
        : baseMs * 2 ** attempt;
      await sleep(delay);
    }
    return last as Response;
  };
}
