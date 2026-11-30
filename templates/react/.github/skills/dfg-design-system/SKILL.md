---
name: dfg-design-system
description: Use when designing, implementing or reviewing a Fabric app page, component, dashboard, chart or CSS change. Choose DFG brand treatments, semantic tokens, typography, layout, icons and motion, and check accessibility in the Fabric embed.
---

# DFG design system

Start with the decision the reader needs to make. A planner chasing late deliveries needs the overdue orders and suppliers first, not a decorative KPI. Keep the pattern familiar (**Elegant**), put the next action in reach (**Actionable**), and check the displayed status and numbers against a known order (**True**).

## Before styling: find the artwork and choose a treatment

1. Locate the supplied DFG design-system checkout or build output. For a DFG identity header, copy the original `build/tokens/assets/logo.png` into the app for a white surface, or `logo-white.png` for charcoal. Import it as an image, preserve its aspect ratio and use `alt="Dutch Flower Group"` when it identifies the organization. Do not typeset, trace or invert the logo. If the art is missing, ask for it. Never link to the checkout at runtime.
2. Choose the **composition**, not just the colors. For a homepage-inspired tool, clip a warm gradient field to one rounded hero (16 px outer corners); cut through it with a broad curved sweep and let a contrasting blue petal enter from a lower corner. Use one purposeful foreground object tied to the task. Give essential text a readable backing. Keep some of the composition at narrow widths; a thin stripe beside a gray box is not a substitute. Keep each field's palette recipe intact and reserve neutral surfaces for filters and data. A simple single-family band remains appropriate for a quiet report.
3. Give a real interaction the homepage's **curved end segment**. Read `docs/foundations/animation.md` and `motion.md`. On a destination or disclosure, keep the label stationary on a gradient and anchor a curved cap at the icon end; sweep its edge left on hover **and keyboard focus** (150 ms ease), growing only the icon slightly. For an essential action use the same silhouette and motion with solid action-role fills and inverse text, not white text riding a pale gradient. Touch must not require hover; disabled controls do not animate and reduced motion snaps to the final state without scaling.

## Use what the app ships

- Style each component in its CSS Module. `src/main.tsx` loads the stylesheets once. Use `src/styles/dfg.css` for UI color and spacing, and the app-local tokens in `tokens/` for type, radii, borders, shadows and durations. Check that a property exists before using it: not every name in the design guide is exported.
- Choose roles by purpose, not by their current appearance. For example, use the action fill rather than the navy primitive so the button still works in dark mode. Do not copy the documentation site's specimen CSS, add a second token import, or hand-edit generated CSS. See [the app's token guide](../../../README.md#use-the-design-tokens) for the update process.
- Compare **resolved values and intended roles**, not just token names: an app-local `radius.lg` may not match the guide's `radius.lg`. Use an existing step if it resolves correctly. If a specified value is missing, report the mismatch and propose correcting the shared token source and its consumers rather than silently approximating it. The design system supplies foundations, not a component library or a charting package.

## Separate brand, theme and meaning

| Decision | Apply it in the app |
| --- | --- |
| Where does the brand go? | Use **Gradient** by default on a report opener or destination card. Choose one flower-petal family: red, orange, green, teal, blue or purple. Keep the recipe's direction, stops and positions together. **Mono** uses that family's solid midpoint for a quieter rule, tile or pictogram. Neither treatment signals status. |
| Where does the reader work? | Use `surface.page` for the canvas, `surface.default` for reading, `surface.sunken` for a statistics band or table header, and `surface.raised` for an open menu. In light mode these keep data on white or mist with graphite text. Use `text.default` for values and `text.subtle` for units and metadata. |
| What can the reader do? | Underline links in `text.brand`. Pair `background.brand.bold` and its `hovered` and `pressed` states with `text.inverse`. Use `border.strong` for an input edge; `border.default` is only a divider. Keep the 2 px focus ring and 2 px gap. A selected option keeps its checkmark or label when focus moves. |
| What changed? | Match role, icon and words: info → `info`, success → `circle-check`, warning → `triangle-alert`, error/danger → `circle-x`. For example, “Import failed” uses danger text and `circle-x`, not a recolored info icon. Show loading, no matches and failure as distinct states. |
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
- **Typography:** Set the whole style, not just the family and size. In Halyard Text with `Calibri, sans-serif` fallback: page title **32/40 regular italic**; section heading **28/34 regular italic**; card title **20/32 regular upright** (size/line height in CSS px at the default root). Keep semantic heading levels in reading order independently of visual role. In Calibri with sans-serif fallback: body **16/24 regular**, labels **14/20 semibold**, metadata **14/20 regular**, all upright. Use relative sizes; do not rely on browser heading weights. End-align comparable numbers and keep about 45–75 characters per line of prose. Reserve monospace for code and technical IDs.
- **Shape and elevation:** Distinguish an edge-to-edge rectangular band from an inset hero or card: round the outer silhouette of the latter, not every internal seam or table cell. Use 8 px corners on filters and buttons, 12 px vertical and 16 px horizontal padding in filter fields, and 16 px corners on large panels or destination cards. Keep brand cards flat; reserve space for directional corners so they cannot cover the label. Use a stronger surface or shadow for a menu, not for every panel.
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

- **Compare to the reference, not just computed tokens.** Place desktop and narrow screenshots beside the supplied reference: identify the colored field, rounded silhouette, directional curve and one working interaction. Exercise the button with pointer, Tab, touch and reduced motion. Verify the cap actually sweeps rather than simply changing the whole fill. Check the label and icon throughout; if contrast fails, move them to opaque backing, don't flatten the composition.
- **Theme sign-off:** When offering dark mode, put a keyboard-operable toggle with a visible state or `aria-pressed` in the shell. Start light even on a dark device, remember only the user's explicit choice on return, and keep the control usable when browser storage is blocked. Test cold load, toggle, reload and return to light. Verify both logo variants, unchanged petal inks, native controls, focus and error states on both surfaces.
- **Visual sign-off:** Show or capture the rendered header and opener. Confirm the bundled logo loads from the built app and the opener matches the chosen recipe. Inspect computed family, size, line height, weight and style for one heading, plus padding and radius for one field and panel. Trigger a real validation or import error and verify its icon, words and accessible announcement. At a fixed wide viewport, constrain the work area to a narrow container: it must stack without page overflow. Record measured values and exceptions; passing lint, functional tests or a mobile viewport check alone is not visual sign-off.
- Inspect the rendered page at desktop and 320 CSS px, with the longest label, 200% zoom and enlarged text spacing. Test both sides of any container breakpoint. Tab through in reading order; check focus against the surface and below sticky headers.
- Target WCAG 2.2 AA: at least 4.5:1 for normal text, 3:1 for large text (24 CSS px or 14 pt bold) and 3:1 for essential icons, chart marks and control boundaries. Measure the least contrasting point behind text or an arrow, including hover, focus and narrow crops. White on the purple gradient's pale pink end is only 1.65:1. Keep the brand band; move the title below it or onto solid navy, and use a solid primary action. Flag a failing specimen rather than changing the brand ink.
- Verify a known result, an empty filter and a failed request. Check reduced motion and keyboard/touch access. If dark mode or export is offered, repeat on the actual dark surface or exported page, including charts, tooltips and artwork. Report which checks ran and any exceptions.

For exact gradient recipes, contrast pairs or original artwork, consult `docs/foundations/color/palette.md`, `docs/foundations/color/accessibility.md` and `docs/resources/style-dictionary.md` in the **DFG-Design-System** repository. `docs/foundations/index.md` indexes the remaining specifications, including data visualization. A generated app does not need that checkout to build; ask for the relevant recipe or asset rather than inventing one.