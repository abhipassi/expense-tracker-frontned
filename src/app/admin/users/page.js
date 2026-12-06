'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { useAdminUsers, useSetUserStatus } from '@/hooks/useAdmin';

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading, isError, refetch } = useAdminUsers({ search: search || undefined, limit: 50 });
  const setUserStatus = useSetUserStatus();

  const handleToggle = async (user) => {
    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    try {
      await setUserStatus.mutateAsync({ id: user._id, status: nextStatus });
      toast.success(`User ${nextStatus}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Users</h1>
        <Input placeholder="Search by email" value={search} onChange={(e) => setSearch(e.target.value)} className="w-64" />
      </div>

      {isError ? (
        <QueryErrorState message="We couldn't load users." onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : !data?.users.length ? (
        <div className="rounded-lg border py-16 text-center">
          <p className="text-sm text-muted-foreground">{search ? 'No users match your search.' : 'No users yet.'}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Last login</TableHead>
                <TableHead className="w-28" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.users.map((user) => (
                <TableRow key={user._id}>
                  <TableCell>{user.email}</TableCell>
                  <TableCell className="capitalize">{user.role}</TableCell>
                  <TableCell>
                    <Badge variant={user.status === 'active' ? 'default' : 'destructive'} className="capitalize">
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">
                    {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'never'}
                  </TableCell>
                  <TableCell>
                    {user.role !== 'admin' && (
                      <AlertDialog>
                        <AlertDialogTrigger render={<Button variant="outline" size="sm" />}>
                          {user.status === 'active' ? 'Suspend' : 'Activate'}
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              {user.status === 'active' ? 'Suspend this user?' : 'Activate this user?'}
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              {user.status === 'active'
                                ? 'They will be signed out and unable to log in until reactivated.'
                                : 'They will be able to log in again.'}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleToggle(user)}>Confirm</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
