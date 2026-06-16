function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}

const NL = new Uint8Array([0x0a]);
const enc = (s: string) => new TextEncoder().encode(s);

/**
 * ts + "\n" + nonce + "\n" + body — shared by webhook, dispatch, callback.
 * @internal Not part of the public API; used by the runtime + conformance tests.
 */
export function sharedCanonical(ts: string, nonce: string, body: Uint8Array): Uint8Array {
  return concatBytes(enc(ts), NL, enc(nonce), NL, body);
}

/**
 * ts \n nonce \n tenantId \n installId \n resellerId \n userId \n body — App Proxy.
 * @internal Not part of the public API; used by the runtime + conformance tests.
 */
export function forwardCanonical(
  ts: string, nonce: string,
  tenantId: string, installId: string, resellerId: string, userId: string,
  body: Uint8Array,
): Uint8Array {
  return concatBytes(
    enc(ts), NL, enc(nonce), NL,
    enc(tenantId), NL, enc(installId), NL, enc(resellerId), NL, enc(userId), NL,
    body,
  );
}
