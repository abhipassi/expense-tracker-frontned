import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <span className="font-semibold">Expense Tracker</span>
        <nav className="flex items-center gap-2">
          <Button variant="ghost" render={<Link href="/login" />}>
            Log in
          </Button>
          <Button render={<Link href="/register" />}>Get started</Button>
        </nav>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
        <h1 className="max-w-xl text-4xl font-semibold tracking-tight">
          Track every rupee, log expenses without opening your phone.
        </h1>
        <p className="max-w-lg text-muted-foreground">
          Multi-account budgeting with Apple Shortcuts integration — double-tap the back of your
          iPhone to log an expense in seconds.
        </p>
        <Button size="lg" render={<Link href="/register" />}>
          Create your free account
        </Button>
      </main>
    </div>
  );
}
