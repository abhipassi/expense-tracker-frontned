const FAQS = [
  {
    q: 'Is this free?',
    a: "Yes. There's no subscription, no paid tier and no ads — it's a personal project, not a company.",
  },
  {
    q: 'Can other people see my data?',
    a: 'No. Every account, budget and transaction is scoped to your own login, even on a shared household instance.',
  },
  {
    q: 'Does the Back Tap shortcut work on Android?',
    a: 'Back Tap is an iOS feature. On Android you can still log an expense from the app or the installed PWA in a few taps.',
  },
  {
    q: 'Does it work without internet?',
    a: "Inside the installed app, yes — transactions queue on your device and sync once you're back online. The Shortcut itself needs a connection to reach the server.",
  },
];

export function TicketFaq() {
  return (
    <div className="ticket-paper overflow-hidden rounded-2xl border shadow-sm">
      {FAQS.map((faq, i) => (
        <div key={faq.q} className={`grid gap-2 p-6 lg:grid-cols-[minmax(0,280px)_1fr] lg:gap-10 ${i > 0 ? 'ticket-perforation' : ''}`}>
          <h3 className="font-mono text-sm font-medium tracking-wide">{faq.q}</h3>
          <p className="text-muted-foreground">{faq.a}</p>
        </div>
      ))}
    </div>
  );
}
