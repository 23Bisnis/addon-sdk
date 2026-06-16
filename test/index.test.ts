import { describe, it, expect } from 'vitest';
import * as sdk from '../src/index.js';

describe('public surface', () => {
  it('re-exports runtime helpers', () => {
    for (const name of [
      'verifyWebhook', 'verifyProxyRequest', 'verifyIframeToken',
      'InMemoryNonceStore', 'withRetry', 'paginate',
      'SignatureError', 'ReplayError', 'ExpiredError', 'AudienceError',
    ]) {
      expect(sdk).toHaveProperty(name);
    }
  });
  it('re-exports at least one generated operation', () => {
    expect(typeof (sdk as any).oauthExchange).toBe('function');
  });
});
