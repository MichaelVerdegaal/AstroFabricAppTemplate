---
diataxis-type: reference
---

# Verification log

Newest entry first. Publishing instructions are in the [repository guide](../README.md).

## 2026-11-30

- Replaced Bun with npm everywhere: root workspace, template scripts, `staticHosting.buildCommand`, docs, smoke script and VS Code task. Removed `bun.lock`; root now has `package-lock.json`. The Rayfin CLI uses npm internally, so Bun added a second lockfile without a speed gain.
- Ported contract tests from `bun:test` to `node:test` (`tests/template.test.mjs`). Added root dev dependency `yaml@2.9.1` to replace Bun's built-in YAML parser.
- Added design tokens: DTCG JSON in `templates/api-service/tokens/`, built by `style-dictionary@5.8.0` into ignored `src/styles/tokens.css`. `predev`, `precheck` and `prebuild` run `npm run tokens`; `build:fabric` now calls `npm run build`. Starter page imports the tokens and applies base font, color and spacing. Token values are neutral placeholders.
- Root `npm install` puts a nested `templates/api-service/node_modules/` (TypeScript version conflict). Local `rayfin init -t .` did not copy it.
- Environment: Linux container, Node 22.23.5, npm 10.9.9. Windows `smoke-test.ps1` was edited but not run.
- Checks: `npm test` passed (4 static contracts). `npx rayfin init ../test/npm-app -t . --template-name api-service --yes`, then `npm install`, `npm run check` (0 errors), `npm run build`, and `ASTRO_SMOKE_DIRS=../test/npm-app npm test` passed (5/5). Tokens appear in `dist/index.html`.
- Browser rendering, Fabric deployment, SSO and live connectors: not tested.

## 2026-10-21

- Source inspected: `FabAppDFG`, left unchanged. Created a catalog with entry `api-service` and a clean, unstyled Astro app under `templates/api-service/`.
- Retained Fabric auth/client plumbing and semantic-model dependency. Removed the trial legacy callback route after checks flagged the provider helper as deprecated; current SSO uses postMessage. No React, components, sample data, source IDs, database entities, or functions shipped.
- Matched built-in data app defaults: auth/static hosting enabled; data/functions opt-in. Static assets explicitly protected. All Rayfin dependencies pinned to 1.36.2.
- Root tooling/notes are outside the scaffold payload. Local copy ignores Git ignore rules, so never install/build inside the payload directory.
- Environment: system Node 26.1.0, Bun 1.4.2; testing uses isolated Node 24.10.0 without changing the global installation.
- Verified npm registry has no package named `rayfin`; clean-directory commands must specify `@microsoft/rayfin-cli`. The URL ending `AstroFabricAppTemplat.git` returned 404; the correct `AstroFabricAppTemplate.git` repository was initially empty.
- Checks: in progress; final results will be recorded after scaffold/build/browser tests.
- Fabric deployment, SSO, live connectors, optional services: not tested. No Fabric resources requested or changed.
