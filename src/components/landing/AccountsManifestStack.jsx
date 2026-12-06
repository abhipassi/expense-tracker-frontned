import { Landmark, Wallet, Smartphone } from 'lucide-react';
import { formatMinor } from '@/lib/money';

// Illustrative balances for demonstration — see PRODUCT.md "Evidence on Hand".
const ACCOUNTS = [
  { name: 'Main Bank', icon: Landmark, balanceMinor: 4876000, rotate: -4 },
  { name: 'Cash', icon: Wallet, balanceMinor: 320000, rotate: 2 },
  { name: 'Wallet', icon: Smartphone, balanceMinor: 148000, rotate: -1 },
];

const TOTAL = ACCOUNTS.reduce((sum, a) => sum + a.balanceMinor, 0);

export function AccountsManifestStack() {
  return (
    <div className="flex flex-col items-center gap-6">
      {/* The offset between cards must clear each card's own text block
          (icon + name start 16px from its left edge), or the next card's
          edge occludes it — a 14px step with 224px-wide cards left them
          almost fully overlapping and unreadable. At 192px cards with a
          130px step, only each card's empty right margin gets covered.
          z-index must ascend left-to-right (not peak at center): each card
          then only ever covers the *previous* card's empty right margin,
          never the next card's text sitting on its own left edge. */}
      <div className="relative flex h-44 w-full max-w-[480px] items-center justify-center">
        {ACCOUNTS.map((acc, i) => (
          <div
            key={acc.name}
            className="ticket-paper absolute w-48 rounded-xl border p-4 shadow-sm"
            style={{
              transform: `translateX(${(i - 1) * 130}px) rotate(${acc.rotate}deg)`,
              zIndex: i,
            }}
          >
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border bg-card text-primary">
                <acc.icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium">{acc.name}</span>
            </div>
            <p className="mt-2 font-mono text-sm font-semibold tabular-nums">{formatMinor(acc.balanceMinor)}</p>
          </div>
        ))}
      </div>
      <div className="ticket-perforation w-full max-w-[480px] pt-4 text-center">
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">One manifest total</p>
        <p className="font-mono text-2xl font-semibold tabular-nums">{formatMinor(TOTAL)}</p>
        <p className="mt-1 font-mono text-[11px] text-muted-foreground">Illustrative data for demonstration</p>
      </div>
    </div>
  );
}
