'use client';

import { useEffect, useRef, useState } from 'react';
import { useMotionValue, animate, useReducedMotion } from 'motion/react';

/**
 * Renders a formatted money value, tweening between the previous and next
 * figure when it meaningfully changes after a real update (never on first
 * mount, and never through an invented intermediate number — the motion
 * value is seeded at the real starting amount, not 0).
 *
 * `formatMinor` must be a pure formatter (e.g. the app's `formatMinor`) —
 * this component only interpolates the integer minor-unit value and hands
 * each frame back through it, so currency/locale formatting stays correct.
 */
export function AnimatedAmount({ valueMinor, formatMinor, className }) {
  const prefersReducedMotion = useReducedMotion();
  const motionValue = useMotionValue(valueMinor);
  const [display, setDisplay] = useState(() => formatMinor(valueMinor));
  const hasMounted = useRef(false);

  useEffect(() => {
    const unsubscribe = motionValue.on('change', (latest) => {
      setDisplay(formatMinor(Math.round(latest)));
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    if (motionValue.get() === valueMinor) return;

    if (prefersReducedMotion) {
      motionValue.set(valueMinor);
      return;
    }

    const controls = animate(motionValue, valueMinor, {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueMinor]);

  return <span className={className}>{display}</span>;
}
