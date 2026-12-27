---
version: alpha
name: Graphite
description: A dark, dense system for developer tools - API docs, dashboards, consoles. Colour reserved for state rather than decoration.
colors:
  base: "#0d1117"
  raised: "#151b23"
  overlay: "#1c232c"
  line: "#2a323d"
  text: "#e6edf3"
  textMuted: "#9aa7b4"
  textFaint: "#6b7885"
  accent: "#4493f8"
  accentHover: "#6aa8fa"
  success: "#3fb950"
  warning: "#d29922"
  danger: "#f85149"
typography:
  h1:
    fontFamily: Inter
    fontSize: 1.75rem
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  h2:
    fontFamily: Inter
    fontSize: 1.25rem
    fontWeight: 600
    lineHeight: 1.3
  h3:
    fontFamily: Inter
    fontSize: 1rem
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: JetBrains Mono
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.55
rounded:
  sm: 4px
  md: 6px
  lg: 10px
  full: 9999px
spacing:
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  5: 24px
  6: 40px
motion:
  instant: 100ms
  short: 150ms
  ease: cubic-bezier(0.16, 1, 0.3, 1)
elevation:
  flat: none
  overlay: 0 0 0 1px #2a323d, 0 16px 32px rgba(1, 4, 9, 0.6)
icons:
  set: Lucide
  style: outline
  strokeWidth: 1.5
  size: 16px
  corners: square
components:
  page:
    backgroundColor: "{colors.base}"
    textColor: "{colors.text}"
  text-muted:
    textColor: "{colors.textMuted}"
  divider:
    backgroundColor: "{colors.line}"
  link:
    textColor: "{colors.accent}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.base}"
    rounded: "{rounded.md}"
    padding: "{spacing.2} {spacing.3}"
    height: 32px
  button-primary-hover:
    backgroundColor: "{colors.accentHover}"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "{spacing.2} {spacing.3}"
    height: 32px
    borderColor: "{colors.line}"
    borderWidth: 1px
  button-secondary-hover:
    backgroundColor: "#2a3038"
  card:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "{spacing.5}"
  code-block:
    backgroundColor: "{colors.base}"
    textColor: "{colors.text}"
    typography: "{typography.code.fontFamily}"
    rounded: "{rounded.md}"
    padding: "{spacing.4}"
  input:
    backgroundColor: "{colors.base}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "{spacing.2} {spacing.3}"
    height: 32px
  input-error:
    textColor: "{colors.danger}"
  badge:
    backgroundColor: "{colors.overlay}"
    textColor: "{colors.textMuted}"
    rounded: "{rounded.full}"
    padding: "2px {spacing.2}"
  button-outline:
    backgroundColor: "{colors.base}"
    textColor: "{colors.text}"
    borderColor: "{colors.line}"
    borderWidth: 1px
    rounded: "{rounded.md}"
    padding: "8px 12px"
    height: 32px
  button-outline-hover:
    backgroundColor: "#23272d"
  button-text:
    textColor: "{colors.accent}"
  icon-button:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.textMuted}"
    borderColor: "{colors.line}"
    rounded: "{rounded.md}"
    size: 28px
  icon-button-hover:
    backgroundColor: "#222932"
  focus-ring:
    borderColor: "{colors.accent}"
    borderWidth: 2px
---

# Graphite

## Overview

A system for software developers read for hours at a time: API references,
dashboards, log viewers, admin consoles. The user is technical, is looking for
one specific thing, and is coming back tomorrow.

The test for any decision: does this let someone find a value faster, or does
it make the product look impressive in a screenshot? Choose finding the value.
Density is a feature here — a developer would rather see forty rows than eight
cards, and whitespace that reads as generous on a marketing page reads as
padding to scroll past in a console.

**Fitting a brand into this system.** Substitute values, keep the rules.
`accent` takes the product's colour, and it is genuinely the only place brand
lives — everything else is neutral by design. Do **not** substitute the state
colours: `success`, `warning` and `danger` are conventions a developer reads
without thinking, and rebranding green to a brand teal costs more than the
consistency is worth. Keep the 32px control height, the 4-based spacing scale
and the rule that mono means literal. A brand colour that fails contrast on
`base` should be lightened for text and kept for fills.

## Colors

| Token | Hex | Use |
|---|---|---|
| `base` | `#0d1117` | Page ground and code-block ground |
| `raised` | `#151b23` | Cards, panels, table headers |
| `overlay` | `#1c232c` | Popovers, dropdowns, badges, hover rows |
| `line` | `#2a323d` | Every border and divider |
| `text` | `#e6edf3` | Primary text |
| `textMuted` | `#9aa7b4` | Labels, secondary values, table headers |
| `textFaint` | `#6b7885` | Timestamps, row counts, placeholder text |
| `accent` | `#4493f8` | Links, primary buttons, focus rings, active nav |
| `accentHover` | `#6aa8fa` | Primary button hover — lighter, never darker, on a dark ground |
| `success` `warning` `danger` | `#3fb950` `#d29922` `#f85149` | **State only** |

`text` on `base` is 15.2:1; `textMuted` on `base` is 7.4:1; `textFaint` on
`base` is 4.7:1 — 12px and above only, never for anything a user must read to
act. `accent` on `base` is 6.8:1.

The state colours never appear as decoration. A green badge means something is
healthy, not that a section is about performance.

## Typography

- **Inter** — all UI text. 14px body, which is the correct size for dense
  interfaces and too small for marketing pages; if this system is used on a
  landing page, step body up to 16px and leave everything else alone.
- **JetBrains Mono** — 13px, for anything **literal**: code, IDs, endpoints,
  hashes, versions, file paths, numeric values in a table. Mono is a semantic
  signal in this system, not a style. If a user might copy it, it is mono.

Scale: 12 / 14 / 16 / 20 / 28px. Tabular figures on every number in a column.

## Layout

Spacing scale: 4, 8, 12, 16, 24, 40px — everything is a multiple of 4, and 8
is the default gap.

Full-width app shell, not a centred column: a 240px sidebar, a 48px top bar,
content filling the rest. Tables and logs go edge to edge. Prose inside docs
caps at 720px; nothing else does.

Table rows are 36px. Resist making them taller — the row count visible without
scrolling is the metric that matters.

## Elevation & Depth

Depth is the `base` → `raised` → `overlay` ladder plus `line` borders. **No
shadows anywhere except true overlays** (dropdown, popover, modal), which take
`0 8px 24px rgba(0,0,0,0.4)`.

Never stack two `raised` surfaces. A card inside a card means the hierarchy is
wrong.

## Shapes

4px on badges and inline chips, 6px on buttons, inputs and code blocks, 10px
on panels and cards. Pills only for status badges.

Small radii are the register: a 16px radius in a console reads as a consumer
app that wandered in.

Icons are 16px outlines at 1.5px with **square** caps and mitred joins, matching the mono type's engineered feel.

## Components

`button-primary` is `accent` with **dark** text (`base`) — light text on this
blue fails contrast at 14px. 32px tall, 6px radius. One primary per view.
Hover lightens to `accentHover`; darkening a fill on a dark ground reads as
the button going inactive.

`input` is `base` with a `line` border; an errored input swaps the border to
`danger` and puts the message below it in `danger`, 12px. Never red placeholder
text — the field looks errored before the user has typed.

`code-block` is `base` on a `raised` card, 6px radius, 13px mono, with a copy
button top-right. Always show the language. Never syntax-highlight in more
than four hues.

Tables: `raised` header with `textMuted` labels in 12px, `line` dividers, 36px
rows, `overlay` on hover, tabular figures, numeric columns right-aligned.

`badge` is `overlay`/`textMuted` by default; only a state badge takes a state
colour, and it takes a 10% tint of it rather than the full value as a fill.

Empty states say what to do next and include the command that does it. Loading
states are skeletons matching the real layout, not spinners.

**Quiet by default.** Most actions in a console are `button-outline` — the page ground with a 1px `line` border — or `button-text` in `accent` for inline actions ("View logs", "Copy ID"). The filled accent button appears once per view. `icon-button` is a 28px `raised` square with a `line` border and a 16px square-cap icon in `textMuted`: copy, refresh, expand. Focus is a 2px `accent` ring. There are no shadows on the page; overlays (command palette, menus) take `elevation.overlay`, which is mostly a 1px `line` ring — on a dark ground the border does the work a shadow can't.

## Motion

100ms on hover and press, 150ms on panel and dropdown enter, `ease-out`.
That is the entire budget.

This is the strictest motion of the four systems, for a specific reason: the
user is scanning a log viewer or an API reference for one value, and every
animation is a thing their eye has to wait for. Someone who opens this product
forty times a day will feel a 300ms panel as friction long before they notice
it as polish.

**Animate**

- Panel, dropdown and command-palette entry, at `short`. It tells the user
  where the thing came from.
- Hover and press feedback on interactive rows, at `instant`.
- Loading and streaming states — a log tailing, a build running. Motion that
  reports real progress is the one kind this system wants more of.

**Never animate**

- Anything on scroll. A developer scrolling a table of two hundred rows must
  not trigger two hundred reveals.
- Row height, expansion or reflow in a dense table. Move the content, not the
  layout.
- Numbers counting up in a live dashboard. The value is the point; the count is
  a lie about when it arrived.

**Tells that break this system.** Skeleton shimmer where a plain "Loading…"
would do. A spinner for something that resolves in 80ms. Any easing with an
overshoot, which in a console reads as the UI being unsure.

## Do's and Don'ts

**Do**

1. Use mono for anything literal — IDs, endpoints, versions, values. It tells
   a developer "this is exact" before they read it.
2. Keep tables dense. 36px rows, tabular figures, right-aligned numbers.
3. Reserve the state colours for state. Green means healthy.
4. Put the copyable thing next to a copy button, always.
5. Show real values in empty states and examples — `usr_8f2a…`, not
   `[user id]`.

**Don't**

1. No gradients, and specifically no purple-to-blue gradient anywhere. It is
   the single most recognisable AI-generated developer-tool tell.
2. No glow effects behind cards or buttons.
3. No light text on the accent blue — it fails contrast; use dark text.
4. No card inside a card, and no shadow on anything that isn't an overlay.
5. No spinner where a skeleton would do, and no skeleton that doesn't match
   the layout it replaces.
6. Don't centre a dashboard in a narrow column. This system is full-bleed.
7. No emoji in UI labels or status badges.
