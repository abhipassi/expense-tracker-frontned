'use client';

import { useCallback, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { createTransaction } from '@/services/transactionService';
import { getPendingTransactions, removePendingTransaction } from '@/lib/offlineQueue';

// Syncs queued offline transactions back to the server. Triggers: mount
// (app open), the `online` event, the tab becoming visible again, and a
// manual call to `syncNow()` — deliberately not the Background Sync API,
// which iOS Safari doesn't support.
export function useOfflineSync(userId) {
  const queryClient = useQueryClient();
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  const refreshCount = useCallback(async () => {
    if (!userId) return;
    const pending = await getPendingTransactions(userId);
    setPendingCount(pending.length);
  }, [userId]);

  const syncNow = useCallback(async () => {
    if (!userId || !navigator.onLine) return;
    setIsSyncing(true);
    try {
      const pending = await getPendingTransactions(userId);
      for (const record of pending) {
        try {
          // The idempotency key means a transaction already created by a
          // previous sync attempt that failed partway through is returned
          // as-is by the server, not duplicated.
          await createTransaction(record.payload);
          await removePendingTransaction(record.idempotencyKey);
        } catch (err) {
          if (err.isNetworkError) break; // offline again mid-sync — stop, retry later
          await removePendingTransaction(record.idempotencyKey); // server rejected it — drop, don't retry forever
        }
      }
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
    } finally {
      setIsSyncing(false);
      await refreshCount();
    }
  }, [userId, queryClient, refreshCount]);

  useEffect(() => {
    // Reading IndexedDB (an external store) on mount and reflecting it into
    // local state — the fetch-on-mount pattern the set-state-in-effect rule
    // can't distinguish from a genuine cascading-render smell.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshCount();
  }, [refreshCount]);

  useEffect(() => {
    if (!userId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- same as above: triggers a one-time sync against IndexedDB/the network on mount
    syncNow();

    const onOnline = () => syncNow();
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncNow();
    };
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- syncNow re-created per userId is intentional, not a reactive dependency we want to re-trigger on
  }, [userId]);

  return { pendingCount, isSyncing, syncNow, refreshCount };
}
