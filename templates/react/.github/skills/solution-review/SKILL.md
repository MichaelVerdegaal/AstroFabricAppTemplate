---
name: solution-review
description: Reviews a planned or finished screen, dashboard, form or feature against user needs, the approved UI patterns, accessibility, data correctness and sensitive-data handling, and reports blockers before implementation continues. Use before building a new page or dashboard, after a large change, before a release, or when the user asks to review, check or improve the app.
---

# Solution review

Review before building when the change is new or large, and after building before a release. Report findings; do not silently rewrite large parts of the app.

## Steps

1. Read `docs/app-profile.md` for the goal, audience, acceptance criteria and approved data. If it is missing, use the `app-intake` skill.
2. For a plan, review the plan. For built code, read the changed files and run `npm run check` and `npm run build`.
3. Go through the checklist. Skip items that do not apply.
4. Report findings in the format below. Resolve blockers before continuing; ask the user about anything that needs a business decision.

## Checklist

**Fit**
- The screen supports the business goal and an acceptance criterion in the profile.
- No features beyond what was asked.

**Patterns**
- Styles use CSS Modules and design tokens: no Tailwind, no hard-coded colors, spacing or font sizes.
- An auth gate shows a signed-out screen before any protected content or query.
- Data views have loading, empty and error states. Errors show a real message, never fake data.

**Accessibility**
- Semantic HTML: headings in order, buttons for actions, labels on form fields.
- Everything works with the keyboard, with a visible focus.
- Text contrast is sufficient. Color is not the only way information is shown.
- The layout works in a narrow Fabric embed and on mobile, without horizontal page scroll.

**Data correctness**
- Only approved sources, fields and operations (see `approved-data-use`).
- Queries are bounded and aggregated at the source.
- Semantic model format strings are kept; BLANK stays BLANK, not zero; non-additive totals are computed at the source.

**Sensitive data**
- No secrets, tokens or connection strings in source, `VITE_*` variables, logs or the URL.
- No personal or confidential data in `console.log`, `localStorage`, error messages or analytics.
- Write actions check permissions on the server (entity permissions or functions), not only by hiding buttons.

## Output format

| Severity | Finding | Where | Fix |
| --- | --- | --- | --- |
| Blocker | ... | `src/...` | ... |
| Should fix | ... | ... | ... |
| Nice to have | ... | ... | ... |

Blocker: wrong data, sensitive data exposed, missing auth gate, broken keyboard use, or out of approved scope. End with one line: "Ready to continue" or "Blocked until: ...".
