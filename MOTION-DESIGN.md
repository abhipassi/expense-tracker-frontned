# Motion Design System

This documents the animation system added to the expense tracker frontend: the
tokens, reusable components, and where each interaction's motion lives. The
goal throughout was restraint — a fintech product that feels engineered, not
an AI-generated template with animations bolted on.

## Architecture

Two layers, picked per interaction rather than one library doing everything:

- **Native CSS transitions/animations** (`src/app/globals.css`) for simple,
  state-driven interactions: button press feedback, dropdown/dialog/select
  enter-exit (via `tw-animate-css` + Base UI's `data-open`/`data-closed`
  attributes), the sidebar nav underline, the skeleton shimmer, the mobile
  drawer slide.
- **Motion for React** (`motion/react`, already a dependency) for anything
  that needs JS-driven values, shared-layout animation, or orchestration:
  the sidebar active-pill indicator, page transitions, animated financial
  amounts, table row insert/remove, landing-page scroll reveals.

Both layers read from the same timing/easing values so they stay visually
consistent — see Tokens below.

### Why not animate everything with one approach

CSS transitions are free (no JS, no bundle cost, GPU-composited by default)
and are the right tool whenever the states are just "on/off" or "A/B" and
already expressed as a class or data-attribute. Motion is reserved for cases
CSS can't do: tweening an arbitrary numeric value (money), a shared `layoutId`
moving between elements, or `AnimatePresence` coordinating an element's exit
with a list reflow. Reaching for Motion by default everywhere would mean
paying its cost for cases CSS already solved for free, and would spread the
same spring/easing logic into more places than necessary.

## Tokens

**CSS custom properties** (`src/app/globals.css`, defined on `:root`):

```css
--motion-instant: 100ms;      /* immediate feedback: press states */
--motion-fast: 150ms;         /* routine micro-transitions */
--motion-base: 200ms;         /* default */
--motion-slow: 350ms;         /* layout-affecting / drawer */
--motion-deliberate: 500ms;   /* authored entrances */
--motion-ease-out: cubic-bezier(0.16, 1, 0.3, 1);  /* arrivals */
--motion-ease-in: cubic-bezier(0.4, 0, 1, 1);      /* departures */
```

**JS mirror** (`src/lib/motion.js`), same values in seconds for Motion's
`transition.duration`:

```js
export const duration = { instant: 0.1, fast: 0.15, base: 0.2, slow: 0.35, deliberate: 0.5 };
export const easing = { out: [0.16, 1, 0.3, 1], in: [0.4, 0, 1, 1] };
export const spring = { type: 'spring', stiffness: 320, damping: 32, mass: 1 }; // no overshoot
```

**Keep these two files in sync.** If a timing value changes, change it in
both places.

`src/lib/motion.js` also exports a few ready-made variants so call sites don't
redefine the same `initial`/`animate`/`transition` shape:

- `fadeIn` — simple opacity-only enter/exit.
- `fadeInUp` — small 4–6px rise + fade, for panels/rows attached to what
  triggered them. Never a scale/zoom (that reads as a toy).
- `listStagger(index, max = 8)` — capped stagger delay for a freshly loaded
  list; never used past 8 items.
- `revealOnce` — scroll-triggered reveal for landing-page sections only
  (`viewport: { once: true } `so it never replays).

## Reusable components

- **`src/components/common/FieldError.jsx`** — replaces static
  `<p className="text-destructive">` validation messages. Animates
  height/opacity/y on mount/unmount so a validation error pushes the layout
  open instead of popping in, and collapses cleanly when the field becomes
  valid. Used by every form in the app (auth pages, transaction/budget/
  recurring/category forms).
- **`src/components/common/AnimatedAmount.jsx`** — renders a money figure and
  tweens between the previous and next value when it meaningfully changes
  (500ms, ease-out). Critical invariant: it seeds its internal Motion value at
  the *real* starting amount, never 0, and only animates after the first real
  update — so it can never display an invented number. `prefers-reduced-
  motion` jumps straight to the new value instead of tweening. Used for
  account balances, dashboard/budget totals, and budget spent/remaining.
- **`src/components/common/Reveal.jsx`** —
  - `Reveal`: scroll-triggered entrance for landing-page sections (`whileInView`,
    fires once). Not used in the authenticated app — Operate-mode pages should
    never make a user wait through scroll choreography to see real content.
  - `HeroReveal`: same visual shape (fade + 12px rise, 500ms ease-out) but
    fires on mount instead of on scroll, for above-the-fold hero content. A
    thin client-component wrapper so the page that uses it (`src/app/page.js`)
    can stay a server component — Motion components can't be rendered from a
    server component directly.

## Where motion lives, by interaction

**Sidebar / navigation** (`src/components/layouts/AppShell.jsx`,
`AdminShell.jsx`)
- Collapse/expand: CSS `transition-[width]` on the sidebar container
  (`duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]`), label fade/width handled
  by a `motion.span` inside `AnimatePresence`.
- Active-item indicator: a `motion.span` with `layoutId` (e.g.
  `"sidebar-active-pill"`) that Motion automatically animates between nav
  items as the active route changes, using the `spring` token (no overshoot).
  Each independently-mounted nav instance (desktop sidebar, admin sidebar,
  admin mobile drawer) gets its own `layoutId` scoped inside its own
  `LayoutGroup`, so the pill never jumps between instances that shouldn't share
  it.
- Page transitions: `<motion.div key={pathname}>` around the shell's `<main>`
  children — a 200ms fade + 4px rise on route change. Keyed on `pathname` so
  it's a clean remount per route, and short enough that it never reads as a
  delay before the next page's content.
- Mobile drawer (`AdminShell.jsx`): built on Base UI's `Dialog` primitives
  directly (not the shared `DialogContent`, whose zoom-in-95 animation is
  wrong for an edge-pinned panel) with a `.drawer-popup` CSS class
  (`globals.css`) that slides from the edge it's pinned to.

**Buttons, dropdowns, selects, dialogs, tabs** — mostly pre-existing, audited
rather than rebuilt:
- Button hover/press/focus feedback (`src/components/ui/button.jsx`) was
  already present (`hover:bg-primary/80`, `active:translate-y-px`,
  `focus-visible:ring-3`) and needed no change.
- Dialog/AlertDialog/DropdownMenu/Select already ship `data-open`/
  `data-closed`-driven enter/exit transitions via `tw-animate-css`
  (fade + zoom-95). These satisfy the brief as-is.
- Tabs' active-state indicator already used an `after:` pseudo-element with
  an opacity transition; left as-is.

**Toasts** — `sonner`'s `Toaster` already animates its own entrance/exit;
no additional code needed.

**Forms** — `FieldError` (above) is the one piece of new motion; everything
else (focus rings, input borders) is existing CSS transitions.

**Financial dashboard** (`src/app/(app)/dashboard/page.js`,
`budgets/page.js`, `accounts/page.js`, `analytics/page.js`)
- Amounts: `AnimatedAmount` (above) on every headline figure — total balance,
  per-account balances, income/expenses/net savings, budget spent/remaining.
- Budget progress bars: the shared `Progress` component's indicator gets
  `duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]` via the
  `[&_[data-slot=progress-indicator]]:...` arbitrary-selector pattern (the
  indicator is a Base UI-rendered nested element, not a direct child, so a
  plain `[&>div]:...` selector silently misses it — this exact bug was found
  and fixed twice in this codebase; watch for it anywhere else `Progress` is
  styled).
- Chart entrance: Recharts' own `isAnimationActive`/`animationDuration` /
  `animationEasing` on `Area`, **once only** — each chart tracks
  `hasAnimated` in a small local component (`CashFlowChart` in
  dashboard/page.js, `AnalyticsTrendChart` in analytics/page.js) that is
  remounted via `key={range}` when the selected range changes. This is why
  it's a separate component rather than page-level state: a page-level
  `useEffect` that resets an "has it animated yet" flag on `range` change
  trips React Compiler's `react-hooks/set-state-in-effect` rule, and reading
  a `ref` directly in JSX to decide `isAnimationActive` trips
  `react-hooks/refs`. Remounting via `key` sidesteps both — changing `range`
  naturally gives the chart component a fresh `useState(false)`, with no
  effect needed. **Never replays on a background refetch** of the same range,
  by construction (same `key`, same mounted instance, `hasAnimated` already
  `true`).
- Transaction rows (`transactions/page.js`): wrapped in `AnimatePresence
  mode="popLayout"` with `motion.create(TableRow)` (`MotionRow`), `layout` +
  fade in/out, so adding/deleting a row animates without a layout jump through
  the rest of the table.

**Loading states**
- `src/components/ui/skeleton.jsx` + the `[data-slot='skeleton']` CSS rule in
  `globals.css`: a shimmer sweep (`background-position` animated via
  `@keyframes skeleton-shimmer`, 1.8s loop) replacing the default
  `animate-pulse` opacity blink, which reads as "broken," not "loading."
  Skeletons are already sized to match their eventual content (existing
  pattern, not changed here) so there's no layout shift when real content
  swaps in.

**Landing page** (`src/app/page.js`)
- Hero: `HeroReveal` (mount-fade, no scroll wait).
- Every other section: `Reveal` (scroll-triggered, fires once).
- Nav links: `.nav-underline` CSS class — underline draws in from the left on
  hover/focus via a `transform: scaleX()` transition, instead of a hard color
  snap.
- No FAQ accordion exists on this page (it's a flat list), so no
  expand/collapse animation was added — adding an accordion would have been
  scope creep the brief didn't ask for.

## Reduced motion

Two mechanisms, matched to the two layers:
- **Motion components**: `<MotionConfig reducedMotion="user">` in
  `src/app/layout.js` automatically respects `prefers-reduced-motion` for
  every `motion.*` component and `useReducedMotion()` call (used explicitly in
  `AnimatedAmount` to skip the tween and jump straight to the new value)
  app-wide, with no per-component opt-in needed.
- **CSS-only animations** (not covered by MotionConfig): the
  `@media (prefers-reduced-motion: reduce)` block in `globals.css` collapses
  all `animation-duration`/`transition-duration` to near-zero and disables the
  skeleton shimmer and drawer slide outright — but leaves state-change
  feedback (color/opacity changes) intact, since reduced motion should remove
  spatial movement, not all feedback.

## Timing rules followed throughout

- Frequent interactions (hover, press, dropdown open): 100–200ms.
- Layout-affecting transitions (sidebar collapse, drawer): 200–350ms.
- Authored entrances (hero, chart first paint): 500ms, always ease-out, never
  a spring with overshoot.
- No stagger beyond 8 items, no stagger delay larger than ~30ms/item.
- No scale/zoom effects on simple enter/exit — only opacity + small y.
- GPU-friendly properties (`transform`, `opacity`) preferred everywhere; the
  one necessary exception is the sidebar's `width` transition, which is
  layout-driving by nature, kept short (200ms) and isolated to one element.

## What was deliberately left alone

- Dropdown/popover/select/dialog transitions — already correct via the shared
  Base UI + tw-animate-css setup; re-implementing them in Motion would have
  duplicated working logic for no visible gain.
- Toast animations — sonner already owns this.
- Button feedback — already present in the shared `Button` component.
- Chart tooltip — Recharts' default tooltip interaction (hover-triggered,
  already positioned correctly) was left as-is; no motion gap was found here
  worth a bespoke implementation.
