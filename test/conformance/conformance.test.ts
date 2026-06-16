import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { signHmac } from '../../src/runtime/hmac.js';
import { sharedCanonical, forwardCanonical } from '../../src/runtime/canonical.js';
import { verifyIframeToken } from '../../src/runtime/iframe.js';

const fixtures = JSON.parse(readFileSync(new URL('./fixtures.json', import.meta.url), 'utf8'));

const enc = (s: string) => new TextEncoder().encode(s);

describe('conformance vs Go backend', () => {
  it('shared canonical signature is byte-identical', async () => {
    const f = fixtures.shared;
    const sig = await signHmac(f.Secret, sharedCanonical(f.Ts, f.Nonce, enc(f.Body)));
    expect(sig).toBe(f.Signature);
  });

  it('forward canonical signature is byte-identical', async () => {
    const f = fixtures.forward;
    const sig = await signHmac(f.Secret, forwardCanonical(f.Ts, f.Nonce, f.TenantID, f.InstallID, f.ResellerID, f.UserID, enc(f.Body)));
    expect(sig).toBe(f.Signature);
  });

  it('verifies a JWT issued by the backend', async () => {
    const f = fixtures.jwt;
    const ctx = await verifyIframeToken({ token: f.Token, secret: f.Secret, addonSlug: f.Slug });
    expect(ctx.tenantId).toBe(5);
    expect(ctx.userRole).toBe('owner');
  });
});
