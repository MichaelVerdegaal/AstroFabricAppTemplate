# Astro Fabric app

## Start here

- Read this file, then `.agents/skills/rayfin/SKILL.md` and relevant managed connector/functions skills.
- Read installed Rayfin package docs before changing API usage. Start with `node_modules/@microsoft/rayfin-guide/assets/docs/known-limitations.md` before entities or queries. Installed docs override these notes.
- Run commands from the directory containing `rayfin/rayfin.yml`. Check Git status before editing.
- Use Bun for dependencies/scripts; keep all `@microsoft/rayfin-*` versions aligned with the CLI. Node 22.12+ (22.x) or 24.x and npm remain required by the CLI.

## Frontend

- Astro static output only. No React, JSX/TSX, islands, or SSR adapter.
- The starting page is deliberately unstyled. Do not assume a component library, charting library, theme, formatting engine, or grid exists. Add dependencies only for a concrete requirement.
- Keep Fabric auth in `src/lib/rayfin.ts`. Initialize embedded auth in browser scripts; invoke popup sign-in directly from a user gesture. Wire the app's own signed-out/authenticated UI before adding protected content.
- Fetch data in browser scripts after authentication, never in Astro frontmatter. Never serialize credentials, sessions, tokens, connection strings, or secret values into HTML or `VITE_*`/`PUBLIC_*` variables.
- Use semantic HTML, keyboard controls, visible focus, and responsive layouts without fixed body minimum widths. Data views need loading, empty, and real error states.
- Put query factories in `src/queries/` when needed; parsing and shared formatting belong in `src/lib/`.
- For semantic-model results, preserve source format strings across all displays; preserve BLANK rather than turning it into zero. Compute non-additive totals at the source's correct grain.

## Data and services

- No sources, sample rows, app entities, or functions ship by default. Auth and protected static hosting are enabled. Data/functions are opt-in, not prohibited.
- Do not add a connector without user-supplied, confirmed workspace and item IDs. Discover source metadata progressively: scope first, then relevant tables, columns, measures, and relationships. Never infer schema from business labels.
- Use `ConnectorsRayfinClient`, generated schemas/config, and delegated connector auth. Semantic models also require `fabricSemanticModel()` registered under the same alias in the second client constructor argument. Do not add direct Execute Queries REST calls, another auth provider, or a second semantic-model SDK.
- Check `status === "success"` before reading semantic query tables; surface error category/message on failure. Test DAX before integrating it; use exact returned column names. Bound result sets, aggregate at source, reuse results, and never replace a failed query with mock data.
- App-owned data: read data/permissions docs; add explicit entity permissions, `@text({ max: N })`, register entities in `rayfin/data/schema.ts`, and set `services.data.dialect: mssql`. Use standard decorators, never `experimentalDecorators` or `emitDecoratorMetadata`.
- Functions: read installed functions docs, use `bunx rayfin functions init`, then update the client's functions schema and browser invocation. Remove scaffold examples not needed by the app. Keep secrets server-side.
- Storage/deep links: read installed docs or `bunx rayfin docs discover` for supported packages before enabling. Do not guess service flags or imply installation alone enables host capabilities.

## Verification and deployment boundary

- `bun run dev` starts Astro only, without backend provisioning. `bunx rayfin dev` can provision on first run; require an approved target workspace first.
- Run `bun run check` and `bun run build` after edits. Validate browser behavior at desktop and narrow embed/mobile sizes, including overflow, loading, empty, error, keyboard interactions, formatting, and app-origin console errors.
- A successful local build does not prove SSO or connector access. For integration checks use an existing Fabric app's portal `devUri` flow and a permitted user. Never enter credentials or inspect tokens.
- Do not provision or deploy without an explicit request and named target workspace. Run `bunx rayfin up --dry-run --workspace "<workspace>"` first. Review existing-item changes before a real deployment; never use `--force` without approval of listed destructive operations.
- Report browser, Fabric SSO, live-data, and deployment checks as not tested unless actually run.