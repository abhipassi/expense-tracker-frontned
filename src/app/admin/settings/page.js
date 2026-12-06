'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { useAdminSettings, useUpdateAdminSettings } from '@/hooks/useAdmin';

export default function AdminSettingsPage() {
  const { data: settings, isLoading, isError, refetch } = useAdminSettings();
  const updateSettings = useUpdateAdminSettings();
  const { register, handleSubmit, reset, watch, setValue, formState: { isSubmitting } } = useForm();

  useEffect(() => {
    if (settings) reset(settings);
  }, [settings, reset]);

  const onSubmit = async (values) => {
    try {
      await updateSettings.mutateAsync(values);
      toast.success('Settings saved');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (isError) {
    return (
      <div className="p-4 md:p-6">
        <QueryErrorState message="We couldn't load system settings." onRetry={refetch} />
      </div>
    );
  }

  if (isLoading || !settings) {
    return (
      <div className="p-4 md:p-6">
        <Skeleton className="h-64 w-full max-w-md" />
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 md:p-6">
      <h1 className="text-lg font-semibold">System settings</h1>
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle className="text-base">General</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="appName">App name</Label>
              <Input id="appName" {...register('appName')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supportEmail">Support email</Label>
              <Input id="supportEmail" type="email" {...register('supportEmail')} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="registrationEnabled">Registration enabled</Label>
              <Switch
                id="registrationEnabled"
                checked={watch('registrationEnabled')}
                onCheckedChange={(v) => setValue('registrationEnabled', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="maintenanceMode">Maintenance mode</Label>
              <Switch
                id="maintenanceMode"
                checked={watch('maintenanceMode')}
                onCheckedChange={(v) => setValue('maintenanceMode', v)}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Maintenance mode never locks administrators out — only regular users see it.
            </p>
            <Button type="submit" disabled={isSubmitting}>
              Save settings
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
