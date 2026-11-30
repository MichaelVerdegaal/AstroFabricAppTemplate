---
name: approved-data-use
description: Checks every data change against the approved sources in docs/app-profile.md before code is written, and flags new sources, fields or write operations for review. Use when connecting a semantic model, lakehouse, warehouse, SQL database or other connector; when adding tables, columns, measures, entities or write operations; or when the user asks to show, load, connect or pull data from somewhere.
---

# Approved data use

Data access is decided by data owners, not by the app builder or the agent. This skill makes sure the app only uses what was approved, and asks for approval before anything new is built.

## Steps

1. Read `docs/app-profile.md`. If it does not exist, use the `app-intake` skill first.
2. Match the request against **Approved data sources** and **Write actions**:
   - Same source, already listed fields or measures, read-only: continue.
   - New source, new table or field group, new measure on Confidential or Restricted data, or a wider audience: stop. Add the item under **Pending review** and tell the user what to ask the data owner (source, fields, operations, audience, reason).
   - Any create, update or delete: stop. Write actions always need review, even on an approved source.
3. Once the user confirms the approval and gives the workspace and item IDs from the data owner, record them in the profile table, remove the item from **Pending review**, and follow the connector steps in the project README.

## Rules

- Never invent workspace or item IDs, and never reuse IDs from earlier in the chat or another project without the user confirming them.
- Request only the operations the app needs. For semantic models that is `executeQuery`.
- Select only the measures and dimensions the screen shows. Aggregate at the source; do not pull row-level data to summarise in the browser.
- Do not show personal data (names, emails, employee numbers) unless the profile lists it as approved for this audience.
- Never copy production data into the repository, test fixtures, screenshots or chat. Use synthetic examples.
- Never replace a failing query with mock data. Show the error state and tell the user.
- Entities in `rayfin/data/` need explicit permission decorators. Read the installed permissions docs (see the `rayfin` skill) before adding one.

## Example

The user asks: "Add a page with weekly sales per region from the Sales model."

- Profile lists the Sales model with `Sales Amount` by `Region` and `Week`, read-only: build it.
- Profile lists the Sales model, but not `Margin %`, and the user also wants margin: build sales now, add `Margin %` under **Pending review**, and tell the user the Sales data owner must approve it.
- The Sales model is not listed: build nothing that queries it. Explain which details the data owner must approve and provide.
