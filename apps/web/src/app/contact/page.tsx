import { ContactForm } from './_components/contact-form';

export const metadata = {
  title: 'Contact · ProNad',
  description: 'Get in touch — aggregators, market makers, partnerships.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Get in touch</h1>
      <p className="mt-4 text-zinc-400">
        Choose what fits — we tailor the response to whether you&apos;re routing flow,
        providing inventory, or asking general questions.
      </p>

      <ContactForm />

      <div className="mt-16 flex flex-wrap gap-4 text-sm text-zinc-400">
        <a
          href="https://t.me/pronad"
          target="_blank"
          rel="noreferrer"
          className="rounded border border-white/10 px-3 py-1.5 hover:bg-white/5"
        >
          Telegram
        </a>
        <a
          href="https://x.com/pronad_xyz"
          target="_blank"
          rel="noreferrer"
          className="rounded border border-white/10 px-3 py-1.5 hover:bg-white/5"
        >
          X (Twitter)
        </a>
        <a
          href="mailto:hello@pronad.xyz"
          className="rounded border border-white/10 px-3 py-1.5 hover:bg-white/5"
        >
          hello@pronad.xyz
        </a>
      </div>
    </div>
  );
}
