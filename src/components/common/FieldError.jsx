'use client';

import { motion } from 'motion/react';

const variants = {
  hidden: { opacity: 0, y: -4, height: 0 },
  visible: { opacity: 1, y: 0, height: 'auto' },
};

/**
 * Drop-in replacement for a static `<p className="text-sm text-destructive">`
 * validation message: fades/slides in on mount instead of popping in, so a
 * failed submit doesn't jolt the form layout.
 */
export function FieldError({ children, className = '' }) {
  return (
    <motion.p
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={variants}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      className={`text-sm text-destructive ${className}`}
    >
      {children}
    </motion.p>
  );
}
