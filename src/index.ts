// Generated client + types (outbound REST).
export * from './generated/index.js';
export { client } from './generated/client.gen.js';
export type { CreateClientConfig } from './generated/client.gen.js';

// Hand-written runtime layer (inbound verification + helpers).
export { verifySignature } from './runtime/verify.js';
export { verifyWebhook, expressWebhooks, honoWebhooks } from './runtime/webhooks.js';
export { verifyProxyRequest } from './runtime/proxy.js';
export type { TrustedIdentity } from './runtime/proxy.js';
export { verifyIframeToken, postToHost, ISSUER } from './runtime/iframe.js';
export type { IframeContext, BridgeHandlers, InboundMessageType, ToastLevel } from './runtime/iframe.js';
export { InMemoryNonceStore } from './runtime/nonce-store.js';
export type { NonceStore } from './runtime/nonce-store.js';
export { withRetry } from './runtime/retry.js';
export { paginate } from './runtime/paginate.js';
export { SignatureError, SkewError, ReplayError, ExpiredError, AudienceError } from './runtime/errors.js';
