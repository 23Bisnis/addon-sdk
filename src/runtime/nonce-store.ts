export interface NonceStore {
  /** Atomically record nonce; return true iff newly stored (false = replay). */
  remember(nonce: string, ttlSeconds: number): Promise<boolean>;
}

/**
 * Default in-process nonce store. Single-process only — multiple instances or processes do NOT share
 * state, so use a Redis-backed NonceStore across a fleet. Sweeps expired entries on every call
 * (O(n) over live nonces), so it is intended for development / low-throughput use, not high-RPS production.
 */
export class InMemoryNonceStore implements NonceStore {
  private seen = new Map<string, number>();
  async remember(nonce: string, ttlSeconds: number): Promise<boolean> {
    const now = Date.now();
    for (const [k, exp] of this.seen) if (exp <= now) this.seen.delete(k);
    if (this.seen.has(nonce)) return false;
    this.seen.set(nonce, now + ttlSeconds * 1000);
    return true;
  }
}
