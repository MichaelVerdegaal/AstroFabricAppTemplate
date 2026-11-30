---
name: handoff-and-support
description: Writes and maintains docs/handover.md with owners, support contacts, what the app does, data sources, environments, known limitations and an operations runbook. Use before the first production release, when the app is shared with a wider audience or handed to another team, or when the user asks for documentation, a handover or "what support needs to know".
---

# Handoff and support

The handover document lets someone who did not build the app support it. Write it from facts in the repository, not from memory.

## Steps

1. Read `docs/app-profile.md`, `rayfin/rayfin.yml`, `.github/workflows/deploy.yml`, the connector configuration and the main screens in `src/`.
2. Create or update `docs/handover.md` with the sections below. Write `TBD` instead of guessing, and list every `TBD` for the user at the end.
3. Keep it short: a support engineer should find any answer within a minute.
4. Ask the business owner to confirm the owners, support contacts and known limitations.

## Sections

1. **Summary**: what the app does, for whom, and the business owner.
2. **Owners and support**: business owner, release owner, data owners, support contact, and how users report problems.
3. **How it works**: screens, data sources with the fields used, write actions, and enabled Rayfin services.
4. **Environments**: development and production as GitHub environment names (no secrets), and who can deploy to each.
5. **Runbook**:
   - Deploy: merge to `main` for development; run **Deploy to Fabric** with `production` for production.
   - Health: `npx rayfin up status` and the App Metrics page in Fabric.
   - Stop releases: disable the Deploy to Fabric workflow in GitHub, or remove approvers from the `production` environment.
   - Roll back code: revert the merge commit on `main` and deploy again. This does not restore data.
   - Data problems: contact the data owner of the source. The app does not own source data.
   - Access problems: app access is granted in Fabric; data access is granted on the source.
6. **Known limitations**: preview features, untested paths, data refresh timing, browser or embed limits.
7. **Retirement**: what to remove when the app is no longer needed (Fabric item, app-owned data, service principal access, repository).
