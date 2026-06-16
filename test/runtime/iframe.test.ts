import { describe, it, expect } from 'vitest';
import { SignJWT } from 'jose';
import { verifyIframeToken } from '../../src/runtime/iframe.js';
import { AudienceError, ExpiredError } from '../../src/runtime/errors.js';

const SECRET = new TextEncoder().encode('install_secret');
const SLUG = 'my-addon';

async function token(opts: { aud?: string; expOffset?: number } = {}) {
  const exp = Math.floor(Date.now() / 1000) + (opts.expOffset ?? 300);
  return new SignJWT({ tenant_id: 5, install_id: 9, user_id: 3, user_role: 'owner', page_id: 'home' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer('23bisnis.com')
    .setAudience(opts.aud ?? SLUG)
    .setExpirationTime(exp)
    .sign(SECRET);
}

describe('verifyIframeToken', () => {
  it('returns typed context for a valid token', async () => {
    const ctx = await verifyIframeToken({ token: await token(), secret: 'install_secret', addonSlug: SLUG });
    expect(ctx).toMatchObject({ tenantId: 5, installId: 9, userId: 3, userRole: 'owner', pageId: 'home' });
  });
  it('rejects wrong audience', async () => {
    await expect(verifyIframeToken({ token: await token({ aud: 'other' }), secret: 'install_secret', addonSlug: SLUG }))
      .rejects.toBeInstanceOf(AudienceError);
  });
  it('rejects an expired token', async () => {
    await expect(verifyIframeToken({ token: await token({ expOffset: -10 }), secret: 'install_secret', addonSlug: SLUG }))
      .rejects.toBeInstanceOf(ExpiredError);
  });
  it('rejects a token with no exp claim', async () => {
    const noExp = await new SignJWT({ tenant_id: 5, install_id: 9, user_id: 3, user_role: 'owner', page_id: 'home' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuer('23bisnis.com')
      .setAudience(SLUG)
      .sign(SECRET);
    await expect(verifyIframeToken({ token: noExp, secret: 'install_secret', addonSlug: SLUG }))
      .rejects.toBeInstanceOf(Error);
  });
});
