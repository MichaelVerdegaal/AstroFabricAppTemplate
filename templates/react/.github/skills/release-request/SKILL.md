---
name: release-request
description: Prepares a release to the development or production environment through the GitHub "Deploy to Fabric" workflow - checks, change summary, sensitive-change review and a release request for the approvers. Use when the user says publish, deploy, release, go live, ship, update the live app or share the app. Never deploys to shared or production targets from the local machine.
---

# Release request

Releases go through `.github/workflows/deploy.yml`. The workflow knows the targets through GitHub environments, and production needs approval in GitHub. Your job is to make the release easy to approve, not to deploy it yourself.

## Steps

1. Read `docs/app-profile.md`. If **Pending review** lists anything the change depends on, stop and say what still needs approval.
2. Ask which environment: `development` or `production`. Use these names only. Never ask for, type or change workspace IDs; the mapping lives in GitHub environments.
3. Check the working tree: commit or discard stray changes, and work on a branch, not `main`.
4. Run `npm run check` and `npm run build`. Fix failures before going on.
5. Summarise the changes since the last release: `git log --oneline origin/main..HEAD` for a branch, or since the last tag.
6. Flag sensitive changes. Each needs review by the release owner or platform team:
   - `rayfin/rayfin.yml` (services, auth, hosting)
   - `rayfin/data/` (schema). Removed or renamed entities and fields can lose data.
   - connector configuration and `src/lib/rayfin.ts` (auth and data access)
   - `.github/workflows/`, `package.json` and `package-lock.json`
7. Write the release request as the pull request description, using the template below, and open the pull request.

## Release request template

```markdown
## What changes for users
<plain-language summary>

## Changes
<commit summary>

## Sensitive changes
<list from step 6, or "None">

## Schema changes
<none / additive / destructive (needs release owner review)>

## Checks
- [x] npm run check
- [x] npm run build
- [ ] Acceptance criteria from docs/app-profile.md verified in development

## Rollback
Revert the merge commit on main and run Deploy to Fabric again. Redeploying code does not restore data.
```

## After approval

- Development: merging to `main` deploys automatically.
- Production: after the merge, the release owner runs **Actions** > **Deploy to Fabric** > **Run workflow** with `production`. Approvers confirm in GitHub.
- Then verify sign-in and each data view in the Fabric portal with a permitted user, and add a line to the profile's change log.

## Never

- Run `rayfin up` against a shared or production workspace from the local machine.
- Tick the **force** option, or suggest it, without the release owner reviewing the destructive operations.
- Edit workflows, environments or protection rules to get a release through.
- Ask the user to paste secrets into chat or files.
