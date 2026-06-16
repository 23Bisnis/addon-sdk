import { describe, it, expect } from 'vitest';
import { signHmac } from '../../src/runtime/hmac.js';
import { forwardCanonical } from '../../src/runtime/canonical.js';
import { verifyProxyRequest } from '../../src/runtime/proxy.js';
import { InMemoryNonceStore } from '../../src/runtime/nonce-store.js';
import { SignatureError } from '../../src/runtime/errors.js';

const SECRET = 's';
const body = new TextEncoder().encode('payload');

describe('verifyProxyRequest', () => {
  const now = () => 1700000000 * 1000;
  it('verifies and returns trusted identity', async () => {
    const ts = '1700000000', nonce = 'pn1';
    const sig = await signHmac(SECRET, forwardCanonical(ts, nonce, '5', '9', '7', '3', body));
    const id = await verifyProxyRequest({
      secret: SECRET, body,
      headers: {
        'x-platform-signature': sig, 'x-platform-timestamp': ts, 'x-platform-nonce': nonce,
        'x-platform-tenant-id': '5', 'x-platform-install-id': '9',
        'x-platform-reseller-id': '7', 'x-platform-user-id': '3',
      },
      store: new InMemoryNonceStore(), now,
    });
    expect(id).toEqual({ tenantId: 5, installId: 9, resellerId: 7, userId: 3 });
  });

  it('rejects if an identity header was altered', async () => {
    const ts = '1700000000', nonce = 'pn2';
    const sig = await signHmac(SECRET, forwardCanonical(ts, nonce, '5', '9', '', '', body));
    await expect(verifyProxyRequest({
      secret: SECRET, body,
      headers: {
        'x-platform-signature': sig, 'x-platform-timestamp': ts, 'x-platform-nonce': nonce,
        'x-platform-tenant-id': '6', 'x-platform-install-id': '9',
        'x-platform-reseller-id': '', 'x-platform-user-id': '',
      },
      store: new InMemoryNonceStore(), now,
    })).rejects.toBeInstanceOf(SignatureError);
  });
});
