'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listBudgets, createBudget, updateBudget, deleteBudget } from '@/services/budgetService';

export function useBudgets(month, options = {}) {
  return useQuery({ queryKey: ['budgets', month], queryFn: () => listBudgets(month), ...options });
}

export function useCreateBudget() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createBudget, onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }) });
}

export function useUpdateBudget() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateBudget, onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }) });
}

export function useDeleteBudget() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteBudget, onSuccess: () => qc.invalidateQueries({ queryKey: ['budgets'] }) });
}
