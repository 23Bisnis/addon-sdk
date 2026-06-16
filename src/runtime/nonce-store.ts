export interface NonceStore {
  /** Atomically record nonce; return true iff newly stored (false = replay). */
  remember(nonce: string, ttlSeconds: number): Promise<boolean>;
}

/** Default in-process store. Single-instance only; use Redis in production fleets. */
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
