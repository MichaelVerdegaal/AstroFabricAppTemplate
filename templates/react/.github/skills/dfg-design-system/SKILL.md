---
name: dfg-design-system
description: Use when designing, implementing or reviewing a Fabric app page, component, dashboard, chart or CSS change. Choose DFG brand treatments, semantic tokens, typography, layout, icons and motion, and check accessibility in the Fabric embed.
---

# DFG design system

Start with the decision the reader needs to make. A planner chasing late deliveries needs the overdue orders and suppliers first, not a decorative KPI. Keep the pattern familiar (**Elegant**), put the next action in reach (**Actionable**), and check the displayed status and numbers against a known order (**True**).

## Use what the app ships

- Style each component in its CSS Module. `src/main.tsx` loads the stylesheets once. Use `src/styles/dfg.css` for UI color and spacing, and the app-local tokens in `tokens/` for type, radii, borders, shadows and durations. Check that a property exists before using it: not every name in the design guide is exported.
- Choose roles by purpose, not by their current appearance. For example, use the action fill rather than the navy primitive so the button still works in dark mode. Do not copy the documentation site's specimen CSS, add a second token import, or hand-edit generated CSS. See [the app's token guide](../../../README.md#use-the-design-tokens) for the update process.
- Use the nearest existing step. If none fits a recurring need, describe the use and ask before adding a token. The design system supplies foundations, not a component library or a charting package.

## Separate brand, theme and meaning

| Decision | Apply it in the app |
| --- | --- |
| Where does the brand go? | Use **Gradient** by default on a report opener or destination card. Choose one flower-petal family: red, orange, green, teal, blue or purple. Keep the recipe's direction, stops and positions together. **Mono** uses that family's solid midpoint for a quieter rule, tile or pictogram. Neither treatment signals status. |
| Where does the reader work? | Use `surface.page` for the canvas, `surface.default` for reading, `surface.sunken` for a statistics band or table header, and `surface.raised` for an open menu. In light mode these keep data on white or mist with graphite text. Use `text.default` for values and `text.subtle` for units and metadata. |
| What can the reader do? | Underline links in `text.brand`. Pair `background.brand.bold` and its `hovered` and `pressed` states with `text.inverse`. Use `border.strong` for an input edge; `border.default` is only a divider. Keep the 2 px focus ring and 2 px gap. A selected option keeps its checkmark or label when focus moves. |
| What changed? | Pair `text.info`, `text.success`, `text.warning` or `text.danger` with a status icon and words, such as "Refresh failed". Show loading, no matches and failure as distinct states; a failed refresh is not zero orders. |
| Which theme and artwork? | Light is the default even on a dark device. If offering experimental dark mode, remember the explicit choice: set `data-theme="dark"` on `<html>` and remove it for light. Either theme can use Gradient or Mono. Use the full-color DFG logo on white and the supplied white logo on charcoal. Choose by the surface behind the mark; never invert artwork. |

For example, a statistics band keeps the number and unit readable even without its pictogram. Dot names such as `color.surface.sunken` translate to CSS like this:

```css
.statisticsBand {
  display: grid;
  gap: var(--dfg-space-2);
  padding: var(--dfg-space-4);
  background: var(--dfg-color-surface-sunken);
  color: var(--dfg-color-text-default);
}
```

## Lay out the page

- **Spacing and reflow:** Start with 32 px around a work area, 24 px between panels and 16 px inside them (`--dfg-space-8`, `-6`, `-4` respectively). Use 8 px between an icon and label; reserve 4 and 12 px half-steps for tight controls. Stack destinations in reading order first. Three short labels can share a row at about `30rem` of **container** width; switch later if the longest label needs it. On narrow embeds use 16 px insets and 8 px gaps. Let only a wide comparison table scroll, not the page.
- **Typography:** Use Halyard Text with `Calibri, sans-serif` fallback for headings; use Calibri with a sans-serif fallback for body, labels and figures. A 32 px page title, 20 px card heading, 16/24 px body and 14/20 px metadata give a report a readable hierarchy. Use real headings in order, upright sentence-case labels, relative sizes and about 45 to 75 characters per line of prose. End-align comparable numbers, keeping units and precision consistent. Reserve monospace for code and technical IDs (Paper Mono if supplied, otherwise the app's mono stack).
- **Shape and elevation:** Keep bands, table edges and image seams square. The guide uses 8 px corners on filters and buttons and 16 px on large destination cards. Keep brand cards flat; if using the bottom-right quarter-circle arrow, reserve its space so it cannot cover the label. Use a stronger surface or shadow for a menu, not for every panel. Put a dialog over a scrim, keep focus inside while open and return it to the trigger on close.
- **Icons:** Prefer one Lucide-style outline set: 24 px grid, 2 px stroke, rounded ends, `currentColor`. Use 16 px in dense rows, 20 px in fields, 24 px in toolbars or 32 px for an empty state. Hide decorative icons from assistive technology. Give an icon-only button an accessible name, a matching tooltip and at least a 24 x 24 px target. Pair status text with `info`, `circle-check`, `triangle-alert` or `circle-x`.
- **Motion:** Move the responding part, not the content. For example, a destination arrow may move on hover or keyboard focus; its label and focus ring stay put. Keep the link visible on touch. Under `prefers-reduced-motion: reduce`, remove travel and scale, switch states immediately and show final KPI values. Prefer manual slide advance; if it rotates, offer pause and stop rotation on focus.

## Show data without distorting it

Give each chart one question. For "Which day had the most bouquet sales?", keep weekdays in order, draw bars from zero and label the peak. Do not add a revenue line on a second axis.

| Reader needs to... | Use |
| --- | --- |
| Rank suppliers or varieties | Sorted bars; use horizontal bars for long names. Preserve a natural order for dates. |
| See change over time | A line on a time axis. Leave a gap for missing data; zero is a measured value. |
| See parts of one total | A labeled 100% stacked bar. Use separate bars on a common baseline to compare close shares. |
| Explore a relationship | A scatter plot with one point per observation; do not connect unrelated points. |
| Find an exact value | A number or a table with units and source formatting. Provide table access alongside charts for exact values. |

Start with one ink (for example Mono blue on white, the light blue stop on charcoal). The petals are not a categorical chart palette. If series need different colors, keep assignments stable when filtered and also use labels or markers. Use steps of one hue for amounts; for differences use two hues around a labeled neutral zero. Label axes with units, keep ticks horizontal and gridlines sparse. Only add an interaction for a follow-up question: expose hover values on focus, offer date fields instead of drag-only zoom, and provide a reset.

## Check the result

- Inspect the rendered page at desktop and 320 CSS px, with the longest label, 200% zoom and enlarged text spacing. Test both sides of any container breakpoint. Tab through in reading order; check focus against the surface and below sticky headers.
- Target WCAG 2.2 AA: at least 4.5:1 for normal text, 3:1 for large text (24 CSS px or 14 pt bold) and 3:1 for essential icons, chart marks and control boundaries. Measure the least contrasting point behind text or an arrow, including hover, focus and narrow crops. White on the purple gradient's pale pink end is only 1.65:1. Keep the brand band; move the title below it or onto solid navy, and use a solid primary action. Flag a failing specimen rather than changing the brand ink.
- Verify a known result, an empty filter and a failed request. Check reduced motion and keyboard/touch access. If dark mode or export is offered, repeat on the actual dark surface or exported page, including charts, tooltips and artwork. Report which checks ran and any exceptions.

For exact gradient recipes, contrast pairs or original artwork, consult `docs/foundations/color/palette.md`, `docs/foundations/color/accessibility.md` and `docs/resources/style-dictionary.md` in the **DFG-Design-System** repository. `docs/foundations/index.md` indexes the remaining specifications, including data visualization. A generated app does not need that checkout to build; ask for the relevant recipe or asset rather than inventing one.