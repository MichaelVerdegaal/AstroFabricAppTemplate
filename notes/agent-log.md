---
diataxis-type: reference
---

# Verification log

Newest entry first. Publishing instructions are in the [repository guide](../README.md).

## 2026-10-21

- Source inspected: `FabAppDFG`, left unchanged. Created a catalog with entry `api-service` and a clean, unstyled Astro app under `templates/api-service/`.
- Retained Fabric auth/client plumbing and semantic-model dependency. Removed the trial legacy callback route after checks flagged the provider helper as deprecated; current SSO uses postMessage. No React, components, sample data, source IDs, database entities, or functions shipped.
- Matched built-in data app defaults: auth/static hosting enabled; data/functions opt-in. Static assets explicitly protected. All Rayfin dependencies pinned to 1.36.2.
- Root tooling/notes are outside the scaffold payload. Local copy ignores Git ignore rules, so never install/build inside the payload directory.
- Environment: system Node 26.1.0, Bun 1.4.2; testing uses isolated Node 24.10.0 without changing the global installation.
- Verified npm registry has no package named `rayfin`; clean-directory commands must specify `@microsoft/rayfin-cli`. The URL ending `AstroFabricAppTemplat.git` returned 404; the correct `AstroFabricAppTemplate.git` repository was initially empty.
- Checks: in progress; final results will be recorded after scaffold/build/browser tests.
- Fabric deployment, SSO, live connectors, optional services: not tested. No Fabric resources requested or changed.
