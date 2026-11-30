---
name: app-intake
description: Captures the app's business goal, owner, audience, data use, risk tier and approval path in docs/app-profile.md, and stops work that is outside the approved scope. Use at the start of a new app, when the user first describes what they want to build, or when the purpose, audience, data sources or write actions change.
---

# App intake

Every app has one profile: `docs/app-profile.md`. The `approved-data-use`, `solution-review`, `release-request` and `handoff-and-support` skills read it, so keep it current. The profile is the record of what was agreed. Chat history is not.

## No profile yet

1. Copy `assets/app-profile.md` from this skill's folder to `docs/app-profile.md`.
2. Ask the user for the missing fields in plain language, two or three questions at a time. Business developers may not know terms like "data classification"; explain them with an example.
3. Never guess an owner, audience, data source or ID. Write `TBD` and keep asking.
4. Set the risk tier with the table below. Tell the user which tier you chose and why.
5. Show the finished profile and ask the user to confirm it before you write app code.

## Risk tiers

Example policy. The platform team adapts it to the organization.

| Tier | Typical scope | What it needs |
| --- | --- | --- |
| 1 Sandbox | Learning, synthetic data, no production sources | Development workspace only |
| 2 Internal read-only | Approved sources, employee audience, no writes | Data owner approval per source |
| 3 Business writes | App changes records or triggers business actions | Tier 2, plus developer review, authorization tests and a recovery plan |
| 4 Restricted | Regulated or personal data, external audience, business-critical | Not self-service. Stop and involve the platform team |

## Stop conditions

Stop implementation and tell the user to contact the platform team when any of these is true:

- The tier is 4, or the user is unsure whether the data is regulated or personal (HR, salaries, customer personal data, financial reporting before publication).
- The app must be reachable by people outside the organization or without sign-in.
- There is no business owner who accepts responsibility for the app.
- The user asks to skip an approval "for now".

Say what is missing and who decides. Do not build a partial version to work around the stop.

## Scope changes

When the goal, audience, data sources or write actions change:

1. Update the profile and add a line to its change log.
2. Re-check the tier. If it goes up, or a source, field group or write action is added, add the item under **Pending review** and use the `approved-data-use` skill before writing code for it.
