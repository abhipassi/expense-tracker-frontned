'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listAccounts, createAccount, updateAccount, archiveAccount } from '@/services/accountService';

export function useAccounts() {
  return useQuery({ queryKey: ['accounts'], queryFn: listAccounts });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createAccount, onSuccess: () => qc.invalidateQueries({ queryKey: ['accounts'] }) });
}

export function useUpdateAccount() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: updateAccount, onSuccess: () => qc.invalidateQueries({ queryKey: ['accounts'] }) });
}

export function useArchiveAccount() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: archiveAccount, onSuccess: () => qc.invalidateQueries({ queryKey: ['accounts'] }) });
}
