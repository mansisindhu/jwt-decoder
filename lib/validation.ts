import { JWTHeader, JWTPayload, getTimeValidity, ALGORITHMS } from './jwt';

// Validation types
export type ValidationItemType = 'pass' | 'warning' | 'error' | 'info';
export type ValidationCategory = 'structure' | 'time' | 'claims' | 'security';

export interface ValidationItem {
  type: ValidationItemType;
  category: ValidationCategory;
  icon: string;
  title: string;
  message: string;
  recommendation?: string;
}

// Expected types for standard claims
const EXPECTED_CLAIM_TYPES: Record<string, string[]> = {
  iss: ['string'],
  sub: ['string'],
  aud: ['string', 'array'],
  exp: ['number'],
  nbf: ['number'],
  iat: ['number'],
  jti: ['string'],
  name: ['string'],
  email: ['string'],
  roles: ['array'],
  scope: ['string'],
  permissions: ['array'],
};

// Helper to get type description
function getTypeOf(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

// Run comprehensive validation checks
export function validateJWTComprehensive(
  header: JWTHeader, 
  payload: JWTPayload, 
  signature: string
): ValidationItem[] {
  const items: ValidationItem[] = [];
  const timeValidity = getTimeValidity(payload);

  // ============================================================
  // STRUCTURE VALIDATION
  // ============================================================
  
  // Algorithm check
  if (header.alg) {
    if (header.alg === 'none') {
      items.push({
        type: 'warning',
        category: 'security',
        icon: '🚨',
        title: 'Unsigned Token',
        message: `Algorithm is "none" — This token has no cryptographic signature.`,
        recommendation: 'Only use unsigned tokens in trusted environments. For production, use HS256, RS256, or ES256.'
      });
    } else if (ALGORITHMS[header.alg]) {
      items.push({
        type: 'pass',
        category: 'structure',
        icon: '✓',
        title: 'Valid Algorithm',
        message: `Using ${header.alg} (${ALGORITHMS[header.alg]})`
      });
    } else {
      items.push({
        type: 'warning',
        category: 'structure',
        icon: '⚠️',
        title: 'Unknown Algorithm',
        message: `Algorithm "${header.alg}" is not a standard JWT algorithm.`,
        recommendation: 'Verify this algorithm is intentional. Standard algorithms include HS256, RS256, ES256.'
      });
    }
  } else {
    items.push({
      type: 'error',
      category: 'structure',
      icon: '✗',
      title: 'Missing Algorithm',
      message: 'The "alg" header claim is required by the JWT specification.',
      recommendation: 'All JWTs must specify an algorithm in the header.'
    });
  }

  // Type check
  if (header.typ) {
    if (header.typ.toUpperCase() === 'JWT') {
      items.push({
        type: 'pass',
        category: 'structure',
        icon: '✓',
        title: 'Token Type',
        message: `Type: ${header.typ}`
      });
    } else {
      items.push({
        type: 'info',
        category: 'structure',
        icon: 'ℹ',
        title: 'Non-Standard Type',
        message: `Token type is "${header.typ}" (typically "JWT").`,
        recommendation: 'This might be intentional for specialized tokens (e.g., "at+jwt" for access tokens).'
      });
    }
  }

  // Signature check
  if (!signature || signature.length === 0) {
    items.push({
      type: 'warning',
      category: 'security',
      icon: '⚠️',
      title: 'Empty Signature',
      message: 'Token has no signature data.',
      recommendation: 'Ensure this is intentional. Unsigned tokens (alg: none) should only be used in trusted contexts.'
    });
  } else {
    items.push({
      type: 'info',
      category: 'structure',
      icon: '🔏',
      title: 'Signature Present',
      message: `Signature: ${signature.length} characters`,
      recommendation: 'Note: This tool does not verify signatures. Always verify on your server.'
    });
  }

  // ============================================================
  // MISSING RECOMMENDED CLAIMS
  // ============================================================
  
  const missingClaims: string[] = [];
  
  if (!payload.iss) {
    missingClaims.push('iss (issuer)');
  }
  if (!payload.sub) {
    missingClaims.push('sub (subject)');
  }
  if (!payload.aud) {
    missingClaims.push('aud (audience)');
  }
  
  if (missingClaims.length > 0) {
    items.push({
      type: 'warning',
      category: 'claims',
      icon: '📋',
      title: 'Missing Recommended Claims',
      message: `Token is missing: ${missingClaims.join(', ')}`,
      recommendation: 'While not required, these claims help identify the token\'s purpose. "iss" identifies who created it, "sub" identifies who it represents, and "aud" identifies who should accept it.'
    });
  } else {
    items.push({
      type: 'pass',
      category: 'claims',
      icon: '✓',
      title: 'Complete Identity Claims',
      message: 'Token has issuer (iss), subject (sub), and audience (aud) claims.'
    });
  }

  // ============================================================
  // DATA TYPE VALIDATION
  // ============================================================
  
  const typeIssues: string[] = [];
  
  for (const [claim, expectedTypes] of Object.entries(EXPECTED_CLAIM_TYPES)) {
    if (payload[claim] !== undefined) {
      const actualType = getTypeOf(payload[claim]);
      if (!expectedTypes.includes(actualType)) {
        typeIssues.push(`"${claim}" is ${actualType} (expected ${expectedTypes.join(' or ')})`);
      }
    }
  }
  
  if (typeIssues.length > 0) {
    items.push({
      type: 'warning',
      category: 'claims',
      icon: '🔤',
      title: 'Unexpected Data Types',
      message: `Some claims have unexpected types: ${typeIssues.join('; ')}`,
      recommendation: 'While JWT allows any JSON types, using non-standard types may cause compatibility issues with JWT libraries.'
    });
  }

  // Check for null values in claims
  const nullClaims = Object.entries(payload)
    .filter(([, value]) => value === null)
    .map(([key]) => key);
  
  if (nullClaims.length > 0) {
    items.push({
      type: 'warning',
      category: 'claims',
      icon: '⚠️',
      title: 'Null Claim Values',
      message: `These claims have null values: ${nullClaims.join(', ')}`,
      recommendation: 'Null values in JWTs are legal but unusual. Consider omitting the claim entirely or using an empty string.'
    });
  }

  // ============================================================
  // TIME CLAIM VALIDATION
  // ============================================================
  
  // Expiration
  if (payload.exp !== undefined) {
    if (typeof payload.exp !== 'number') {
      items.push({
        type: 'error',
        category: 'time',
        icon: '✗',
        title: 'Invalid Expiration Type',
        message: `"exp" should be a number (Unix timestamp), got ${typeof payload.exp}.`,
        recommendation: 'The exp claim must be a NumericDate (seconds since Unix epoch).'
      });
    } else if (timeValidity.isExpired) {
      items.push({
        type: 'error',
        category: 'time',
        icon: '⛔',
        title: 'Token Expired',
        message: `Expired ${timeValidity.expInfo.timeExpiredAgo} ago on ${timeValidity.expInfo.expirationDate}`,
        recommendation: 'This token should not be accepted. Request a new token from your auth server.'
      });
    } else if (timeValidity.expInfo.urgencyLevel === 'critical' || timeValidity.expInfo.urgencyLevel === 'high') {
      items.push({
        type: 'warning',
        category: 'time',
        icon: '🚨',
        title: 'Expiring Very Soon',
        message: `Only ${timeValidity.expInfo.timeRemaining} remaining!`,
        recommendation: 'Consider refreshing this token soon to avoid disruption.'
      });
    } else if (timeValidity.expInfo.urgencyLevel === 'medium') {
      items.push({
        type: 'warning',
        category: 'time',
        icon: '⏰',
        title: 'Expiring Soon',
        message: `${timeValidity.expInfo.timeRemaining} remaining.`,
        recommendation: 'Plan to refresh this token before it expires.'
      });
    } else {
      items.push({
        type: 'pass',
        category: 'time',
        icon: '✓',
        title: 'Valid Expiration',
        message: `Expires in ${timeValidity.expInfo.timeRemaining}`
      });
    }
  } else {
    items.push({
      type: 'warning',
      category: 'time',
      icon: '♾️',
      title: 'No Expiration',
      message: 'Token has no "exp" claim and will never expire.',
      recommendation: 'For security, tokens should have an expiration. Consider adding exp with a reasonable lifetime (e.g., 1 hour for access tokens).'
    });
  }

  // Not Before
  if (payload.nbf !== undefined) {
    if (typeof payload.nbf !== 'number') {
      items.push({
        type: 'error',
        category: 'time',
        icon: '✗',
        title: 'Invalid Not-Before Type',
        message: `"nbf" should be a number (Unix timestamp), got ${typeof payload.nbf}.`,
        recommendation: 'The nbf claim must be a NumericDate (seconds since Unix epoch).'
      });
    } else if (timeValidity.isNotYetValid) {
      items.push({
        type: 'warning',
        category: 'time',
        icon: '⏳',
        title: 'Not Yet Valid',
        message: `Token becomes valid in ${timeValidity.nbfInfo.timeUntilValid}`,
        recommendation: `Wait until ${timeValidity.nbfInfo.validFromDate} before using this token.`
      });
    } else {
      items.push({
        type: 'pass',
        category: 'time',
        icon: '✓',
        title: 'Past Not-Before Time',
        message: `Valid since ${timeValidity.nbfInfo.validFromDate}`
      });
    }
  }

  // Issued At
  if (payload.iat !== undefined) {
    if (typeof payload.iat !== 'number') {
      items.push({
        type: 'error',
        category: 'time',
        icon: '✗',
        title: 'Invalid Issued-At Type',
        message: `"iat" should be a number (Unix timestamp), got ${typeof payload.iat}.`,
        recommendation: 'The iat claim must be a NumericDate (seconds since Unix epoch).'
      });
    } else if (timeValidity.hasClockSkew) {
      items.push({
        type: 'warning',
        category: 'time',
        icon: '🕐',
        title: 'Clock Skew Detected',
        message: `Token appears to be issued ${timeValidity.iatInfo.tokenAge} in the future.`,
        recommendation: 'This usually indicates clock synchronization issues between systems. Ensure server clocks are synchronized via NTP.'
      });
    } else {
      items.push({
        type: 'pass',
        category: 'time',
        icon: '✓',
        title: 'Token Age',
        message: `Issued ${timeValidity.iatInfo.tokenAge} ago`
      });
    }
  } else {
    items.push({
      type: 'info',
      category: 'time',
      icon: 'ℹ',
      title: 'No Issued-At Claim',
      message: 'Token has no "iat" claim.',
      recommendation: 'While not required, "iat" helps track token age and is useful for debugging.'
    });
  }

  // ============================================================
  // TIME CONSISTENCY CHECKS
  // ============================================================
  
  // Check exp vs iat
  if (typeof payload.exp === 'number' && typeof payload.iat === 'number') {
    const tokenLifetime = payload.exp - payload.iat;
    
    if (tokenLifetime < 0) {
      items.push({
        type: 'error',
        category: 'time',
        icon: '❌',
        title: 'Invalid Time Sequence',
        message: 'Token expires before it was issued (exp < iat).',
        recommendation: 'This token is malformed. The expiration must be after the issued-at time.'
      });
    } else if (tokenLifetime === 0) {
      items.push({
        type: 'error',
        category: 'time',
        icon: '❌',
        title: 'Zero Lifetime',
        message: 'Token expires at the same instant it was issued (exp = iat).',
        recommendation: 'This token was expired immediately upon creation. Check token generation logic.'
      });
    } else if (tokenLifetime < 60) {
      items.push({
        type: 'warning',
        category: 'time',
        icon: '⚡',
        title: 'Very Short Lifetime',
        message: `Token lifetime is only ${tokenLifetime} seconds.`,
        recommendation: 'Extremely short lifetimes may cause usability issues. Consider whether this is intentional.'
      });
    } else if (tokenLifetime > 86400 * 365) {
      // More than 1 year
      items.push({
        type: 'warning',
        category: 'security',
        icon: '📅',
        title: 'Very Long Lifetime',
        message: `Token lifetime is ${Math.round(tokenLifetime / 86400)} days (${(tokenLifetime / 86400 / 365).toFixed(1)} years).`,
        recommendation: 'Long-lived tokens are a security risk. If compromised, they remain valid for extended periods. Consider shorter lifetimes with refresh tokens.'
      });
    } else if (tokenLifetime > 86400 * 30) {
      // More than 30 days
      items.push({
        type: 'warning',
        category: 'security',
        icon: '⚠️',
        title: 'Long Lifetime',
        message: `Token lifetime is ${Math.round(tokenLifetime / 86400)} days.`,
        recommendation: 'Tokens valid for over 30 days increase security risk. Consider shorter access token lifetimes with refresh tokens for long sessions.'
      });
    } else if (tokenLifetime > 86400) {
      // More than 1 day
      items.push({
        type: 'info',
        category: 'time',
        icon: 'ℹ',
        title: 'Multi-Day Lifetime',
        message: `Token lifetime is ${Math.round(tokenLifetime / 86400)} days.`,
        recommendation: 'This is acceptable for some use cases but consider if shorter lifetimes would improve security.'
      });
    } else {
      items.push({
        type: 'pass',
        category: 'time',
        icon: '✓',
        title: 'Reasonable Lifetime',
        message: `Token lifetime: ${Math.round(tokenLifetime / 60)} minutes`
      });
    }
  }

  // Check nbf vs exp
  if (typeof payload.nbf === 'number' && typeof payload.exp === 'number') {
    if (payload.nbf > payload.exp) {
      items.push({
        type: 'error',
        category: 'time',
        icon: '❌',
        title: 'Invalid Time Window',
        message: 'Not-before time is after expiration (nbf > exp).',
        recommendation: 'This token can never be valid. The not-before time must be before the expiration time.'
      });
    } else if (payload.nbf === payload.exp) {
      items.push({
        type: 'error',
        category: 'time',
        icon: '❌',
        title: 'Zero Validity Window',
        message: 'Not-before equals expiration (nbf = exp).',
        recommendation: 'This token has no valid time window. Check token generation logic.'
      });
    }
  }

  // Check nbf vs iat
  if (typeof payload.nbf === 'number' && typeof payload.iat === 'number') {
    if (payload.nbf < payload.iat) {
      items.push({
        type: 'warning',
        category: 'time',
        icon: '🤔',
        title: 'Unusual Time Sequence',
        message: 'Not-before time is earlier than issued-at time (nbf < iat).',
        recommendation: 'This is unusual. Typically, a token becomes valid at or after it was issued.'
      });
    }
  }

  // Check for far-future timestamps (potential milliseconds vs seconds mistake)
  const now = Date.now() / 1000;
  const farFuture = now + (100 * 365 * 86400); // 100 years
  
  if (typeof payload.exp === 'number' && payload.exp > farFuture) {
    items.push({
      type: 'warning',
      category: 'claims',
      icon: '🔢',
      title: 'Suspicious Timestamp',
      message: 'Expiration timestamp appears to be in milliseconds instead of seconds.',
      recommendation: 'JWT timestamps should be Unix epoch in seconds, not milliseconds. This token may never expire as expected.'
    });
  }
  
  if (typeof payload.iat === 'number' && payload.iat > farFuture) {
    items.push({
      type: 'warning',
      category: 'claims',
      icon: '🔢',
      title: 'Suspicious Timestamp',
      message: 'Issued-at timestamp appears to be in milliseconds instead of seconds.',
      recommendation: 'JWT timestamps should be Unix epoch in seconds, not milliseconds.'
    });
  }

  // ============================================================
  // CLAIM PRESENCE INFO
  // ============================================================
  
  if (payload.iss) {
    items.push({
      type: 'info',
      category: 'claims',
      icon: '🏢',
      title: 'Issuer',
      message: String(payload.iss)
    });
  }

  if (payload.sub) {
    items.push({
      type: 'info',
      category: 'claims',
      icon: '👤',
      title: 'Subject',
      message: String(payload.sub)
    });
  }

  if (payload.aud) {
    const audience = Array.isArray(payload.aud) ? payload.aud.join(', ') : String(payload.aud);
    items.push({
      type: 'info',
      category: 'claims',
      icon: '🎯',
      title: 'Audience',
      message: audience
    });
  }

  if (payload.jti) {
    items.push({
      type: 'info',
      category: 'claims',
      icon: '🔖',
      title: 'Token ID',
      message: String(payload.jti)
    });
  }

  // ============================================================
  // SECURITY CHECKS
  // ============================================================
  
  // Check for sensitive claims
  const sensitiveClaims: string[] = [];
  if (payload.password !== undefined) sensitiveClaims.push('password');
  if (payload.secret !== undefined) sensitiveClaims.push('secret');
  if (payload.private_key !== undefined) sensitiveClaims.push('private_key');
  if (payload.api_key !== undefined) sensitiveClaims.push('api_key');
  if (payload.credit_card !== undefined) sensitiveClaims.push('credit_card');
  if (payload.ssn !== undefined) sensitiveClaims.push('ssn');
  
  if (sensitiveClaims.length > 0) {
    items.push({
      type: 'warning',
      category: 'security',
      icon: '🔓',
      title: 'Sensitive Data Warning',
      message: `Token contains potentially sensitive claims: ${sensitiveClaims.join(', ')}`,
      recommendation: 'JWTs are base64-encoded, not encrypted. Avoid storing sensitive data in tokens as anyone can decode them.'
    });
  }

  // Check for elevated privileges
  const hasAdminClaim = 
    payload.admin === true || 
    payload.isAdmin === true || 
    payload.is_admin === true ||
    payload.role === 'admin' ||
    payload.role === 'superuser' ||
    (Array.isArray(payload.roles) && (payload.roles.includes('admin') || payload.roles.includes('superuser')));
  
  if (hasAdminClaim) {
    items.push({
      type: 'info',
      category: 'security',
      icon: '🛡️',
      title: 'Elevated Privileges',
      message: 'Token contains admin or elevated privilege claims.',
      recommendation: 'Ensure your server validates these claims properly and doesn\'t blindly trust JWT contents.'
    });
  }

  // Check for scope claim
  if (payload.scope) {
    items.push({
      type: 'info',
      category: 'claims',
      icon: '🔐',
      title: 'Scope',
      message: String(payload.scope)
    });
  }

  // Count custom claims
  const standardClaims = ['iss', 'sub', 'aud', 'exp', 'nbf', 'iat', 'jti'];
  const customClaims = Object.keys(payload).filter(k => !standardClaims.includes(k));
  
  if (customClaims.length > 0) {
    items.push({
      type: 'info',
      category: 'claims',
      icon: '📦',
      title: 'Custom Claims',
      message: `${customClaims.length} custom claim(s): ${customClaims.slice(0, 5).join(', ')}${customClaims.length > 5 ? ` and ${customClaims.length - 5} more` : ''}`
    });
  }

  // Token size warning
  const tokenSize = JSON.stringify(payload).length;
  if (tokenSize > 4000) {
    items.push({
      type: 'warning',
      category: 'structure',
      icon: '📏',
      title: 'Large Payload',
      message: `Payload is ${tokenSize} characters.`,
      recommendation: 'Large tokens may cause issues with URL length limits and HTTP headers. Consider storing large data server-side and only keeping references in the token.'
    });
  }

  return items;
}

// Group validation items by category
export function groupValidationItems(items: ValidationItem[]): Record<ValidationCategory, ValidationItem[]> {
  const grouped: Record<ValidationCategory, ValidationItem[]> = {
    structure: [],
    time: [],
    claims: [],
    security: []
  };

  for (const item of items) {
    grouped[item.category].push(item);
  }

  return grouped;
}

// Get summary of validation results
export function getValidationSummary(items: ValidationItem[]): {
  errors: number;
  warnings: number;
  passed: number;
  info: number;
  isValid: boolean;
} {
  const summary = {
    errors: items.filter(i => i.type === 'error').length,
    warnings: items.filter(i => i.type === 'warning').length,
    passed: items.filter(i => i.type === 'pass').length,
    info: items.filter(i => i.type === 'info').length,
    isValid: true
  };
  
  summary.isValid = summary.errors === 0;
  
  return summary;
}
