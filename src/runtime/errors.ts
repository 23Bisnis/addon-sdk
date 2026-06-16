export class SignatureError extends Error { constructor(m = 'invalid signature') { super(m); this.name = 'SignatureError'; } }
export class SkewError extends Error { constructor(m = 'timestamp skew exceeded') { super(m); this.name = 'SkewError'; } }
export class ReplayError extends Error { constructor(m = 'nonce replay detected') { super(m); this.name = 'ReplayError'; } }
export class ExpiredError extends Error { constructor(m = 'token expired') { super(m); this.name = 'ExpiredError'; } }
export class AudienceError extends Error { constructor(m = 'audience mismatch') { super(m); this.name = 'AudienceError'; } }
