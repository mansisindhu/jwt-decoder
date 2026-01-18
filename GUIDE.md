# JWT Decoder & Inspector - User Guide

Welcome to the JWT Decoder & Inspector! This guide will help you understand how to use this tool to decode, inspect, and validate JSON Web Tokens.

## Table of Contents

1. [What is a JWT?](#what-is-a-jwt)
2. [Getting Started](#getting-started)
3. [Decoding a Token](#decoding-a-token)
4. [Understanding the Output](#understanding-the-output)
5. [Expiration Status](#expiration-status)
6. [Common Claims](#common-claims)
7. [Validation & Analysis](#validation--analysis)
8. [Error Messages](#error-messages)
9. [Tips & Best Practices](#tips--best-practices)
10. [FAQ](#faq)

---

## What is a JWT?

A JSON Web Token (JWT) is a compact, URL-safe way to represent claims between two parties. It's commonly used for:

- **Authentication**: Proving a user's identity after login
- **Authorization**: Determining what resources a user can access
- **Information Exchange**: Securely transmitting information between parties

A JWT consists of three parts separated by dots (`.`):

```
xxxxx.yyyyy.zzzzz
  │      │      │
  │      │      └── Signature
  │      └── Payload (claims)
  └── Header (algorithm & token type)
```

---

## Getting Started

### Running the Application

1. **Install dependencies** (if not already done):
   ```bash
   cd jwt-decoder
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

### Quick Start

1. Paste your JWT token into the input field
2. Click **"🔍 Decode Token"** (or wait for auto-decode)
3. View the decoded header, payload, and signature
4. Check the validation results and expiration status

---

## Decoding a Token

### Manual Decoding

1. **Paste your token** into the large text area at the top of the page
2. Click the **"🔍 Decode Token"** button
3. The decoded information will appear below

### Auto-Decode

The tool automatically decodes tokens as you type or paste. There's a 500ms delay to prevent decoding while you're still typing.

### Using Sample Tokens

Don't have a token handy? Use the built-in sample tokens:

- **📋 Load Sample Token**: Loads a valid token that expires in 1 hour
- **⏰ Load Expired Token**: Loads an expired token to see how expiration is displayed

### Clearing the Input

Click **"🗑️ Clear"** to reset the input field and clear all results.

---

## Understanding the Output

After decoding a token, you'll see several sections:

### 1. Token Structure (Color-coded)

Your original token is displayed with color-coding:

| Color | Part | Description |
|-------|------|-------------|
| 🟣 Pink | Header | Contains algorithm and token type |
| 🟣 Purple | Payload | Contains the claims (data) |
| 🟢 Green | Signature | Cryptographic signature |

### 2. Header Card

Shows the decoded header in JSON format:

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Common header fields:**
- `alg`: The signing algorithm (e.g., HS256, RS256)
- `typ`: Token type (usually "JWT")
- `kid`: Key ID (used when multiple keys are in use)

### 3. Payload Card

Shows the decoded payload containing all claims:

```json
{
  "sub": "1234567890",
  "name": "John Doe",
  "email": "john@example.com",
  "iat": 1704067200,
  "exp": 1704070800
}
```

This is where the actual data lives - user info, permissions, expiration times, etc.

### 4. Signature Card

Shows the Base64URL-encoded signature. 

> ⚠️ **Note**: This tool does NOT verify signatures. It only displays them. Signature verification requires the secret key or public key and should be done on your server.

---

## Expiration Status

The tool provides clear visual feedback about token expiration:

### ✅ Valid (Green)
```
VALID — This token expires in 45 minutes on Sat, Jan 18, 2025, 2:30:00 PM EST
```
The token is valid and has plenty of time before expiration.

### ⏰ Expiring Soon (Yellow)
```
EXPIRING SOON — This token will expire in 30 minutes on Sat, Jan 18, 2025, 1:00:00 PM EST
```
The token is valid but will expire within the next hour.

### ⚠️ Expiring Very Soon (Yellow)
```
EXPIRING VERY SOON — This token will expire in 3 minutes on Sat, Jan 18, 2025, 12:33:00 PM EST
```
The token is valid but will expire within 5 minutes. Consider refreshing it!

### ⛔ Expired (Red)
```
EXPIRED — This token expired 2 hours ago on Sat, Jan 18, 2025, 10:00:00 AM EST
```
The token has expired and should no longer be accepted.

### ℹ️ No Expiration (Gray)
```
This token has no expiration claim (exp). It will remain valid indefinitely unless revoked.
```
The token doesn't have an `exp` claim. While valid, this is generally not recommended for security.

---

## Common Claims

The tool automatically highlights and explains standard JWT claims:

| Claim | Name | Description |
|-------|------|-------------|
| `iss` | Issuer | Who issued this token (e.g., your auth server URL) |
| `sub` | Subject | Who this token represents (usually a user ID) |
| `aud` | Audience | Who this token is intended for (e.g., your API) |
| `exp` | Expiration Time | When this token expires (Unix timestamp) |
| `nbf` | Not Before | Token not valid before this time |
| `iat` | Issued At | When this token was issued (Unix timestamp) |
| `jti` | JWT ID | Unique identifier for this token |

**Timestamps** are shown both as Unix timestamps and human-readable dates:
```
1704067200
(Sat, Jan 1, 2024, 12:00:00 PM EST)
```

---

## Validation & Analysis

The Validation & Analysis section performs automatic checks on your token:

### ✓ Pass (Green)
Everything looks good for this check.

Examples:
- `Algorithm: HS256 (HMAC using SHA-256)`
- `Token type: JWT`
- `Token expires in 2 hours`

### ⚠️ Warning (Yellow)
Something might need attention but isn't necessarily wrong.

Examples:
- `Algorithm is "none" — This token has no cryptographic signature`
- `No expiration claim (exp) — This token never expires`
- `Token expiring very soon — Less than 5 minutes remaining`
- `Very long token lifetime (365 days) — Consider shorter expiration`

### ✗ Error (Red)
Something is wrong with the token.

Examples:
- `Token has expired`
- `Missing "alg" claim in header`
- `Token expires before it was issued — "exp" is before "iat"`
- `Invalid "exp" claim — Expected a number, got string`

### ℹ Info (Blue)
Informational messages about the token.

Examples:
- `Issuer (iss): https://auth.example.com`
- `Subject (sub): user-123`
- `Signature present (43 characters)`

---

## Error Messages

If your token is invalid, you'll see a clear error message:

### Format Errors

**Wrong number of parts:**
```
Invalid JWT format: Expected 3 parts separated by dots, but found 2.
A valid JWT has the format: header.payload.signature
```

**Invalid characters:**
```
Invalid JWT: Header contains invalid characters.
Only A-Z, a-z, 0-9, -, and _ are allowed.
```

### Decoding Errors

**Invalid Base64:**
```
Failed to decode header: Failed to decode base64 string.
The header must be valid JSON.
```

**Invalid JSON:**
```
Failed to decode payload: Unexpected token in JSON.
The payload must be valid JSON.
```

---

## Tips & Best Practices

### For Developers

1. **Check expiration first**: Always look at the expiration banner before debugging other issues.

2. **Verify timestamps**: If something seems off, check if `iat` is in the past and `exp` is after `iat`.

3. **Look for clock skew**: If tokens appear issued in the future, there may be clock synchronization issues between servers.

4. **Check the algorithm**: Make sure the algorithm matches what your server expects.

5. **Don't trust the payload blindly**: Remember that anyone can decode a JWT. Always verify signatures on your server.

### Security Reminders

- 🔒 **Never paste production tokens with real user data in public tools**
- 🔒 **This tool runs entirely in your browser** - no data is sent to any server
- 🔒 **Signature verification requires the secret/public key** - this tool cannot verify signatures
- 🔒 **Tokens with `alg: none` are insecure** - they have no signature protection

---

## FAQ

### Q: Can this tool verify JWT signatures?

**A:** No. Signature verification requires the secret key (for HMAC algorithms) or public key (for RSA/ECDSA). This tool only decodes and displays the token contents. Always verify signatures on your server.

### Q: Is it safe to paste my JWT here?

**A:** This tool runs entirely in your browser. No data is sent to any server. However, avoid pasting production tokens with sensitive data in any online tool, even local ones, as a security best practice.

### Q: Why does my token show as expired?

**A:** The `exp` (expiration) claim is a Unix timestamp. If the current time is past this timestamp, the token is expired. Check the expiration banner for the exact expiration time.

### Q: What does "token issued in the future" mean?

**A:** The `iat` (issued at) claim is later than the current time. This usually indicates clock synchronization issues between the server that issued the token and your local machine.

### Q: Why is there a warning about no expiration?

**A:** Tokens without an `exp` claim never expire, which is a security risk. An attacker who obtains such a token could use it indefinitely. It's best practice to always include an expiration.

### Q: What algorithms are supported?

**A:** The tool recognizes these standard algorithms:

| Type | Algorithms |
|------|------------|
| HMAC | HS256, HS384, HS512 |
| RSA | RS256, RS384, RS512 |
| ECDSA | ES256, ES384, ES512 |
| RSA-PSS | PS256, PS384, PS512 |
| None | none (insecure) |

### Q: How do I read Unix timestamps?

**A:** Unix timestamps are the number of seconds since January 1, 1970. This tool automatically converts them to human-readable dates in the Common Claims section.

### Q: Can I decode tokens from different identity providers?

**A:** Yes! JWTs are a standard format. Tokens from Auth0, Okta, Keycloak, Firebase, AWS Cognito, and other providers can all be decoded with this tool.

---

## Need Help?

If you encounter issues or have questions:

1. **Check the error message** - It usually explains what's wrong
2. **Try a sample token** - Use the "Load Sample Token" button to verify the tool is working
3. **Check token format** - Make sure you've copied the entire token including all three parts

---

*Happy debugging! 🔐*

---

## Time-Based Claims Deep Dive

The JWT Decoder provides comprehensive handling of time-based claims to help you quickly understand if a token is valid to use.

### Time Claims Overview

| Claim | Purpose | What It Tells You |
|-------|---------|-------------------|
| `iat` | Issued At | When the token was created |
| `nbf` | Not Before | The earliest time the token can be used |
| `exp` | Expiration | When the token becomes invalid |

### Understanding the Time Claims Section

When you decode a token with time-based claims, you'll see a dedicated **Time Claims Section** that includes:

#### 1. Status Header
A color-coded header immediately shows the token's validity:
- 🟢 **Green**: Token is valid and not expiring soon
- 🟡 **Yellow/Orange**: Token is expiring soon or not yet valid
- 🔴 **Red**: Token has expired

#### 2. Progress Bar
If the token has both `iat` and `exp` claims, a visual progress bar shows:
- How much of the token's lifetime has been used
- The current position in the token's validity window
- Time elapsed since issuance and time remaining until expiration

#### 3. Time Claim Cards
Each time claim is displayed in its own card showing:
- The raw Unix timestamp value
- The human-readable date and time
- Contextual status information

#### 4. Token Lifetime Analysis
For tokens with both `iat` and `exp`:
- **Total Lifetime**: The full validity period of the token
- **Time Used**: Percentage of the lifetime that has elapsed
- **Time Left**: Remaining percentage of validity

### Sample Tokens

Test different time scenarios with the sample token buttons:

| Button | What It Does |
|--------|-------------|
| ✅ Valid Token | Loads a token that expires in 1 hour |
| ⏰ Expiring Soon | Loads a token expiring in ~3 minutes |
| ⛔ Expired Token | Loads a token that expired 1 hour ago |
| ⏳ Not Yet Valid | Loads a token with `nbf` set 30 minutes in the future |

### Common Time-Related Issues

#### Token Expired
```
⛔ TOKEN EXPIRED — Expired 2 hours, 30 minutes ago
```
**What it means**: The current time has passed the `exp` value.
**What to do**: Request a new token from your authentication server.

#### Token Not Yet Valid
```
⏳ NOT YET VALID — Will become valid in 30 minutes
```
**What it means**: The `nbf` (Not Before) time hasn't been reached yet.
**What to do**: Wait until the specified time, or check if the token was generated incorrectly.

#### Clock Skew Detected
```
🕐 CLOCK SKEW — Token appears issued in the future
```
**What it means**: The `iat` (Issued At) time is later than your current system time.
**What to do**: Check that your system clock is synchronized (NTP). Server and client times should match.

#### No Expiration Set
```
ℹ️ No expiration claim (exp). Token never expires.
```
**What it means**: The token has no `exp` claim and will be valid indefinitely.
**Security note**: This is generally not recommended. Tokens should have expiration times.

### Real-Time Updates

The time display updates every second, so you can:
- Watch the countdown as a token approaches expiration
- See the exact moment a token expires
- Monitor the progress bar in real-time

### Best Practices for Time Claims

1. **Always set expiration (`exp`)**: Tokens should expire. Short-lived tokens (15 minutes to 1 hour) are more secure.

2. **Use `iat` for auditing**: The issued-at claim helps track when tokens were created.

3. **Use `nbf` sparingly**: Only use "not before" when you need to issue tokens for future use.

4. **Handle clock skew**: Allow a small buffer (30-60 seconds) when validating times to account for clock differences between servers.

5. **Refresh before expiration**: Don't wait until a token expires. Refresh it when ~20% of the lifetime remains.
