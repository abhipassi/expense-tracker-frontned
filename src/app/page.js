import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/common/Logo';
import { Reveal, HeroReveal } from '@/components/common/Reveal';
import { BoardingPassHero } from '@/components/landing/BoardingPassHero';
import { TransactionManifest } from '@/components/landing/TransactionManifest';
import { BalanceFlightPath } from '@/components/landing/BalanceFlightPath';
import { BackTapExplainer } from '@/components/landing/BackTapExplainer';
import { GateCapacityBudget } from '@/components/landing/GateCapacityBudget';
import { AccountsManifestStack } from '@/components/landing/AccountsManifestStack';
import { TicketFaq } from '@/components/landing/TicketFaq';

const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#back-tap', label: 'Back Tap' },
  { href: '#faq', label: 'FAQ' },
];

export default function LandingPage() {
  return (
    <div className="landing-paper-ground flex flex-1 flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/95 px-6 py-4 backdrop-blur-sm">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground sm:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="nav-underline transition-colors hover:text-foreground">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" render={<Link href="/login" />}>
            Log in
          </Button>
          <Button render={<Link href="/register" />}>Sign up for free</Button>
        </div>
      </header>

      <main className="flex-1">
        <section className="ambient-grid relative overflow-hidden px-6 py-16 lg:py-24">
          <div className="mx-auto w-full max-w-6xl">
            <HeroReveal>
              <BoardingPassHero />
            </HeroReveal>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto w-full max-w-6xl px-6 py-16 lg:py-24">
          <Reveal className="space-y-10">
            <div className="max-w-xl space-y-3">
              <h2 className="font-display text-2xl font-medium tracking-tight lg:text-3xl">
                See it working, not a screenshot of it.
              </h2>
              <p className="text-muted-foreground">
                Every transaction lands in one manifest the moment it&apos;s logged, and your balance
                traces its own path across the week — across every account you use.
              </p>
            </div>
            {/* items-stretch (the grid default) so both cards match height —
                items-start left the shorter chart card looking out of
                proportion next to the taller manifest list. */}
            <div className="grid gap-6 lg:grid-cols-2">
              <TransactionManifest />
              <BalanceFlightPath />
            </div>
          </Reveal>
        </section>

        <section id="back-tap" className="mx-auto w-full max-w-6xl px-6 py-16 lg:py-24">
          <Reveal className="space-y-10">
            <div className="max-w-xl space-y-3">
              <h2 className="font-display text-2xl font-medium tracking-tight lg:text-3xl">
                Logged before your phone&apos;s back in your pocket.
              </h2>
              <p className="text-muted-foreground">
                Set up Back Tap once in iPhone Settings. After that, a double-tap is the whole
                interaction — no app to open, and it still works with no signal.
              </p>
            </div>
            <BackTapExplainer />
          </Reveal>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 py-16 lg:py-24">
          <Reveal className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <AccountsManifestStack />
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-medium tracking-tight lg:text-3xl">
                Every account, every budget, one view.
              </h2>
              <p className="max-w-md text-muted-foreground">
                Bank, cash and wallet roll up into a single manifest the moment you log a
                transaction. Set a monthly limit overall or per category, and watch it the way a
                gate tracks boarding — not at the end of the month.
              </p>
              <GateCapacityBudget />
            </div>
          </Reveal>
        </section>

        <section id="faq" className="mx-auto w-full max-w-6xl px-6 py-16 lg:py-24">
          <Reveal className="space-y-8">
            <h2 className="font-display text-2xl font-medium tracking-tight lg:text-3xl">Questions</h2>
            <TicketFaq />
          </Reveal>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-20">
          <Reveal>
            <div className="ticket-paper rounded-2xl border p-8 text-center shadow-sm lg:p-12">
              <h2 className="font-display text-2xl font-medium tracking-tight lg:text-3xl">Ready to board?</h2>
              <p className="mx-auto mt-2 max-w-md text-muted-foreground">
                No subscription, no ads — just every account you use, in one place.
              </p>
              <Button size="lg" render={<Link href="/register" />} className="mt-6">
                Sign up for free
              </Button>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-6 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Logo markClassName="h-5 w-5" className="text-foreground" />
          <nav className="flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="nav-underline transition-colors hover:text-foreground">
                {link.label}
              </a>
            ))}
            <Link href="/login" className="nav-underline transition-colors hover:text-foreground">
              Log in
            </Link>
          </nav>
          <span>Expense Tracker · {new Date().getFullYear()} · A personal project, not a company.</span>
        </div>
      </footer>
    </div>
  );
}
