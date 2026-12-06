'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { useAuditLogs } from '@/hooks/useAdmin';

export default function AdminAuditLogsPage() {
  const { data, isLoading, isError, refetch } = useAuditLogs({ limit: 50 });
  const logs = data?.logs || [];

  return (
    <div className="space-y-4 p-4 md:p-6">
      <h1 className="text-lg font-semibold">Audit logs</h1>
      {isError ? (
        <QueryErrorState message="We couldn't load audit logs." onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : logs.length === 0 ? (
        <div className="rounded-lg border py-16 text-center">
          <p className="text-sm text-muted-foreground">No admin actions logged yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Admin</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log._id}>
                  <TableCell className="font-mono text-sm whitespace-nowrap text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-sm">{log.adminId?.email || log.adminId}</TableCell>
                  <TableCell className="font-mono text-xs">{log.action}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {log.resourceType}
                    {log.resourceId ? ` · ${log.resourceId}` : ''}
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
