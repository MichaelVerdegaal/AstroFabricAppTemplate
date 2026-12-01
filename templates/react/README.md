---
diataxis-type: guide
---

# Build {{PROJECT_NAME}}

Build your frontend with React, TypeScript and Vite. Design tokens are included as CSS custom properties. No component library, router, chart/grid library, Tailwind, sample entities, or data sources are included.

## Get started

Use Node 22.12+ within 22.x or Node 24.x, with npm.

```sh
npm install
npm run check
npm run build
npm run dev
```

Open `http://127.0.0.1:5173`. Without Rayfin settings you see a "not connected" screen; see [Sign-in](#sign-in) to sign in locally. `dev` runs the Vite dev server only, without provisioning Fabric resources.

## Use the design tokens

Use the DFG Design System's exported `--dfg-*` properties in CSS Modules. For example, give a report panel a reading surface with `background: var(--dfg-color-surface-default)`, readable text with `color: var(--dfg-color-text-default)`, and 16 px of padding at the default font size with `padding: var(--dfg-space-4)`.

`src/main.tsx` imports the bundled `dfg.css`, `dfg-fonts.css`, and `dfg-dark.css` in that order. Light is the default. To test experimental dark mode, set `data-theme="dark"` on `<html>`; remove the attribute to return to light. The template does not include a theme switch. The header uses the full-color mark on light surfaces and the supplied white mark on dark surfaces.

Use any of the seven brand families (`blue`, `red`, `green`, `pink`, `yellow`, `aqua`, `purple`) on an app or a section with `data-brand` (prefer `blue` first and `red` second for corporate/external apps). The starter shell leaves `data-brand` unset so interactive roles use the neutral fallback. Use `--dfg-gradient-petal-*` for a report opener and `--dfg-color-petal-*-mono` for quieter accents. Brand choice is independent of light or dark mode.

The export also covers typography, spacing, shape, icon sizes, elevation and motion. Headings use the bundled `Halyard Text` font with `Aptos, sans-serif` as fallback. Body text uses the bundled `Aptos` font with a sans-serif fallback. Use `--dfg-typography-code` for code or technical IDs; it uses the bundled `Paper Mono` font.

No design-system checkout or token generator is needed to build the app. To refresh the export, run `npm ci` and `npm run build` in the design-system repository, then replace the three `dfg*.css` files and `assets/` in `src/styles/` from `build/tokens/`. Keep the Paper Mono license with the font. Do not edit the exported CSS by hand. Base element styles are in `src/styles/global.css`.

## Sign-in

Sign-in is wired already. `src/App.tsx` wraps the app in `AuthProvider` and `AuthGate`:

- `AuthProvider` (`src/auth/AuthProvider.tsx`) runs the embedded Fabric handoff once on startup, then tracks the session.
- `AuthGate` (`src/auth/AuthGate.tsx`) shows a loading screen, a sign-in screen with **Sign in with Microsoft**, or a "not connected" screen, and renders its children only for signed-in users.
- `useAuth()` gives components the current user (`state.user.email`) and `signOut()`.
- `src/lib/rayfin.ts` holds the shared, connector-capable client and the Fabric helpers.

Inside the Fabric portal, users sign in silently. Opened directly in a browser tab, the button opens the Fabric portal in a popup. Sign-in errors such as blocked pop-ups or missing access show as readable messages. Fabric SSO uses a postMessage handoff; no callback page is needed.

### Sign in during local development

`npm run dev` can sign you in with your own Fabric account, without opening the Fabric portal. It uses [`@microsoft/rayfin-local-dev`](https://www.npmjs.com/package/@microsoft/rayfin-local-dev), which reuses your Rayfin CLI login:

1. Deploy the app once to your own development workspace (`npx rayfin up --workspace "<workspace>"` or the deploy workflow), so `rayfin/rayfin.yml` settings, including `externalEntraExchange: true`, are live.
2. Generate the local settings and sign in to the CLI:

   ```sh
   npx rayfin env --framework vite
   ```

   ```sh
   npx rayfin login
   ```

3. Run `npm run dev` and open `http://127.0.0.1:5173`. The dev server exchanges your CLI login for an app session and you land in the app, with real data and your own permissions.

The dev server also serves `rayfin.config.json` and proxies API calls to the backend, so the browser never calls the backend cross-origin. If something fails, the sign-in screen shows the error; `NODE_DEBUG=rayfin-local-dev npm run dev` logs routing without tokens.

Local sign-in is development only: the Vite plugin runs only on the dev server, and the browser helpers are loaded through a dynamic import behind `import.meta.env.DEV`, so production builds do not contain them. It does not test the deployed sign-in screen or the embedded Fabric flow; check those through the portal after deploying.

Without Rayfin settings (a fresh `npm run dev`), the app shows a "not connected" screen. Development builds offer **Continue in local preview** to work on the UI without a user or data. Production builds never offer it.

The `fabric-auth` skill in `.github/skills/` holds the rules and a troubleshooting table for sign-in, redirect URIs, sessions and data permissions. Read it, or ask Copilot to, before changing anything auth-related.

After provisioning in an approved workspace, `npx rayfin env --framework vite` projects Rayfin's public settings into `.env.local`. `build:fabric` runs this projection before the static build. `.env.example` lists the five public variables. Never put credentials or tokens in public variables. Ordinary local checks/builds require none of these settings.

## Connect your semantic model

Obtain the source workspace and model item IDs from the app owner. The tenant must allow Semantic Model Execute Queries; users need Build and Read permissions on the model.

```sh
npx rayfin connector search --workspace-id <workspace-id> --type fabric-semanticmodel --json
npx rayfin connector add --type fabric-semanticmodel --workspace-id <workspace-id> --item-id <model-item-id> --name semanticModel --operations executeQuery
```

Use `npm install` with the exact packages and versions the CLI prints. Keep the generated connector version and delegated auth. Update `src/lib/rayfin.ts` using [Microsoft's connector client example](https://learn.microsoft.com/en-us/fabric/apps/data-apps-template#connect-the-template-to-the-semantic-model): import the generated schema/config, replace the empty connector schema, register the config, and supply `semanticModel: fabricSemanticModel()` in the client's second constructor argument. Keep one shared client and the existing auth flow.

Discover metadata before writing DAX, beginning with scope and then relevant tables, columns, measures, and relationships. Put query factories in `src/queries/` when needed. Submit queries through `client.connectors.semanticModel.executeQuery()`, check `status === "success"` before reading tables, and surface error category/message otherwise. Bound results, aggregate at source, and reuse successful results. Do not replace errors with fake rows. Preserve source format strings consistently in your own visuals and grids.

## Add other capabilities when needed

Auth and protected static hosting are enabled. Like the built-in data app, owned data and functions start disabled. Connectors do not require a sample owned database or authored function. These capabilities remain available:

- **Lakehouse, warehouse, SQL database:** use the appropriate delegated connector, generated metadata, explicit entity permissions, and the same client. See [connectors](https://learn.microsoft.com/en-us/fabric/apps/connectors).
- **App-owned data:** read installed data/permission docs; define real entities in `rayfin/data/`, register them in `schema.ts`, and enable data with `dialect: mssql`. Add explicit permissions and maximum text lengths. Update `AppSchema` rather than adding a second client.
- **Server-side functions:** read installed function docs and run `npx rayfin functions init`. It creates a package and enables the service. Replace scaffold samples with real functions; use the generated functions schema in the existing client. Configure local invocation routing according to the installed docs, and keep secrets server-side.
- **Storage and Fabric deep links:** discover the supported package/configuration with `npx rayfin docs discover`, then follow its installed docs. Neither is preconfigured or verified here.

The CLI installs managed core, connector, and functions agent skills in `.agents/skills/`. The core `rayfin` skill is also committed at `.github/skills/rayfin/SKILL.md` for GitHub Copilot; after a CLI upgrade, copy the new `.agents/skills/rayfin/SKILL.md` over it. `AGENTS.md` adds React, design token, schema discovery, query correctness, formatting, and browser-validation rules. There is no prebuilt formatting engine or Playwright dependency.

## Work with GitHub Copilot

`.github/skills/` holds the skills Copilot loads for this project:

- `rayfin`: Rayfin platform rules, a copy of the skill the Rayfin CLI manages in `.agents/skills/rayfin/`.
- `fabric-auth`: sign-in, sessions, redirect URIs, data permissions and anonymous access, with troubleshooting.
- [`dfg-design-system`](.github/skills/dfg-design-system/SKILL.md): choose brand treatments, lay out pages and charts, and check accessibility in a Fabric embed.
- `app-intake`, `approved-data-use`, `solution-review`, `release-request`, `handoff-and-support`: example organization skills, based on Microsoft's guide to [developing Fabric apps with AI coding agents](https://learn.microsoft.com/en-us/fabric/apps/ai-agent-development-for-apps). Adapt the risk tiers, approvers and stop conditions to your organization.

The organization skills share one record, `docs/app-profile.md`: goal, owners, risk tier, approved data sources, write actions and pending reviews. `app-intake` creates it from `.github/skills/app-intake/assets/app-profile.md` on the first request.

Example prompts:

- "I want an app where store managers see weekly sales per region from the Sales semantic model."
- "Add a chart with margin per product group." (the agent checks whether margin is approved first)
- "Review the dashboard page before I show it to my manager."
- "Put this live for my team." (the agent prepares a release request; it does not deploy production itself)
- "Write the handover for the support team."

## Validate and deploy

Run `npm run check` and `npm run build`, then inspect your frontend in a browser at desktop and narrow/mobile widths. Check keyboard interaction, overflow, loading/empty/error states, formatting, and app-origin console errors.

For day-to-day work, local sign-in (above) is enough. To test the embedded Fabric experience, start `npm run dev` and open the app item in the Fabric portal, adding a `devUri` query parameter pointing to `http://localhost:5173`. Browser local-network permissions may need approval. Do not weaken production browser security. Frontend preview does not prove SSO or connector access.

Deployment changes Fabric resources. Confirm the workspace, generated `rayfin.yml` name/id, and existing-item policy first:

```sh
npx rayfin up --dry-run --workspace "<workspace-name>"
```

Use a manual deploy only for your own development workspace; shared and production targets go through the GitHub workflow below. After reviewing the target and changes, deploy with `npx rayfin up --workspace "<workspace-name>"`, then check `npx rayfin up status`. Never use `--force` without approving the listed destructive changes. `npx rayfin dev` can also provision on first run and is not the same as frontend-only `npm run dev`.

Verify SSO and each live-data interaction through the Fabric portal with a permitted user. Compare results to the source. Connector setup, optional services, portal preview, deployment, and live auth/data are environment-dependent and were not exercised by the template's static checks.

## Deploy with GitHub Actions

Two workflows ship in `.github/workflows/`:

- `ci.yml` runs on every pull request and push to `main`: `npm ci`, `npm run check`, `npm run build`. It uses no secrets.
- `deploy.yml` deploys to Fabric. A push to `main` deploys to `development`. A manual run (**Actions** > **Deploy to Fabric** > **Run workflow**) can target `development` or `production`. Production runs only from `main`.

The workflow reads each target from a GitHub environment, never from free-text input. Before the first run, an administrator creates two environments under **Settings** > **Environments**, `development` and `production`. Each one needs:

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `CLIENT_ID` | Service principal application (client) ID |
| Secret | `TENANT_ID` | Directory (tenant) ID |
| Secret | `CLIENT_SECRET` | Service principal client secret |
| Variable | `FABRIC_WORKSPACE_ID` | Target workspace GUID |
| Variable | `FABRIC_ITEM_NAME` | Optional Fabric item name; defaults to the `id` in `rayfin/rayfin.yml` |

Give `production` required reviewers, prevent self-review, and limit its deployment branches to `main`. Use a separate service principal per environment with Contributor access on that workspace only, and make sure the Fabric tenant allows service principals to use Fabric APIs. The workspaces must already exist.

The workflow checks that the IDs are GUIDs, installs from the lockfile, runs the checks, signs in, runs `rayfin up`, then `rayfin up status`. The run summary records the commit, workspace, and run link. Runs for one target wait for each other and are never cancelled, because a cancelled run can leave a schema change half applied. The **force** checkbox passes `--force` to allow destructive schema changes; it only works on a manual run. Review the planned operations first, for example with a local `npx rayfin up --dry-run`.

`rayfin/.deployments.json` is not committed, so each run finds the Fabric item by workspace and item name. `--yes` makes the run reuse an existing item with the same name.

## Project structure and scripts

- `src/App.tsx`, `src/App.module.css`: replace the starting page.
- `src/main.tsx`: React entry point; imports tokens and global styles.
- `src/styles/global.css`: base element styles.
- `src/styles/dfg*.css`, `src/styles/assets/`: shipped DFG tokens, logos, favicon and bundled fonts (`Halyard Text`, `Aptos`, `Paper Mono`).
- `src/lib/rayfin.ts`: shared client and browser auth helpers.
- `src/auth/`: `AuthProvider`, `AuthGate` and `useAuth()`.
- `rayfin/rayfin.yml`: service configuration, no source/deployment IDs.
- `rayfin/data/schema.ts`: empty owned-data schema to extend when needed.
- `.github/workflows/`: pull-request checks and Fabric deployment.
- `package-lock.json`: locked dependency versions; commit it and keep it in sync.
- `AGENTS.md`: project-specific rules; `.agents/skills/` is managed by the CLI; `.github/skills/` holds the Copilot skills.
- `docs/app-profile.md`, `docs/handover.md`: created by the organization skills when needed.

`dev` serves the app with hot reload; `check` type-checks the app and backend schemas, then runs ESLint; `build` type-checks and emits static files to `dist/`; `build:fabric` projects public runtime settings then builds; `preview` serves the built output.

[Microsoft's template workflow](https://learn.microsoft.com/en-us/fabric/apps/author-templates) describes how this app was scaffolded. Read [Fabric SSO guidance](https://learn.microsoft.com/en-us/fabric/apps/fabric-authentication) before changing authentication.
