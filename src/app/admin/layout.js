'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/hooks/useAuth';
import { AdminShell } from '@/components/layouts/AdminShell';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const { data: user, isLoading, isError } = useCurrentUser();

  useEffect(() => {
    if (isError) {
      router.replace('/login');
      return;
    }
    // Client-side convenience only — the backend's requireAdmin middleware
    // is the real enforcement. A non-admin never sees real admin data even
    // if they briefly see this redirect.
    if (!isLoading && user && user.role !== 'admin') {
      router.replace('/dashboard');
    }
  }, [isLoading, isError, user, router]);

  if (isLoading || isError || !user || user.role !== 'admin') {
    return (
      <div className="flex min-h-screen flex-col gap-4 p-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
