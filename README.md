# Use and publish the Fabric App template

A React + Vite starting point for Fabric Apps, built for working with GitHub Copilot. It includes Fabric auth helpers, a connector-capable client, Style Dictionary design tokens, and agent guidance (`AGENTS.md` and the `rayfin` skill in `.github/skills/`). It has no Tailwind, component library, charts, grids, sample data, or dashboard.

The catalog has one entry, `react`, in [templates/react](templates/react/README.md). Repository tooling and tests are not copied into generated apps.

## Create an app

Install Node **22.12+ within 22.x, or 24.x**, with npm and Git. Node 20 and 26 are not supported. The template uses npm only, because the Rayfin CLI installs and runs its internal operations with npm.

From a clean directory:

```sh
npx --yes --package @microsoft/rayfin-cli@1.36.2 rayfin init my-app -t https://github.com/MichaelVerdegaal/AstroFabricAppTemplate.git --yes
```

The catalog has a single entry, so the CLI picks it without `--template-name`. Then:

```sh
cd my-app
npm run check
npm run build
npm run dev
```

There is no npm package called `rayfin`: bare `npx rayfin` requires a previously installed CLI. Inside the generated app, the local `@microsoft/rayfin-cli` dependency provides the command.

See the [generated-app guide](templates/react/README.md) for design tokens, auth wiring, connectors, optional services, browser checks, and deployment. Scaffolding and the frontend-only dev server do not provision a Fabric app.

## Test changes before publishing

From this repository, install the pinned CLI and run the contract tests:

```sh
npm install
npm test
```

The payload is an npm workspace, so the root install also gives your editor the template's types without installing inside the template directory.

Scaffold into a fresh sibling directory, never over this checkout, then check the generated app against the contracts:

```sh
npx rayfin init ../test/my-app -t . --yes
```

```sh
cd ../test/my-app && npm run check && npm run build
```

```sh
SMOKE_DIRS=../test/my-app npm test
```

On Windows, set `SMOKE_DIRS` before `npm test` instead. Also inspect the README/project names, auth settings, `.agents/skills/`, `.github/skills/`, `.mcp.json`, generated `src/styles/tokens.css`, and the lack of source IDs or sample data. A parent CLI success message alone is not enough: child configuration or installation failures can show as warnings. After publishing, repeat the package-qualified command above against the remote URL.

Do not install or build inside `templates/react/`: local template copying ignores `.gitignore` and can copy `.env`, `dist`, `src/styles/tokens.css`, and other local artifacts. Keep that directory clean and test generated apps instead.

## Update the Rayfin CLI

Pin every `@microsoft/rayfin-*` package to the same version, in both `package.json` files and the commands above. After an upgrade, copy `node_modules/@microsoft/rayfin-cli/assets/agent-files/skills/rayfin/SKILL.md` into `templates/react/.github/skills/rayfin/SKILL.md` and add the `rayfin-managed: true` line the CLI adds on install. `npm test` fails while the skill versions differ, and the generated-app contract fails while the two copies differ.

## Publish a release

Review the diff, commit only the intended files, and push:

```sh
git push -u origin main
```

```sh
git tag v2.0.0 && git push origin v2.0.0
```

For reproducible scaffolds, append `#v2.0.0` to the template URL. Use a new tag for later releases rather than moving an existing tag. A registry is optional, not required for Git URL scaffolding.

Choose a distribution license before inviting outside contributions. Publishing a template is separate from deploying a Fabric app; Fabric deployment, SSO, and live connectors need their own verification.

## Microsoft references

- [Author and share templates](https://learn.microsoft.com/en-us/fabric/apps/author-templates)
- [Semantic-model app guidance](https://learn.microsoft.com/en-us/fabric/apps/data-apps-template)
- [Connector configuration](https://learn.microsoft.com/en-us/fabric/apps/connectors)

This is a custom Git-hosted template using Microsoft's manifest workflow, not an official Microsoft template or a submission to the community gallery.
