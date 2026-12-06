'use client';

import { Users, UserCheck, UserX, Receipt, Plug } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { useAdminDashboard } from '@/hooks/useAdmin';

const METRICS = [
  { key: 'totalUsers', title: 'Total users', icon: Users },
  { key: 'activeUsers', title: 'Active users', icon: UserCheck },
  { key: 'suspendedUsers', title: 'Suspended users', icon: UserX, warnIfPositive: true },
  { key: 'totalTransactions', title: 'Total transactions', icon: Receipt },
  { key: 'activeIntegrations', title: 'Active integrations', icon: Plug },
];

export default function AdminOverviewPage() {
  const { data, isLoading, isError, refetch } = useAdminDashboard();

  if (isError) {
    return (
      <div className="p-4 md:p-6">
        <QueryErrorState message="We couldn't load admin metrics." onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 md:p-6">
      <h1 className="text-lg font-semibold">Admin overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {METRICS.map(({ key, title, icon: Icon, warnIfPositive }) => {
          const value = data?.[key];
          const isWarning = warnIfPositive && !isLoading && Number(value) > 0;
          return (
            <Card key={key}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-normal text-muted-foreground">{title}</CardTitle>
                  <Icon className={`h-4 w-4 ${isWarning ? 'text-destructive' : 'text-muted-foreground'}`} aria-hidden="true" />
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <p className={`font-mono text-2xl font-medium tabular-nums ${isWarning ? 'text-destructive' : ''}`}>
                    {value}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
