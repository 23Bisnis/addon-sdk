import { sharedCanonical } from './canonical.js';
import { signHmac, constantTimeEqual } from './hmac.js';
import type { NonceStore } from './nonce-store.js';
import { SignatureError, SkewError, ReplayError } from './errors.js';
import { MAX_SKEW_SECONDS, NONCE_TTL_SECONDS } from './constants.js';

export interface VerifyInput {
  secret: string;
  body: Uint8Array;
  signature: string;   // X-Platform-Signature, form "hmac_sha256=<hex>"
  timestamp: string;   // X-Platform-Timestamp (unix seconds, decimal string)
  nonce: string;       // X-Platform-Nonce
  store: NonceStore;
  now?: () => number;  // ms epoch; injectable for tests
}

/** Verify a shared-canonical signed request (webhook/dispatch/callback). Throws on failure. */
export async function verifySignature(input: VerifyInput): Promise<void> {
  const nowMs = (input.now ?? Date.now)();
  if (!/^\d+$/.test(input.timestamp)) throw new SkewError('malformed timestamp');
  const tsInt = Number.parseInt(input.timestamp, 10);
  if (Math.abs(Math.floor(nowMs / 1000) - tsInt) > MAX_SKEW_SECONDS) throw new SkewError();

  const expected = await signHmac(input.secret, sharedCanonical(input.timestamp, input.nonce, input.body));
  if (!constantTimeEqual(expected, input.signature)) throw new SignatureError();

  const fresh = await input.store.remember(input.nonce, NONCE_TTL_SECONDS);
  if (!fresh) throw new ReplayError();
}
