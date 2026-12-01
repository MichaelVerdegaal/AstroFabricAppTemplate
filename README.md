# Use and publish the Fabric App template

A React + Vite starting point for Fabric Apps, built for working with GitHub Copilot. It includes Fabric auth helpers, a connector-capable client, the DFG Design System's token export and artwork, agent guidance (`AGENTS.md`, the `rayfin` skill and five example organization skills in `.github/skills/`), a lockfile, and GitHub Actions workflows for pull-request checks and governed deployment. It has no Tailwind, component library, charts, grids, sample data, or dashboard.

The catalog has one entry, `react`, in [templates/react](templates/react/README.md). Repository tooling and tests are not copied into generated apps.

## Create an app

Install Node **22.12+ within 22.x, or 24.x**, with npm and Git. Node 20 and 26 are not supported. The template uses npm only, because the Rayfin CLI installs and runs its internal operations with npm.

From a clean directory:

```sh
npx --yes --package @microsoft/rayfin-cli@1.36.2 rayfin init my-app -t https://github.com/MichaelVerdegaal/AstroFabricAppTemplate.git#v2.0.0 --yes
```

The `#v2.0.0` suffix pins the release, so every scaffold gets the same files and locked dependency versions. The catalog has a single entry, so the CLI picks it without `--template-name`.

To scaffold by name instead, copy [registry/template-registries.yml](registry/template-registries.yml) to `~/.rayfin/template-registries.yml` (on Windows, `%USERPROFILE%\.rayfin\`), or merge its entry into an existing file. Then `npx rayfin init --list-templates` shows `fabric-react`, and:

```sh
npx --yes --package @microsoft/rayfin-cli@1.36.2 rayfin init my-app -t fabric-react --yes
```

Then:

```sh
cd my-app
npm run check
npm run build
npm run dev
```

There is no npm package called `rayfin`: bare `npx rayfin` requires a previously installed CLI. Inside the generated app, the local `@microsoft/rayfin-cli` dependency provides the command.

See the [generated-app guide](templates/react/README.md) for design tokens, auth wiring, connectors, optional services, browser checks, GitHub workflows, and deployment. Scaffolding and the frontend-only dev server do not provision a Fabric app.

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

On Windows, set `SMOKE_DIRS` before `npm test` instead. Also inspect the README/project names, auth settings, `.agents/skills/`, `.github/skills/`, `.mcp.json`, the shipped DFG stylesheets and assets, and the lack of source IDs or sample data. A parent CLI success message alone is not enough: child configuration or installation failures can show as warnings. After publishing, repeat the package-qualified command above against the remote URL.

Do not install or build inside `templates/react/`: local template copying ignores `.gitignore` and can copy `.env`, `dist`, and other local artifacts. Keep that directory clean and test generated apps instead.

## Refresh the DFG token export

The current snapshot comes from DFG Design System revision `83581fb`. On an updated design-system checkout, run `npm ci` and `npm run build`, then copy `dfg.css`, `dfg-dark.css`, `dfg-fonts.css`, and `assets/` from `build/tokens/` to `templates/react/src/styles/`. Sync `.github/skills/design-system/SKILL.md` from the design-system repo to `templates/react/.github/skills/dfg-design-system/SKILL.md`. Commit the refreshed files and update the revision here. Generated apps do not need the design-system checkout or its documentation CSS.

## Change dependencies

The template ships `templates/react/package-lock.json`, so `rayfin init` installs exactly the tested versions and generated apps can use `npm ci`. After changing `templates/react/package.json`, regenerate the lockfile from the repository root:

```sh
npm run lock:template
```

The script resolves the lockfile in a temporary directory, so nothing is installed inside the payload. `npm test` fails while the lockfile and `package.json` disagree.

## Update the Rayfin CLI

Pin every `@microsoft/rayfin-*` package to the same version, in both `package.json` files and the commands above, then run `npm run lock:template`. After an upgrade, copy `node_modules/@microsoft/rayfin-cli/assets/agent-files/skills/rayfin/SKILL.md` into `templates/react/.github/skills/rayfin/SKILL.md` and add the `rayfin-managed: true` line the CLI adds on install. `npm test` fails while the skill versions differ, and the generated-app contract fails while the two copies differ.

## Publish a release

Merge the change to `main`, then tag the merge commit and push the tag:

```sh
git checkout main && git pull
```

```sh
git tag v2.1.0 && git push origin v2.1.0
```

Then update the `#v...` suffix in the commands above and the `ref` in `registry/template-registries.yml` in a follow-up commit; `npm test` checks that the two match. Tag the commit on `main`, not a branch commit: after a squash merge, a branch commit is not part of `main`. Never move an existing tag. People who copied the registry file need the new `ref` to get the release.

Choose a distribution license before inviting outside contributions. Publishing a template is separate from deploying a Fabric app; Fabric deployment, SSO, and live connectors need their own verification.

## Microsoft references

- [Author and share templates](https://learn.microsoft.com/en-us/fabric/apps/author-templates)
- [Semantic-model app guidance](https://learn.microsoft.com/en-us/fabric/apps/data-apps-template)
- [Connector configuration](https://learn.microsoft.com/en-us/fabric/apps/connectors)

This is a custom Git-hosted template using Microsoft's manifest workflow, not an official Microsoft template or a submission to the community gallery.
