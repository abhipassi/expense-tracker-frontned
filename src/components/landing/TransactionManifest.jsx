'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { formatMinor } from '@/lib/money';
import { duration, easing } from '@/lib/motion';

// Illustrative only (see PRODUCT.md "Evidence on Hand") — a manifest of
// demonstration rows that keeps "arriving," never implied as real activity.
const POOL = [
  { category: 'Groceries', account: 'Main Bank', amountMinor: -124000 },
  { category: 'Salary', account: 'Main Bank', amountMinor: 6000000 },
  { category: 'Auto-ride', account: 'Wallet', amountMinor: -18000 },
  { category: 'Coffee', account: 'Cash', amountMinor: -24000 },
  { category: 'Electricity', account: 'Main Bank', amountMinor: -98000 },
  { category: 'Freelance', account: 'Main Bank', amountMinor: 1200000 },
  { category: 'Movies', account: 'Wallet', amountMinor: -60000 },
];

function rowAt(id) {
  const base = POOL[id % POOL.length];
  return { ...base, id, code: `TXN-${String(100 + id).padStart(3, '0')}` };
}

export function TransactionManifest() {
  const prefersReducedMotion = useReducedMotion();
  // Counter lives on a ref scoped to this component instance, not module
  // scope — a module-level counter drifts between the server's render and
  // the client's fresh module instance and causes a hydration mismatch.
  const nextIdRef = useRef(4);
  const [rows, setRows] = useState(() => [rowAt(1), rowAt(2), rowAt(3), rowAt(4)]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const id = setInterval(() => {
      nextIdRef.current += 1;
      setRows((prev) => [rowAt(nextIdRef.current), ...prev].slice(0, 5));
    }, 3200);
    return () => clearInterval(id);
  }, [prefersReducedMotion]);

  return (
    <div className="ticket-paper overflow-hidden rounded-2xl border shadow-sm">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Manifest · Live demo</p>
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <span className="ticket-status-dot h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          Illustrative data
        </span>
      </div>
      <div className="divide-y">
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map((row) => (
            <motion.div
              key={row.id}
              layout
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: duration.slow, ease: easing.out }}
              className="flex items-center justify-between gap-4 px-5 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-muted-foreground">{row.code}</span>
                <div>
                  <p className="text-sm font-medium">{row.category}</p>
                  <p className="text-xs text-muted-foreground">{row.account}</p>
                </div>
              </div>
              <span
                className={`font-mono text-sm font-medium tabular-nums ${row.amountMinor > 0 ? 'text-(--positive)' : ''}`}
              >
                {row.amountMinor > 0 ? '+' : ''}
                {formatMinor(row.amountMinor)}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
