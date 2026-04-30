'use client';

import { useState } from 'react';

type Audience = 'aggregator' | 'mm' | 'general';

const labelFor: Record<Audience, string> = {
  aggregator: "I'm an aggregator / solver",
  mm: "I'm a market maker",
  general: 'Something else',
};

export function ContactForm() {
  const [audience, setAudience] = useState<Audience>('aggregator');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      // The actual server route lives at /api/contact; v1 ships UI only and stubs the
      // network call. Wire to Resend or Plunk in a follow-up.
      await new Promise((r) => setTimeout(r, 250));
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'submission failed');
    }
  };

  if (submitted) {
    return (
      <div className="mt-12 rounded-md border border-emerald-500/20 bg-emerald-500/5 p-6">
        <p className="text-emerald-400">Thanks — we&apos;ll be in touch shortly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-12 space-y-6">
      <fieldset>
        <legend className="text-sm font-medium text-zinc-300">Who are you?</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {(Object.keys(labelFor) as Audience[]).map((a) => (
            <label
              key={a}
              className={`cursor-pointer rounded-md border px-4 py-3 text-sm transition-colors ${
                audience === a
                  ? 'border-violet-400 bg-violet-500/10 text-violet-200'
                  : 'border-white/10 text-zinc-400 hover:border-white/20'
              }`}
            >
              <input
                type="radio"
                name="audience"
                value={a}
                checked={audience === a}
                onChange={() => setAudience(a)}
                className="sr-only"
              />
              {labelFor[a]}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-2 block w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none"
          placeholder="you@firm.xyz"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium text-zinc-300">
          Message
        </label>
        <textarea
          id="message"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={6}
          className="mt-2 block w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none"
          placeholder={
            audience === 'aggregator'
              ? 'Tell us about your aggregator and the chains you cover.'
              : audience === 'mm'
                ? 'Pairs you make markets in, typical size, hedging venue.'
                : 'How can we help?'
          }
        />
      </div>

      {error && <p className="text-sm text-red-400">error: {error}</p>}

      <button
        type="submit"
        className="rounded-md bg-violet-500 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-violet-400"
      >
        Send
      </button>
    </form>
  );
}
