'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useBudgets, useCreateBudget, useDeleteBudget } from '@/hooks/useBudgets';
import { useCategories } from '@/hooks/useCategories';
import { formatMinor, toMinor } from '@/lib/money';

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export default function BudgetsPage() {
  const [month] = useState(currentMonth);
  const [open, setOpen] = useState(false);
  const { data: budgets = [], isLoading } = useBudgets(month);
  const { data: categories = [] } = useCategories('expense');
  const createBudget = useCreateBudget();
  const deleteBudget = useDeleteBudget();

  const { control, register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { scope: 'overall', categoryId: '' },
  });
  const scope = watch('scope');

  const onSubmit = async (values) => {
    try {
      await createBudget.mutateAsync({
        ...values,
        month,
        limitMinor: toMinor(values.limitMinor),
        categoryId: values.categoryId || undefined,
      });
      toast.success('Budget created');
      setOpen(false);
      reset({ scope: 'overall', categoryId: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteBudget.mutateAsync(id);
      toast.success('Budget deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Budgets</h1>
          <p className="text-sm text-muted-foreground">{month}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="gap-2" />}>
            <Plus className="h-4 w-4" /> New budget
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>New budget for {month}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Scope</Label>
                <Controller
                  control={control}
                  name="scope"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="overall">Overall</SelectItem>
                        <SelectItem value="category">Category</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              {scope === 'category' && (
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Controller
                    control={control}
                    name="categoryId"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => (
                            <SelectItem key={c._id} value={c._id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="limitMinor">Monthly limit</Label>
                <Input id="limitMinor" type="number" step="0.01" {...register('limitMinor', { required: true })} />
                {errors.limitMinor && <p className="text-sm text-destructive">Limit is required</p>}
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  Create budget
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <p className="text-sm text-muted-foreground">No budgets set for this month yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {budgets.map((budget) => (
            <Card key={budget._id}>
              <CardHeader className="flex-row items-center justify-between pb-2">
                <CardTitle className="text-base font-medium">
                  {budget.scope === 'overall' ? 'Overall' : 'Category budget'}
                </CardTitle>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(budget._id)} aria-label="Delete budget">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                <Progress value={Math.min(budget.utilizationPct, 100)} className={budget.utilizationPct >= 100 ? '[&>div]:bg-destructive' : ''} />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{formatMinor(budget.spentMinor)} spent</span>
                  <span>{formatMinor(budget.limitMinor)} limit</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
