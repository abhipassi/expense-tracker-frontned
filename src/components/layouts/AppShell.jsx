'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { duration, easing, spring } from '@/lib/motion';
import {
  LayoutDashboard,
  Receipt,
  Wallet,
  PieChart,
  Settings,
  LogOut,
  PiggyBank,
  Repeat,
  Tag,
  CloudOff,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { LogoMark } from '@/components/common/Logo';
import { useLogout } from '@/hooks/useAuth';
import { useNotifications, useMarkNotificationRead } from '@/hooks/useNotifications';
import { useOfflineSync } from '@/hooks/useOfflineSync';
import { clearQueue } from '@/lib/offlineQueue';
import { cn } from '@/lib/utils';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Money',
    items: [
      { href: '/transactions', label: 'Transactions', icon: Receipt },
      { href: '/accounts', label: 'Accounts', icon: Wallet },
      { href: '/budgets', label: 'Budgets', icon: PiggyBank },
      { href: '/recurring', label: 'Recurring', icon: Repeat },
    ],
  },
  {
    label: 'Insights',
    items: [
      { href: '/analytics', label: 'Analytics', icon: PieChart },
      { href: '/categories', label: 'Categories', icon: Tag },
    ],
  },
  {
    label: '',
    items: [{ href: '/settings', label: 'Settings', icon: Settings }],
  },
];

const MOBILE_NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transactions', label: 'Transactions', icon: Receipt },
  { href: '/accounts', label: 'Accounts', icon: Wallet },
  { href: '/analytics', label: 'Analytics', icon: PieChart },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const SIDEBAR_COLLAPSED_KEY = 'expense-tracker:sidebar-collapsed';

function NavLink({ href, label, icon: Icon, collapsed, active }) {
  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      className={cn(
        'relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors',
        collapsed && 'justify-center px-0',
        active ? 'font-medium text-accent-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
      )}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active-pill"
          className="absolute inset-0 rounded-md bg-accent"
          style={{ zIndex: -1 }}
          transition={spring}
        />
      )}
      <Icon className="h-4 w-4 shrink-0" />
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: duration.fast, ease: easing.out }}
            className="truncate"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

export function AppShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogout();
  const { pendingCount, isSyncing, syncNow } = useOfflineSync(user?._id);
  const { data: notifications = [] } = useNotifications();
  const markNotificationRead = useMarkNotificationRead();
  const unreadCount = notifications.filter((n) => !n.readAt).length;
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of a persisted preference after mount, same pattern as ThemeToggle
    if (stored === '1') setCollapsed(true);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? '1' : '0');
      return next;
    });
  };

  const handleLogout = async () => {
    if (user?._id) await clearQueue(user._id);
    await logout.mutateAsync();
    router.push('/login');
  };

  const initial = user?.email?.[0]?.toUpperCase() || '?';
  const currentLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
      ?.label || 'Settings';

  return (
    <div className="flex h-screen flex-col md:flex-row">
      <aside
        className={cn(
          'hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] md:flex',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        <div className={cn('flex h-14 items-center gap-2 border-b border-sidebar-border px-4', collapsed && 'justify-center px-0')}>
          <LogoMark className="h-5 w-5 shrink-0 text-foreground" />
          {!collapsed && <span className="truncate text-sm font-semibold">Expense Tracker</span>}
        </div>
        <LayoutGroup id="app-sidebar">
          <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 py-4">
            {NAV_GROUPS.map((group, i) => (
              <div key={group.label || i} className="flex flex-col gap-1">
                {group.label && !collapsed && (
                  <p className="px-2.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {group.label}
                  </p>
                )}
                {group.items.map((item) => (
                  <NavLink key={item.href} {...item} collapsed={collapsed} active={pathname === item.href} />
                ))}
              </div>
            ))}
          </nav>
        </LayoutGroup>
        <div className="border-t border-sidebar-border p-2">
          <Button
            variant="ghost"
            size="sm"
            className={cn('w-full gap-2 text-muted-foreground', collapsed && 'justify-center px-0')}
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!collapsed && 'Collapse'}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b px-4 md:px-6">
          <span className="flex items-center gap-2 text-sm font-semibold md:hidden">
            <LogoMark className="h-5 w-5 text-foreground" />
            Expense Tracker
          </span>
          <h2 className="hidden text-sm font-medium text-foreground md:block">{currentLabel}</h2>
          <div className="ml-auto flex items-center gap-1">
            {pendingCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-xs text-muted-foreground"
                onClick={syncNow}
                disabled={isSyncing}
              >
                <CloudOff className="h-3.5 w-3.5" />
                {isSyncing ? 'Syncing…' : `${pendingCount} pending`}
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="relative h-8 w-8" aria-label="Notifications" />}>
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                {notifications.length === 0 ? (
                  <div className="px-2 py-4 text-center text-sm text-muted-foreground">No notifications yet</div>
                ) : (
                  notifications.slice(0, 10).map((n) => (
                    <DropdownMenuItem
                      key={n._id}
                      className={cn('flex flex-col items-start gap-0.5 whitespace-normal py-2', !n.readAt && 'bg-secondary/60')}
                      onSelect={() => {
                        if (!n.readAt) markNotificationRead.mutate(n._id);
                      }}
                    >
                      <span className="text-sm font-medium">{n.title}</span>
                      <span className="text-xs text-muted-foreground">{n.body}</span>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 rounded-full p-0" />}>
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">{initial}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="px-2 py-1.5 text-sm text-muted-foreground">{user?.email}</div>
                <DropdownMenuItem onSelect={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: duration.base, ease: easing.out }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-around border-t bg-background py-2 [padding-bottom:env(safe-area-inset-bottom)] md:hidden">
        {MOBILE_NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-col items-center gap-1 px-2 text-xs transition-colors duration-150',
              pathname === href ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
