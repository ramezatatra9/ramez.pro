import { useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, Mail, Send } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';
import { TiltCard } from './TiltCard';

interface ContactSectionProps {
  lang: 'en' | 'ar';
}

export function ContactSection({ lang }: ContactSectionProps) {
  const { ref, visible } = useReveal(0.12);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.brand.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
  };

  return (
    <section id="contact" className="relative py-24 pb-16 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Callout */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="font-mono-tech text-xs font-semibold tracking-[0.25em] text-orange-300 uppercase">
                04 / CONTACT PORTAL
              </div>
              <h2
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className={`mt-3 font-display text-3xl font-extrabold leading-tight text-white sm:text-5xl ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
              >
                {lang === 'ar'
                  ? 'لنصنع معاً شيئاً استثنائياً.'
                  : "Let's build something unforgettable."}
              </h2>
              <p
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className={`mt-4 text-sm leading-relaxed text-slate-300 sm:text-base ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
              >
                {lang === 'ar'
                  ? 'سواء كنت تبحث عن مهندس لبناء منصة متكاملة، تجربة تفاعلية، أو منتج ذكاء اصطناعي — يسعدني سماع فكرتك.'
                  : 'Have an ambitious product, interactive launch, or senior engineering role in mind? Reach out directly or drop a message.'}
              </p>

              {/* Direct Copy Email Pill */}
              <div className="mt-7 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0b1124]/80 p-4 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/20 text-orange-300">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Direct Email</div>
                    <div className="font-mono-tech text-sm font-bold text-white">
                      {PORTFOLIO.brand.email}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleCopy}
                  data-cursor="Copy"
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:border-orange-400/60"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            {/* Social Cards */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              {PORTFOLIO.socials.map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Open"
                  className="group rounded-2xl border border-white/10 bg-[#0b1124]/70 p-4 backdrop-blur-md transition hover:border-white/25 hover:bg-white/5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold" style={{ color: soc.color }}>
                      {soc.label}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-500 transition group-hover:text-white" />
                  </div>
                  <div className="mt-1.5 truncate font-mono-tech text-xs text-slate-300">
                    {soc.handle}
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Right Interactive Form */}
          <div className="lg:col-span-7">
            <TiltCard accentColor="#f97316" className="p-6 sm:p-8">
              {sent ? (
                <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                    <Check className="h-7 w-7" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Message Ready!</h3>
                  <p className="mt-2 max-w-md text-sm text-slate-300">
                    Thanks {name}! Click below to send directly via your email client to{' '}
                    <span className="text-orange-300">{PORTFOLIO.brand.email}</span>.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a
                      href={`mailto:${PORTFOLIO.brand.email}?subject=${encodeURIComponent(
                        `ramez.pro Inquiry from ${name}`,
                      )}&body=${encodeURIComponent(`${message}\n\nFrom: ${email}`)}`}
                      className="rounded-xl bg-gradient-to-r from-orange-400 to-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950"
                    >
                      Open Mail App
                    </a>
                    <button
                      onClick={() => {
                        setSent(false);
                        setMessage('');
                      }}
                      className="cursor-pointer rounded-xl border border-white/15 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
                    >
                      Write Another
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
                        className="w-full rounded-xl border border-white/10 bg-[#050814]/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-orange-400 focus:outline-none"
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
                        className="w-full rounded-xl border border-white/10 bg-[#050814]/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-orange-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                      Project Brief or Message
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell Ramez about your vision, timeline, or opportunity..."
                      className="w-full rounded-xl border border-white/10 bg-[#050814]/80 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-orange-400 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    data-cursor="Send"
                    className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-400 via-amber-400 to-rose-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-orange-500/20 transition hover:opacity-95"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>
                </form>
              )}
            </TiltCard>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500">
          <div className="font-mono-tech">
            © {new Date().getFullYear()} {PORTFOLIO.brand.domain} — Crafted with Three.js, GLSL &amp; Motion
          </div>
          <div className="font-mono-tech text-slate-400">{PORTFOLIO.brand.location}</div>
        </footer>
      </div>
    </section>
  );
}
