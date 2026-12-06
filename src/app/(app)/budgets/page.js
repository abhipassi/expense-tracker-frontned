'use client';

import { useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2, Pencil, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { AnimatedAmount } from '@/components/common/AnimatedAmount';
import { useBudgets, useCreateBudget, useUpdateBudget, useDeleteBudget } from '@/hooks/useBudgets';
import { useCategories } from '@/hooks/useCategories';
import { getCategoryIcon, CategoryIconView } from '@/lib/categoryIcons';
import { formatMinor, toMinor } from '@/lib/money';
import { FieldError } from '@/components/common/FieldError';

const SCOPE_LABELS = { overall: 'Overall', category: 'Category' };

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

function shiftMonth(key, delta) {
  const [y, m] = key.split('-').map(Number);
  return monthKey(new Date(y, m - 1 + delta, 1));
}

function BudgetFormDialog({ budget, categories, month, trigger }) {
  const [open, setOpen] = useState(false);
  const isEditing = !!budget;
  const createBudget = useCreateBudget();
  const updateBudget = useUpdateBudget();

  const { control, register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: budget
      ? { scope: budget.scope, categoryId: budget.categoryId || '', limitMinor: budget.limitMinor / 100 }
      : { scope: 'overall', categoryId: '', limitMinor: '' },
  });
  const scope = watch('scope');

  const onOpenChange = (next) => {
    setOpen(next);
    if (next) {
      reset(
        budget
          ? { scope: budget.scope, categoryId: budget.categoryId || '', limitMinor: budget.limitMinor / 100 }
          : { scope: 'overall', categoryId: '', limitMinor: '' }
      );
    }
  };

  const onSubmit = async (values) => {
    try {
      if (isEditing) {
        await updateBudget.mutateAsync({ id: budget._id, limitMinor: toMinor(values.limitMinor) });
        toast.success('Budget updated');
      } else {
        await createBudget.mutateAsync({
          scope: values.scope,
          categoryId: values.scope === 'category' ? values.categoryId : undefined,
          month,
          limitMinor: toMinor(values.limitMinor),
        });
        toast.success('Budget created');
      }
      setOpen(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger}>{trigger.props.children}</DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit budget' : `New budget for ${monthLabel(month)}`}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!isEditing && (
            <>
              <div className="space-y-2">
                <Label>Scope</Label>
                <Controller
                  control={control}
                  name="scope"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue>{(v) => SCOPE_LABELS[v] ?? v}</SelectValue>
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
                    rules={{ required: scope === 'category' }}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((c) => {
                            const Icon = getCategoryIcon(c.icon);
                            return (
                              <SelectItem key={c._id} value={c._id}>
                                <span className="flex items-center gap-2">
                                  <Icon className="h-3.5 w-3.5" style={{ color: c.color }} aria-hidden="true" />
                                  {c.name}
                                </span>
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.categoryId && <FieldError>Category is required</FieldError>}
                </div>
              )}
            </>
          )}
          <div className="space-y-2">
            <Label htmlFor="limitMinor">Monthly limit</Label>
            <Input id="limitMinor" type="number" step="0.01" {...register('limitMinor', { required: true })} />
            {errors.limitMinor && <FieldError>Limit is required</FieldError>}
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isEditing ? 'Save changes' : 'Create budget'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function budgetState(utilizationPct) {
  if (utilizationPct >= 100)
    return { label: 'Exceeded', barClass: '[&_[data-slot=progress-indicator]]:bg-destructive', textClass: 'text-destructive' };
  if (utilizationPct >= 85)
    return { label: 'Near limit', barClass: '[&_[data-slot=progress-indicator]]:bg-(--negative)', textClass: 'text-(--negative)' };
  return { label: 'On track', barClass: '', textClass: 'text-muted-foreground' };
}

function BudgetRow({ budget, category, onDelete }) {
  const state = budgetState(budget.utilizationPct);
  const remaining = budget.limitMinor - budget.spentMinor;
  return (
    <div className="space-y-2 rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-sm font-medium">
            {category && <CategoryIconView icon={category.icon} color={category.color} className="h-3.5 w-3.5" />}
            {budget.scope === 'overall' ? 'Overall' : category?.name || 'Category'}
          </span>
          {state.label !== 'On track' && (
            <span className={`flex items-center gap-1 text-xs font-medium ${state.textClass}`}>
              <AlertTriangle className="h-3 w-3" /> {state.label}
            </span>
          )}
        </div>
        <div className="flex gap-1">
          <BudgetFormDialog
            budget={budget}
            trigger={
              <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Edit budget">
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onDelete(budget)} aria-label="Delete budget">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <Progress
        value={Math.min(budget.utilizationPct, 100)}
        className={`[&_[data-slot=progress-indicator]]:duration-500 [&_[data-slot=progress-indicator]]:ease-[cubic-bezier(0.16,1,0.3,1)] ${state.barClass}`}
      />
      <div className="flex items-center justify-between text-sm">
        <span className="font-mono tabular-nums text-muted-foreground">
          <AnimatedAmount valueMinor={budget.spentMinor} formatMinor={formatMinor} /> of {formatMinor(budget.limitMinor)}
        </span>
        <span className={`font-mono tabular-nums ${remaining < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
          <AnimatedAmount valueMinor={Math.abs(remaining)} formatMinor={formatMinor} /> {remaining < 0 ? 'over' : 'left'}
        </span>
      </div>
    </div>
  );
}

export default function BudgetsPage() {
  const [month, setMonth] = useState(() => monthKey(new Date()));
  const { data: budgets = [], isLoading, isError, refetch } = useBudgets(month);
  const { data: categories = [] } = useCategories('expense');
  const deleteBudget = useDeleteBudget();
  const [deleting, setDeleting] = useState(null);

  const categoriesById = useMemo(() => new Map(categories.map((c) => [c._id, c])), [categories]);

  const overallBudget = budgets.find((b) => b.scope === 'overall');
  const categoryBudgets = budgets.filter((b) => b.scope === 'category');

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteBudget.mutateAsync(deleting._id);
      toast.success('Budget deleted');
      setDeleting(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const isCurrentMonth = month === monthKey(new Date());

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Budgets</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border p-0.5">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setMonth((m) => shiftMonth(m, -1))} aria-label="Previous month">
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="min-w-28 text-center text-sm">{monthLabel(month)}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              disabled={isCurrentMonth}
              onClick={() => setMonth((m) => shiftMonth(m, 1))}
              aria-label="Next month"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <BudgetFormDialog
            categories={categories}
            month={month}
            trigger={
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" /> New budget
              </Button>
            }
          />
        </div>
      </div>

      {isError ? (
        <QueryErrorState message="We couldn't load your budgets." onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="rounded-lg border py-16 text-center">
          <p className="text-sm text-muted-foreground">No budgets set for {monthLabel(month)}.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {overallBudget && <BudgetRow budget={overallBudget} onDelete={setDeleting} />}
          {categoryBudgets.map((budget) => (
            <BudgetRow key={budget._id} budget={budget} category={categoriesById.get(budget.categoryId)} onDelete={setDeleting} />
          ))}
        </div>
      )}

      <AlertDialog open={!!deleting} onOpenChange={(v) => !v && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this budget?</AlertDialogTitle>
            <AlertDialogDescription>This can&apos;t be undone — the limit and its tracking will be removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
