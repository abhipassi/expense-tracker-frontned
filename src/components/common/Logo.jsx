/**
 * Expense Tracker wordmark + mark — a ticket-stub silhouette (two notches
 * cut into one edge, like a torn boarding pass) with a single emerald "tap"
 * dot standing in for the Back Tap mechanism. Used in the landing nav,
 * footer, and auth screens; the name itself never changes.
 */
export function LogoMark({ className = '' }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2a1.6 1.6 0 0 0 0 3.2V15a1.6 1.6 0 0 0 0 3.2V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.8a1.6 1.6 0 0 0 0-3.2v-1.8a1.6 1.6 0 0 0 0-3.2V8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M17 6.5v15" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2.2 2.2" opacity="0.5" />
      <circle cx="20.5" cy="14" r="2" fill="var(--primary)" />
    </svg>
  );
}

export function Logo({ className = '', markClassName = 'h-6 w-6' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className={markClassName} />
      <span className="font-display text-lg font-medium tracking-tight">Expense Tracker</span>
    </span>
  );
}
