'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listRecurring, createRecurring, updateRecurring, pauseRecurring, resumeRecurring, cancelRecurring } from '@/services/recurringService';

export function useRecurring() {
  return useQuery({ queryKey: ['recurring'], queryFn: listRecurring });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ['recurring'] });
}

export function useCreateRecurring() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: createRecurring, onSuccess: invalidate });
}

export function useUpdateRecurring() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: updateRecurring, onSuccess: invalidate });
}

export function usePauseRecurring() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: pauseRecurring, onSuccess: invalidate });
}

export function useResumeRecurring() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: resumeRecurring, onSuccess: invalidate });
}

export function useCancelRecurring() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: cancelRecurring, onSuccess: invalidate });
}
