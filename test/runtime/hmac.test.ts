import { describe, it, expect } from 'vitest';
import { signHmac, constantTimeEqual } from '../../src/runtime/hmac.js';

describe('signHmac', () => {
  it('produces the hmac_sha256= header value form', async () => {
    const sig = await signHmac('secret', new TextEncoder().encode('hello'));
    expect(sig).toMatch(/^hmac_sha256=[0-9a-f]{64}$/);
  });
  it('is stable for the same input', async () => {
    const a = await signHmac('k', new TextEncoder().encode('x'));
    const b = await signHmac('k', new TextEncoder().encode('x'));
    expect(a).toBe(b);
  });
});

describe('constantTimeEqual', () => {
  it('true for equal, false for different', () => {
    expect(constantTimeEqual('abcd', 'abcd')).toBe(true);
    expect(constantTimeEqual('abcd', 'abce')).toBe(false);
    expect(constantTimeEqual('abc', 'abcd')).toBe(false);
  });
});
