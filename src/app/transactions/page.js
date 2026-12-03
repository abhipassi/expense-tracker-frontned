'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Trash2, Copy, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { QuickTransactionDialog } from '@/components/transactions/QuickTransactionDialog';
import { useTransactions, useDeleteTransaction, useDuplicateTransaction } from '@/hooks/useTransactions';
import { exportTransactionsCsv, exportTransactionsPdf } from '@/services/reportService';
import { formatMinor } from '@/lib/money';

const TYPE_BADGE = {
  expense: 'destructive',
  income: 'default',
  transfer: 'secondary',
};

export default function TransactionsPage() {
  const [type, setType] = useState('all');
  const { data, isLoading } = useTransactions({ page: 1, limit: 50, type: type === 'all' ? undefined : type });
  const deleteTransaction = useDeleteTransaction();
  const duplicateTransaction = useDuplicateTransaction();

  const transactions = data?.transactions || [];

  const handleDelete = async (id) => {
    try {
      await deleteTransaction.mutateAsync(id);
      toast.success('Transaction deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await duplicateTransaction.mutateAsync(id);
      toast.success('Transaction duplicated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const exportParams = { type: type === 'all' ? undefined : type };

  const handleExportCsv = async () => {
    try {
      await exportTransactionsCsv(exportParams);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExportPdf = async () => {
    try {
      await exportTransactionsPdf(exportParams);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
        <div className="flex items-center gap-2">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="transfer">Transfer</SelectItem>
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" className="gap-2" />}>
              <Download className="h-4 w-4" /> Export
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={handleExportCsv}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onSelect={handleExportPdf}>Export as PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <QuickTransactionDialog />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No transactions match these filters.</p>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category / Item</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx._id}>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {new Date(tx.occurredAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant={TYPE_BADGE[tx.type]} className="capitalize">
                      {tx.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {tx.type === 'transfer' ? 'Transfer' : [tx.categorySnapshot, tx.itemSnapshot].filter(Boolean).join(' · ')}
                  </TableCell>
                  <TableCell className="max-w-48 truncate text-sm text-muted-foreground">{tx.notes}</TableCell>
                  <TableCell className="text-right font-medium">{formatMinor(tx.amountMinor, tx.currency)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDuplicate(tx._id)} aria-label="Duplicate transaction">
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDelete(tx._id)} aria-label="Delete transaction">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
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
