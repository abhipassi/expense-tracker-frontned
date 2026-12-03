'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Users, Tags, Megaphone, FileClock, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { useLogout } from '@/hooks/useAuth';
import { clearQueue } from '@/lib/offlineQueue';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { href: '/admin/audit-logs', label: 'Audit logs', icon: FileClock },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogout();

  const handleLogout = async () => {
    if (user?._id) await clearQueue(user._id);
    await logout.mutateAsync();
    router.push('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="flex w-64 shrink-0 flex-col border-r bg-background">
        <div className="flex items-center justify-between px-4 py-5">
          <div>
            <p className="font-semibold">Expense Tracker</p>
            <p className="text-xs text-muted-foreground">Admin</p>
          </div>
          <ThemeToggle />
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-muted',
                pathname === href ? 'bg-muted font-medium' : 'text-muted-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t px-2 py-3">
          <p className="truncate px-1 pb-2 text-xs text-muted-foreground">{user?.email}</p>
          <Button variant="ghost" size="sm" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log out
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
