# Black & Green Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the site's two-mode (cream daylight / brown dark) theme with one fixed black-and-green theme and remove the theme toggle.

**Architecture:** All colors flow from CSS custom properties in `app/globals.css`; collapse the two `[data-theme]` blocks into a single `:root` palette. Then remove the toggle component, its nav usages, the inline bootstrap script, and the tests that covered it. One contrast fix for admin errors.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind CSS v4 (via `@tailwindcss/turbopack`), Vitest + Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-15-black-green-theme-design.md`

## Global Constraints

- Exactly one theme; no `data-theme` attribute, no theme `localStorage` key, no toggle.
- Palette values come verbatim from the spec's token table (emerald `#22c55e` accent).
- No layout, spacing, typography, or component-structure changes.
- Keep the QR code's white background (`bg-white` in `components/checkout/payment-qr.tsx`) — required for scanning.
- Trading semantics stay: green `#22c55e` = up/TP, red `#ef4444` = down/SL.

## Review Focus

- Body/copy text (`--text-muted`, `--text-hint`) must stay legible on `#060a07`; a hint value that reads as disabled is a bug.
- Any hardcoded light-mode Tailwind color (e.g. `text-red-700`, `bg-white`) must remain readable or intentionally white.
- Focus ring (2px `--accent`) must be visible on both surfaces and on green accent buttons.
- Trading red `#ef4444` must stay readable on near-black.
- Removing the bootstrap script must leave no theme flash and no hydration warning.

---

### Task 1: Apply the single black & green palette

**Files:**
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: existing `var(--…)` token names used across components.
- Produces: same token names, new values; `--scanline-color` retained.

- [ ] **Step 1: Replace both theme blocks with one `:root` block**

In `app/globals.css`, replace lines 3–40 (the `:root, [data-theme="daylight"]` block and the `[data-theme="dark"]` block) with:

```css
:root {
  --surface-base: #060a07;
  --surface-raised: #0b120d;
  --surface-overlay: #111b14;
  --border: #22c55e1f;
  --border-strong: #22c55e3d;
  --text-primary: #e7f4ea;
  --text-muted: #9fb6a5;
  --text-hint: #71897a;
  --accent: #22c55e;
  --accent-hover: #4ade80;
  --accent-subtle: #22c55e1a;
  --accent-shadow: #22c55e40;
  --accent-glow: #22c55e0d;
  --on-accent: #04120a;
  --grid-line: #22c55e14;
  --scanline-color: transparent;
}
```

- [ ] **Step 2: Retint the panel shadow**

Replace `.shadow-panel`'s brown shadow with a neutral-black one:

```css
.shadow-panel { box-shadow: 0 18px 55px rgb(0 0 0 / 0.6); }
```

- [ ] **Step 3: Verify no old themes remain**

Run: `grep -n 'data-theme\|daylight\|#f5efe4' app/globals.css`
Expected: no output.

- [ ] **Step 4: Commit**

```bash
git add app/globals.css
git commit -m "apply single black and green theme palette"
```

---

### Task 2: Remove the theme toggle and its plumbing

**Files:**
- Modify: `app/layout.tsx`
- Modify: `components/layout/site-nav.tsx`
- Delete: `components/layout/theme-toggle.tsx`
- Modify: `tests/components/site-shell.test.tsx`
- Modify: `e2e/site.spec.ts`

**Interfaces:**
- Consumes: nothing from Task 1 beyond the token names.
- Produces: `SiteNav` renders no `role="switch"`; root `<html>` has no `data-theme`.

- [ ] **Step 1: Assert the toggle is gone (unit test, expected to fail)**

In `tests/components/site-shell.test.tsx`:
- Delete `import userEvent from "@testing-library/user-event";` (line 2).
- Delete `import { ThemeToggle } from "@/components/layout/theme-toggle";` (line 6).
- Delete the whole `describe("theme toggle", …)` block (lines 33–47).
- Add this block at the end of the file:

```tsx
describe("fixed theme", () => {
  it("renders no theme toggle", () => {
    render(<SiteNav />);
    expect(screen.queryByRole("switch")).toBeNull();
  });
});
```

- [ ] **Step 2: Run the unit test to verify it fails**

Run: `npm test -- tests/components/site-shell.test.tsx`
Expected: FAIL — `queryByRole("switch")` finds the still-rendered toggle.

- [ ] **Step 3: Update the e2e expectation**

In `e2e/site.spec.ts`:
- Rename the test title on line 18 to `"checkout, guides, and terms all work in a browser"`.
- Replace the theme steps (lines 29–35, from `await page.goto("/");` through the `aria-checked` assertion) with:

```ts
  await page.goto("/");
  await expect(page.getByRole("switch")).toHaveCount(0);
```

- [ ] **Step 4: Remove the toggle from the root layout**

In `app/layout.tsx`, delete the `themeBootstrap` constant (line 15) and replace the opening return with:

```tsx
  return (
    <html lang="en">
      <body className="min-h-full antialiased">
```

(Delete the `<head>…</head>` line with the bootstrap script; no `data-theme`, no `suppressHydrationWarning`.)

- [ ] **Step 5: Remove the toggle from the nav**

In `components/layout/site-nav.tsx`:
- Delete `import { ThemeToggle } from "@/components/layout/theme-toggle";` (line 6).
- Delete `<ThemeToggle />` inside the desktop actions div (line 53).
- Delete `<ThemeToggle />` inside the mobile actions div (line 59).

- [ ] **Step 6: Delete the component**

Run: `rm components/layout/theme-toggle.tsx`

- [ ] **Step 7: Verify tests and types pass**

Run: `npm test -- tests/components/site-shell.test.tsx && npm run typecheck`
Expected: unit tests PASS; `tsc --noEmit` reports no errors (no dangling imports).

- [ ] **Step 8: Commit**

```bash
git add app/layout.tsx components/layout/site-nav.tsx tests/components/site-shell.test.tsx e2e/site.spec.ts
git rm components/layout/theme-toggle.tsx
git commit -m "remove theme toggle and switch to fixed theme"
```

---

### Task 3: Fix contrast fallout on the dark base

**Files:**
- Modify: `app/admin/page.tsx`

**Interfaces:**
- Consumes: the near-black surface from Task 1.
- Produces: admin error text readable on black.

- [ ] **Step 1: Lighten the admin error text**

In `app/admin/page.tsx` line 78, change `text-red-700` to `text-red-400`:

```tsx
      {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}
```

- [ ] **Step 2: Verify build**

Run: `npm run build`
Expected: build succeeds with no errors.

- [ ] **Step 3: Commit**

```bash
git add app/admin/page.tsx
git commit -m "raise admin error contrast on black theme"
```

---

### Task 4: Full verification and visual pass

**Files:** none (verification only)

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: confirmed green build, tests, and e2e.

- [ ] **Step 1: Run the full unit suite and typecheck**

Run: `npm run typecheck && npm test`
Expected: typecheck clean; all unit tests PASS.

- [ ] **Step 2: Run the production build**

Run: `npm run build`
Expected: build completes successfully.

- [ ] **Step 3: Run the e2e suite**

Run: `npm run test:e2e`
Expected: all Playwright tests PASS (including the homepage axe accessibility check and the no-overflow checks).

- [ ] **Step 4: Visual check**

Run `npm run dev`, then confirm on `/`, `/checkout`, `/admin`, `/sign-in-guide`, `/settings-overview`, and `/terms`: near-black background throughout, emerald accents, readable body text, no light-mode leftovers, no theme switch anywhere.

- [ ] **Step 5: Commit any fixes**

```bash
git add -A
git commit -m "polish black and green theme after verification"
```
