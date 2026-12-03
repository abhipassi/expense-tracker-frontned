import Link from 'next/link';
import { Smartphone, User, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function SettingsPage() {
  return (
    <div className="space-y-6 p-4 md:p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/settings/integrations">
          <Card className="transition-colors hover:bg-muted/50">
            <CardHeader className="flex-row items-center gap-3">
              <Smartphone className="h-5 w-5" />
              <div>
                <CardTitle className="text-base">Apple Shortcuts</CardTitle>
                <CardDescription>Log expenses with a Back Tap, no app needed</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/settings/install">
          <Card className="transition-colors hover:bg-muted/50">
            <CardHeader className="flex-row items-center gap-3">
              <Download className="h-5 w-5" />
              <div>
                <CardTitle className="text-base">Install &amp; offline</CardTitle>
                <CardDescription>Add to your home screen, manage offline sync</CardDescription>
              </div>
            </CardHeader>
          </Card>
        </Link>
        <Card className="opacity-60">
          <CardHeader className="flex-row items-center gap-3">
            <User className="h-5 w-5" />
            <div>
              <CardTitle className="text-base">Profile</CardTitle>
              <CardContent className="p-0 text-sm text-muted-foreground">Currency, timezone — coming soon</CardContent>
            </div>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
