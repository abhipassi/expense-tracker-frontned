'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Wallet, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { QuickTransactionDialog } from '@/components/transactions/QuickTransactionDialog';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { AnimatedAmount } from '@/components/common/AnimatedAmount';
import { useDashboardAnalytics, useCategoryBreakdown, useTrends } from '@/hooks/useAnalytics';
import { useBudgets } from '@/hooks/useBudgets';
import { useCategories } from '@/hooks/useCategories';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { formatMinor } from '@/lib/money';

const TYPE_BADGE = { expense: 'destructive', income: 'default', transfer: 'secondary' };

const RANGES = {
  month: 'This month',
  'last-month': 'Last month',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
};

function rangeToDates(range) {
  const now = new Date();
  if (range === 'last-month') {
    return {
      startDate: new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString(),
      endDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
    };
  }
  if (range === '30d' || range === '90d') {
    const start = new Date(now);
    start.setDate(start.getDate() - (range === '30d' ? 30 : 90));
    return { startDate: start.toISOString(), endDate: now.toISOString() };
  }
  return { startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(), endDate: now.toISOString() };
}

function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

// A fresh instance per `key={range}` from the caller, so its own
// `hasAnimated` state starts false exactly once per range selection — the
// entrance plays on a real range change, never on a background refetch of
// the same range (which re-renders this component in place, not remounts it).
function CashFlowChart({ trendData }) {
  const [hasAnimated, setHasAnimated] = useState(false);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={trendData} margin={{ left: 0, right: 8 }} onAnimationEnd={() => setHasAnimated(true)}>
        <defs>
          <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--positive)" stopOpacity={0.18} />
            <stop offset="100%" stopColor="var(--positive)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--negative)" stopOpacity={0.14} />
            <stop offset="100%" stopColor="var(--negative)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="period"
          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
          tickFormatter={(v) => v.slice(5)}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
          tickFormatter={(v) => v / 100}
          axisLine={false}
          tickLine={false}
          width={52}
        />
        <Tooltip
          formatter={(value) => formatMinor(value)}
          contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: 'var(--border)' }}
        />
        <Area
          type="monotone"
          dataKey="income"
          stroke="var(--positive)"
          fill="url(#incomeFill)"
          strokeWidth={1.75}
          isAnimationActive={!hasAnimated}
          animationDuration={500}
          animationEasing="ease-out"
        />
        <Area
          type="monotone"
          dataKey="expense"
          stroke="var(--negative)"
          fill="url(#expenseFill)"
          strokeWidth={1.75}
          isAnimationActive={!hasAnimated}
          animationDuration={500}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default function DashboardPage() {
  const [range, setRange] = useState('month');
  const params = useMemo(() => rangeToDates(range), [range]);

  const { data, isLoading, isError, refetch } = useDashboardAnalytics(params);
  const { data: byCategory = [], isLoading: loadingCategory } = useCategoryBreakdown(params);
  const { data: trends = [], isLoading: loadingTrends } = useTrends({ ...params, granularity: 'day' });
  const { data: budgets = [] } = useBudgets(currentMonthKey());
  const { data: categories = [] } = useCategories();
  const categoriesById = useMemo(() => new Map(categories.map((c) => [c._id, c])), [categories]);

  const trendData = useMemo(() => {
    const map = new Map();
    for (const row of trends) {
      const period = row._id.period;
      const entry = map.get(period) || { period, income: 0, expense: 0 };
      entry[row._id.type] = row.total;
      map.set(period, entry);
    }
    return Array.from(map.values()).sort((a, b) => a.period.localeCompare(b.period));
  }, [trends]);

  const topCategories = byCategory.slice(0, 5);
  const maxCategoryTotal = topCategories[0]?.total || 1;
  const topBudgets = [...budgets].sort((a, b) => b.utilizationPct - a.utilizationPct).slice(0, 2);

  if (isError) {
    return (
      <div className="p-4 md:p-6">
        <QueryErrorState message="We couldn't load your dashboard." onRetry={refetch} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  const isNewUser = (data?.accounts?.length ?? 0) === 0 && (data?.recentTransactions?.length ?? 0) === 0;

  if (isNewUser) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <Wallet className="h-8 w-8 text-muted-foreground" />
        <h2 className="text-base font-semibold">Add your first account to get started</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Once you add an account and log a transaction, your balance, cash flow and spending
          breakdown show up here.
        </p>
        <Button render={<Link href="/accounts" />}>Add an account</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Dashboard</h1>
        <div className="flex items-center gap-2">
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="h-8 w-36 text-sm">
              <SelectValue>{(v) => RANGES[v] ?? v}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {Object.entries(RANGES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <QuickTransactionDialog />
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-6 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Total balance</p>
            <AnimatedAmount
              valueMinor={data.totalBalanceMinor}
              formatMinor={formatMinor}
              className="font-mono text-3xl font-semibold tabular-nums"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-10">
            <div className="flex items-center justify-between sm:block">
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <ArrowUpRight className="h-3.5 w-3.5 text-(--positive)" /> Income
              </p>
              <AnimatedAmount
                valueMinor={data.incomeMinor}
                formatMinor={formatMinor}
                className="font-mono text-base font-medium tabular-nums text-(--positive)"
              />
            </div>
            <div className="flex items-center justify-between sm:block">
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <ArrowDownRight className="h-3.5 w-3.5 text-(--negative)" /> Expenses
              </p>
              <AnimatedAmount
                valueMinor={data.expenseMinor}
                formatMinor={formatMinor}
                className="font-mono text-base font-medium tabular-nums text-(--negative)"
              />
            </div>
            <div className="flex items-center justify-between sm:block">
              <p className="text-xs text-muted-foreground">Net savings</p>
              <AnimatedAmount
                valueMinor={data.netSavingsMinor}
                formatMinor={formatMinor}
                className={`font-mono text-base font-medium tabular-nums ${
                  data.netSavingsMinor < 0 ? 'text-(--negative)' : 'text-(--positive)'
                }`}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Cash flow</CardTitle>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-(--positive)" /> Income
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-(--negative)" /> Expense
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loadingTrends ? (
              <Skeleton className="h-56 w-full" />
            ) : trendData.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No activity in this range.</p>
            ) : trendData.length < 2 ? (
              <div className="flex h-56 flex-col items-center justify-center gap-3">
                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Income</p>
                    <p className="font-mono text-xl font-semibold tabular-nums text-(--positive)">
                      {formatMinor(trendData[0].income)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Expenses</p>
                    <p className="font-mono text-xl font-semibold tabular-nums text-(--negative)">
                      {formatMinor(trendData[0].expense)}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">Log a few more days to see a trend here.</p>
              </div>
            ) : (
              <CashFlowChart key={range} trendData={trendData} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Top categories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingCategory ? (
              <Skeleton className="h-48 w-full" />
            ) : topCategories.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No expenses in this range.</p>
            ) : (
              topCategories.map((cat) => {
                const categoryDoc = categoriesById.get(cat.categoryId);
                const CategoryIcon = categoryDoc ? getCategoryIcon(categoryDoc.icon) : null;
                const barColor = categoryDoc?.color || 'var(--primary)';
                return (
                  <div key={cat.categoryId || cat.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex min-w-0 items-center gap-1.5 truncate">
                        {CategoryIcon && (
                          <CategoryIcon
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: categoryDoc.color }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate">{cat.name || 'Uncategorized'}</span>
                      </span>
                      <span className="font-mono tabular-nums text-muted-foreground">{formatMinor(cat.total)}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-muted">
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${Math.max(4, (cat.total / maxCategoryTotal) * 100)}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Recent transactions</CardTitle>
          </CardHeader>
          <CardContent className="px-0 pt-0">
            {!data.recentTransactions.length ? (
              <p className="px-6 py-8 text-center text-sm text-muted-foreground">No transactions yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recentTransactions.slice(0, 8).map((tx) => {
                    const category = categoriesById.get(tx.categoryId);
                    const CategoryIcon = category ? getCategoryIcon(category.icon) : null;
                    return (
                    <TableRow key={tx._id}>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {new Date(tx.occurredAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                      </TableCell>
                      <TableCell className="text-sm">
                        {tx.type === 'transfer' ? (
                          'Transfer'
                        ) : (
                          <span className="flex items-center gap-1.5">
                            {CategoryIcon && (
                              <CategoryIcon
                                className="h-3.5 w-3.5 shrink-0"
                                style={{ color: category.color }}
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate">
                              {[tx.categorySnapshot, tx.itemSnapshot].filter(Boolean).join(' · ')}
                            </span>
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={TYPE_BADGE[tx.type]} className="capitalize">
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono tabular-nums ${
                          tx.type === 'income' ? 'text-(--positive)' : tx.type === 'expense' ? 'text-(--negative)' : ''
                        }`}
                      >
                        {tx.type === 'income' ? '+' : ''}
                        {formatMinor(tx.amountMinor, tx.currency)}
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Accounts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.accounts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No accounts yet.</p>
              ) : (
                data.accounts.slice(0, 5).map((account) => (
                  <div key={account._id} className="flex items-center justify-between text-sm">
                    <span className="truncate">{account.name}</span>
                    <span className="font-mono tabular-nums">{formatMinor(account.balanceMinor, account.currency)}</span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Budgets</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topBudgets.length === 0 ? (
                <p className="text-sm text-muted-foreground">No budgets set for this month.</p>
              ) : (
                topBudgets.map((budget) => (
                  <div key={budget._id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span>{budget.scope === 'overall' ? 'Overall' : 'Category budget'}</span>
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {formatMinor(budget.spentMinor)} / {formatMinor(budget.limitMinor)}
                      </span>
                    </div>
                    <Progress
                      value={Math.min(budget.utilizationPct, 100)}
                      className={`[&_[data-slot=progress-indicator]]:duration-500 [&_[data-slot=progress-indicator]]:ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        budget.utilizationPct >= 100 ? '[&_[data-slot=progress-indicator]]:bg-destructive' : ''
                      }`}
                    />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
