---
name: Expense Tracker — Landing Page
description: Boarding-pass / transit-ticket visual world for the public landing page of a pre-launch, free, multi-account personal-finance app.
colors:
  primary-emerald: "#047857"
  ring-emerald: "#059669"
  paper: "#faf9f6"
  app-neutral-bg: "#f7f8fa"
  ink: "#0f172a"
  muted-ink: "#475569"
  hairline: "#e2e8f0"
  positive: "#047857"
  negative-destructive: "#b91c1c"
  accent-wash: "#ecfdf5"
typography:
  display:
    fontFamily: "Space Grotesk, Geist Sans, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 500
    lineHeight: "1.05"
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Geist Sans, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: "1.5"
  label:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    letterSpacing: "0.03em"
  data:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
rounded:
  card: "1rem"
  pill: "9999px"
  control: "0.5rem"
spacing:
  section-y: "4rem"
  section-y-lg: "6rem"
  container-x: "1.5rem"
  card-padding: "1.5rem"
  card-padding-lg: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.primary-emerald}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "8px 10px"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 10px"
  ticket-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-padding}"
---

# Design System: Expense Tracker — Landing Page

## Overview

**Creative North Star: "The Boarding Pass"**

The landing page's entire visual argument is that logging a transaction is like checking in for a flight: tap, and you're instantly boarded. Every structural motif on the page is lifted from a real transit ticket, not decorated to resemble one — perforated tear lines between sections, tracked all-caps field labels (FROM ACCOUNT / CATEGORY / STATUS), a real repeating-gradient barcode device, tabular-numeral monospace amounts, and a paper-stock ground color instead of the app's neutral gray. The system is restrained rather than thematic: one scissors glyph in the whole build, one continuous decorative motion loop (the running light on the hero card's border), and the emerald accent reserved strictly for the "logged / boarded" status rather than spread across the page as color.

This is a pre-launch, zero-revenue, single-developer product (per `PRODUCT.md`), so the system also carries a content rule as load-bearing as any visual token: every number, chart, and transaction row on this page is illustrative demo data, and every instance of it is visibly labeled "Illustrative data" in the UI. The ticket world gave this a natural home — it reads as a demo flight manifest, not a dashboard pretending to show your real money.

**Key Characteristics:**
- Off-white paper ground, not the app's neutral gray — scoped to this page only.
- Emerald is a status signal ("logged," "boarded," positive amounts, CTA), never a decorative fill.
- Monospace (JetBrains Mono) carries every machine-readable value: codes, amounts, timestamps, field labels. Space Grotesk carries only headlines.
- Structural ticket motifs (perforation, barcode, running light) are real CSS devices, not clip-art or an image.
- Motion is calm and bounded: one continuous loop (running light), everything else is a single state transition or a capped scroll reveal.

## Colors

A light, low-saturation neutral canvas with exactly one accent color, used for status rather than decoration.

### Primary
- **Gate-Open Emerald** (`#047857`, `--primary`): the CTA button fill, the "Logged"/"boarded" status dot, and positive (income) amounts in the transaction manifest. Never used as a section background or decorative wash on this page.

### Neutral
- **Paper** (`#faf9f6`, applied via `.ticket-paper` and `.landing-paper-ground`): the ticket stock color. Used for the whole landing page's background (not just card surfaces) via `.landing-paper-ground` redefining `--background` for that subtree, and for every ticket-style card via `.ticket-paper`. Cards sit on the same paper tone as the page, separated only by a 1px hairline border — not by a lighter/darker surface.
- **App Neutral** (`#f7f8fa`, `--background` default): the authenticated app and admin's background. Deliberately untouched by this redesign — the paper override is scoped to `.landing-paper-ground` only.
- **Ink** (`#0f172a`, `--foreground`): primary text.
- **Muted Ink** (`#475569`, `--muted-foreground`): subcopy, field-label text, captions, secondary data.
- **Hairline** (`#e2e8f0`, `--border`): the only depth cue on cards — see Elevation.
- **Negative/Destructive** (`#b91c1c`): over-budget state in the Gate Capacity (budget) component; otherwise unused on this page.

### Named Rules
**The Status-Only Emerald Rule.** The primary emerald fires only for "logged/boarded" states, positive amounts, and the primary CTA. It is never applied as a section background, icon fill set, or illustrative flourish — its rarity signals "this just happened," matching the THESIS that every transaction is a boarding pass checked in instantly.

**The Same-Stock Rule.** Ticket cards and the page they sit on share one paper color (`#faf9f6`). Depth comes from the hairline border, never from a lighter/darker card surface — the card reads as part of the same ticket stock, not a panel floating on a different background.

## Typography

**Display Font:** Space Grotesk (with Geist Sans, sans-serif fallback) — landing page only, loaded globally as `--font-display` but opted into only by `src/app/page.js` and its components.
**Body Font:** Geist Sans (system sans fallback) — unchanged from the rest of the app.
**Label/Mono Font:** JetBrains Mono — already a cross-app brand commitment (per `MOTION-DESIGN.md`), but on the landing page it's load-bearing rather than incidental: ticket systems are genuinely monospace for machine-readability, so every code, amount, timestamp, and field label uses it.

**Character:** A transit-signage grotesk for headlines, paired with a ticketing-grade monospace for anything that looks like scanned data. The pairing is justified by the world's own material (real tickets are set this way), not chosen for contrast.

### Hierarchy
- **Display** (500, `text-3xl`/`text-4xl` responsive, `leading-[1.05]`, `tracking-tight`): the hero's single `<h1>` only.
- **Headline** (500, `text-2xl`/`text-3xl` responsive, `tracking-tight`): section `<h2>` titles ("See it working, not a screenshot of it.").
- **Body** (400, `text-base`/`text-sm`, default sans): subcopy under headlines, FAQ answers. `text-muted-foreground` for secondary copy.
- **Label** (500, `text-[11px]`, `tracking-wide`, uppercase, mono): ticket field labels (FROM ACCOUNT, CATEGORY, STATUS), manifest header ("Manifest · Live demo"), budget header.
- **Data** (500–600, `text-xs`/`text-sm`/`text-base`, mono, `tabular-nums`): transaction codes, amounts, timestamps — anywhere a number must line up like a ledger or a scanned barcode value.

### Named Rules
**The Machine-Readable Rule.** Anything that functions like scanned or printed ticket data (codes, amounts, field values, labels) is set in JetBrains Mono with `tabular-nums` where numeric. Anything that functions as editorial voice (headlines, body copy, FAQ) is set in the sans/display pairing. The split is functional, not stylistic.

## Layout

Single max-width container (`max-w-5xl`, 1024px) centered with `px-6` gutters, reused for every section including the header and footer. Vertical rhythm between major sections is `py-16` on mobile, `py-24` at `lg:` — generous enough that each section (hero, manifest+chart, Back Tap, accounts+budget, FAQ, final CTA) reads as one beat. Content within a section groups as a two-column grid at `lg:` (`lg:grid-cols-2`) and stacks on mobile.

The hero is the one structural exception: the boarding-pass card itself is a 3-column CSS grid at `lg:` (`grid-cols-[minmax(0,260px)_auto_1fr]` — stub / perforation / main body) rather than a text column beside an image, because the direction contract commits to the card being the hero, not sitting next to one. On mobile it collapses to a single stacked column with a horizontal perforation between stub and body. On desktop the card is anchored right-of-center (`lg:mx-0 lg:ml-auto`) rather than dead-centered.

## Elevation & Depth

Flat by default. The system does not use a shadow scale for structural depth — cards sit at `shadow-sm` (a near-invisible contact shadow) and are differentiated from their background almost entirely by a 1px hairline border (`--border`, `#e2e8f0`), consistent with the rest of the app's "depth from hairlines, not shadows" convention. The one deliberate elevation-adjacent device is motion-based, not shadow-based: a thin emerald/ring running light travels the hero card's border perimeter in a loop, implemented as a masked animated gradient (`.ticket-running-light`), paused off-screen and under reduced motion. This is the single continuous decorative animation the whole page uses; it is not repeated on any other card.

### Named Rules
**The One Loop Rule.** The page runs exactly one continuous decorative animation (the hero's running light). Every other card is static at rest; motion elsewhere is a direct response to data changing (a new manifest row arriving, a status flipping to "Logged") or a one-time scroll reveal.

## Shapes

Cards use a single consistent corner radius (`rounded-2xl`, ~14px, `--radius-2xl`). Icon-circle badges (Back Tap flow steps) and status dots are fully round (`rounded-full`). The signature non-rectangular device is the perforation: a dashed horizontal or vertical rule (`.ticket-perforation`) flanked by two small circular "notches" punched into the card edge using background-colored circles with a border — simulating a real ticket's tear-off perforation without an image or mask hack on the card's own clip-path.

## Components

### Buttons
Shared app-wide `Button` component (shadcn on Base UI, `cva` variants) — not redesigned for the landing page, used as-is.
- **Shape:** `rounded-lg` (~8px).
- **Primary:** emerald fill (`bg-primary`, `#047857`), white text, used for every "Sign up for free" CTA.
- **Hover/Focus:** `hover:bg-primary/80`; focus-visible gets a 3px ring in `--ring` at 50% opacity. Active state nudges down 1px (`translate-y-px`).
- **Ghost/Outline:** used for "Log in" in the nav — transparent/paper background, hover fills to `--muted`.

### Ticket Cards (signature component)
Every demonstration block on the page (`BoardingPassHero`, `TransactionManifest`, `BalanceFlightPath`, `BackTapExplainer`, `GateCapacityBudget`, `AccountsManifestStack`) is a variant of the same card: `.ticket-paper` background, `rounded-2xl`, 1px border, `shadow-sm`, internal padding `p-6`/`lg:p-8`. They share the mono field-label convention and the "Illustrative data" caption.
- **Corner Style:** `rounded-2xl`.
- **Background:** `.ticket-paper` (`#faf9f6` flat color + a very faint 24px dot grid, not a gradient).
- **Shadow Strategy:** `shadow-sm` only — see Elevation.
- **Border:** 1px `--border` hairline.
- **Internal Padding:** `p-6` mobile, `p-8` at `lg:` for the two largest cards (hero, Back Tap); `p-6` flat for the smaller manifest/budget cards.

### Barcode Device
`.ticket-barcode`: a `repeating-linear-gradient` of varying-width bars, not an image or icon font — reads as real data. Used once per ticket, directly under the field grid, paired with a mono caption carrying the transaction code and "Illustrative data for demonstration."

### Perforation Divider
`.ticket-perforation`: dashed rule + two circular edge notches (see Shapes). The hero card carries the build's one Scissors glyph (lucide-react), centered on its own perforation line only — deliberately not repeated on the manifest, budget, or Back Tap dividers, which use the plain dashed rule or the animated `.flow-connector` dash instead.

### Flow Connector (Back Tap explainer)
`.flow-connector` / `.flow-connector-vertical`: an animated dashed line between numbered steps, suggesting continuous motion along a path. Paired with round icon badges (`lucide-react` glyphs: Smartphone, Zap, Receipt, Cloud) — this is the one place the page uses general-purpose line icons rather than a ticket-specific motif; it is a conventional step-flow pattern, not part of the boarding-pass vocabulary, and shouldn't be read as "the" icon language for future ticket-world components (see Do's and Don'ts).

### Navigation
Sticky header, blurred paper background (`bg-background/95 backdrop-blur-sm`), logo left, text links center-right with a hover underline that draws in from the left (`.nav-underline`), Log in (ghost) + Sign up (primary) right. Identical link set repeated in the footer plus a "personal project, not a company" disclosure line.

## Do's and Don'ts

### Do:
- **Do** keep every demo number, transaction row, chart point, and budget figure visibly labeled "Illustrative data" (or equivalent inline caption) per `PRODUCT.md`'s Evidence on Hand constraint — this is a content rule, not a style option, and it is currently enforced in every landing component that shows a number.
- **Do** set codes, amounts, timestamps, and field labels in JetBrains Mono with `tabular-nums` for numerics; set editorial copy (headlines, body, FAQ) in the sans/display pairing.
- **Do** scope ticket-world CSS (`.ticket-perforation`, `.ticket-barcode`, `.ticket-paper`, `.ticket-running-light`, `.landing-paper-ground`, `.ambient-grid`, `.flow-connector`) to `src/app/page.js` and `src/components/landing/*` only — the authenticated app and admin keep the existing neutral system untouched.
- **Do** reserve the emerald accent for status/CTA meaning (logged, boarded, positive amount, primary action), not as a fill or wash elsewhere on the page.

### Don't:
- **Don't** add a second scissors/tear glyph to any other divider on the page — one is the deliberate count, confirmed in finish review; repeating it reads as decoration rather than a single structural moment.
- **Don't** add more than one continuous decorative animation loop per page — the hero running light is the page's one exception to "motion is a response to a state change," not a pattern to extend to other cards.
- **Don't** treat the Back Tap explainer's Smartphone/Zap/Receipt/Cloud icon badges as the landing page's icon system — they're a conventional step-flow device, not a ticket motif, and shouldn't be propagated onto other ticket cards (manifest, budget, hero) which stay typography- and line-driven instead.
- **Don't** let illustrative data drift into looking like real user data (no implied real counts, balances, or testimonials) — confirmed via `PRODUCT.md` as a pre-launch product with no real users yet.
