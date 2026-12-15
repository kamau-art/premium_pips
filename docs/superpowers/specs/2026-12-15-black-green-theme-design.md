# Black & Green Theme — Design

**Date:** 2026-12-15
**Status:** Awaiting approval

## Intent

Make Premium Pips present one cohesive black-and-green theme across the entire
site, replacing the current two-mode system (warm "daylight" cream and brown
"dark"). The product is a trading/scalping tool; a terminal-style black-and-green
look reads as markets/finance, and a single theme removes mode switching so the
brand is consistent on every page.

## Goals

- One fixed theme: near-black surfaces, green accent, high-contrast light-green text.
- All pages and components inherit the look through the existing CSS tokens; no
  layout, spacing, typography, or component-structure changes.
- Remove the light/dark toggle and its localStorage/bootstrap plumbing.
- Preserve trading semantics: green = up/TP, red = down/SL.

## Non-goals

- No redesign of layout, spacing, typography, or component structure.
- No second theme variant and no user theme preference.
- The QR code keeps its white background (scan requirement).

## Constraints

- Tokens live in `app/globals.css` and are consumed via `var(--…)` almost everywhere.
- The toggle is referenced in `components/layout/site-nav.tsx` (desktop + mobile),
  `components/layout/theme-toggle.tsx`, the bootstrap script in `app/layout.tsx`,
  one unit test, and one e2e test.
- Hardcoded values to adjust: `.shadow-panel` shadow (`rgb(33 29 24 / 0.12)`,
  brown-tinted) and `app/admin/page.tsx` error text (`text-red-700`, too dark on
  black). Trading colors `#22c55e` / `#ef4444` stay as-is.

## Approaches considered

- **A — One fixed black & green theme.** Remove the toggle; a single near-black
  base with a green accent. Truly seamless. **Chosen.**
- **B — Keep the toggle, both modes green.** Rejected: the site would not be
  uniformly black.
- **C — Default to black & green, keep the old cream light mode.** Rejected:
  least seamless.

## Design

Single `:root` palette (replaces both `[data-theme="daylight"]` and `[data-theme="dark"]`):

| Token | Value |
|---|---|
| `--surface-base` | `#060a07` |
| `--surface-raised` | `#0b120d` |
| `--surface-overlay` | `#111b14` |
| `--border` | `#22c55e1f` |
| `--border-strong` | `#22c55e3d` |
| `--text-primary` | `#e7f4ea` |
| `--text-muted` | `#9fb6a5` |
| `--text-hint` | `#71897a` |
| `--accent` | `#22c55e` |
| `--accent-hover` | `#4ade80` |
| `--accent-subtle` | `#22c55e1a` |
| `--accent-shadow` | `#22c55e40` |
| `--accent-glow` | `#22c55e0d` |
| `--on-accent` | `#04120a` |
| `--grid-line` | `#22c55e14` |
| `--scanline-color` | `transparent` |

### Implementation steps

1. `app/globals.css`: collapse the two theme blocks into a single `:root` palette
   above; update `.shadow-panel` to a black/green-tinted shadow.
2. `app/layout.tsx`: remove the `themeBootstrap` script, the `data-theme` attribute,
   and `suppressHydrationWarning`.
3. `components/layout/site-nav.tsx`: remove the `ThemeToggle` import and both
   usages (desktop and mobile).
4. Delete `components/layout/theme-toggle.tsx`.
5. `app/admin/page.tsx`: raise the error text contrast (`text-red-700` → a lighter red).
6. Tests: remove the theme-toggle unit test; remove the toggle steps from the e2e
   spec (keep the rest of that spec intact).
7. Verify: `npm run typecheck`, `npm test`, `npm run build`, and a manual pass on
   the home, checkout, admin, and guide pages.

## Left to the builder

- Exact green shade: the palette above uses `#22c55e` (emerald-ish). It can be
  tuned toward neon (`#00ff88`) or a more muted green on request.
- Optional: a very subtle green ambient glow on the body. Default: none, to keep
  the surface clean and seamless.
