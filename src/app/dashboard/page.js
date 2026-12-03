'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { QuickTransactionDialog } from '@/components/transactions/QuickTransactionDialog';
import { useDashboardAnalytics } from '@/hooks/useAnalytics';
import { formatMinor } from '@/lib/money';

const TYPE_BADGE = { expense: 'destructive', income: 'default', transfer: 'secondary' };

export default function DashboardPage() {
  const { data, isLoading } = useDashboardAnalytics({});

  const cards = [
    { title: 'Total balance', value: data ? formatMinor(data.totalBalanceMinor) : null },
    { title: 'Income', value: data ? formatMinor(data.incomeMinor) : null },
    { title: 'Expenses', value: data ? formatMinor(data.expenseMinor) : null },
    { title: 'Net savings', value: data ? formatMinor(data.netSavingsMinor) : null },
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <QuickTransactionDialog />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ title, value }) => (
          <Card key={title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-normal text-muted-foreground">{title}</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-8 w-24" /> : <p className="text-2xl font-semibold">{value}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : !data.recentTransactions.length ? (
            <p className="text-sm text-muted-foreground">No transactions yet — add your first one above.</p>
          ) : (
            <div className="divide-y">
              {data.recentTransactions.map((tx) => (
                <div key={tx._id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={TYPE_BADGE[tx.type]} className="capitalize">
                      {tx.type}
                    </Badge>
                    <span className="text-sm">
                      {tx.type === 'transfer' ? 'Transfer' : [tx.categorySnapshot, tx.itemSnapshot].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                  <span className="font-medium">{formatMinor(tx.amountMinor, tx.currency)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
