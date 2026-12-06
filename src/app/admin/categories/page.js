'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { useCategories } from '@/hooks/useCategories';
import { useCreateGlobalCategory } from '@/hooks/useAdmin';
import { CategoryIconView } from '@/lib/categoryIcons';
import { FieldError } from '@/components/common/FieldError';

export default function AdminCategoriesPage() {
  const [type, setType] = useState('expense');
  const [open, setOpen] = useState(false);
  const { data: categories = [], isLoading, isError, refetch } = useCategories(type);
  const createGlobalCategory = useCreateGlobalCategory();

  const { control, register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { type: 'expense' },
  });

  const onSubmit = async (values) => {
    try {
      await createGlobalCategory.mutateAsync(values);
      toast.success('Global category created');
      setOpen(false);
      reset({ type: 'expense' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Global categories</h1>
        <div className="flex items-center gap-2">
          <Tabs value={type} onValueChange={setType}>
            <TabsList>
              <TabsTrigger value="expense">Expense</TabsTrigger>
              <TabsTrigger value="income">Income</TabsTrigger>
            </TabsList>
          </Tabs>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button size="icon" variant="outline" aria-label="New global category" />}>
              <Plus className="h-4 w-4" />
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>New global category</DialogTitle>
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
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" {...register('name', { required: true })} />
                  {errors.name && <FieldError>Name is required</FieldError>}
                </div>
                <DialogFooter>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    Create
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isError ? (
        <QueryErrorState message="We couldn't load categories." onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="divide-y rounded-lg border">
          {categories.filter((c) => c.isGlobal).length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">No global {type} categories yet.</p>
          ) : (
            categories
              .filter((c) => c.isGlobal)
              .map((category) => (
                <div key={category._id} className="flex items-center gap-2 px-4 py-3 text-sm">
                  <CategoryIconView icon={category.icon} color={category.color} className="h-4 w-4 shrink-0" />
                  {category.name}
                </div>
              ))
          )}
        </div>
      )}
    </div>
  );
}
