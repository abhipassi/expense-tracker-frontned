'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Wallet, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useAccounts, useCreateAccount, useArchiveAccount } from '@/hooks/useAccounts';
import { formatMinor, toMinor } from '@/lib/money';

const ACCOUNT_TYPES = ['cash', 'bank', 'credit_card', 'wallet', 'savings', 'other'];

export default function AccountsPage() {
  const { data: accounts = [], isLoading } = useAccounts();
  const createAccount = useCreateAccount();
  const archiveAccount = useArchiveAccount();
  const [open, setOpen] = useState(false);

  const { control, register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { type: 'bank', openingBalanceMinor: 0 },
  });

  const onSubmit = async (values) => {
    try {
      await createAccount.mutateAsync({ ...values, openingBalanceMinor: toMinor(values.openingBalanceMinor) });
      toast.success('Account created');
      setOpen(false);
      reset({ type: 'bank', openingBalanceMinor: 0 });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleArchive = async (id) => {
    try {
      await archiveAccount.mutateAsync(id);
      toast.success('Account archived');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Accounts</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="gap-2" />}>
            <Plus className="h-4 w-4" /> New account
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>New account</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" {...register('name', { required: true })} />
                {errors.name && <p className="text-sm text-destructive">Name is required</p>}
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Controller
                  control={control}
                  name="type"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ACCOUNT_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t.replace('_', ' ')}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="openingBalanceMinor">Opening balance</Label>
                <Input id="openingBalanceMinor" type="number" step="0.01" {...register('openingBalanceMinor')} />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  Create account
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <p className="text-sm text-muted-foreground">No accounts yet — create one to start tracking.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <Card key={account._id}>
              <CardHeader className="flex-row items-center justify-between pb-2">
                <CardTitle className="flex items-center gap-2 text-base font-medium">
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                  {account.name}
                </CardTitle>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleArchive(account._id)} aria-label="Archive account">
                  <Archive className="h-3.5 w-3.5" />
                </Button>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{formatMinor(account.balanceMinor, account.currency)}</p>
                <p className="text-xs capitalize text-muted-foreground">{account.type.replace('_', ' ')}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
