'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Pause, Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useRecurring, useCreateRecurring, usePauseRecurring, useResumeRecurring, useCancelRecurring } from '@/hooks/useRecurring';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { formatMinor, toMinor } from '@/lib/money';

const STATUS_VARIANT = { active: 'default', paused: 'secondary', cancelled: 'outline' };

export default function RecurringPage() {
  const [open, setOpen] = useState(false);
  const { data: recurring = [], isLoading } = useRecurring();
  const { data: accounts = [] } = useAccounts();
  const createRecurring = useCreateRecurring();
  const pauseRecurring = usePauseRecurring();
  const resumeRecurring = useResumeRecurring();
  const cancelRecurring = useCancelRecurring();

  const { control, register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { type: 'expense', frequency: 'monthly', categoryId: '', accountId: '' },
  });
  const type = watch('type');
  const { data: categories = [] } = useCategories(type);

  const onSubmit = async (values) => {
    try {
      await createRecurring.mutateAsync({ ...values, amountMinor: toMinor(values.amountMinor) });
      toast.success('Recurring transaction created');
      setOpen(false);
      reset({ type: 'expense', frequency: 'monthly', categoryId: '', accountId: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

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
  const handleCancel = act(cancelRecurring, 'Cancelled');

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Recurring transactions</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="gap-2" />}>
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
                      <SelectTrigger><SelectValue /></SelectTrigger>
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
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Controller
                  control={control}
                  name="categoryId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label>Account</Label>
                <Controller
                  control={control}
                  name="accountId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue placeholder="Select an account" /></SelectTrigger>
                      <SelectContent>
                        {accounts.map((a) => (
                          <SelectItem key={a._id} value={a._id}>{a.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label>Frequency</Label>
                <Controller
                  control={control}
                  name="frequency"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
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
                {errors.startDate && <p className="text-sm text-destructive">Start date is required</p>}
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full" disabled={isSubmitting}>Create</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : recurring.length === 0 ? (
        <p className="text-sm text-muted-foreground">No recurring transactions yet.</p>
      ) : (
        <div className="divide-y rounded-md border">
          {recurring.map((r) => (
            <div key={r._id} className="flex items-center justify-between px-4 py-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{formatMinor(r.amountMinor)}</span>
                  <Badge variant={STATUS_VARIANT[r.status]} className="capitalize">{r.status}</Badge>
                </div>
                <p className="text-xs text-muted-foreground capitalize">
                  {r.type} · {r.frequency} · next: {new Date(r.nextRunAt).toLocaleDateString()}
                </p>
              </div>
              {r.status !== 'cancelled' && (
                <div className="flex gap-1">
                  {r.status === 'active' ? (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handlePause(r._id)} aria-label="Pause recurring transaction">
                      <Pause className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleResume(r._id)} aria-label="Resume recurring transaction">
                      <Play className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleCancel(r._id)} aria-label="Cancel recurring transaction">
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
