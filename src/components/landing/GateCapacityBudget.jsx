import { Progress } from '@/components/ui/progress';
import { formatMinor } from '@/lib/money';

// Illustrative budgets for demonstration — see PRODUCT.md "Evidence on Hand".
const GATES = [
  { name: 'Groceries', spentMinor: 720000, limitMinor: 1000000, pct: 72 },
  { name: 'Dining out', spentMinor: 540000, limitMinor: 500000, pct: 100, over: true },
];

export function GateCapacityBudget() {
  return (
    <div className="ticket-paper rounded-2xl border p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Budgets · This month</p>
        <span className="font-mono text-[11px] text-muted-foreground">Illustrative data</span>
      </div>
      <div className="space-y-5">
        {GATES.map((gate) => (
          <div key={gate.name} className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium">{gate.name}</span>
              <span className={`font-mono text-xs ${gate.over ? 'text-destructive' : 'text-muted-foreground'}`}>
                {Math.min(gate.pct, 999)}% boarded{gate.over ? ' · over capacity' : ''}
              </span>
            </div>
            <Progress
              value={Math.min(gate.pct, 100)}
              className={gate.over ? '[&_[data-slot=progress-indicator]]:bg-destructive' : ''}
            />
            <div className="flex justify-between font-mono text-xs tabular-nums text-muted-foreground">
              <span>{formatMinor(gate.spentMinor)} spent</span>
              <span>{formatMinor(gate.limitMinor)} limit</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
