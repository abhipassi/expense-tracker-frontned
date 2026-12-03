'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  listTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  duplicateTransaction,
} from '@/services/transactionService';

export function useTransactions(params) {
  return useQuery({ queryKey: ['transactions', params], queryFn: () => listTransactions(params) });
}

function useInvalidateAfterMutation() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ['transactions'] });
    qc.invalidateQueries({ queryKey: ['accounts'] });
    qc.invalidateQueries({ queryKey: ['analytics'] });
    qc.invalidateQueries({ queryKey: ['budgets'] });
  };
}

export function useCreateTransaction() {
  const invalidate = useInvalidateAfterMutation();
  return useMutation({ mutationFn: createTransaction, onSuccess: invalidate });
}

export function useUpdateTransaction() {
  const invalidate = useInvalidateAfterMutation();
  return useMutation({ mutationFn: updateTransaction, onSuccess: invalidate });
}

export function useDeleteTransaction() {
  const invalidate = useInvalidateAfterMutation();
  return useMutation({ mutationFn: deleteTransaction, onSuccess: invalidate });
}

export function useDuplicateTransaction() {
  const invalidate = useInvalidateAfterMutation();
  return useMutation({ mutationFn: duplicateTransaction, onSuccess: invalidate });
}
