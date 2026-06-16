import { describe, it, expect } from 'vitest';
import { signHmac } from '../../src/runtime/hmac.js';
import { sharedCanonical } from '../../src/runtime/canonical.js';
import { verifySignature } from '../../src/runtime/verify.js';
import { InMemoryNonceStore } from '../../src/runtime/nonce-store.js';
import { SignatureError, SkewError, ReplayError } from '../../src/runtime/errors.js';

const SECRET = 'install_secret';
const body = new TextEncoder().encode('{"event":"x"}');

async function headersFor(ts: string, nonce: string) {
  const sig = await signHmac(SECRET, sharedCanonical(ts, nonce, body));
  return { signature: sig, timestamp: ts, nonce };
}

describe('verifySignature', () => {
  const now = () => 1700000050 * 1000;

  it('accepts a valid signature within skew', async () => {
    const h = await headersFor('1700000000', 'n1');
    await expect(verifySignature({ secret: SECRET, body, ...h, store: new InMemoryNonceStore(), now })).resolves.toBeUndefined();
  });

  it('rejects a tampered body', async () => {
    const h = await headersFor('1700000000', 'n2');
    const bad = new TextEncoder().encode('{"event":"y"}');
    await expect(verifySignature({ secret: SECRET, body: bad, ...h, store: new InMemoryNonceStore(), now }))
      .rejects.toBeInstanceOf(SignatureError);
  });

  it('rejects timestamp outside 300s skew', async () => {
    const h = await headersFor('1699990000', 'n3');
    await expect(verifySignature({ secret: SECRET, body, ...h, store: new InMemoryNonceStore(), now }))
      .rejects.toBeInstanceOf(SkewError);
  });

  it('rejects a replayed nonce', async () => {
    const store = new InMemoryNonceStore();
    const h = await headersFor('1700000000', 'n4');
    await verifySignature({ secret: SECRET, body, ...h, store, now });
    await expect(verifySignature({ secret: SECRET, body, ...h, store, now })).rejects.toBeInstanceOf(ReplayError);
  });
});
