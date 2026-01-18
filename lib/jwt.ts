// Types for JWT decoding
export interface JWTHeader {
  alg?: string;
  typ?: string;
  kid?: string;
  [key: string]: unknown;
}

export interface JWTPayload {
  iss?: string;
  sub?: string;
  aud?: string | string[];
  exp?: number;
  nbf?: number;
  iat?: number;
  jti?: string;
  [key: string]: unknown;
}

export interface DecodedJWT {
  header: JWTHeader;
  payload: JWTPayload;
  signature: string;
  rawParts: [string, string, string];
}

export interface DecodeError {
  message: string;
  part?: 'header' | 'payload' | 'signature' | 'format';
}

export type DecodeResult = 
  | { success: true; data: DecodedJWT }
  | { success: false; error: DecodeError };

// Common JWT claims with descriptions
export const COMMON_CLAIMS: Record<string, { name: string; description: string }> = {
  iss: { name: 'Issuer', description: 'Who issued this token' },
  sub: { name: 'Subject', description: 'Who this token represents' },
  aud: { name: 'Audience', description: 'Who this token is intended for' },
  exp: { name: 'Expiration Time', description: 'When this token expires (Unix timestamp)' },
  nbf: { name: 'Not Before', description: 'Token not valid before this time' },
  iat: { name: 'Issued At', description: 'When this token was issued (Unix timestamp)' },
  jti: { name: 'JWT ID', description: 'Unique identifier for this token' },
};

// Algorithm descriptions
export const ALGORITHMS: Record<string, string> = {
  HS256: 'HMAC using SHA-256',
  HS384: 'HMAC using SHA-384',
  HS512: 'HMAC using SHA-512',
  RS256: 'RSA using SHA-256',
  RS384: 'RSA using SHA-384',
  RS512: 'RSA using SHA-512',
  ES256: 'ECDSA using P-256 and SHA-256',
  ES384: 'ECDSA using P-384 and SHA-384',
  ES512: 'ECDSA using P-521 and SHA-512',
  PS256: 'RSA-PSS using SHA-256',
  PS384: 'RSA-PSS using SHA-384',
  PS512: 'RSA-PSS using SHA-512',
  none: 'No digital signature',
};

// Base64URL decode
export function base64UrlDecode(str: string): string {
  // Replace URL-safe characters
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  
  // Add padding if necessary
  const padding = base64.length % 4;
  if (padding === 2) {
    base64 += '==';
  } else if (padding === 3) {
    base64 += '=';
  } else if (padding === 1) {
    throw new Error('Invalid base64 string: incorrect padding');
  }

  try {
    const decoded = atob(base64);
    // Handle UTF-8 encoding
    return decodeURIComponent(
      decoded.split('').map(c => 
        '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
      ).join('')
    );
  } catch {
    throw new Error('Failed to decode base64 string');
  }
}

// Main decode function
export function decodeJWT(token: string): DecodeResult {
  const trimmedToken = token.trim();
  
  if (!trimmedToken) {
    return {
      success: false,
      error: { message: 'Please enter a JWT token to decode.', part: 'format' }
    };
  }

  // Split the token
  const parts = trimmedToken.split('.');
  
  if (parts.length !== 3) {
    return {
      success: false,
      error: {
        message: `Invalid JWT format: Expected 3 parts separated by dots, but found ${parts.length}. A valid JWT has the format: header.payload.signature`,
        part: 'format'
      }
    };
  }

  const [headerB64, payloadB64, signatureB64] = parts;

  // Validate base64 format
  const base64UrlRegex = /^[A-Za-z0-9_-]*$/;
  
  if (!base64UrlRegex.test(headerB64)) {
    return {
      success: false,
      error: {
        message: 'Invalid JWT: Header contains invalid characters. Only A-Z, a-z, 0-9, -, and _ are allowed.',
        part: 'header'
      }
    };
  }

  if (!base64UrlRegex.test(payloadB64)) {
    return {
      success: false,
      error: {
        message: 'Invalid JWT: Payload contains invalid characters. Only A-Z, a-z, 0-9, -, and _ are allowed.',
        part: 'payload'
      }
    };
  }

  if (!base64UrlRegex.test(signatureB64)) {
    return {
      success: false,
      error: {
        message: 'Invalid JWT: Signature contains invalid characters. Only A-Z, a-z, 0-9, -, and _ are allowed.',
        part: 'signature'
      }
    };
  }

  let header: JWTHeader;
  let payload: JWTPayload;

  // Decode header
  try {
    const headerJson = base64UrlDecode(headerB64);
    header = JSON.parse(headerJson);
  } catch (e) {
    return {
      success: false,
      error: {
        message: `Failed to decode header: ${e instanceof Error ? e.message : 'Unknown error'}. The header must be valid JSON.`,
        part: 'header'
      }
    };
  }

  // Decode payload
  try {
    const payloadJson = base64UrlDecode(payloadB64);
    payload = JSON.parse(payloadJson);
  } catch (e) {
    return {
      success: false,
      error: {
        message: `Failed to decode payload: ${e instanceof Error ? e.message : 'Unknown error'}. The payload must be valid JSON.`,
        part: 'payload'
      }
    };
  }

  return {
    success: true,
    data: {
      header,
      payload,
      signature: signatureB64,
      rawParts: [headerB64, payloadB64, signatureB64]
    }
  };
}

// ============================================================
// TIME-RELATED UTILITIES
// ============================================================

// Format timestamp to readable date
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short'
  });
}

// Format timestamp to short date (without weekday)
export function formatTimestampShort(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

// Format timestamp to ISO string
export function formatTimestampISO(timestamp: number): string {
  return new Date(timestamp * 1000).toISOString();
}

// Get detailed time difference with multiple units
export function getDetailedTimeDifference(timestamp: number): {
  totalSeconds: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  formatted: string;
  shortFormatted: string;
} {
  const now = Date.now() / 1000;
  const diff = timestamp - now;
  const isPast = diff < 0;
  const absDiff = Math.abs(diff);
  
  const days = Math.floor(absDiff / 86400);
  const hours = Math.floor((absDiff % 86400) / 3600);
  const minutes = Math.floor((absDiff % 3600) / 60);
  const seconds = Math.floor(absDiff % 60);
  
  // Build formatted string
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);
  if (hours > 0) parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
  if (minutes > 0) parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds} second${seconds !== 1 ? 's' : ''}`);
  
  const formatted = parts.join(', ');
  
  // Short format (just the two largest units)
  const shortFormatted = parts.slice(0, 2).join(', ');
  
  return {
    totalSeconds: absDiff,
    days,
    hours,
    minutes,
    seconds,
    isPast,
    formatted,
    shortFormatted
  };
}

// Get time difference in human readable format (simple version)
export function getTimeDifference(timestamp: number): string {
  const diff = getDetailedTimeDifference(timestamp);
  return diff.shortFormatted;
}

// Calculate percentage of time elapsed (for progress bars)
export function getTimeProgress(iat: number, exp: number): {
  elapsed: number;
  remaining: number;
  total: number;
  percentElapsed: number;
  percentRemaining: number;
  isExpired: boolean;
} {
  const now = Date.now() / 1000;
  const total = exp - iat;
  const elapsed = now - iat;
  const remaining = exp - now;
  const isExpired = remaining <= 0;
  
  const percentElapsed = Math.min(100, Math.max(0, (elapsed / total) * 100));
  const percentRemaining = Math.max(0, 100 - percentElapsed);
  
  return {
    elapsed,
    remaining,
    total,
    percentElapsed,
    percentRemaining,
    isExpired
  };
}

// Expiration status
export type ExpirationStatus = 'valid' | 'expired' | 'expiring-soon' | 'expiring-very-soon' | 'no-exp';

export interface ExpirationInfo {
  status: ExpirationStatus;
  message: string;
  timeRemaining?: string;
  timeExpiredAgo?: string;
  expirationDate?: string;
  isUsable: boolean;
  urgencyLevel: 'none' | 'low' | 'medium' | 'high' | 'critical';
}

export function getExpirationStatus(exp?: number): ExpirationInfo {
  if (exp === undefined || exp === null) {
    return {
      status: 'no-exp',
      message: 'This token has no expiration claim (exp). It will remain valid indefinitely unless revoked.',
      isUsable: true,
      urgencyLevel: 'low'
    };
  }

  if (typeof exp !== 'number' || isNaN(exp)) {
    return {
      status: 'expired',
      message: 'Invalid expiration claim: The "exp" value is not a valid number.',
      isUsable: false,
      urgencyLevel: 'critical'
    };
  }

  const now = Date.now() / 1000;
  const diff = exp - now;
  const expirationDate = formatTimestamp(exp);
  const timeDiff = getDetailedTimeDifference(exp);

  if (diff < 0) {
    // Expired
    return {
      status: 'expired',
      message: `EXPIRED — This token expired ${timeDiff.shortFormatted} ago`,
      timeExpiredAgo: timeDiff.formatted,
      expirationDate,
      isUsable: false,
      urgencyLevel: 'critical'
    };
  } else if (diff < 60) {
    // Less than 1 minute
    return {
      status: 'expiring-very-soon',
      message: `EXPIRING IN SECONDS — Only ${timeDiff.seconds} seconds remaining!`,
      timeRemaining: timeDiff.formatted,
      expirationDate,
      isUsable: true,
      urgencyLevel: 'critical'
    };
  } else if (diff < 300) {
    // Less than 5 minutes
    return {
      status: 'expiring-very-soon',
      message: `EXPIRING VERY SOON — Only ${timeDiff.shortFormatted} remaining`,
      timeRemaining: timeDiff.formatted,
      expirationDate,
      isUsable: true,
      urgencyLevel: 'high'
    };
  } else if (diff < 900) {
    // Less than 15 minutes
    return {
      status: 'expiring-soon',
      message: `EXPIRING SOON — ${timeDiff.shortFormatted} remaining`,
      timeRemaining: timeDiff.formatted,
      expirationDate,
      isUsable: true,
      urgencyLevel: 'medium'
    };
  } else if (diff < 3600) {
    // Less than 1 hour
    return {
      status: 'expiring-soon',
      message: `EXPIRING WITHIN THE HOUR — ${timeDiff.shortFormatted} remaining`,
      timeRemaining: timeDiff.formatted,
      expirationDate,
      isUsable: true,
      urgencyLevel: 'low'
    };
  } else {
    // Valid with time remaining
    return {
      status: 'valid',
      message: `VALID — Expires in ${timeDiff.shortFormatted}`,
      timeRemaining: timeDiff.formatted,
      expirationDate,
      isUsable: true,
      urgencyLevel: 'none'
    };
  }
}

// NBF (Not Before) status
export type NbfStatus = 'valid' | 'not-yet-valid' | 'no-nbf' | 'invalid';

export interface NbfInfo {
  status: NbfStatus;
  message: string;
  validFromDate?: string;
  timeUntilValid?: string;
  isUsable: boolean;
}

export function getNbfStatus(nbf?: number): NbfInfo {
  if (nbf === undefined || nbf === null) {
    return {
      status: 'no-nbf',
      message: 'No "not before" claim (nbf). Token validity is not time-restricted at the start.',
      isUsable: true
    };
  }

  if (typeof nbf !== 'number' || isNaN(nbf)) {
    return {
      status: 'invalid',
      message: 'Invalid "not before" claim: The "nbf" value is not a valid number.',
      isUsable: false
    };
  }

  const now = Date.now() / 1000;
  const diff = nbf - now;
  const validFromDate = formatTimestamp(nbf);
  const timeDiff = getDetailedTimeDifference(nbf);

  if (diff > 0) {
    return {
      status: 'not-yet-valid',
      message: `NOT YET VALID — This token will become valid in ${timeDiff.shortFormatted}`,
      validFromDate,
      timeUntilValid: timeDiff.formatted,
      isUsable: false
    };
  } else {
    return {
      status: 'valid',
      message: `Token has been valid since ${validFromDate}`,
      validFromDate,
      isUsable: true
    };
  }
}

// IAT (Issued At) status
export type IatStatus = 'valid' | 'future' | 'no-iat' | 'invalid';

export interface IatInfo {
  status: IatStatus;
  message: string;
  issuedDate?: string;
  tokenAge?: string;
  isValid: boolean;
}

export function getIatStatus(iat?: number): IatInfo {
  if (iat === undefined || iat === null) {
    return {
      status: 'no-iat',
      message: 'No "issued at" claim (iat). Cannot determine when this token was created.',
      isValid: true // Not having iat is technically valid
    };
  }

  if (typeof iat !== 'number' || isNaN(iat)) {
    return {
      status: 'invalid',
      message: 'Invalid "issued at" claim: The "iat" value is not a valid number.',
      isValid: false
    };
  }

  const now = Date.now() / 1000;
  const diff = iat - now;
  const issuedDate = formatTimestamp(iat);
  const timeDiff = getDetailedTimeDifference(iat);

  if (diff > 60) {
    // More than 60 seconds in the future (allowing for some clock skew)
    return {
      status: 'future',
      message: `CLOCK SKEW DETECTED — Token appears to be issued ${timeDiff.shortFormatted} in the future`,
      issuedDate,
      tokenAge: `${timeDiff.formatted} in the future`,
      isValid: false
    };
  } else {
    return {
      status: 'valid',
      message: `Token was issued ${timeDiff.shortFormatted} ago`,
      issuedDate,
      tokenAge: timeDiff.formatted,
      isValid: true
    };
  }
}

// Combined time validity check
export interface TimeValidityResult {
  isCurrentlyValid: boolean;
  isExpired: boolean;
  isNotYetValid: boolean;
  hasClockSkew: boolean;
  overallStatus: 'valid' | 'expired' | 'not-yet-valid' | 'invalid' | 'no-time-claims';
  overallMessage: string;
  expInfo: ExpirationInfo;
  nbfInfo: NbfInfo;
  iatInfo: IatInfo;
  tokenLifetime?: {
    total: string;
    elapsed: string;
    remaining: string;
    percentUsed: number;
  };
}

export function getTimeValidity(payload: JWTPayload): TimeValidityResult {
  const expInfo = getExpirationStatus(payload.exp);
  const nbfInfo = getNbfStatus(payload.nbf);
  const iatInfo = getIatStatus(payload.iat);
  
  const isExpired = expInfo.status === 'expired';
  const isNotYetValid = nbfInfo.status === 'not-yet-valid';
  const hasClockSkew = iatInfo.status === 'future';
  
  const isCurrentlyValid = !isExpired && !isNotYetValid && !hasClockSkew;
  
  // Calculate token lifetime if we have both iat and exp
  let tokenLifetime: TimeValidityResult['tokenLifetime'];
  if (typeof payload.iat === 'number' && typeof payload.exp === 'number') {
    const progress = getTimeProgress(payload.iat, payload.exp);
    const totalDiff = getDetailedTimeDifference(payload.iat);
    const remainingDiff = getDetailedTimeDifference(payload.exp);
    
    tokenLifetime = {
      total: `${Math.round(progress.total / 60)} minutes`,
      elapsed: totalDiff.formatted,
      remaining: progress.isExpired ? '0 seconds' : remainingDiff.formatted,
      percentUsed: Math.round(progress.percentElapsed)
    };
    
    // Better formatting for total
    if (progress.total >= 86400) {
      tokenLifetime.total = `${Math.round(progress.total / 86400)} days`;
    } else if (progress.total >= 3600) {
      tokenLifetime.total = `${Math.round(progress.total / 3600)} hours`;
    }
  }
  
  // Determine overall status and message
  let overallStatus: TimeValidityResult['overallStatus'];
  let overallMessage: string;
  
  if (!payload.exp && !payload.nbf && !payload.iat) {
    overallStatus = 'no-time-claims';
    overallMessage = 'This token has no time-based claims. Cannot determine temporal validity.';
  } else if (isExpired) {
    overallStatus = 'expired';
    overallMessage = `❌ TOKEN EXPIRED — ${expInfo.message}`;
  } else if (isNotYetValid) {
    overallStatus = 'not-yet-valid';
    overallMessage = `⏳ NOT YET VALID — ${nbfInfo.message}`;
  } else if (hasClockSkew) {
    overallStatus = 'invalid';
    overallMessage = `⚠️ CLOCK SKEW — ${iatInfo.message}`;
  } else {
    overallStatus = 'valid';
    overallMessage = `✅ TOKEN IS VALID — ${expInfo.message}`;
  }
  
  return {
    isCurrentlyValid,
    isExpired,
    isNotYetValid,
    hasClockSkew,
    overallStatus,
    overallMessage,
    expInfo,
    nbfInfo,
    iatInfo,
    tokenLifetime
  };
}

// Validation types
export type ValidationItemType = 'pass' | 'warning' | 'error' | 'info';

export interface ValidationItem {
  type: ValidationItemType;
  icon: string;
  message: string;
}

// Run validation checks
export function validateJWT(header: JWTHeader, payload: JWTPayload, signature: string): ValidationItem[] {
  const items: ValidationItem[] = [];

  // Check algorithm
  if (header.alg) {
    if (header.alg === 'none') {
      items.push({
        type: 'warning',
        icon: '⚠️',
        message: `Algorithm is "none" — This token has no cryptographic signature. This is generally insecure and should only be used in trusted environments.`
      });
    } else if (ALGORITHMS[header.alg]) {
      items.push({
        type: 'pass',
        icon: '✓',
        message: `Algorithm: ${header.alg} (${ALGORITHMS[header.alg]})`
      });
    } else {
      items.push({
        type: 'warning',
        icon: '⚠️',
        message: `Unknown algorithm: ${header.alg} — This may not be a standard JWT algorithm.`
      });
    }
  } else {
    items.push({
      type: 'error',
      icon: '✗',
      message: 'Missing "alg" claim in header — This is required by the JWT specification.'
    });
  }

  // Check type
  if (header.typ) {
    if (header.typ.toUpperCase() === 'JWT') {
      items.push({
        type: 'pass',
        icon: '✓',
        message: `Token type: ${header.typ}`
      });
    } else {
      items.push({
        type: 'info',
        icon: 'ℹ',
        message: `Token type: ${header.typ} (non-standard, typically "JWT")`
      });
    }
  }

  // Time-based validations using the new utilities
  const timeValidity = getTimeValidity(payload);
  
  // Expiration
  if (payload.exp !== undefined) {
    if (typeof payload.exp !== 'number') {
      items.push({
        type: 'error',
        icon: '✗',
        message: `Invalid "exp" claim — Expected a number (Unix timestamp), got ${typeof payload.exp}.`
      });
    } else if (timeValidity.isExpired) {
      items.push({
        type: 'error',
        icon: '⛔',
        message: `Token has expired — Expired ${timeValidity.expInfo.timeExpiredAgo} ago on ${timeValidity.expInfo.expirationDate}`
      });
    } else if (timeValidity.expInfo.urgencyLevel === 'critical') {
      items.push({
        type: 'error',
        icon: '🚨',
        message: `Token expiring in seconds! ${timeValidity.expInfo.timeRemaining} remaining.`
      });
    } else if (timeValidity.expInfo.urgencyLevel === 'high') {
      items.push({
        type: 'warning',
        icon: '⚠️',
        message: `Token expiring very soon — ${timeValidity.expInfo.timeRemaining} remaining.`
      });
    } else if (timeValidity.expInfo.urgencyLevel === 'medium') {
      items.push({
        type: 'warning',
        icon: '⏰',
        message: `Token expiring soon — ${timeValidity.expInfo.timeRemaining} remaining.`
      });
    } else {
      items.push({
        type: 'pass',
        icon: '✓',
        message: `Token expires in ${timeValidity.expInfo.timeRemaining}`
      });
    }
  } else {
    items.push({
      type: 'warning',
      icon: '⚠️',
      message: 'No expiration claim (exp) — This token never expires. Consider adding an expiration for security.'
    });
  }

  // Not Before (nbf)
  if (payload.nbf !== undefined) {
    if (typeof payload.nbf !== 'number') {
      items.push({
        type: 'error',
        icon: '✗',
        message: `Invalid "nbf" claim — Expected a number (Unix timestamp), got ${typeof payload.nbf}.`
      });
    } else if (timeValidity.isNotYetValid) {
      items.push({
        type: 'warning',
        icon: '⏳',
        message: `Token not yet valid — Will become valid in ${timeValidity.nbfInfo.timeUntilValid} on ${timeValidity.nbfInfo.validFromDate}`
      });
    } else {
      items.push({
        type: 'pass',
        icon: '✓',
        message: `Token is past its "not before" time (${timeValidity.nbfInfo.validFromDate})`
      });
    }
  }

  // Issued At (iat)
  if (payload.iat !== undefined) {
    if (typeof payload.iat !== 'number') {
      items.push({
        type: 'error',
        icon: '✗',
        message: `Invalid "iat" claim — Expected a number (Unix timestamp), got ${typeof payload.iat}.`
      });
    } else if (timeValidity.hasClockSkew) {
      items.push({
        type: 'warning',
        icon: '🕐',
        message: `Clock skew detected — Token appears issued in the future (${timeValidity.iatInfo.tokenAge}). Check server/client time sync.`
      });
    } else {
      items.push({
        type: 'pass',
        icon: '✓',
        message: `Token age: ${timeValidity.iatInfo.tokenAge} (issued on ${timeValidity.iatInfo.issuedDate})`
      });
    }
  }

  // Token lifetime analysis
  if (timeValidity.tokenLifetime) {
    items.push({
      type: 'info',
      icon: '📊',
      message: `Token lifetime: ${timeValidity.tokenLifetime.total} total, ${timeValidity.tokenLifetime.percentUsed}% used`
    });
  }

  // Check for common claims
  if (payload.iss) {
    items.push({
      type: 'info',
      icon: 'ℹ',
      message: `Issuer (iss): ${payload.iss}`
    });
  }

  if (payload.sub) {
    items.push({
      type: 'info',
      icon: 'ℹ',
      message: `Subject (sub): ${payload.sub}`
    });
  }

  if (payload.aud) {
    const audience = Array.isArray(payload.aud) ? payload.aud.join(', ') : payload.aud;
    items.push({
      type: 'info',
      icon: 'ℹ',
      message: `Audience (aud): ${audience}`
    });
  }

  // Check signature presence
  if (!signature || signature.length === 0) {
    items.push({
      type: 'warning',
      icon: '⚠️',
      message: 'Empty signature — Token may be using "none" algorithm or is malformed.'
    });
  } else {
    items.push({
      type: 'info',
      icon: 'ℹ',
      message: `Signature present (${signature.length} characters) — Note: This tool does not verify the signature.`
    });
  }

  // Check for potential security issues
  if (payload.admin === true || payload.isAdmin === true || payload.role === 'admin') {
    items.push({
      type: 'info',
      icon: '🛡️',
      message: 'Token contains admin/elevated privileges claims. Ensure proper validation on your server.'
    });
  }

  // Check exp vs iat sanity
  if (payload.exp && payload.iat && typeof payload.exp === 'number' && typeof payload.iat === 'number') {
    const tokenLifetime = payload.exp - payload.iat;
    if (tokenLifetime < 0) {
      items.push({
        type: 'error',
        icon: '✗',
        message: 'Token expires before it was issued — "exp" is before "iat". This token is invalid.'
      });
    } else if (tokenLifetime > 31536000) {
      items.push({
        type: 'warning',
        icon: '⚠️',
        message: `Very long token lifetime (${Math.round(tokenLifetime / 86400)} days) — Consider shorter expiration for security.`
      });
    }
  }

  // Check nbf vs iat consistency
  if (payload.nbf && payload.iat && typeof payload.nbf === 'number' && typeof payload.iat === 'number') {
    if (payload.nbf < payload.iat) {
      items.push({
        type: 'warning',
        icon: '⚠️',
        message: 'Token "not before" time is earlier than "issued at" time. This is unusual.'
      });
    }
  }

  return items;
}

// Generate sample tokens
export function generateSampleToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 3600; // 1 hour from now

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: '1234567890',
    name: 'John Doe',
    email: 'john.doe@example.com',
    iss: 'https://example.com',
    aud: 'https://api.example.com',
    iat: now,
    exp: exp,
    roles: ['user', 'editor']
  };

  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const signature = 'SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export function generateExpiredToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const exp = now - 3600; // 1 hour ago
  const iat = now - 7200; // 2 hours ago

  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    sub: 'user-456',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    iss: 'https://auth.example.com',
    aud: ['https://api.example.com', 'https://app.example.com'],
    iat: iat,
    exp: exp,
    jti: 'abc123-unique-id'
  };

  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const signature = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9';

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

// Generate a token with nbf in the future (not yet valid)
export function generateNotYetValidToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const nbf = now + 1800; // Valid in 30 minutes
  const exp = now + 7200; // Expires in 2 hours

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: 'user-789',
    name: 'Future User',
    iss: 'https://example.com',
    iat: now,
    nbf: nbf,
    exp: exp
  };

  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const signature = 'abc123NotYetValidSignature';

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

// Generate a token expiring very soon
export function generateExpiringSoonToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 180; // Expires in 3 minutes
  const iat = now - 3420; // Issued 57 minutes ago

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: 'user-urgent',
    name: 'Urgent User',
    iss: 'https://example.com',
    iat: iat,
    exp: exp
  };

  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const signature = 'urgentTokenSignature123';

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

// Generate a token with missing claims (for validation testing)
export function generateMinimalToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 3600;

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    // Only exp, no iss, sub, aud, iat
    exp: exp,
    data: 'some data'
  };

  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const signature = 'minimalTokenSignature123';

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

// Generate a token with long validity period
export function generateLongLivedToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + (365 * 86400); // 1 year

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: 'user-long-lived',
    iss: 'https://example.com',
    aud: 'https://api.example.com',
    iat: now,
    exp: exp,
    name: 'Long Lived User'
  };

  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(payload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const signature = 'longLivedTokenSignature';

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}
