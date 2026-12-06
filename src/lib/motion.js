/**
 * Centralized motion tokens and reusable variants for Motion-for-React
 * components. CSS-only transitions (buttons, dialogs, dropdowns, tabs) use
 * the matching custom properties in globals.css instead — keep both in sync.
 * See MOTION-DESIGN.md for the full system and when to reach for which.
 */

// Durations in seconds, for Motion's `transition.duration`.
export const duration = {
  instant: 0.1,
  fast: 0.15,
  base: 0.2,
  slow: 0.35,
  deliberate: 0.5,
};

// cubic-bezier easings — mirrors --motion-ease-out / --motion-ease-in in globals.css.
export const easing = {
  out: [0.16, 1, 0.3, 1],
  in: [0.4, 0, 1, 1],
};

// A calm, non-bouncy spring for value changes (collapse widths, active-pill
// position, animated numbers). No overshoot — this is a fintech app, not a
// playground.
export const spring = {
  type: 'spring',
  stiffness: 320,
  damping: 32,
  mass: 1,
};

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: duration.fast, ease: easing.out },
};

// Routine entrance for content that should feel attached to what triggered
// it (a revealed panel, a newly rendered list item) — small rise, never a
// scale/zoom, which reads as a toy.
export const fadeInUp = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: duration.base, ease: easing.out },
};

// For a sibling list that genuinely appears as a list (e.g. a freshly
// loaded page of rows). Capped stagger — never used for more than ~8 items,
// per the "avoid large stagger delays" rule.
export function listStagger(index, max = 8) {
  return {
    transition: { duration: duration.base, ease: easing.out, delay: Math.min(index, max) * 0.03 },
  };
}

// Scroll-reveal for marketing/landing sections (Operate pages don't use this).
export const revealOnce = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: duration.deliberate, ease: easing.out },
};
