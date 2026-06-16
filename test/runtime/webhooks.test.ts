import { describe, it, expect } from 'vitest';
import { signHmac } from '../../src/runtime/hmac.js';
import { sharedCanonical } from '../../src/runtime/canonical.js';
import { verifyWebhook } from '../../src/runtime/webhooks.js';
import { InMemoryNonceStore } from '../../src/runtime/nonce-store.js';

const SECRET = 's';
const raw = Buffer.from(JSON.stringify({
  event_id: 'evt_1', event_type: 'transaction.completed',
  install_id: 9, tenant_id: 5, occurred_at: '2026-06-16T00:00:00Z', payload: { id: 'tx_1' },
}));

describe('verifyWebhook', () => {
  const now = () => 1700000000 * 1000;
  it('returns the typed, parsed event when valid', async () => {
    const ts = '1700000000', nonce = 'wn1';
    const signature = await signHmac(SECRET, sharedCanonical(ts, nonce, raw));
    const evt = await verifyWebhook({
      secret: SECRET, rawBody: raw,
      headers: { 'x-platform-signature': signature, 'x-platform-timestamp': ts, 'x-platform-nonce': nonce },
      store: new InMemoryNonceStore(), now,
    });
    expect(evt.event_id).toBe('evt_1');
    expect(evt.event_type).toBe('transaction.completed');
  });
});
