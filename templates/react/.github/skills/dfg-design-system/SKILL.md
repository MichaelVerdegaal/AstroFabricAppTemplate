---
name: dfg-design-system
description: Use when designing, implementing or reviewing a Fabric app page, component, dashboard, chart or CSS change. Choose DFG brand treatments, semantic tokens, typography, layout, icons and motion, and check accessibility in the Fabric embed.
---

# DFG design system

Start with the decision the reader needs to make. A planner chasing late deliveries needs the overdue orders and suppliers first, not a decorative KPI. Keep the pattern familiar (**Elegant**), put the next action in reach (**Actionable**), and check the displayed status and numbers against a known order (**True**).

## Before styling: find the artwork and choose a treatment

1. Locate the supplied DFG design-system checkout or build output. For a DFG identity header, prefer the full-color primary logo `build/tokens/assets/logo-text.png` on a light surface, or `logo-white-text.png` on charcoal/dark surfaces (use `logo.png` / `logo-white.png` only where a compact square mark is needed). Keep clear space around all four sides equal to at least 200% (2x) of the gap between the flower crest and the wordmark. Import it as an image, preserve its aspect ratio and use `alt="Dutch Flower Group"` when it identifies the organization. Do not typeset, trace or invert the logo. If the art is missing, ask for it. Never link to the checkout at runtime.
2. Choose the **composition**, not just the colors. Brand color shapes (*kleurvlakken*) originate from the seven gradient-filled petals (`blue` preferred first and `red` second for corporate/external apps; `blue`, `red`, `green`, `pink`, `yellow`, `aqua`, `purple`). Always bleed them off an edge or corner (`overflow: hidden`) rather than floating an uncropped wedge in open space; rotation is allowed while keeping their curved profile. In HTML/CSS, achieve this pragmatically with CSS `border-radius`, clipping and `--dfg-gradient-petal-*` tokens (or a clean 16 px rounded card / 0 px full-width band) — you do not need to wrangle exported vector/PNG petal cutouts. Give essential text and logos a clean readable backing, keep some of the composition at narrow widths, and reserve neutral surfaces for filters and data.
3. Give a real interaction the homepage's **curved end segment**. Read `docs/foundations/animation.md` and `motion.md`. On a button or disclosure, keep the label stationary and anchor a curved cap at the icon end; sweep its edge left on hover **and keyboard focus** (300 ms ease), growing only the icon slightly. For an essential action, set the inverse label and icon on a solid action-role fill. If the button uses a gradient, put that solid fill behind both the label and icon. Touch must not require hover; disabled controls do not animate and reduced motion snaps to the final state without scaling.

## Use what the app ships

- Style each component in its CSS Module. `src/main.tsx` loads the generated DFG stylesheets once: `dfg.css` (primary colors `DFG Blue` and `DFG Red`, all seven brand palettes and gradients, typography, spacing, shape, icon sizes, elevation, motion, light UI roles and all seven `[data-brand]` blocks), `dfg-fonts.css` (for bundled `Halyard Text`, `Aptos` and `Paper Mono`), and `dfg-dark.css` after `dfg.css` when experimental dark mode is offered. Do not create a parallel app-local Style Dictionary build to duplicate foundation tokens.
- Choose roles by purpose, not by their current appearance. For example, use `--dfg-color-background-brand-bold` rather than a hardcoded hex so the button responds to both `data-brand` and `data-theme="dark"`. Do not copy the documentation site's specimen CSS or hand-edit generated CSS.
- Check that a custom property exists in the copied `dfg.css` before using it. If a needed foundation value is missing from the design system, update `tokens/` in **DFG-Design-System** and rebuild (`npm run build`) rather than silently approximating it locally. The design system supplies foundations, not a component library or a charting package.

## Separate brand, theme and meaning

| Decision | Apply it in the app |
| --- | --- |
| Where does the brand go? | DFG has two primary colors (**DFG Blue** `#24387D` and **DFG Red** `#C72D2E`) and seven official gradient families (`blue`, `red`, `green`, `pink`, `yellow`, `aqua`, `purple`). Any of the seven may be used; for corporate and outward-facing communication, prefer **Blue** first and **Red** second. Use **Gradient** (`--dfg-gradient-petal-*` or `--dfg-gradient-brand`) by default on report openers and destination cards, and **Mono** (`--dfg-color-petal-*-mono` or `--dfg-color-brand-mono`, each family's defined midpoint stop) for quieter rules, tiles or pictograms. Combine families across sections (like `dfg.nl`) or set `data-brand="<family>"` on `<html>` for a single-family app. Keep each recipe's direction, stops and positions intact. Neither treatment signals status. |
| Where does the reader work? | Use `surface.page` for the canvas, `surface.default` for reading, `surface.sunken` for a statistics band or table header, and `surface.raised` for an open menu. In light mode these keep data on white or mist with graphite text. Use `text.default` for values and `text.subtle` for units and metadata. |
| What can the reader do? | Scope `data-brand="<petal>"` on `<html>` or on a section/card/action to color links (`text.brand`), primary fills (`background.brand.bold`, `hovered`, `pressed` with `text.inverse`), focus rings (`border.focus`) and selected rows (`background.selected`). If `data-brand` is omitted, interactive roles fall back to neutral charcoal (light) or light slate (dark) instead of forcing blue. Use `border.strong` for an input edge; `border.default` is only a divider. Keep the 2 px focus ring and 2 px gap. A selected option keeps its checkmark or label when focus moves. |
| What changed? | Match role, icon and words: info -> `info`, success -> `circle-check`, warning -> `triangle-alert`, error/danger -> `circle-x`. For example, "Import failed" uses danger text and `circle-x`, not a recolored info icon. Show loading, no matches and failure as distinct states. |
| Which theme and artwork? | Light is the default even on a dark device. If offering experimental dark mode, remember the explicit choice: set `data-theme="dark"` on `<html>` and remove it for light. Either theme can use Gradient or Mono and any `data-brand` petal. Use the full-color DFG logo on white and the supplied white logo on charcoal. Choose by the surface behind the mark; never invert artwork. |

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
- **Typography:** Set the whole style with `--dfg-typography-*` (or individual `--dfg-font-*` tokens), not just family and size. With `dfg-fonts.css` loaded, `Halyard Text` renders directly (and falls back to `Aptos, sans-serif` when unavailable): display **40/48 medium italic** (`--dfg-typography-display`); page title **32/40 medium italic** (`--dfg-typography-heading-1`); section heading **28/34 medium italic** (`--dfg-typography-heading-2`); card title **20/32 medium italic** (`--dfg-typography-heading-3`); quote **20/30 light italic** (`--dfg-typography-quote`). Keep semantic heading levels in reading order independently of visual role. In `Aptos` with sans-serif fallback: body **16/24 regular** (`--dfg-typography-body-md`), labels **14/20 semibold** (`--dfg-typography-label`), metadata **14/20 regular** (`--dfg-typography-body-sm`), all upright. Use relative sizes; do not rely on browser heading weights. End-align comparable numbers and keep about 45-75 characters per line of prose. Reserve monospace (`--dfg-typography-code`, using bundled `Paper Mono`) for code and technical IDs.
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