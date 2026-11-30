---
diataxis-type: guide
---

# Use and publish the Astro Fabric App template

An Astro static starting point for Fabric Apps, without React, charts, grids, components, sample data, or a dashboard. Fabric auth helpers, a connector-capable client, Style Dictionary design tokens, and agent guidance are included. Build the frontend yourself.

The catalog entry is named `api-service` to support that selector. It creates an Astro app, not a pre-built REST service. The app files live in [templates/api-service](templates/api-service/README.md); repository tooling and notes are not copied into generated apps.

## Create an app

Install Node **22.12+ within 22.x, or 24.x**, including npm and Git. The Astro and Rayfin versions have overlapping runtime requirements; Node 20 and 26 are not supported by this template. The template uses npm only, because the Rayfin CLI installs and runs its internal operations with npm.

From a clean directory:

```sh
npx --yes --package @microsoft/rayfin-cli@1.36.2 rayfin init my-app -t https://github.com/MichaelVerdegaal/AstroFabricAppTemplate.git --template-name api-service --yes
```

Then:

```sh
cd my-app
npm run check
npm run build
npm run dev
```

There is no npm package called `rayfin`: bare `npx rayfin` requires a previously installed CLI. Inside the generated app, the local `@microsoft/rayfin-cli` dependency provides the command. The correct repository name ends in **Template**, not **Templat**.

See the [generated-app guide](templates/api-service/README.md) for design tokens, auth wiring, connectors, optional services, browser checks, and deployment. Scaffolding and the frontend-only dev server do not provision a Fabric app.

## Test changes before publishing

From this repository, install its pinned CLI and run the contract tests:

```sh
npm install
npm test
```

The payload is an npm workspace, so root installation also resolves its editor types without building inside the template directory. npm may place a few version-conflicting packages in `templates/api-service/node_modules/`; scaffolding does not copy that folder. On Windows, `powershell -NoProfile -File scripts/smoke-test.ps1 -NodePath <supported-node-executable>` automates scaffolding, dependency installation, checks, builds, and generated-output contracts in a fresh sibling `test/` directory. Use `-TemplateSource <git-url>` to exercise remote scaffolding after publishing.

Scaffold into a fresh sibling directory, never over this checkout:

```sh
npx rayfin init ../test/my-app -t . --template-name api-service --yes
```

In that generated app, run `npm install`, `npm run check`, and `npm run build`. Inspect its README/project names, auth settings, managed `.agents/skills/` and `.mcp.json`, generated `src/styles/tokens.css`, and lack of source IDs/sample data. A parent CLI success message alone is insufficient: child configuration or installation failures can be warnings. To check a generated app against the contracts, run `ASTRO_SMOKE_DIRS=../test/my-app npm test` (Windows: set the variable first).

After publishing, repeat the package-qualified command above against the remote URL.

Do not run installs/builds inside `templates/api-service/`: local template copying ignores `.gitignore`. It can copy ignored `.env`, `dist`, `src/styles/tokens.css`, and other local artifacts. Keep that directory clean and test generated apps instead.

## Publish a release

Review the diff and [verification log](notes/agent-log.md), then commit only the intended files and push the existing repository remote:

```sh
git add .
git commit -m "feat: add minimal Astro Fabric App template"
git push -u origin main
git tag v1.0.0
git push origin v1.0.0
```

For reproducible scaffolds, append `#v1.0.0` to the template URL. Use a new tag for later releases rather than moving an existing tag. A registry is optional, not required for Git URL scaffolding.

Choose a distribution license before inviting outside contributions. No open-source license is assigned by this starter. Publishing a template is separate from deploying a Fabric app; Fabric deployment, SSO, and live connectors need their own verification.

## Microsoft references

- [Author and share templates](https://learn.microsoft.com/en-us/fabric/apps/author-templates)
- [Semantic-model app guidance](https://learn.microsoft.com/en-us/fabric/apps/data-apps-template)
- [Connector configuration](https://learn.microsoft.com/en-us/fabric/apps/connectors)

This is a custom Git-hosted template using Microsoft's manifest workflow, not an official Microsoft template or a submission to the React-based community gallery.
