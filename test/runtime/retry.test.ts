import { describe, it, expect } from 'vitest';
import { withRetry } from '../../src/runtime/retry.js';

describe('withRetry', () => {
  it('retries on 503 then succeeds', async () => {
    let calls = 0;
    const fakeFetch = async () => {
      calls++;
      return new Response(null, { status: calls < 3 ? 503 : 200 });
    };
    const wrapped = withRetry(fakeFetch as any, { retries: 3, baseMs: 0 });
    const res = await wrapped('https://x', {});
    expect(res.status).toBe(200);
    expect(calls).toBe(3);
  });

  it('does not retry on 400', async () => {
    let calls = 0;
    const fakeFetch = async () => { calls++; return new Response(null, { status: 400 }); };
    const wrapped = withRetry(fakeFetch as any, { retries: 3, baseMs: 0 });
    const res = await wrapped('https://x', {});
    expect(res.status).toBe(400);
    expect(calls).toBe(1);
  });
});
