'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listTokens, createToken, revokeToken } from '@/services/integrationService';

export function useIntegrationTokens() {
  return useQuery({ queryKey: ['integration-tokens'], queryFn: listTokens });
}

export function useCreateToken() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createToken, onSuccess: () => qc.invalidateQueries({ queryKey: ['integration-tokens'] }) });
}

export function useRevokeToken() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: revokeToken, onSuccess: () => qc.invalidateQueries({ queryKey: ['integration-tokens'] }) });
}
