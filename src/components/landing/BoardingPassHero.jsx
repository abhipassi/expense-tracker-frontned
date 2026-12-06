'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Scissors } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMinor } from '@/lib/money';
import { duration, easing } from '@/lib/motion';

// Illustrative only — see PRODUCT.md "Evidence on Hand". Never implied as a
// real user's data; the hero caption says so explicitly.
const DEMO_LEGS = [
  { account: 'Main Bank', category: 'Groceries', amountMinor: 124000, code: 'TXN-048' },
  { account: 'Wallet', category: 'Auto-ride', amountMinor: 18000, code: 'TXN-049' },
  { account: 'Cash', category: 'Coffee', amountMinor: 24000, code: 'TXN-050' },
];

function useCycle(length, intervalMs, enabled) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % length), intervalMs);
    return () => clearInterval(id);
  }, [length, intervalMs, enabled]);
  return index;
}

// Remounted via `key={index}` at the call site so each new demo leg starts
// fresh at "scanning" without resetting state from inside an effect body.
function TicketStatus({ prefersReducedMotion }) {
  const [status, setStatus] = useState(prefersReducedMotion ? 'logged' : 'scanning');
  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const t = setTimeout(() => setStatus('logged'), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <span className="flex items-center gap-1.5 font-mono text-sm font-medium">
      <span
        className={`h-1.5 w-1.5 rounded-full ${status === 'logged' ? 'ticket-status-dot bg-primary' : 'bg-muted-foreground/50'}`}
        aria-hidden="true"
      />
      {status === 'logged' ? 'Logged' : 'Scanning…'}
    </span>
  );
}

export function BoardingPassHero() {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef(null);
  const [lightOn, setLightOn] = useState(false);
  const index = useCycle(DEMO_LEGS.length, 3600, !prefersReducedMotion);
  const leg = DEMO_LEGS[index];

  // Running-light border and the scan→logged status both pause when the
  // card is offscreen or the tab is hidden, and never run at all under
  // reduced motion.
  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const node = cardRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => setLightOn(entry.isIntersecting && !document.hidden), {
      threshold: 0.3,
    });
    observer.observe(node);
    const onVisibility = () => setLightOn((on) => on && !document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={cardRef}
      className="relative mx-auto w-full max-w-2xl"
      style={{ '--ticket-light-state': lightOn ? 'running' : 'paused' }}
    >
      <div className="ticket-running-light" aria-hidden="true" />
      {/* 3 explicit columns, not 2 — there are 3 direct grid children (stub,
          perforation, main body); with only 2 columns the 3rd item wraps to
          a new row instead of landing in the wide column, which left the
          right side of the card looking empty. */}
      <div className="ticket-paper relative grid overflow-hidden rounded-2xl border shadow-sm lg:grid-cols-[minmax(0,260px)_auto_1fr]">
        {/* Stub: headline, subcopy, CTA */}
        <div className="flex flex-col justify-between gap-6 p-6 lg:p-8">
          <div className="space-y-4">
            <p className="text-sm font-medium text-muted-foreground">₹0 a month, always — no subscription.</p>
            <h1 className="font-display text-3xl leading-[1.05] font-medium tracking-tight lg:text-4xl">
              Every account. One boarding pass.
            </h1>
            <p className="max-w-xs text-base text-muted-foreground">
              Tap the back of your iPhone and an expense is logged and checked in — across bank,
              cash and wallet — before you&apos;ve put your phone away.
            </p>
          </div>
          <Button size="lg" render={<Link href="/register" />} className="w-fit">
            Sign up for free
          </Button>
        </div>

        {/* Perforation: vertical on desktop, horizontal on mobile. The one
            scissor glyph in the whole build — reserved for this primary
            "tear here" line, not repeated on every lesser divider. */}
        <div className="ticket-perforation relative border-t lg:border-t-0 lg:border-l lg:[border-top-style:none]">
          <Scissors
            className="absolute top-1/2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rotate-90 bg-background text-muted-foreground lg:rotate-0"
            aria-hidden="true"
          />
        </div>

        {/* Main ticket body: live fields + barcode. Centered, not stretched —
            the stub column's wrapped headline sets the card's height, and
            this column has far less content, so `justify-between` left a
            large dead gap above the barcode. */}
        <div className="flex flex-col justify-center gap-8 p-6 lg:p-8">
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <Field label="From account">
              <AnimatePresence mode="wait">
                <motion.span
                  key={leg.account}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: duration.base, ease: easing.out }}
                  className="font-mono text-sm font-medium"
                >
                  {leg.account}
                </motion.span>
              </AnimatePresence>
            </Field>
            <Field label="Category">
              <AnimatePresence mode="wait">
                <motion.span
                  key={leg.category}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: duration.base, ease: easing.out }}
                  className="font-mono text-sm font-medium"
                >
                  {leg.category}
                </motion.span>
              </AnimatePresence>
            </Field>
            <Field label="Amount">
              <AnimatePresence mode="wait">
                <motion.span
                  key={leg.amountMinor}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: duration.base, ease: easing.out }}
                  className="font-mono text-base font-semibold tabular-nums"
                >
                  {formatMinor(leg.amountMinor)}
                </motion.span>
              </AnimatePresence>
            </Field>
            <Field label="Status">
              <TicketStatus key={index} prefersReducedMotion={prefersReducedMotion} />
            </Field>
          </div>
          <div>
            <div className="ticket-barcode h-8 w-full" aria-hidden="true" />
            <p className="mt-2 font-mono text-[11px] tracking-wide text-muted-foreground">
              {leg.code} · Illustrative data for demonstration
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1">
      <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">{label}</p>
      {children}
    </div>
  );
}
