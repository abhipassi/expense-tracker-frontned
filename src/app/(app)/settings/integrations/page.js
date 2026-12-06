'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Trash2, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useIntegrationTokens, useCreateToken, useRevokeToken } from '@/hooks/useIntegrations';
import { API_URL } from '@/constants/config';
import { FieldError } from '@/components/common/FieldError';

export default function IntegrationsPage() {
  const { data: tokens = [], isLoading } = useIntegrationTokens();
  const createToken = useCreateToken();
  const revokeToken = useRevokeToken();
  const [open, setOpen] = useState(false);
  const [newRawToken, setNewRawToken] = useState(null);
  const [copied, setCopied] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (values) => {
    try {
      const result = await createToken.mutateAsync(values);
      setNewRawToken(result.rawToken);
      reset();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRevoke = async (id) => {
    try {
      await revokeToken.mutateAsync(id);
      toast.success('Token revoked');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const copyToken = () => {
    navigator.clipboard.writeText(newRawToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="max-w-prose">
        <h1 className="text-lg font-semibold">Apple Shortcuts</h1>
        <p className="text-sm text-muted-foreground">
          Log an expense by double- or triple-tapping the back of your iPhone — no app, no Apple
          Developer account needed.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Tokens</CardTitle>
              <CardDescription>Each device/Shortcut should use its own token.</CardDescription>
            </div>
            <Dialog
              open={open}
              onOpenChange={(v) => {
                setOpen(v);
                if (!v) setNewRawToken(null);
              }}
            >
              <DialogTrigger render={<Button size="sm" className="gap-2" />}>
                <Plus className="h-4 w-4" /> New token
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm">
                {newRawToken ? (
                  <>
                    <DialogHeader>
                      <DialogTitle>Copy your token now</DialogTitle>
                    </DialogHeader>
                    <p className="text-sm text-muted-foreground">
                      This is shown only once. Paste it into the Shortcut&apos;s Authorization header as{' '}
                      <code>Bearer &lt;token&gt;</code>.
                    </p>
                    <div className="flex items-center gap-2 rounded-md border bg-muted p-2">
                      <code className="flex-1 overflow-x-auto text-xs">{newRawToken}</code>
                      <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={copyToken} aria-label="Copy token">
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                    <DialogFooter>
                      <Button className="w-full" onClick={() => setOpen(false)}>
                        Done
                      </Button>
                    </DialogFooter>
                  </>
                ) : (
                  <>
                    <DialogHeader>
                      <DialogTitle>Name this token</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="My iPhone" {...register('name', { required: true })} />
                        {errors.name && <FieldError>Name is required</FieldError>}
                      </div>
                      <DialogFooter>
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                          Generate token
                        </Button>
                      </DialogFooter>
                    </form>
                  </>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : tokens.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tokens yet.</p>
          ) : (
            <div className="divide-y">
              {tokens.map((token) => (
                <div key={token._id} className="flex items-center justify-between py-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{token.name}</span>
                      {token.revokedAt && (
                        <Badge variant="outline" className="text-xs">
                          Revoked
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Last used: {token.lastUsedAt ? new Date(token.lastUsedAt).toLocaleString() : 'never'}
                    </p>
                  </div>
                  {!token.revokedAt && (
                    <AlertDialog>
                      <AlertDialogTrigger render={<Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Revoke token" />}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Revoke this token?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Any Shortcut using &quot;{token.name}&quot; will stop working immediately.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleRevoke(token._id)}>Revoke</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Manual setup (Shortcuts app)</CardTitle>
          <CardDescription>
            An importable Shortcut link can&apos;t be generated here — build it with these exact steps instead.
          </CardDescription>
        </CardHeader>
        <CardContent className="max-w-prose space-y-3 text-sm">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Open the <strong>Shortcuts</strong> app → create a new Shortcut, name it &quot;Log Expense&quot;.
            </li>
            <li>
              Add <strong>Ask for Input</strong> (Number) → prompt &quot;Amount?&quot;.
            </li>
            <li>
              Add <strong>Get Contents of URL</strong>:
              <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
                <li>URL: <code className="text-foreground">{API_URL}/integrations/categories</code></li>
                <li>Method: GET</li>
                <li>Headers: <code className="text-foreground">Authorization: Bearer &lt;your token&gt;</code></li>
              </ul>
            </li>
            <li>
              Add <strong>Choose from List</strong> using the categories response (map each item&apos;s
              <code> name</code>), to pick a category.
            </li>
            <li>
              Repeat step 3–4 against{' '}
              <code className="text-foreground">{API_URL}/integrations/categories/&lt;categoryId&gt;/items</code> for
              the item, and <code className="text-foreground">{API_URL}/integrations/accounts</code> for the account.
            </li>
            <li>
              Add a final <strong>Get Contents of URL</strong>:
              <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
                <li>URL: <code className="text-foreground">{API_URL}/integrations/transactions</code></li>
                <li>Method: POST</li>
                <li>Headers: <code className="text-foreground">Authorization: Bearer &lt;your token&gt;</code>, <code className="text-foreground">Content-Type: application/json</code></li>
                <li>
                  Body (JSON): <code className="text-foreground">amountMinor</code> (amount × 100), <code className="text-foreground">accountId</code>,
                  <code className="text-foreground"> categoryId</code>, <code className="text-foreground">itemId</code>, and a fresh{' '}
                  <code className="text-foreground">idempotencyKey</code> (use the Shortcuts &quot;UUID&quot; action).
                </li>
              </ul>
            </li>
            <li>Add <strong>Show Notification</strong> to confirm success only after this request returns.</li>
          </ol>

          <div className="border-t pt-3">
            <p className="mb-1 font-medium">Back Tap setup</p>
            <p className="text-muted-foreground">
              Settings → Accessibility → Touch → Back Tap → Double Tap (or Triple Tap) → select
              &quot;Log Expense&quot;. Back Tap is handled entirely by iOS Settings — this app has
              no way to detect it directly, and the Shortcut itself requires internet connectivity
              to reach this API.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
