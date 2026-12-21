'use client';

import { useState } from 'react';
import { Check, ArrowRight, Loader2 } from 'lucide-react';

export function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          source: 'footer_newsletter',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to subscribe.');
      }

      setSubmitted(true);
      setEmail('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-3 bg-transparent border border-warm-white/25 rounded-none flex items-center gap-2 text-xs text-[var(--noveq-ivory)]">
        <Check className="w-3.5 h-3.5 text-[var(--noveq-brass)] shrink-0" />
        <span>You&apos;re on the list. Check your inbox for a confirmation from NOVEQ.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex border border-warm-white/25 focus-within:border-[var(--noveq-ivory)] transition-colors rounded-none">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          aria-label="Email for release updates"
          className="flex-1 min-w-0 px-3.5 py-2.5 bg-transparent text-[var(--noveq-ivory)] placeholder:text-muted-taupe-on-dark/80 text-xs focus:outline-none rounded-none min-h-[42px]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2.5 bg-[var(--noveq-ivory)] text-ink-black hover:bg-[var(--noveq-sand)] text-[11px] uppercase tracking-wider font-medium rounded-none transition-colors duration-[180ms] shrink-0 min-h-[42px] min-w-[44px] flex items-center justify-center disabled:opacity-50 cursor-pointer focus-dark"
          aria-label="Submit email"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </div>
      {error && <p className="text-[11px] text-[var(--noveq-brass)]">{error}</p>}
    </form>
  );
}
