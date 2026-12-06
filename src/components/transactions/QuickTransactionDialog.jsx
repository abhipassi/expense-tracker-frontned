'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories, useCategoryItems, useCreateCategoryItem } from '@/hooks/useCategories';
import { useCreateTransaction, useUpdateTransaction } from '@/hooks/useTransactions';
import { useCurrentUser } from '@/hooks/useAuth';
import { quickTransactionSchema } from '@/validations/transactionSchemas';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { toMinor } from '@/lib/money';
import { queueTransaction } from '@/lib/offlineQueue';
import { FieldError } from '@/components/common/FieldError';

const CUSTOM_ITEM_VALUE = '__custom__';

const BLANK_DEFAULTS = {
  type: 'expense',
  saveCustomItem: true,
  accountId: '',
  toAccountId: '',
  categoryId: '',
  itemId: '',
  customItemName: '',
  notes: '',
};

export function QuickTransactionDialog({ trigger, transaction, open: openProp, onOpenChange }) {
  const isEditing = !!transaction;
  const [openState, setOpenState] = useState(false);
  const open = openProp !== undefined ? openProp : openState;
  const setOpen = onOpenChange || setOpenState;
  const [showCustomItem, setShowCustomItem] = useState(false);
  const suppressClear = useRef(false);

  const { data: accounts = [] } = useAccounts();
  const { data: user } = useCurrentUser();
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const createCategoryItem = useCreateCategoryItem();

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(quickTransactionSchema),
    defaultValues: BLANK_DEFAULTS,
  });

  const type = watch('type');
  const categoryId = watch('categoryId');
  const { data: categories = [] } = useCategories(type === 'transfer' ? undefined : type);
  const { data: itemGroups } = useCategoryItems(categoryId);

  useEffect(() => {
    if (suppressClear.current) return;
    setValue('categoryId', '');
    setValue('itemId', '');
    setShowCustomItem(false);
  }, [type, setValue]);

  useEffect(() => {
    if (suppressClear.current) return;
    setValue('itemId', '');
    setShowCustomItem(false);
  }, [categoryId, setValue]);

  useEffect(() => {
    if (!open) return;
    if (isEditing) {
      suppressClear.current = true;
      reset({
        type: transaction.type,
        saveCustomItem: true,
        amount: transaction.amountMinor / 100,
        accountId: transaction.accountId || '',
        toAccountId: transaction.toAccountId || '',
        categoryId: transaction.categoryId || '',
        itemId: transaction.itemId || '',
        customItemName: '',
        notes: transaction.notes || '',
      });
      setShowCustomItem(false);
      setTimeout(() => {
        suppressClear.current = false;
      }, 0);
    } else {
      reset(BLANK_DEFAULTS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isEditing, transaction?._id]);

  const onSubmit = async (values, keepOpen = false) => {
    try {
      let itemId = values.itemId;

      if (showCustomItem && values.customItemName) {
        if (values.saveCustomItem) {
          const item = await createCategoryItem.mutateAsync({ categoryId: values.categoryId, name: values.customItemName });
          itemId = item._id;
        } else {
          itemId = undefined; // one-off: transaction keeps the name via notes, no item link
        }
      }

      const notes = showCustomItem && !values.saveCustomItem ? values.customItemName : values.notes;

      const payload = {
        type: values.type,
        amountMinor: toMinor(values.amount),
        accountId: values.accountId,
        toAccountId: values.type === 'transfer' ? values.toAccountId || undefined : undefined,
        categoryId: values.type !== 'transfer' ? values.categoryId || undefined : undefined,
        itemId: values.type !== 'transfer' ? itemId || undefined : undefined,
        notes: notes || undefined,
      };

      if (isEditing) {
        await updateTransaction.mutateAsync({ id: transaction._id, ...payload });
        toast.success('Transaction updated');
        setOpen(false);
        return;
      }

      try {
        await createTransaction.mutateAsync(payload);
        toast.success('Transaction saved');
      } catch (err) {
        if (err.isNetworkError && user?._id) {
          await queueTransaction(user._id, payload);
          toast.success("Saved offline — it'll sync once you're back online");
        } else {
          throw err;
        }
      }

      const blank = { toAccountId: '', categoryId: '', itemId: '', customItemName: '', notes: '' };
      if (keepOpen) {
        reset({ ...blank, type: values.type, accountId: values.accountId, saveCustomItem: true });
      } else {
        setOpen(false);
        reset({ ...blank, type: 'expense', accountId: '', saveCustomItem: true });
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const allItems = itemGroups
    ? [...itemGroups.recentItems, ...itemGroups.defaultItems, ...itemGroups.personalItems]
    : [];
  const uniqueItems = Array.from(new Map(allItems.map((i) => [i._id, i])).values());

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!(isEditing && !trigger) && (
        <DialogTrigger render={trigger || <Button size="lg" className="gap-2" />}>
          {trigger?.props?.children ?? (
            <>
              <Plus className="h-4 w-4" /> Add transaction
            </>
          )}
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit transaction' : 'Add transaction'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit((v) => onSubmit(v, false))} className="space-y-4">
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Tabs value={field.value} onValueChange={field.onChange}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="expense">Expense</TabsTrigger>
                  <TabsTrigger value="income">Income</TabsTrigger>
                  <TabsTrigger value="transfer">Transfer</TabsTrigger>
                </TabsList>
              </Tabs>
            )}
          />

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input id="amount" type="number" step="0.01" inputMode="decimal" className="text-2xl h-14" {...register('amount')} />
            {errors.amount && <FieldError>{errors.amount.message}</FieldError>}
          </div>

          {type !== 'transfer' && (
            <>
              <div className="space-y-2">
                <Label>Category</Label>
                <Controller
                  control={control}
                  name="categoryId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category">
                          {(v) => {
                            // Base UI's SelectValue only falls back to `placeholder`
                            // when `children` isn't a function — passing a render
                            // function (needed here for the icon) bypasses that
                            // fallback entirely, so the empty case must be handled
                            // explicitly or the trigger renders blank.
                            const selected = categories.find((c) => c._id === v);
                            if (!selected) return 'Select a category';
                            const Icon = getCategoryIcon(selected.icon);
                            return (
                              <span className="flex items-center gap-2">
                                <Icon className="h-3.5 w-3.5" style={{ color: selected.color }} aria-hidden="true" />
                                {selected.name}
                              </span>
                            );
                          }}
                        </SelectValue>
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
                {errors.categoryId && <FieldError>{errors.categoryId.message}</FieldError>}
              </div>

              {categoryId && (
                <div className="space-y-2">
                  <Label>Item</Label>
                  <Controller
                    control={control}
                    name="itemId"
                    render={({ field }) => (
                      <Select
                        value={showCustomItem ? CUSTOM_ITEM_VALUE : field.value}
                        onValueChange={(val) => {
                          if (val === CUSTOM_ITEM_VALUE) {
                            setShowCustomItem(true);
                            field.onChange('');
                          } else {
                            setShowCustomItem(false);
                            field.onChange(val);
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select an item (optional)">
                            {(v) => uniqueItems.find((i) => i._id === v)?.name || 'Select an item (optional)'}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {uniqueItems.map((item) => (
                            <SelectItem key={item._id} value={item._id}>
                              {item.name}
                            </SelectItem>
                          ))}
                          <SelectItem value={CUSTOM_ITEM_VALUE}>+ Add custom item…</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />

                  {showCustomItem && (
                    <div className="space-y-2 rounded-md border p-3">
                      <Input placeholder="Item name, e.g. Pizza" {...register('customItemName')} />
                      <div className="flex items-center justify-between">
                        <Label htmlFor="saveCustomItem" className="text-sm font-normal text-muted-foreground">
                          Save for future transactions
                        </Label>
                        <Controller
                          control={control}
                          name="saveCustomItem"
                          render={({ field }) => (
                            <Switch id="saveCustomItem" checked={field.value} onCheckedChange={field.onChange} />
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          <div className="space-y-2">
            <Label>{type === 'transfer' ? 'From account' : 'Account'}</Label>
            <Controller
              control={control}
              name="accountId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an account">
                      {(v) => accounts.find((a) => a._id === v)?.name || 'Select an account'}
                    </SelectValue>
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
            {errors.accountId && <FieldError>{errors.accountId.message}</FieldError>}
          </div>

          {type === 'transfer' && (
            <div className="space-y-2">
              <Label>To account</Label>
              <Controller
                control={control}
                name="toAccountId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select destination account">
                        {(v) => accounts.find((a) => a._id === v)?.name || 'Select destination account'}
                      </SelectValue>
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
              {errors.toAccountId && <FieldError>{errors.toAccountId.message}</FieldError>}
            </div>
          )}

          {type !== 'transfer' && !showCustomItem && (
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" rows={2} {...register('notes')} />
            </div>
          )}

          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isEditing ? 'Save changes' : 'Save'}
            </Button>
            {!isEditing && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={isSubmitting}
                onClick={handleSubmit((v) => onSubmit(v, true))}
              >
                Save and add another
              </Button>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
