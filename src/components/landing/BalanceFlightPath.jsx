'use client';

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { formatMinor } from '@/lib/money';

// Illustrative balances for demonstration only — see PRODUCT.md "Evidence on
// Hand". A fictional 7-day balance curve, never implied as a real account.
const FLIGHT_PATH = [
  { day: 'Mon', balanceMinor: 4200000 },
  { day: 'Tue', balanceMinor: 4080000 },
  { day: 'Wed', balanceMinor: 4320000 },
  { day: 'Thu', balanceMinor: 4210000 },
  { day: 'Fri', balanceMinor: 4860000 },
  { day: 'Sat', balanceMinor: 4760000 },
  { day: 'Sun', balanceMinor: 4876000 },
];

export function BalanceFlightPath() {
  return (
    <div className="ticket-paper flex h-full flex-col overflow-hidden rounded-2xl border shadow-sm">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Balance · Flight path</p>
        <span className="font-mono text-[11px] text-muted-foreground">Illustrative data</span>
      </div>
      {/* flex-1 + ResponsiveContainer height="100%" so the chart fills
          whatever height the grid gives this card (matching the manifest
          card next to it), instead of staying a fixed 180px regardless. */}
      <div className="min-h-[180px] flex-1 px-2 pt-4 pb-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={FLIGHT_PATH} margin={{ left: 4, right: 8, top: 4 }}>
            <defs>
              <linearGradient id="flightPathFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis hide domain={['dataMin - 100000', 'dataMax + 100000']} />
            <Tooltip
              formatter={(value) => formatMinor(value)}
              contentStyle={{
                fontSize: 12,
                fontFamily: 'var(--font-mono)',
                borderRadius: 8,
                borderColor: 'var(--border)',
              }}
            />
            <Area
              type="monotone"
              dataKey="balanceMinor"
              stroke="var(--primary)"
              fill="url(#flightPathFill)"
              strokeWidth={2}
              isAnimationActive
              animationDuration={900}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
