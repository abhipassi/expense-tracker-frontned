import Link from 'next/link';

export default function AuthLayout({ children }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-muted/30 p-6">
      <Link href="/" className="font-heading text-lg font-medium">
        Expense Tracker
      </Link>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
