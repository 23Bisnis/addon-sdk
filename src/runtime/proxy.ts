import { forwardCanonical } from './canonical.js';
import { signHmac, constantTimeEqual } from './hmac.js';
import type { NonceStore } from './nonce-store.js';
import { SignatureError, SkewError, ReplayError } from './errors.js';
import { MAX_SKEW_SECONDS, NONCE_TTL_SECONDS } from './constants.js';

export interface TrustedIdentity { tenantId: number; installId: number; resellerId: number; userId: number; }

export interface VerifyProxyInput {
  secret: string;
  body: Uint8Array;
  headers: Record<string, string | undefined>;
  store: NonceStore;
  now?: () => number;
}

function h(headers: Record<string, string | undefined>, name: string): string {
  return headers[name] ?? headers[name.toLowerCase()] ?? '';
}

/** Verify App Proxy forward signature; identity headers are folded into the signed bytes, so the returned identity is trustworthy. */
export async function verifyProxyRequest(input: VerifyProxyInput): Promise<TrustedIdentity> {
  const sig = h(input.headers, 'x-platform-signature');
  const ts = h(input.headers, 'x-platform-timestamp');
  const nonce = h(input.headers, 'x-platform-nonce');
  const tenant = h(input.headers, 'x-platform-tenant-id');
  const install = h(input.headers, 'x-platform-install-id');
  const reseller = h(input.headers, 'x-platform-reseller-id');
  const user = h(input.headers, 'x-platform-user-id');

  if (!/^\d+$/.test(ts)) throw new SkewError('malformed timestamp');
  const tsInt = Number.parseInt(ts, 10);
  if (Math.abs(Math.floor((input.now ?? Date.now)() / 1000) - tsInt) > MAX_SKEW_SECONDS) throw new SkewError();

  const expected = await signHmac(input.secret, forwardCanonical(ts, nonce, tenant, install, reseller, user, input.body));
  if (!constantTimeEqual(expected, sig)) throw new SignatureError();

  if (!(await input.store.remember(nonce, NONCE_TTL_SECONDS))) throw new ReplayError();

  const n = (s: string) => (s === '' ? 0 : Number.parseInt(s, 10));
  return { tenantId: n(tenant), installId: n(install), resellerId: n(reseller), userId: n(user) };
}
