# @23bisnis/addon-sdk

Official TypeScript SDK for building 23bisnis addons.

## Install

```sh
npm i @23bisnis/addon-sdk
```

## Quickstart

### A — OAuth exchange and client configuration

Exchange the one-time install code for credentials, then point the generated
REST client at the platform:

```ts
import { client, oauthExchange } from '@23bisnis/addon-sdk';

// Called by your /callback route after the platform redirects to it.
const { data } = await oauthExchange({
  body: { code, client_secret: process.env.ADDON_CLIENT_SECRET! },
});
const creds = data!;
// creds: { install_id, tenant_id, signing_secret, platform_oauth_token, scopes_granted }

// Point the shared client at the platform and attach the bearer token.
client.setConfig({
  baseUrl: 'https://api.23bisnis.com/api',
  auth: () => creds.platform_oauth_token,
});

// All subsequent calls (listTransactions, creditPoints, etc.) use this config.
```

> `client.setConfig` accepts a `Config` object — `auth` can be a string or a
> function returning a string (or a Promise). The `auth` value is sent as a
> `Bearer` token in the `Authorization` header.

### B — Verify an inbound webhook (Express)

```ts
import express from 'express';
import { expressWebhooks, InMemoryNonceStore } from '@23bisnis/addon-sdk';

const app = express();
const store = new InMemoryNonceStore(); // use a Redis-backed NonceStore in production

app.post(
  '/webhooks/addon',
  express.raw({ type: 'application/json' }), // raw bytes are required for signature verification
  expressWebhooks({ secret: creds.signing_secret, store }),
  (req, res) => {
    const event = (req as any).addonEvent; // typed WebhookEnvelope
    console.log(event.event_type, event.payload);
    res.sendStatus(200);
  },
);
```

### C — Verify an iframe admin-UI token

```ts
import { verifyIframeToken } from '@23bisnis/addon-sdk';

const ctx = await verifyIframeToken({
  token,                       // from the iframe URL query param or postMessage
  secret: creds.signing_secret,
  addonSlug: 'my-addon',       // must equal the JWT aud claim
});
// ctx: { tenantId, installId, userId, userRole, pageId, context? }
```

## API reference

The REST surface is generated from `specs/addons-v2.openapi.yaml`.
