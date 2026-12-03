'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Archive, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useForm } from 'react-hook-form';
import { useCategories, useCreateCategory, useArchiveCategory, useSetCategoryVisibility } from '@/hooks/useCategories';

export default function CategoriesPage() {
  const [type, setType] = useState('expense');
  const [open, setOpen] = useState(false);
  const { data: categories = [], isLoading } = useCategories(type);
  const createCategory = useCreateCategory();
  const archiveCategory = useArchiveCategory();
  const setVisibility = useSetCategoryVisibility();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (values) => {
    try {
      await createCategory.mutateAsync({ ...values, type });
      toast.success('Category created');
      setOpen(false);
      reset();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleArchive = async (id) => {
    try {
      await archiveCategory.mutateAsync(id);
      toast.success('Category archived');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleHide = async (id) => {
    try {
      await setVisibility.mutateAsync({ id, hidden: true });
      toast.success('Category hidden');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Categories</h1>
        <div className="flex items-center gap-2">
          <Tabs value={type} onValueChange={setType}>
            <TabsList>
              <TabsTrigger value="expense">Expense</TabsTrigger>
              <TabsTrigger value="income">Income</TabsTrigger>
            </TabsList>
          </Tabs>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button size="icon" variant="outline" aria-label={`New ${type} category`} />}>
              <Plus className="h-4 w-4" />
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>New {type} category</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" {...register('name', { required: true })} />
                  {errors.name && <p className="text-sm text-destructive">Name is required</p>}
                </div>
                <DialogFooter>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    Create category
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <div className="divide-y rounded-md border">
          {categories.map((category) => (
            <div key={category._id} className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2">
                <span>{category.name}</span>
                {category.isGlobal && (
                  <Badge variant="outline" className="text-xs">
                    Default
                  </Badge>
                )}
              </div>
              <div className="flex gap-1">
                {category.isGlobal ? (
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleHide(category._id)} aria-label="Hide category">
                    <EyeOff className="h-3.5 w-3.5" />
                  </Button>
                ) : (
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleArchive(category._id)} aria-label="Archive category">
                    <Archive className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
