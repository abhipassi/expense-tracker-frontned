'use client';

import { useEffect, useState } from 'react';
import { Share, Plus, Download, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCurrentUser } from '@/hooks/useAuth';
import { useOfflineSync } from '@/hooks/useOfflineSync';

function usePlatform() {
  const [platform, setPlatform] = useState('other');
  useEffect(() => {
    // navigator is unavailable during SSR, so platform detection can only
    // happen after mount — a one-time read, not a cascading-render risk.
    const ua = navigator.userAgent;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (/iPhone|iPad|iPod/.test(ua)) setPlatform('ios');
    else if (/Android/.test(ua)) setPlatform('android');
    else setPlatform('desktop');
  }, []);
  return platform;
}

// Captures the `beforeinstallprompt` event Chrome/Edge/Android fire when the
// app is installable, so we can offer a one-click install button instead of
// only written instructions. Safari (iOS/macOS) never fires this — those
// platforms only ever get the manual instructions below.
function useInstallPrompt() {
  const [deferredEvent, setDeferredEvent] = useState(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setDeferredEvent(e);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const promptInstall = async () => {
    if (!deferredEvent) return;
    await deferredEvent.prompt();
    setDeferredEvent(null);
  };

  return { canPrompt: !!deferredEvent, installed, promptInstall };
}

export default function InstallPage() {
  const platform = usePlatform();
  const { canPrompt, installed, promptInstall } = useInstallPrompt();
  const { data: user } = useCurrentUser();
  const { pendingCount, isSyncing, syncNow } = useOfflineSync(user?._id);

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Install &amp; offline</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add to home screen</CardTitle>
          <CardDescription>Opens full-screen, like a native app — no app store needed.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {installed ? (
            <p className="flex items-center gap-2 text-muted-foreground">
              <CheckCircle2 className="h-4 w-4" /> Already installed on this device.
            </p>
          ) : canPrompt ? (
            <Button onClick={promptInstall} className="gap-2">
              <Download className="h-4 w-4" /> Install app
            </Button>
          ) : platform === 'ios' ? (
            <ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
              <li className="flex items-start gap-1.5">
                Tap the <Share className="mx-1 h-4 w-4 shrink-0 translate-y-0.5" /> Share button in Safari&apos;s toolbar.
              </li>
              <li className="flex items-start gap-1.5">
                Scroll down and tap <strong className="text-foreground">Add to Home Screen</strong>
                <Plus className="mx-1 h-4 w-4 shrink-0 translate-y-0.5" />.
              </li>
              <li>Tap <strong className="text-foreground">Add</strong> — must be done in Safari, not Chrome.</li>
            </ol>
          ) : platform === 'android' ? (
            <p className="text-muted-foreground">
              Open Chrome&apos;s menu (⋮) and tap <strong className="text-foreground">Install app</strong> or{' '}
              <strong className="text-foreground">Add to Home screen</strong>.
            </p>
          ) : (
            <p className="text-muted-foreground">
              Look for an install icon in your browser&apos;s address bar, or open the browser menu and choose{' '}
              <strong className="text-foreground">Install Expense Tracker…</strong>
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Offline sync</CardTitle>
          <CardDescription>
            Transactions added without a connection are saved on this device and sync automatically once
            you&apos;re back online.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-sm">
            {pendingCount > 0
              ? `${pendingCount} transaction${pendingCount === 1 ? '' : 's'} waiting to sync`
              : 'Everything is synced'}
          </p>
          <Button variant="outline" size="sm" className="gap-2" onClick={syncNow} disabled={isSyncing || pendingCount === 0}>
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            Sync now
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
