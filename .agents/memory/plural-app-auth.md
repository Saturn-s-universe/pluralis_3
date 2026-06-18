---
name: Plural app auth pattern
description: How auth token is handled in the plural app frontend and what pitfalls exist
---

## Auth token flow

- Token stored in `localStorage` under key `plural_token`
- `setAuthTokenGetter` from `@workspace/api-client-react/custom-fetch` attaches Bearer token to every API request
- Called in `src/lib/api.ts` via `initApiAuth()`, invoked in App.tsx or main.tsx

## Critical: package.json exports map

The `custom-fetch` subpath must be explicitly listed in `lib/api-client-react/package.json`:

```json
"exports": {
  ".": "./src/index.ts",
  "./custom-fetch": "./src/custom-fetch.ts"
}
```

Without this entry, Vite throws "Missing './custom-fetch' specifier" at build/dev time.

**Why:** Node/Vite's package resolution respects `exports` maps strictly — unlisted subpaths are blocked even if the file exists on disk.

**How to apply:** Any time a new subpath from a workspace lib is needed, add it to that lib's `exports` in package.json before importing.

## Backend auth

- Sessions table with token + expiresAt (30 days)
- `requireAuth` middleware in `artifacts/api-server/src/lib/auth.ts`
- All routes except `/auth/register` and `/auth/login` are protected
- Password hashing via `bcryptjs` (pure JS, avoids pnpm build approval for native `bcrypt`)
