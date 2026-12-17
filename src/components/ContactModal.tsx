import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, Mail, Send, X } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface ContactModalProps {
  onClose: () => void;
}

export function ContactModal({ onClose }: ContactModalProps) {
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.brand.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-orange-500/35 bg-[#0b1226] shadow-2xl"
      >
        <div className="relative border-b border-slate-800 bg-gradient-to-br from-orange-500/20 via-amber-500/10 to-slate-950 px-6 py-6 sm:px-8">
          <button
            onClick={onClose}
            aria-label="Close contact modal"
            className="cursor-pointer absolute right-5 top-5 rounded-xl border border-slate-700/80 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/40 bg-orange-500/15 px-3 py-1 text-xs font-bold text-orange-300">
            <Mail className="h-3.5 w-3.5" />
            LET&apos;S BUILD SOMETHING GREAT
          </div>
          <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            Get in Touch with {PORTFOLIO.brand.name}
          </h2>
          <p className="mt-1 text-sm text-slate-300">{PORTFOLIO.brand.availability}</p>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          {/* Direct Email Copy Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div>
              <div className="text-xs text-slate-400">Direct Email</div>
              <div className="font-mono-tech text-base font-bold text-orange-300">
                {PORTFOLIO.brand.email}
              </div>
            </div>
            <button
              onClick={handleCopyEmail}
              className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-orange-400"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy Email'}
            </button>
          </div>

          {/* Social Links */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PORTFOLIO.socials.map((soc) => (
              <a
                key={soc.id}
                href={soc.url}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl border border-slate-800 bg-slate-900/50 p-3.5 transition hover:border-slate-600 hover:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold" style={{ color: soc.color }}>
                    {soc.label}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-500 group-hover:text-white" />
                </div>
                <div className="mt-1.5 truncate font-mono-tech text-xs text-slate-300">
                  {soc.handle}
                </div>
              </a>
            ))}
          </div>

          {/* Message Form */}
          {sent ? (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <Check className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Message Ready!</h3>
              <p className="mt-1 text-sm text-slate-300">
                Thanks {name}! You can also launch your email app directly to send to{' '}
                <span className="text-orange-300">{PORTFOLIO.brand.email}</span>.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <a
                  href={`mailto:${PORTFOLIO.brand.email}?subject=${encodeURIComponent(
                    `Portfolio Inquiry from ${name}`,
                  )}&body=${encodeURIComponent(`${message}\n\nReply to: ${email}`)}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-slate-950"
                >
                  Open Mail App
                </a>
                <button
                  onClick={() => {
                    setSent(false);
                    setMessage('');
                  }}
                  className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Send Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Your Name
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Project / Opportunity Details
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell Ramez about your project, timeline, or role..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-orange-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:opacity-95"
              >
                <Send className="h-4 w-4" />
                Send Message to {PORTFOLIO.brand.email}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
