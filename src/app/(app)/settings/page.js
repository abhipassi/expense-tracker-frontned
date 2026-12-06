import Link from 'next/link';
import { Smartphone, User, Download, ChevronRight } from 'lucide-react';

const ITEMS = [
  {
    href: '/settings/integrations',
    icon: Smartphone,
    title: 'Apple Shortcuts',
    description: 'Log expenses with a Back Tap, no app needed',
  },
  {
    href: '/settings/install',
    icon: Download,
    title: 'Install & offline',
    description: 'Add to your home screen, manage offline sync',
  },
  {
    icon: User,
    title: 'Profile',
    description: 'Currency, timezone',
    comingSoon: true,
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-4 p-4 md:p-6">
      <h1 className="text-lg font-semibold">Settings</h1>
      <div className="divide-y rounded-lg border">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const row = (
            <div className="flex items-center gap-3 px-4 py-3">
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{item.title}</span>
                  {item.comingSoon && (
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">Coming soon</span>
                  )}
                </div>
                <p className="truncate text-xs text-muted-foreground">{item.description}</p>
              </div>
              {!item.comingSoon && <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
            </div>
          );
          return item.href ? (
            <Link key={item.title} href={item.href} className="block transition-colors hover:bg-muted/50">
              {row}
            </Link>
          ) : (
            <div key={item.title} aria-disabled="true">
              {row}
            </div>
          );
        })}
      </div>
    </div>
  );
}
