'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminAnnouncements, useCreateAnnouncement, usePublishAnnouncement } from '@/hooks/useAdmin';

export default function AdminAnnouncementsPage() {
  const [open, setOpen] = useState(false);
  const { data: announcements = [], isLoading } = useAdminAnnouncements();
  const createAnnouncement = useCreateAnnouncement();
  const publishAnnouncement = usePublishAnnouncement();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (values) => {
    try {
      await createAnnouncement.mutateAsync(values);
      toast.success('Announcement created');
      setOpen(false);
      reset();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const togglePublish = async (announcement) => {
    try {
      await publishAnnouncement.mutateAsync({ id: announcement._id, publish: !announcement.publishedAt });
      toast.success(announcement.publishedAt ? 'Unpublished' : 'Published');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Announcements</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="gap-2" />}>
            <Plus className="h-4 w-4" /> New
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>New announcement</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...register('title', { required: true })} />
                {errors.title && <p className="text-sm text-destructive">Title is required</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="body">Body</Label>
                <Textarea id="body" rows={4} {...register('body', { required: true })} />
                {errors.body && <p className="text-sm text-destructive">Body is required</p>}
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

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <div className="divide-y rounded-md border">
          {announcements.map((a) => (
            <div key={a._id} className="flex items-center justify-between px-4 py-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{a.title}</span>
                  <Badge variant={a.publishedAt ? 'default' : 'outline'}>{a.publishedAt ? 'Published' : 'Draft'}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{a.body}</p>
              </div>
              <Switch checked={!!a.publishedAt} onCheckedChange={() => togglePublish(a)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
