import { jwtVerify, errors as joseErrors } from 'jose';
import { AudienceError, ExpiredError, SignatureError } from './errors.js';

export const ISSUER = '23bisnis.com';

export interface IframeContext {
  tenantId: number; installId: number; userId: number;
  userRole: string; pageId: string; context?: Record<string, unknown>;
}

export interface VerifyIframeInput { token: string; secret: string; addonSlug: string; }

/** Verify the HS256 admin-UI context JWT and return typed context. */
export async function verifyIframeToken(input: VerifyIframeInput): Promise<IframeContext> {
  try {
    const { payload } = await jwtVerify(input.token, new TextEncoder().encode(input.secret), {
      algorithms: ['HS256'], issuer: ISSUER, audience: input.addonSlug,
      requiredClaims: ['exp'],
    });
    return {
      tenantId: Number(payload.tenant_id), installId: Number(payload.install_id),
      userId: Number(payload.user_id), userRole: String(payload.user_role),
      pageId: String(payload.page_id),
      context: (payload.context as Record<string, unknown>) ?? undefined,
    };
  } catch (err) {
    if (err instanceof joseErrors.JWTExpired) throw new ExpiredError();
    if (err instanceof joseErrors.JWTClaimValidationFailed && err.claim === 'aud') throw new AudienceError();
    throw new SignatureError((err as Error).message);
  }
}

export type InboundMessageType = 'request_token' | 'resize' | 'navigate' | 'toast';
export type ToastLevel = 'success' | 'error' | 'info';

export interface BridgeHandlers {
  onRequestToken?: (requestId: string) => string | undefined;
  onResize?: (height: number) => void;
  onNavigate?: (path: string) => void;
  onToast?: (level: ToastLevel, message: string) => void;
}

/** Addon-side helper: post a typed message up to the host frame. */
export function postToHost(target: Window, origin: string, msg:
  | { type: 'request_token'; request_id: string }
  | { type: 'resize'; height: number }
  | { type: 'navigate'; path: string }
  | { type: 'toast'; level: ToastLevel; message: string },
): void {
  target.postMessage(msg, origin);
}
