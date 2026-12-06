'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { duration, easing, spring } from '@/lib/motion';
import {
  LayoutDashboard,
  Users,
  Tags,
  Megaphone,
  FileClock,
  Settings,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogPortal, DialogOverlay, DialogTitle } from '@/components/ui/dialog';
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

const SIDEBAR_COLLAPSED_KEY = 'expense-tracker:admin-sidebar-collapsed';

function NavLink({ href, label, icon: Icon, collapsed, active, onNavigate, pillId = 'admin-sidebar-active-pill' }) {
  return (
    <Link
      href={href}
      title={collapsed ? label : undefined}
      onClick={onNavigate}
      className={cn(
        'relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors',
        collapsed && 'justify-center px-0',
        active ? 'font-medium text-accent-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
      )}
    >
      {active && (
        <motion.span
          layoutId={pillId}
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

export function AdminShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogout();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of a persisted preference after mount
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
  // '/admin' is a prefix of every other admin route, so a plain .find()
  // always matched "Overview" first — sort by href length so the most
  // specific match (e.g. "/admin/users") wins over the bare overview route.
  const currentLabel = NAV_ITEMS.filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.label || 'Admin';

  return (
    <div className="flex h-screen flex-col md:flex-row">
      <aside
        className={cn(
          'hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] md:flex',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        <div className={cn('flex h-14 items-center border-b border-sidebar-border px-4', collapsed && 'justify-center px-0')}>
          {!collapsed ? (
            <div className="flex items-center gap-2">
              <LogoMark className="h-5 w-5 shrink-0 text-foreground" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">Expense Tracker</p>
                <p className="text-xs text-muted-foreground">Admin</p>
              </div>
            </div>
          ) : (
            <LogoMark className="h-5 w-5 text-foreground" />
          )}
        </div>
        <LayoutGroup id="admin-sidebar">
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.href} {...item} collapsed={collapsed} active={pathname === item.href} pillId="admin-sidebar-active-pill" />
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
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 md:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <span className="text-sm font-semibold md:hidden">Expense Tracker · Admin</span>
            <h2 className="hidden text-sm font-medium text-foreground md:block">{currentLabel}</h2>
          </div>
          <div className="ml-auto flex items-center gap-1">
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

        <main className="flex-1 overflow-y-auto">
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

      <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <DialogPortal>
          <DialogOverlay />
          <DialogPrimitive.Popup
            data-slot="dialog-content"
            className="drawer-popup fixed top-0 left-0 z-50 h-full w-60 max-w-[80vw] border-r bg-popover p-0 text-popover-foreground outline-none"
          >
            <DialogTitle className="sr-only">Admin navigation</DialogTitle>
            <div className="flex h-14 items-center gap-2 border-b px-4">
              <LogoMark className="h-5 w-5 shrink-0 text-foreground" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">Expense Tracker</p>
                <p className="text-xs text-muted-foreground">Admin</p>
              </div>
            </div>
            <LayoutGroup id="admin-mobile-nav">
              <nav className="flex flex-col gap-1 p-3">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.href}
                    {...item}
                    collapsed={false}
                    active={pathname === item.href}
                    onNavigate={() => setMobileNavOpen(false)}
                    pillId="admin-mobile-active-pill"
                  />
                ))}
              </nav>
            </LayoutGroup>
          </DialogPrimitive.Popup>
        </DialogPortal>
      </Dialog>
    </div>
  );
}
