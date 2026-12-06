'use client';

import { useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCategoryBreakdown, useTrends, useItemBreakdown, useAccountBreakdown } from '@/hooks/useAnalytics';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { formatMinor } from '@/lib/money';

const RANGES = {
  month: 'This month',
  'last-month': 'Last month',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
};
const RANGE_LABELS = RANGES;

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

function RankedList({ rows, labelKey, emptyMessage }) {
  if (rows.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>;
  }
  const max = rows[0]?.total || 1;
  return (
    <div className="space-y-3">
      {rows.map((row, i) => (
        <div key={row.categoryId || row.itemId || row.accountId || i} className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="truncate">{row[labelKey] || 'Uncategorized'}</span>
            <span className="font-mono tabular-nums text-muted-foreground">{formatMinor(row.total)}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-muted">
            <div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.max(4, (row.total / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function AnalyticsTrendChart({ trendData, range }) {
  const [hasAnimated, setHasAnimated] = useState(false);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart
        data={trendData}
        margin={{ left: 0, right: 8 }}
        onAnimationEnd={() => {
          setHasAnimated(true);
        }}
      >
        <defs>
          <linearGradient id="analyticsIncomeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--positive)" stopOpacity={0.18} />
            <stop offset="100%" stopColor="var(--positive)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="analyticsExpenseFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--negative)" stopOpacity={0.14} />
            <stop offset="100%" stopColor="var(--negative)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="period"
          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
          tickFormatter={(v) => (range === '90d' ? v.slice(2) : v.slice(5))}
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
          name="Income"
          stroke="var(--positive)"
          fill="url(#analyticsIncomeFill)"
          strokeWidth={1.75}
          isAnimationActive={!hasAnimated}
          animationDuration={500}
          animationEasing="ease-out"
        />
        <Area
          type="monotone"
          dataKey="expense"
          name="Expense"
          stroke="var(--negative)"
          fill="url(#analyticsExpenseFill)"
          strokeWidth={1.75}
          isAnimationActive={!hasAnimated}
          animationDuration={500}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default function AnalyticsPage() {
  const [range, setRange] = useState('month');
  const params = useMemo(() => rangeToDates(range), [range]);

  const { data: byCategory = [], isLoading: loadingCategory, isError: categoryError, refetch: refetchCategory } = useCategoryBreakdown(params);
  const { data: byItem = [], isLoading: loadingItem } = useItemBreakdown(params);
  const { data: byAccount = [], isLoading: loadingAccount } = useAccountBreakdown(params);
  const {
    data: trends = [],
    isLoading: loadingTrends,
    isError: trendsError,
    refetch: refetchTrends,
  } = useTrends({ ...params, granularity: range === '90d' ? 'month' : 'day' });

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

  const isEmpty = !loadingTrends && !loadingCategory && trendData.length === 0 && byCategory.length === 0;

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Analytics</h1>
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger className="h-8 w-36 text-sm">
            <SelectValue>{(v) => RANGE_LABELS[v] ?? v}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {Object.entries(RANGES).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {categoryError || trendsError ? (
        <QueryErrorState
          message="We couldn't load your analytics."
          onRetry={() => {
            refetchCategory();
            refetchTrends();
          }}
        />
      ) : isEmpty ? (
        <div className="rounded-lg border py-20 text-center">
          <p className="text-sm font-medium">No activity in this range</p>
          <p className="mt-1 text-sm text-muted-foreground">Log a transaction to see spending trends and breakdowns here.</p>
        </div>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Income vs expense</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingTrends ? (
                <Skeleton className="h-64 w-full" />
              ) : trendData.length === 0 ? (
                <p className="py-16 text-center text-sm text-muted-foreground">No transactions in this range.</p>
              ) : trendData.length < 2 ? (
                <div className="flex h-64 flex-col items-center justify-center gap-3">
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
                <AnalyticsTrendChart key={range} trendData={trendData} range={range} />
              )}
              <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-(--positive)" /> Income
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-(--negative)" /> Expense
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Spending by category</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingCategory ? (
                  <Skeleton className="h-48 w-full" />
                ) : (
                  <RankedList rows={byCategory} labelKey="name" emptyMessage="No expenses in this range." />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Top items</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingItem ? (
                  <Skeleton className="h-48 w-full" />
                ) : (
                  <RankedList rows={byItem} labelKey="name" emptyMessage="No itemized expenses in this range." />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Spending by account</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingAccount ? (
                  <Skeleton className="h-48 w-full" />
                ) : (
                  <RankedList rows={byAccount} labelKey="name" emptyMessage="No expenses in this range." />
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
