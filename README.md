# noslopUI free

Hand-made pieces from [noslopUI](https://noslopui.com/?utm_source=github&utm_medium=repo&utm_campaign=free). React and Tailwind, no extra packages, MIT licence.

## Motion and blocks

Each command adds one file to `components/noslop/`. Your project needs shadcn set up (`npx shadcn@latest init`).

| Piece | What it does | Install |
|---|---|---|
| **Liquid Glass Lens** | A pane of thick glass you can drag across the page. | `npx shadcn@latest add noslopUI/free/liquid-glass-lens` |
| **Tilt Glare Card** | A member pass that tilts toward the pointer like a card held in the hand. | `npx shadcn@latest add noslopUI/free/tilt-glare-card` |
| **Fill-From-Entry Buttons** | Buttons whose hover fill grows as a circle from the exact point the pointer came in and drains toward the point it left, with the label swapping colour as the fill passes under it. | `npx shadcn@latest add noslopUI/free/direction-fill-buttons` |
| **Mesh Gradient** | Four colour fields drifting through each other on a domain-warped plane, with the pointer pushing a soft current through them. | `npx shadcn@latest add noslopUI/free/mesh-gradient-shader-background` |
| **Flow Field** | Thousands of short strokes riding a slowly turning noise field, each leaving a thin fading trail like iron filings or wind on a weather map, with a few strokes in an accent colour. | `npx shadcn@latest add noslopUI/free/flow-field-lines-background` |
| **Spotlight Call to Action** | Centred headline, one supporting line and one button on near-black under a single hard-edged stage light, with a pool of light on the floor where the button stands. | `npx shadcn@latest add noslopUI/free/spotlight-ai-cta` |

![The six pieces](preview/pieces.webp)

Every piece respects a visitor who asks for less motion. The five motion pieces take their colours and settings as props.

## Design system

One command restyles the shadcn screens you already have: colours, corners and fonts. It also adds a `DESIGN.md` with the rules, so your AI agent keeps to them on the next screen. It replaces your theme colours, so commit first.

![A shadcn screen before and after Graphite](preview/graphite.webp)

| System | Good for | Install |
|---|---|---|
| **Graphite** | A dark, dense system for developer tools — API docs, dashboards, consoles. Tight spacing, mono for anything literal, and colour reserved for state rather than decoration. | `npx shadcn@latest add noslopUI/free/graphite` |

## More

[See every piece live](https://noslopui.com/explore?utm_source=github&utm_medium=repo&utm_campaign=free) or [connect your agent](https://noslopui.com/mcp?utm_source=github&utm_medium=repo&utm_campaign=free).

These files are generated. Found a problem? Open an issue.
