'use client';

import { motion } from 'motion/react';
import { revealOnce, duration, easing } from '@/lib/motion';

/**
 * Scroll-triggered entrance for marketing sections (landing page only —
 * Operate-mode app pages should not make users wait through scroll
 * choreography). Fires once; respects reduced motion automatically via the
 * app-wide MotionConfig in layout.js.
 */
export function Reveal({ children, className, as: Component = motion.div, delay = 0 }) {
  return (
    <Component
      initial={revealOnce.initial}
      whileInView={revealOnce.whileInView}
      viewport={revealOnce.viewport}
      transition={{ ...revealOnce.transition, delay }}
      className={className}
    >
      {children}
    </Component>
  );
}

/**
 * Hero entrance on mount, not scroll — the hero is already in view on load,
 * so it fades/lifts in immediately instead of waiting for an IntersectionObserver.
 * A thin client-component wrapper so pages that use it (e.g. the landing
 * page) can otherwise stay server components.
 */
export function HeroReveal({ children, className, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.deliberate, ease: easing.out, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
