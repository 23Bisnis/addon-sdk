import { describe, it, expect } from 'vitest';
import { sharedCanonical, forwardCanonical } from '../../src/runtime/canonical.js';

const enc = (s: string) => new TextEncoder().encode(s);

describe('sharedCanonical', () => {
  it('joins ts, nonce, body with newlines', () => {
    const out = sharedCanonical('1700000000', 'abc', enc('{"a":1}'));
    expect(new TextDecoder().decode(out)).toBe('1700000000\nabc\n{"a":1}');
  });
});

describe('forwardCanonical', () => {
  it('folds identity decimal strings before the body', () => {
    const out = forwardCanonical('1700000000', 'abc', '5', '9', '', '', enc('body'));
    expect(new TextDecoder().decode(out)).toBe('1700000000\nabc\n5\n9\n\n\nbody');
  });
});
