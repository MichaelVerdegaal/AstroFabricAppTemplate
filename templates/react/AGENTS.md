# Fabric React app

## Start here

- Read this file, then `.github/skills/rayfin/SKILL.md` and the relevant managed connector/functions skills in `.agents/skills/`.
- Read installed Rayfin package docs before changing API usage. Start with `node_modules/@microsoft/rayfin-guide/assets/docs/known-limitations.md` before entities or queries. Installed docs override these notes.
- Run commands from the directory containing `rayfin/rayfin.yml`. Check Git status before editing.
- Use npm for dependencies/scripts and `npx rayfin` for the CLI. Commit `package-lock.json` with every dependency change; CI installs with `npm ci` and fails when it is out of sync. Do not add Bun, pnpm, or Yarn lockfiles. Keep all `@microsoft/rayfin-*` versions aligned with the CLI. Node 22.12+ (22.x) or 24.x is required.

## Organization skills

`fabric-auth` in `.github/skills/` holds the authentication rules and troubleshooting for this template. The skills below are examples for the platform team to adapt. Use them whenever their trigger applies, even when the user does not name them:

- `app-intake`: start of a new app, or a change in goal, audience, data or write actions. Creates `docs/app-profile.md`.
- `approved-data-use`: before any new data source, field, measure, entity or write operation.
- `solution-review`: before building a new screen or dashboard, and before a release.
- `release-request`: when the user wants to publish, deploy or share the app.
- `handoff-and-support`: before the first production release or a handover. Maintains `docs/handover.md`.

`docs/app-profile.md` is the record of what was agreed. If it does not exist yet, run `app-intake` before writing app code. Do not build anything listed under **Pending review**.

## Frontend

- React 19 + TypeScript, built by Vite into a static single-page app (`dist/`). No SSR, server components, or Next.js.
- No Tailwind, PostCSS frameworks, CSS-in-JS, or utility-class libraries. Style with CSS Modules (`Component.module.css` next to the component) and the design tokens. Global rules belong only in `src/styles/global.css`.
- Do not assume a component library, router, charting library, formatting engine, or grid exists. Add dependencies only for a concrete requirement, and pin exact versions.
- Function components and hooks only. Follow the hooks rules; `npm run check` runs ESLint with `eslint-plugin-react-hooks` and fails on violations.
- Sign-in is already wired: `src/auth/AuthProvider.tsx` manages the session and `src/auth/AuthGate.tsx` shows the sign-in screen. Put every protected screen inside `<AuthGate>` and use `useAuth()` for the user and sign-out. Read the `fabric-auth` skill before any change to sign-in, sessions, `allowedRedirectUris` or entity permissions.
- Fetch data only after authentication. Never put credentials, sessions, tokens, connection strings, or secret values in source, HTML, or `VITE_*` variables.
- Use semantic HTML, keyboard controls, visible focus, and responsive layouts without fixed body minimum widths. Data views need loading, empty, and real error states.
- Put query factories in `src/queries/` when needed; parsing and shared formatting belong in `src/lib/`.
- For semantic-model results, preserve source format strings across all displays; preserve BLANK rather than turning it into zero. Compute non-additive totals at the source's correct grain.

## Design tokens

- Use the `dfg-design-system` skill when designing or reviewing a page, component, chart or CSS change.
- Use the shipped `--dfg-*` export for color, typography, spacing, shape, icons, elevation and motion. Prefer semantic roles (`--dfg-color-text-default`, `--dfg-color-surface-default`, `--dfg-color-text-danger`) over palette values. Set `data-brand` on the app or a section to choose one of the seven brand families (`blue`, `red`, `green`, `pink`, `yellow`, `aqua`, `purple`); omit it for neutral controls.
- Keep light as the default. The experimental dark overrides apply only with `data-theme="dark"` on `<html>`; do not enable them automatically.
- Refresh `src/styles/dfg*.css` and `src/styles/assets/` from the DFG Design System build. Do not hand-edit generated files or add a duplicate app-local token build.
- `src/main.tsx` imports the token stylesheets once for the whole app. Do not import them again in components or hardcode a value that a token covers.

## Data and services

- No sources, sample rows, app entities, or functions ship by default. Auth and protected static hosting are enabled. Data/functions are opt-in, not prohibited.
- Do not add a connector without user-supplied, confirmed workspace and item IDs. Discover source metadata progressively: scope first, then relevant tables, columns, measures, and relationships. Never infer schema from business labels.
- Use `ConnectorsRayfinClient`, generated schemas/config, and delegated connector auth. Semantic models also require `fabricSemanticModel()` registered under the same alias in the second client constructor argument. Do not add direct Execute Queries REST calls, another auth provider, or a second semantic-model SDK.
- Check `status === "success"` before reading semantic query tables; surface error category/message on failure. Test DAX before integrating it; use exact returned column names. Bound result sets, aggregate at source, reuse results, and never replace a failed query with mock data.
- App-owned data: read data/permissions docs; add explicit entity permissions, `@text({ max: N })`, register entities in `rayfin/data/schema.ts`, and set `services.data.dialect: mssql`. Use standard decorators, never `experimentalDecorators` or `emitDecoratorMetadata`.
- Functions: read installed functions docs, use `npx rayfin functions init`, then update the client's functions schema and browser invocation. Remove scaffold examples not needed by the app. Keep secrets server-side.
- Storage/deep links: read installed docs or `npx rayfin docs discover` for supported packages before enabling. Do not guess service flags or imply installation alone enables host capabilities.

## Verification and deployment boundary

- `npm run dev` starts the Vite dev server only, without backend provisioning. `npx rayfin dev` can provision on first run; require an approved target workspace first.
- Run `npm run check` and `npm run build` after edits. Validate browser behavior at desktop and narrow embed/mobile sizes, including overflow, loading, empty, error, keyboard interactions, formatting, and app-origin console errors.
- With `.env.local` and `npx rayfin login`, `npm run dev` signs in locally through `@microsoft/rayfin-local-dev`. Keep that path development-only (Vite plugin, dynamic import behind `import.meta.env.DEV`) and keep `externalEntraExchange: true`. Local sign-in does not prove the deployed sign-in screen or embedded SSO; check those through the Fabric portal. Never enter credentials or inspect tokens.
- Production deploys go through `.github/workflows/deploy.yml` and its GitHub environments. Do not change workflows, environment names, deployment targets, or the `force` handling, and do not add secrets to files, unless the user explicitly asks; these changes need review by the platform team.
- Do not provision or deploy without an explicit request and named target workspace. Run `npx rayfin up --dry-run --workspace "<workspace>"` first. Review existing-item changes before a real deployment; never use `--force` without approval of listed destructive operations.
- Report browser, Fabric SSO, live-data, and deployment checks as not tested unless actually run.