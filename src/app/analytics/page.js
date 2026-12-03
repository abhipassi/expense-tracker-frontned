'use client';

import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCategoryBreakdown, useTrends } from '@/hooks/useAnalytics';
import { formatMinor } from '@/lib/money';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899', '#84cc16'];

function startOfMonthISO() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

export default function AnalyticsPage() {
  const [startDate] = useState(startOfMonthISO);

  const params = { startDate };
  const { data: byCategory = [], isLoading: loadingCategory } = useCategoryBreakdown(params);
  const { data: trends = [], isLoading: loadingTrends } = useTrends({ ...params, granularity: 'day' });

  const trendMap = new Map();
  for (const row of trends) {
    const period = row._id.period;
    const entry = trendMap.get(period) || { period, income: 0, expense: 0 };
    entry[row._id.type] = row.total;
    trendMap.set(period, entry);
  }
  const trendData = Array.from(trendMap.values()).sort((a, b) => a.period.localeCompare(b.period));

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">Spending by category (this month)</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingCategory ? (
              <Skeleton className="h-64 w-full" />
            ) : byCategory.length === 0 ? (
              <p className="text-sm text-muted-foreground">No expenses yet this month.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={byCategory} dataKey="total" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
                    {byCategory.map((entry, index) => (
                      <Cell key={entry.categoryId || index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatMinor(value)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">Income vs expense (this month)</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingTrends ? (
              <Skeleton className="h-64 w-full" />
            ) : trendData.length === 0 ? (
              <p className="text-sm text-muted-foreground">No transactions yet this month.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => v / 100} />
                  <Tooltip formatter={(value) => formatMinor(value)} />
                  <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
