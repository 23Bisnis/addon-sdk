import { verifySignature } from './verify.js';
import type { NonceStore } from './nonce-store.js';
import type { WebhookEnvelope } from '../generated/types.gen.js';
import { SignatureError } from './errors.js';

export interface VerifyWebhookInput {
  secret: string;
  rawBody: Uint8Array;                 // MUST be the raw bytes, not re-serialized JSON
  headers: Record<string, string | undefined>;
  store: NonceStore;
  now?: () => number;
}

function header(h: Record<string, string | undefined>, name: string): string {
  const v = h[name] ?? h[name.toLowerCase()];
  if (!v) throw new SignatureError(`missing required header ${name}`);
  return v;
}

/** Verify a webhook delivery and return the parsed, typed envelope. Dedupe on event_id downstream. */
export async function verifyWebhook(input: VerifyWebhookInput): Promise<WebhookEnvelope> {
  await verifySignature({
    secret: input.secret,
    body: input.rawBody,
    signature: header(input.headers, 'x-platform-signature'),
    timestamp: header(input.headers, 'x-platform-timestamp'),
    nonce: header(input.headers, 'x-platform-nonce'),
    store: input.store,
    now: input.now,
  });
  return JSON.parse(new TextDecoder().decode(input.rawBody)) as WebhookEnvelope;
}

/** Express middleware. Requires express.raw() so req.body is a Buffer of the raw bytes. */
export function expressWebhooks(opts: { secret: string; store: NonceStore }) {
  return async (req: any, res: any, next: any) => {
    try {
      req.addonEvent = await verifyWebhook({ secret: opts.secret, rawBody: req.body, headers: req.headers, store: opts.store });
      next();
    } catch (err) { res.status(401).json({ error: (err as Error).name }); }
  };
}

/** Hono middleware. Reads the raw body via c.req.arrayBuffer(). */
export function honoWebhooks(opts: { secret: string; store: NonceStore }) {
  return async (c: any, next: any) => {
    try {
      const raw = new Uint8Array(await c.req.arrayBuffer());
      const headers = Object.fromEntries(c.req.raw.headers.entries());
      c.set('addonEvent', await verifyWebhook({ secret: opts.secret, rawBody: raw, headers, store: opts.store }));
      await next();
    } catch (err) { return c.json({ error: (err as Error).name }, 401); }
  };
}
