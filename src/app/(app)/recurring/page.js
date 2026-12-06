'use client';

import { useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Pause, Play, X, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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
import {
  useRecurring,
  useCreateRecurring,
  useUpdateRecurring,
  usePauseRecurring,
  useResumeRecurring,
  useCancelRecurring,
} from '@/hooks/useRecurring';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { formatMinor, toMinor } from '@/lib/money';
import { FieldError } from '@/components/common/FieldError';

const STATUS_VARIANT = { active: 'default', paused: 'secondary', cancelled: 'outline' };
const TYPE_LABELS = { expense: 'Expense', income: 'Income' };
const FREQUENCY_LABELS = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' };

function CreateRecurringDialog({ accounts, categories }) {
  const [open, setOpen] = useState(false);
  const createRecurring = useCreateRecurring();

  const { control, register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { type: 'expense', frequency: 'monthly', categoryId: '', accountId: '', amountMinor: '', startDate: '' },
  });
  const type = watch('type');

  const onSubmit = async (values) => {
    try {
      await createRecurring.mutateAsync({ ...values, amountMinor: toMinor(values.amountMinor) });
      toast.success('Recurring transaction created');
      setOpen(false);
      reset({ type: 'expense', frequency: 'monthly', categoryId: '', accountId: '', amountMinor: '', startDate: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" className="gap-2" />}>
        <Plus className="h-4 w-4" /> New recurring
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>New recurring transaction</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{(v) => TYPE_LABELS[v] ?? v}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amountMinor">Amount</Label>
            <Input id="amountMinor" type="number" step="0.01" {...register('amountMinor', { required: true })} />
            {errors.amountMinor && <FieldError>Amount is required</FieldError>}
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Controller
              control={control}
              name="categoryId"
              rules={{ required: true }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories
                      .filter((c) => c.type === type)
                      .map((c) => {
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
          <div className="space-y-2">
            <Label>Account</Label>
            <Controller
              control={control}
              name="accountId"
              rules={{ required: true }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select an account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((a) => (
                      <SelectItem key={a._id} value={a._id}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.accountId && <FieldError>Account is required</FieldError>}
          </div>
          <div className="space-y-2">
            <Label>Frequency</Label>
            <Controller
              control={control}
              name="frequency"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{(v) => FREQUENCY_LABELS[v] ?? v}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="startDate">Start date</Label>
            <Input id="startDate" type="date" {...register('startDate', { required: true })} />
            {errors.startDate && <FieldError>Start date is required</FieldError>}
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditRecurringDialog({ recurring, open, onOpenChange }) {
  const updateRecurring = useUpdateRecurring();
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    defaultValues: { amountMinor: '', notes: '', endDate: '' },
  });

  const onOpenChangeWrapped = (next) => {
    onOpenChange(next);
    if (next && recurring) {
      reset({
        amountMinor: recurring.amountMinor / 100,
        notes: recurring.notes || '',
        endDate: recurring.endDate ? recurring.endDate.slice(0, 10) : '',
      });
    }
  };

  const onSubmit = async (values) => {
    try {
      await updateRecurring.mutateAsync({
        id: recurring._id,
        amountMinor: toMinor(values.amountMinor),
        notes: values.notes || undefined,
        endDate: values.endDate || undefined,
      });
      toast.success('Recurring transaction updated');
      onOpenChange(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChangeWrapped}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Edit recurring transaction</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="editAmount">Amount</Label>
            <Input id="editAmount" type="number" step="0.01" {...register('amountMinor', { required: true })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="editNotes">Notes</Label>
            <Textarea id="editNotes" rows={2} {...register('notes')} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="editEndDate">End date (optional)</Label>
            <Input id="editEndDate" type="date" {...register('endDate')} />
            <p className="text-xs text-muted-foreground">Leave blank to keep this running indefinitely.</p>
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function RecurringPage() {
  const { data: recurring = [], isLoading, isError, refetch } = useRecurring();
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const pauseRecurring = usePauseRecurring();
  const resumeRecurring = useResumeRecurring();
  const cancelRecurring = useCancelRecurring();
  const [editingId, setEditingId] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const accountNameById = useMemo(() => new Map(accounts.map((a) => [a._id, a.name])), [accounts]);
  const categoriesById = useMemo(() => new Map(categories.map((c) => [c._id, c])), [categories]);
  const editingRecurring = recurring.find((r) => r._id === editingId) || null;

  const act = (mutation, successMsg) => async (id) => {
    try {
      await mutation.mutateAsync(id);
      toast.success(successMsg);
    } catch (err) {
      toast.error(err.message);
    }
  };
  const handlePause = act(pauseRecurring, 'Paused');
  const handleResume = act(resumeRecurring, 'Resumed');

  const confirmCancel = async () => {
    if (!cancelling) return;
    try {
      await cancelRecurring.mutateAsync(cancelling._id);
      toast.success('Cancelled');
      setCancelling(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Recurring transactions</h1>
        <CreateRecurringDialog accounts={accounts} categories={categories} />
      </div>

      {isError ? (
        <QueryErrorState message="We couldn't load your recurring transactions." onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : recurring.length === 0 ? (
        <div className="rounded-lg border py-16 text-center">
          <p className="text-sm text-muted-foreground">No recurring transactions yet.</p>
        </div>
      ) : (
        <div className="divide-y rounded-lg border">
          {recurring.map((r) => {
            const category = categoriesById.get(r.categoryId);
            const CategoryIcon = category ? getCategoryIcon(category.icon) : null;
            return (
            <div key={r._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-sm font-medium tabular-nums ${
                      r.type === 'income' ? 'text-(--positive)' : 'text-(--negative)'
                    }`}
                  >
                    {r.type === 'income' ? '+' : '−'}
                    {formatMinor(r.amountMinor)}
                  </span>
                  <Badge variant={STATUS_VARIANT[r.status]} className="capitalize">
                    {r.status}
                  </Badge>
                </div>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  {CategoryIcon && <CategoryIcon className="h-3 w-3 shrink-0" style={{ color: category.color }} aria-hidden="true" />}
                  {category?.name || 'Uncategorized'} · {accountNameById.get(r.accountId) || '—'} ·{' '}
                  {FREQUENCY_LABELS[r.frequency]} · next {new Date(r.nextRunAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
              {r.status !== 'cancelled' && (
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingId(r._id)} aria-label="Edit recurring transaction">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  {r.status === 'active' ? (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handlePause(r._id)} aria-label="Pause recurring transaction">
                      <Pause className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleResume(r._id)} aria-label="Resume recurring transaction">
                      <Play className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCancelling(r)} aria-label="Cancel recurring transaction">
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
            );
          })}
        </div>
      )}

      <EditRecurringDialog recurring={editingRecurring} open={!!editingId} onOpenChange={(v) => !v && setEditingId(null)} />

      <AlertDialog open={!!cancelling} onOpenChange={(v) => !v && setCancelling(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this recurring transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              It will stop running and can&apos;t be resumed from here — you&apos;d need to create a new one.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={confirmCancel}>Cancel it</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
