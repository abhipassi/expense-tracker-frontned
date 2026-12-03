'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminDashboard } from '@/hooks/useAdmin';

export default function AdminOverviewPage() {
  const { data, isLoading } = useAdminDashboard();

  const cards = [
    { title: 'Total users', value: data?.totalUsers },
    { title: 'Active users', value: data?.activeUsers },
    { title: 'Suspended users', value: data?.suspendedUsers },
    { title: 'Total transactions', value: data?.totalTransactions },
    { title: 'Active integrations', value: data?.activeIntegrations },
  ];

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Admin overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ title, value }) => (
          <Card key={title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-normal text-muted-foreground">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-8 w-16" /> : <p className="text-2xl font-semibold">{value}</p>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
