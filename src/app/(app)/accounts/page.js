'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Wallet, Landmark, CreditCard, PiggyBank, Pencil, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { useAccounts, useCreateAccount, useUpdateAccount, useArchiveAccount } from '@/hooks/useAccounts';
import { formatMinor, toMinor } from '@/lib/money';
import { FieldError } from '@/components/common/FieldError';

const ACCOUNT_TYPES = ['cash', 'bank', 'credit_card', 'wallet', 'savings', 'other'];

const TYPE_ICON = {
  cash: Wallet,
  bank: Landmark,
  credit_card: CreditCard,
  wallet: Wallet,
  savings: PiggyBank,
  other: Wallet,
};

const TYPE_LABEL = {
  cash: 'Cash',
  bank: 'Bank',
  credit_card: 'Credit card',
  wallet: 'Wallet',
  savings: 'Savings',
  other: 'Other',
};

function AccountFormDialog({ account, trigger }) {
  const [open, setOpen] = useState(false);
  const isEditing = !!account;
  const createAccount = useCreateAccount();
  const updateAccount = useUpdateAccount();

  const { control, register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: account
      ? { name: account.name, type: account.type, openingBalanceMinor: account.balanceMinor / 100 }
      : { name: '', type: 'bank', openingBalanceMinor: 0 },
  });

  const onOpenChange = (next) => {
    setOpen(next);
    if (next) {
      reset(
        account
          ? { name: account.name, type: account.type, openingBalanceMinor: account.balanceMinor / 100 }
          : { name: '', type: 'bank', openingBalanceMinor: 0 }
      );
    }
  };

  const onSubmit = async (values) => {
    try {
      if (isEditing) {
        await updateAccount.mutateAsync({ id: account._id, name: values.name, type: values.type });
        toast.success('Account updated');
      } else {
        await createAccount.mutateAsync({ ...values, openingBalanceMinor: toMinor(values.openingBalanceMinor) });
        toast.success('Account created');
        reset({ name: '', type: 'bank', openingBalanceMinor: 0 });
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
          <DialogTitle>{isEditing ? 'Edit account' : 'New account'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register('name', { required: true })} />
            {errors.name && <FieldError>Name is required</FieldError>}
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue>{(v) => TYPE_LABEL[v] ?? v}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ACCOUNT_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {TYPE_LABEL[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          {!isEditing && (
            <div className="space-y-2">
              <Label htmlFor="openingBalanceMinor">Opening balance</Label>
              <Input id="openingBalanceMinor" type="number" step="0.01" {...register('openingBalanceMinor')} />
            </div>
          )}
          <DialogFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isEditing ? 'Save changes' : 'Create account'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AccountsPage() {
  const { data: accounts = [], isLoading, isError, refetch } = useAccounts();
  const archiveAccount = useArchiveAccount();
  const [archiving, setArchiving] = useState(null);

  const handleArchive = async () => {
    try {
      await archiveAccount.mutateAsync(archiving._id);
      toast.success('Account archived');
      setArchiving(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const totalBalance = accounts.reduce((sum, a) => sum + a.balanceMinor, 0);

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Accounts</h1>
        <AccountFormDialog
          trigger={
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" /> New account
            </Button>
          }
        />
      </div>

      {isError ? (
        <QueryErrorState message="We couldn't load your accounts." onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border py-16 text-center">
          <Wallet className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Add your first account</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Accounts hold your balances — a bank account, a wallet or cash. Add one to start logging transactions.
          </p>
          <AccountFormDialog
            trigger={
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" /> Add an account
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Total across {accounts.length} account{accounts.length === 1 ? '' : 's'}:{' '}
            <AnimatedAmount
              valueMinor={totalBalance}
              formatMinor={formatMinor}
              className="font-mono font-medium tabular-nums text-foreground"
            />
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.map((account) => {
              const Icon = TYPE_ICON[account.type] || Wallet;
              return (
                <Card key={account._id} className="gap-3">
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        {account.name}
                      </div>
                      <div className="flex gap-1">
                        <AccountFormDialog
                          account={account}
                          trigger={
                            <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Edit account">
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => setArchiving(account)}
                          aria-label="Archive account"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <AnimatedAmount
                        valueMinor={account.balanceMinor}
                        formatMinor={(v) => formatMinor(v, account.currency)}
                        className="font-mono text-2xl font-semibold tabular-nums"
                      />
                      <p className="text-xs text-muted-foreground">{TYPE_LABEL[account.type] || account.type}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}

      <AlertDialog open={!!archiving} onOpenChange={(v) => !v && setArchiving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive &ldquo;{archiving?.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This account will be hidden from new transactions but its history stays intact. You can&apos;t undo this from the app yet.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleArchive}>Archive</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
