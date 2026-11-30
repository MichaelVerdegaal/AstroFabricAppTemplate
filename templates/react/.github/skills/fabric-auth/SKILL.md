---
name: fabric-auth
description: Rules and troubleshooting for sign-in, sessions and data authorization in this Fabric app - the AuthProvider and AuthGate, Fabric SSO popup and embedded flows, allowedRedirectUris, sign-out, @role permissions and anonymous access. Use for any change that touches sign-in, sign-out, the current user, protected screens or entity permissions, and whenever the user reports login problems, popups, loops, 401 or 403 errors, "not authorized", or data that only some users should see.
---

# Fabric authentication

Authentication is where most problems in vibecoded Fabric apps come from. The template ships a working setup. Change it as little as possible, and read the installed docs before you do: `node_modules/@microsoft/rayfin-guide/assets/docs/auth/fabric.md` and `node_modules/@microsoft/rayfin-auth-provider-fabric/assets/docs/index.md`. Installed docs win over this skill.

## How it works in this template

| File | Role |
| --- | --- |
| `src/lib/rayfin.ts` | The one shared client (`initRayfinClient()`, then `getRayfinClient()`), Fabric options, `initializeFabricSession()` (once per page load: embedded first, then local sign-in in development), `signInWithFabric()` |
| `vite.config.ts` | `rayfinLocalDev()`: dev-server config, API proxy and local sign-in |
| `src/auth/AuthProvider.tsx` | Session state: `unconfigured`, `initializing`, `signedOut`, `signingIn`, `signedIn`, `localPreview` |
| `src/auth/AuthGate.tsx` | Sign-in, loading and "not connected" screens; renders its children only when signed in |
| `src/auth/auth-context.ts` | `useAuth()` for components: `state`, `signIn`, `signOut` |
| `rayfin/rayfin.yml` | `services.auth`: Fabric SSO on, password off, `allowedRedirectUris` |

Two flows exist. Inside the Fabric portal the app runs in an iframe and signs in silently through `initEmbeddedAuth` (postMessage handoff). Opened directly in a browser tab, the user clicks **Sign in with Microsoft**, and `ensureSignedInWithFabric` opens the Fabric portal in a popup.

## Rules

**Structure**
- Put every protected screen inside `<AuthGate>`. Get the user and sign-out from `useAuth()`. Do not build a second gate, login page or auth context.
- Use one client from `getRayfinClient()`. It exists once `AuthProvider` has finished startup, so only use it inside `<AuthGate>`. Never create another `RayfinClient`, and never add MSAL, `@azure/msal-*`, Azure CLI auth, password login or another identity library.
- Keep the static `import` of `@microsoft/rayfin-auth-provider-fabric` in `src/lib/rayfin.ts`. At load it stores the `?fabricEmbedded=true` flag; a lazy `import()` can miss it.

**Startup**
- `initializeFabricSession()` runs once on startup, and the gate shows nothing protected until it finishes, even when a stored session exists. Do not skip it because `getSession()` already looks authenticated.
- Do not react to `onSessionChange` events before initialization finishes. `AuthProvider` already handles this.
- React StrictMode runs effects twice in development. Keep the once-per-load guard in `initializeFabricSession()`.

**Sign-in and sign-out**
- Call `signIn()` directly in a button `onClick`. Never call it in `useEffect`, on page load, after a timer, or after awaiting something else: the popup needs the click, or the browser blocks it (`TAB_BLOCKED`).
- Sign out with `signOut()` from `useAuth()`, which calls `client.auth.signOut()`.
- The method is `onSessionChange`. `onAuthStateChange` does not exist. `getSession()` is synchronous and returns an opaque session: use `isAuthenticated` and `user` (`id`, `email`, optional `role`) only.
- Never read, log, store or send tokens. Never copy the user or session into `localStorage` yourself; the SDK stores the session.

**Configuration**
- The five `VITE_*` values in `.env.local` come from `npx rayfin env --framework vite`. Never type IDs or keys into source code, and never commit `.env.local`.
- `returnOrigin` is `window.location.origin`, a bare origin without a path. It must exactly match an entry in `services.auth.allowedRedirectUris`, including scheme and port. `localhost` and `127.0.0.1` are different origins; both are listed for local development.
- `npx rayfin up` adds the deployed hosting origin to `allowedRedirectUris` itself. Never add wildcard, third-party or another app's origins. Remove stale entries, and redeploy after any change to the list.

**Local development**
- With `.env.local` present and `npx rayfin login` done, `npm run dev` signs in automatically: the `rayfinLocalDev()` Vite plugin exchanges the CLI login for an app session, and `signInLocally()` in `src/lib/rayfin.ts` installs it. The user gets real data with their own permissions.
- Keep that path development-only: the plugin stays in `vite.config.ts` (it only runs on the dev server), and `@microsoft/rayfin-local-dev` is only loaded through `await import(...)` inside the `import.meta.env.DEV` branch. A static import would ship the local session endpoint to production.
- Keep `services.auth.fabric.externalEntraExchange: true` in `rayfin.yml`; local sign-in fails without it. The setting takes effect after a deploy.
- Embedded auth runs before local sign-in, so a local or stored session never replaces the identity the Fabric host hands over. Keep that order.
- Never add Azure CLI auth, an MSAL token cache or a hard-coded token for local work.
- Local sign-in does not test the deployed signed-out screen or the embedded flow. Test those through the Fabric portal (deploy, or `devUri`) and report them as not tested otherwise.
- "Continue in local preview" exists only in development builds without Rayfin settings. It shows the UI without a user and without data. Never make it available in production, and never add a fake signed-in user or mock auth service.

## Authentication is not authorization

The gate decides who sees the UI. It does not protect data: anyone with a session can call the API directly. Data access is enforced on the server.

- Every entity in `rayfin/data/` needs an explicit `@role` decorator. Without one, every signed-in user gets full create, read, update and delete.
- Give each role the fewest actions it needs. For user-owned rows use a policy such as `policy: (claims, item) => claims.sub.eq(item.userId)`, and store the owner from `claims.sub` in a `@text({ max: 255 })` field.
- Hide sensitive fields with `exclude`, or limit writable fields with `include`, per action.
- Hiding a button is never a permission check.
- Connector data (semantic models and similar) uses the signed-in user's own permissions on the source. A user who can sign in but lacks Build or Read on the model gets query errors, not data. Show the error; do not work around it.
- Test denied cases too: another user's rows, excluded fields, and actions the role does not allow.
- Read `rayfin-core/assets/docs/permissions.md` and the guide's `data/permissions.md` before writing a policy.

**Anonymous access** (`@role('anonymous', ...)`) lets anyone who can reach the app URL use those operations without signing in. Do not add it without platform team approval: it also needs a Fabric tenant setting. Never use it for personal, confidential, financial or internal business data. If it is approved, allow only `read` or only `create`, and validate submitted data.

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Stuck on "Waiting for Fabric sign-in" | The user closed the Fabric window; the SDK only times out after 5 minutes | "Window closed? Try again" starts a new attempt. Keep the latest-attempt guard in `AuthProvider` so an old attempt cannot overwrite the result |
| "Your browser blocked the sign-in window" | `signIn` not called directly from a click, or pop-ups blocked | Call it in `onClick` with nothing awaited before it; ask the user to allow pop-ups |
| Sign-in times out after 5 minutes, or "origin mismatch" | `returnOrigin` not in `allowedRedirectUris`, or wrong `VITE_FABRIC_PORTAL_URL` | Compare `window.location.origin` with the list in `rayfin.yml`; run `npx rayfin up` after changing it |
| Works locally, sign-in fails after deploy | Hosted origin missing because `rayfin.yml` was edited by hand or not redeployed; or the build ran without `build:fabric` | Run the deploy workflow (or `npx rayfin up`), which re-adds the origin and projects the settings |
| Local `npm run dev` stays on the sign-in screen with "Local sign-in ... failed" | Not logged in to the CLI, wrong tenant, `externalEntraExchange` not deployed, or no access to the app item | `npx rayfin login` (switch account if needed), deploy once with the current `rayfin.yml`, check access; `NODE_DEBUG=rayfin-local-dev npm run dev` for routing logs |
| Local sign-in: "OS keychain is not available" | Linux, dev container or Codespaces without a keychain for the CLI login | Start with `RAYFIN_ENCRYPTION_FALLBACK_ENABLED=true npm run dev` (plaintext token cache on that machine only); never on a shared machine |
| Local data calls fail with CORS errors | The client bypasses the dev-server proxy | Create the client only through `initRayfinClient()` (it reads the dev server's `rayfin.config.json`); do not hard-code `baseUrl` |
| "This app is not connected to a Fabric app yet" | No `.env.local` | `npx rayfin env --framework vite` after provisioning, then restart `npm run dev` |
| Inside Fabric the sign-in button still appears | Embedded flag lost (lazy import, or navigation before load) | Keep the static import; do not redirect before `initializeFabricSession()` resolves |
| Flash of the app, then the sign-in screen | Rendering from a stored session before initialization | Gate on `AuthProvider` state, never on `getSession()` alone |
| Signed in, but data calls return 401 or 403 | Entity has no matching `@role`, a policy filters the user out, or the user lacks source permissions | Check the entity permissions and the source access; do not loosen permissions to "make it work" |
| "Your account has no access to this app" (`INSUFFICIENT_PERMISSIONS`) | The user has no access to the Fabric app item | The app owner shares the app with the user in Fabric |
| Another user's data appears | Missing `policy` on a user-owned entity | Add the owner policy and a test for the denied case; treat it as a security incident if it reached production |
| `onAuthStateChange is not a function` | Wrong method name | Use `onSessionChange` |

## Before you finish an auth change

- `npm run check` and `npm run build` pass.
- Signed-out, signing-in, error and signed-in screens work with the keyboard, in a narrow embed and on mobile.
- No tokens, IDs or user data in `console.log`, URLs or storage written by app code.
- Mark Fabric SSO and live data as **not tested** unless they were verified through the Fabric portal with a permitted user.
