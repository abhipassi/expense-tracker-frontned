import { Smartphone, Zap, Receipt, Cloud } from 'lucide-react';

const STOPS = [
  {
    icon: Smartphone,
    title: 'Double-tap the back of your iPhone',
    caption: 'Works from the lock screen',
  },
  {
    icon: Zap,
    title: 'A Shortcut captures the expense',
    caption: 'Category, amount, account',
  },
  {
    icon: Receipt,
    title: 'Logged instantly — even offline',
    caption: 'Queued on-device if there’s no signal',
  },
  {
    icon: Cloud,
    title: 'Synced the moment you’re back online',
    caption: 'No duplicate entries, ever',
  },
];

export function BackTapExplainer() {
  return (
    <div className="ticket-paper rounded-2xl border p-6 shadow-sm lg:p-8">
      <div className="flex flex-col gap-0 lg:flex-row lg:items-start lg:gap-0">
        {STOPS.map((stop, i) => (
          <div key={stop.title} className="flex flex-1 flex-col gap-0 lg:flex-row lg:items-start">
            <div className="flex items-start gap-3 lg:flex-col lg:items-center lg:text-center">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-card text-primary">
                <stop.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="lg:max-w-[9.5rem]">
                <p className="text-sm font-medium">{stop.title}</p>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">{stop.caption}</p>
              </div>
            </div>
            {i < STOPS.length - 1 && (
              <>
                <div className="my-3 ml-5 h-6 w-px flow-connector-vertical lg:hidden" aria-hidden="true" />
                {/* mt-[22px] centers this on the 44px (h-11) icon circle, not on
                    the icon+caption block's full height — items-start above
                    keeps every column's icon at the same top offset so this
                    lines up across all three connectors. */}
                <div className="mx-2 mt-[22px] hidden h-px flex-1 flow-connector lg:block" aria-hidden="true" />
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
