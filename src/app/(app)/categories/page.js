'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Archive, EyeOff, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { FieldError } from '@/components/common/FieldError';
import { CategoryIconPicker, CategoryColorPicker } from '@/components/categories/CategoryIconPicker';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { duration, easing } from '@/lib/motion';
import { useForm, Controller } from 'react-hook-form';
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useArchiveCategory,
  useSetCategoryVisibility,
} from '@/hooks/useCategories';

function EditCategoryDialog({ category, open, onOpenChange }) {
  const updateCategory = useUpdateCategory();
  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm();

  const onOpenChangeWrapped = (next) => {
    onOpenChange(next);
    if (next && category) reset({ name: category.name, icon: category.icon, color: category.color });
  };

  const onSubmit = async (values) => {
    try {
      await updateCategory.mutateAsync({ id: category._id, ...values });
      toast.success('Category updated');
      onOpenChange(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChangeWrapped}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Edit category</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rename">Name</Label>
            <Input id="rename" {...register('name', { required: true })} />
            {errors.name && <FieldError>Name is required</FieldError>}
          </div>
          <div className="space-y-2">
            <Label>Icon</Label>
            <Controller
              name="icon"
              control={control}
              render={({ field }) => <CategoryIconPicker value={field.value} onChange={field.onChange} />}
            />
          </div>
          <div className="space-y-2">
            <Label>Color</Label>
            <Controller
              name="color"
              control={control}
              render={({ field }) => <CategoryColorPicker value={field.value} onChange={field.onChange} />}
            />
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

export default function CategoriesPage() {
  const [type, setType] = useState('expense');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { data: categories = [], isLoading, isError, refetch } = useCategories(type);
  const createCategory = useCreateCategory();
  const archiveCategory = useArchiveCategory();
  const setVisibility = useSetCategoryVisibility();

  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { icon: 'tag', color: '#047857' },
  });

  const onSubmit = async (values) => {
    try {
      await createCategory.mutateAsync({ ...values, type });
      toast.success('Category created');
      setOpen(false);
      reset({ name: '', icon: 'tag', color: '#047857' });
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
        <h1 className="text-lg font-semibold">Categories</h1>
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
                  {errors.name && <FieldError>Name is required</FieldError>}
                </div>
                <div className="space-y-2">
                  <Label>Icon</Label>
                  <Controller
                    name="icon"
                    control={control}
                    render={({ field }) => <CategoryIconPicker value={field.value} onChange={field.onChange} />}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Color</Label>
                  <Controller
                    name="color"
                    control={control}
                    render={({ field }) => <CategoryColorPicker value={field.value} onChange={field.onChange} />}
                  />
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

      {isError ? (
        <QueryErrorState message="We couldn't load your categories." onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence initial={false}>
            {categories.map((category) => {
              const Icon = getCategoryIcon(category.icon);
              return (
                <motion.div
                  key={category._id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: duration.base, ease: easing.out }}
                  className="group relative flex flex-col gap-3 rounded-xl border p-4"
                >
                  <div className="flex items-start justify-between">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${category.color}1a`, color: category.color }}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                      {category.isGlobal ? (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleHide(category._id)} aria-label="Hide category">
                          <EyeOff className="h-3.5 w-3.5" />
                        </Button>
                      ) : (
                        <>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditing(category)} aria-label="Edit category">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleArchive(category._id)} aria-label="Archive category">
                            <Archive className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="truncate text-sm font-medium">{category.name}</p>
                    {category.isGlobal && (
                      <Badge variant="outline" className="text-xs">
                        Default
                      </Badge>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <EditCategoryDialog category={editing} open={!!editing} onOpenChange={(v) => !v && setEditing(null)} />
    </div>
  );
}
