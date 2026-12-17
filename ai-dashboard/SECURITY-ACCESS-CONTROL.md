# Torishin AI — Authentication & Access Control Design

Status: design baseline; not yet deployed or active.

## Initial administrator
- Bootstrap administrator email supplied by the owner: cungchiasetamtrangbuon@gmail.com
- This email is an identity hint for the one-time bootstrap process, not a client-side authorization rule.
- Do not place this email, role grants, tokens, passwords, or API secrets in public frontend JavaScript.
- The server must verify the Firebase Authentication ID token and then look up the user's role in a server-controlled access registry.
- Only an existing active administrator may grant or revoke roles after bootstrap.
- Bootstrap must be one-time and fail closed if an administrator already exists.

## Authentication
Use Firebase Authentication for sign-in (email/password or Google provider after owner chooses). Do not implement custom password storage.
1. User signs in through Firebase Authentication.
2. Frontend obtains a short-lived Firebase ID token.
3. Frontend sends the ID token to the Torishin AI backend over HTTPS.
4. Backend validates token signature, issuer, audience/project ID, expiry, and subject using Google's published signing keys or a maintained JWT verification library.
5. Backend reads the user's active role from a server-controlled access registry.
6. Backend authorizes each API route and data scope on every request.
7. Sign-out clears client auth state; server endpoints must reject expired, revoked, disabled, or unlisted users.

## Role matrix (initial)
| Capability | Admin | Manager |
|---|---:|---:|
| View executive dashboard | Yes | Yes |
| View CFO reports | Yes | Yes |
| Use CFO AI analysis | Yes | Yes |
| View approved daily revenue and expense categories | Yes | Yes |
| Manage users and roles | Yes | No |
| Change system/security settings | Yes | No |
| View payroll or personal staff records | No by default | No |
| Write to source financial records | No | No |

Payroll and personal staff data remain excluded from the current read-only MCP connector. Any future access requires a separate explicit policy and data scope.

## Backend and secrets
- Browser code must never contain TORISHIN_AI_TOKEN, AI provider keys, Firebase Admin credentials, or any privileged service credential.
- Browser must not call the MCP endpoint directly with a shared bearer token.
- Add a separate authenticated backend API/BFF that validates Firebase ID tokens and authorizes roles before accessing the read-only financial data adapter.
- Keep the MCP bearer token only as a Cloudflare Worker Secret; backend-to-MCP calls only.
- Use HTTPS, strict CORS allowlist for the deployed dashboard origin, JSON content-type checks, request size limits, rate limits, no-store cache headers, and generic client-facing errors.
- Do not log ID tokens, passwords, bearer tokens, financial payloads, or personal information.
- Use least privilege; no financial write endpoints in the CFO MVP.

## Data access boundaries
Current MCP connector only exposes:
- torishin_rev/months
- torishin_rev/data/Tn/doanhThu
- torishin_rev/data/Tn/thucPham
- torishin_rev/data/Tn/ruou
- torishin_rev/data/Tn/chiKhac

It excludes bangLuong, attendance, bookings, leave requests, and staff personal data.
Important: the existing Firebase Realtime Database Rules are public read/write. The MCP token does not protect direct Firebase REST access. This remains a material security risk until rules are changed and access is tested. Do not claim the database is private.

## Account lifecycle
- Admin invites/adds a manager by email from an admin-only screen.
- Manager account is created through Firebase Authentication invitation/sign-up flow; role remains pending until admin approves.
- Admin can disable/revoke a user in the server-side registry.
- Removing a role must take effect on the next backend request; do not rely only on hiding UI controls.
- Keep an audit record for role grants, revocations, and security setting changes (actor, target, action, timestamp); avoid storing secrets or unnecessary personal data.

## Implementation stages
1. Add sign-in UI and Firebase Auth client configuration using public Firebase web config only.
2. Implement backend ID-token verification and server-side role registry.
3. Implement one-time admin bootstrap for the supplied email, with a guarded setup process.
4. Protect CFO API routes and verify role checks server-side.
5. Add admin-only user management so managers can be added later without code edits.
6. Test unauthenticated, unlisted, manager, admin, expired-token, disabled-user, and cross-origin cases.
7. Only after tests, deploy behind the intended private dashboard URL.

## Not yet implemented
This document is a design specification. No login is active, no user has been provisioned, no email invitation has been sent, and no production Firebase Rules or live data have been changed.

## Google sign-in selection and Firebase setup
The selected sign-in method is Google via Firebase Authentication.
- Enable Google provider in Firebase Console → Authentication → Sign-in method.
- Register the final dashboard hostname in Authentication → Settings → Authorized domains.
- Create/register a Firebase Web App in Project settings → General → Your apps.
- Copy only the Web App config values into `firebase-config.js`: apiKey, authDomain, projectId, appId, and the existing databaseURL.
- Firebase Web App config is public client configuration; it is not a server credential. Never add service-account JSON or private keys.
- The existing project ID is `torishin-ace11`; confirm the actual authDomain and appId from Firebase Console rather than guessing.
- Test Google sign-in only on the final authorized HTTPS domain (localhost may be used for local development).

## Current Google sign-in scaffold status
- A Google sign-in screen and Firebase Auth client scaffold have been added.
- `firebase-config.js` intentionally contains placeholders until the owner supplies the actual Web App configuration from Firebase Console.
- The frontend calls `POST /api/session` after Google authentication and fails closed if the backend does not approve the session.
- The protected `/api/session` endpoint, role registry, admin user-management API, and protected CFO data API are not yet deployed. Therefore the app is not yet usable for real financial data.
- Do not bypass this server-side check or reveal the dashboard when the API is unavailable.

## Required backend implementation before launch
Implement a separate Cloudflare Worker API that:
1. Verifies Firebase ID tokens server-side (use a maintained verifier or Firebase Identity Toolkit `accounts:lookup` with a server-held Web API key, then verify email and UID).
2. Resolves roles from a server-side access registry (for example, Cloudflare KV) and denies unknown users by default.
3. Bootstraps the initial administrator once using a guarded server-side process; never trust a client-provided role or email claim alone.
4. Proxies read-only financial requests to the existing MCP endpoint using the MCP bearer token held only as a Worker Secret.
5. Exposes only authorized CFO data and never returns payroll or personal staff records.
6. Provides admin-only invite/approve/revoke operations, with audit logging.
