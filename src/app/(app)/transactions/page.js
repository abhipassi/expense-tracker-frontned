'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AnimatePresence, motion } from 'motion/react';
import { Trash2, Copy, Pencil, Download, Search, X, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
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
import { QuickTransactionDialog } from '@/components/transactions/QuickTransactionDialog';
import { QueryErrorState } from '@/components/common/QueryErrorState';
import { useTransactions, useDeleteTransaction, useDuplicateTransaction } from '@/hooks/useTransactions';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { exportTransactionsCsv, exportTransactionsPdf } from '@/services/reportService';
import { formatMinor } from '@/lib/money';
import { getCategoryIcon } from '@/lib/categoryIcons';

const TYPE_BADGE = { expense: 'destructive', income: 'default', transfer: 'secondary' };
const PAGE_SIZE = 25;
const MotionRow = motion.create(TableRow);

const TYPE_LABELS = { all: 'All types', expense: 'Expense', income: 'Income', transfer: 'Transfer' };

const SORT_OPTIONS = [
  { value: 'occurredAt:desc', label: 'Date, newest first' },
  { value: 'occurredAt:asc', label: 'Date, oldest first' },
  { value: 'amountMinor:desc', label: 'Amount, highest first' },
  { value: 'amountMinor:asc', label: 'Amount, lowest first' },
];
const SORT_LABELS = Object.fromEntries(SORT_OPTIONS.map((o) => [o.value, o.label]));

const DEFAULT_FILTERS = {
  search: '',
  type: 'all',
  categoryId: 'all',
  accountId: 'all',
  startDate: '',
  endDate: '',
  sort: 'occurredAt:desc',
};

export default function TransactionsPage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTx, setDeletingTx] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const deleteTransaction = useDeleteTransaction();
  const duplicateTransaction = useDuplicateTransaction();

  const [sortBy, sortDir] = filters.sort.split(':');

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      sortBy,
      sortDir,
      type: filters.type === 'all' ? undefined : filters.type,
      categoryId: filters.categoryId === 'all' ? undefined : filters.categoryId,
      accountId: filters.accountId === 'all' ? undefined : filters.accountId,
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
      search: filters.search || undefined,
    }),
    [page, sortBy, sortDir, filters]
  );

  const { data, isLoading, isFetching, isError, refetch } = useTransactions(queryParams);
  const transactions = data?.transactions || [];
  const meta = data?.meta || { total: 0, page: 1, totalPages: 1 };

  const accountsById = useMemo(() => new Map(accounts.map((a) => [a._id, a])), [accounts]);
  const categoriesById = useMemo(() => new Map(categories.map((c) => [c._id, c])), [categories]);
  const categoryLabels = useMemo(
    () => ({ all: 'All categories', ...Object.fromEntries(categories.map((c) => [c._id, c.name])) }),
    [categories]
  );
  const accountLabels = useMemo(
    () => ({ all: 'All accounts', ...Object.fromEntries(accounts.map((a) => [a._id, a.name])) }),
    [accounts]
  );

  const hasActiveFilters =
    filters.search || filters.type !== 'all' || filters.categoryId !== 'all' || filters.accountId !== 'all' || filters.startDate || filters.endDate;

  const applyFilter = (patch) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const submitSearch = (e) => {
    e.preventDefault();
    applyFilter({ search: searchInput.trim() });
  };

  const clearFilters = () => {
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deletingTx) return;
    try {
      await deleteTransaction.mutateAsync(deletingTx._id);
      toast.success('Transaction deleted');
      setDeletingTx(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleSelected = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) => (prev.size === transactions.length ? new Set() : new Set(transactions.map((t) => t._id))));
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(Array.from(selectedIds).map((id) => deleteTransaction.mutateAsync(id)));
      toast.success(`${selectedIds.size} transaction${selectedIds.size === 1 ? '' : 's'} deleted`);
      setSelectedIds(new Set());
      setBulkDeleting(false);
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

  const exportParams = {
    type: filters.type === 'all' ? undefined : filters.type,
    categoryId: filters.categoryId === 'all' ? undefined : filters.categoryId,
    accountId: filters.accountId === 'all' ? undefined : filters.accountId,
    startDate: filters.startDate || undefined,
    endDate: filters.endDate || undefined,
    search: filters.search || undefined,
  };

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
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Transactions</h1>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="gap-2" />}>
              <Download className="h-3.5 w-3.5" /> Export
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={handleExportCsv}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onSelect={handleExportPdf}>Export as PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <QuickTransactionDialog trigger={<Button size="sm" />} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-card p-2.5">
        <form onSubmit={submitSearch} className="relative min-w-[180px] flex-1 sm:flex-none sm:w-56">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search notes, category…"
            className="h-8 pl-7 text-sm"
          />
        </form>

        <Select value={filters.type} onValueChange={(v) => applyFilter({ type: v })}>
          <SelectTrigger className="h-8 w-28 text-sm">
            <SelectValue>{(v) => TYPE_LABELS[v] ?? v}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="transfer">Transfer</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.categoryId} onValueChange={(v) => applyFilter({ categoryId: v })}>
          <SelectTrigger className="h-8 w-36 text-sm">
            <SelectValue>{(v) => categoryLabels[v] ?? v}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c._id} value={c._id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.accountId} onValueChange={(v) => applyFilter({ accountId: v })}>
          <SelectTrigger className="h-8 w-36 text-sm">
            <SelectValue>{(v) => accountLabels[v] ?? v}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All accounts</SelectItem>
            {accounts.map((a) => (
              <SelectItem key={a._id} value={a._id}>
                {a.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="date"
          value={filters.startDate}
          onChange={(e) => applyFilter({ startDate: e.target.value })}
          className="h-8 w-[130px] text-sm"
          aria-label="From date"
        />
        <span className="text-xs text-muted-foreground">to</span>
        <Input
          type="date"
          value={filters.endDate}
          onChange={(e) => applyFilter({ endDate: e.target.value })}
          className="h-8 w-[130px] text-sm"
          aria-label="To date"
        />

        <div className="ml-auto flex items-center gap-2">
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs" onClick={clearFilters}>
              <X className="h-3.5 w-3.5" /> Clear
            </Button>
          )}
          <Select value={filters.sort} onValueChange={(v) => applyFilter({ sort: v })}>
            <SelectTrigger className="h-8 w-44 text-sm">
              <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
              <SelectValue>{(v) => SORT_LABELS[v] ?? v}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between rounded-lg border bg-card p-2.5 text-sm">
          <span>{selectedIds.size} selected</span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())}>
              Clear
            </Button>
            <Button variant="destructive" size="sm" className="gap-1.5" onClick={() => setBulkDeleting(true)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete selected
            </Button>
          </div>
        </div>
      )}

      {isError ? (
        <QueryErrorState message="We couldn't load your transactions." onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-lg border py-16 text-center">
          <p className="text-sm text-muted-foreground">
            {hasActiveFilters ? 'No transactions match these filters.' : 'No transactions yet.'}
          </p>
          {hasActiveFilters && (
            <Button variant="link" size="sm" className="mt-1" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className={`overflow-x-auto rounded-lg border ${isFetching ? 'opacity-70' : ''}`}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8">
                  <input
                    type="checkbox"
                    className="h-3.5 w-3.5 accent-primary"
                    checked={transactions.length > 0 && selectedIds.size === transactions.length}
                    onChange={toggleSelectAll}
                    aria-label="Select all transactions"
                  />
                </TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category / item</TableHead>
                <TableHead className="hidden sm:table-cell">Account</TableHead>
                <TableHead className="hidden md:table-cell">Notes</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-28" />
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence initial={false} mode="popLayout">
                {transactions.map((tx) => {
                const account = accountsById.get(tx.accountId);
                const toAccount = tx.toAccountId ? accountsById.get(tx.toAccountId) : null;
                const category = categoriesById.get(tx.categoryId);
                const CategoryIcon = category ? getCategoryIcon(category.icon) : null;
                return (
                  <MotionRow
                    key={tx._id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <TableCell>
                      <input
                        type="checkbox"
                        className="h-3.5 w-3.5 accent-primary"
                        checked={selectedIds.has(tx._id)}
                        onChange={() => toggleSelected(tx._id)}
                        aria-label={`Select transaction on ${new Date(tx.occurredAt).toLocaleDateString()}`}
                      />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {new Date(tx.occurredAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={TYPE_BADGE[tx.type]} className="capitalize">
                        {tx.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-56 truncate text-sm">
                      {tx.type === 'transfer' ? (
                        'Transfer'
                      ) : (
                        <span className="flex items-center gap-1.5">
                          {CategoryIcon && (
                            <CategoryIcon
                              className="h-3.5 w-3.5 shrink-0"
                              style={{ color: category.color }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">
                            {[tx.categorySnapshot, tx.itemSnapshot].filter(Boolean).join(' · ')}
                          </span>
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground sm:table-cell">
                      {tx.type === 'transfer' && toAccount
                        ? `${account?.name || '—'} → ${toAccount.name}`
                        : account?.name || '—'}
                    </TableCell>
                    <TableCell className="hidden max-w-48 truncate text-sm text-muted-foreground md:table-cell">{tx.notes}</TableCell>
                    <TableCell
                      className={`text-right font-mono tabular-nums ${
                        tx.type === 'income' ? 'text-(--positive)' : tx.type === 'expense' ? 'text-(--negative)' : ''
                      }`}
                    >
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '−' : ''}
                      {formatMinor(tx.amountMinor, tx.currency)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingTx(tx)} aria-label="Edit transaction">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDuplicate(tx._id)} aria-label="Duplicate transaction">
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeletingTx(tx)} aria-label="Delete transaction">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </MotionRow>
                );
                })}
              </AnimatePresence>
            </TableBody>
          </Table>
        </div>
      )}

      {!isLoading && transactions.length > 0 && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <p>
            Showing {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="h-7 w-7" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page">
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="px-2 text-xs">
              Page {meta.page} of {meta.totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      <QuickTransactionDialog transaction={editingTx} open={!!editingTx} onOpenChange={(v) => !v && setEditingTx(null)} />

      <AlertDialog open={!!deletingTx} onOpenChange={(v) => !v && setDeletingTx(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this transaction?</AlertDialogTitle>
            <AlertDialogDescription>This can&apos;t be undone — the record will be permanently removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={bulkDeleting} onOpenChange={setBulkDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedIds.size} transaction{selectedIds.size === 1 ? '' : 's'}?</AlertDialogTitle>
            <AlertDialogDescription>This can&apos;t be undone — these records will be permanently removed.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
