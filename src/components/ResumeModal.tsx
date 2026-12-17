import { useEffect } from 'react';
import { Briefcase, Code2, ExternalLink, Mail, Printer, X } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040712]/80 p-4 backdrop-blur-xl"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 bg-[#090f22] p-6 shadow-2xl sm:p-8"
      >
        {/* Top Action Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <div>
            <div className="font-mono-tech text-xs font-semibold tracking-widest text-cyan-300 uppercase">
              Curriculum Vitae · {PORTFOLIO.brand.domain}
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              {PORTFOLIO.brand.name} — Creative Software &amp; 3D Engineer
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {PORTFOLIO.brand.location} · {PORTFOLIO.brand.email}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:opacity-90"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              aria-label="Close resume"
              className="cursor-pointer rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Summary */}
        <p className="text-sm leading-relaxed text-slate-300">{PORTFOLIO.about.bio}</p>

        {/* Core Skills */}
        <div className="mt-6">
          <h3 className="mb-3 flex items-center gap-2 font-mono-tech text-xs font-bold tracking-wider text-slate-400 uppercase">
            <Code2 className="h-3.5 w-3.5 text-cyan-400" />
            Core Capabilities
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {PORTFOLIO.about.skills.map((g) => (
              <div key={g.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="mb-2 text-xs font-bold" style={{ color: g.accent }}>
                  {g.title}
                </div>
                <ul className="space-y-1 text-xs text-slate-300">
                  {g.items.map((s) => (
                    <li key={s.name}>• {s.name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div className="mt-6">
          <h3 className="mb-3 flex items-center gap-2 font-mono-tech text-xs font-bold tracking-wider text-slate-400 uppercase">
            <Briefcase className="h-3.5 w-3.5 text-indigo-400" />
            Experience
          </h3>
          <div className="space-y-3">
            {PORTFOLIO.about.experience.map((e) => (
              <div
                key={e.period + e.company}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold text-white">
                    {e.role} <span className="text-cyan-300">@ {e.company}</span>
                  </div>
                  <span className="font-mono-tech text-xs text-slate-400">{e.period}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{e.summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Highlighted Projects */}
        <div className="mt-6">
          <h3 className="mb-3 font-mono-tech text-xs font-bold tracking-wider text-slate-400 uppercase">
            Selected Projects
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {PORTFOLIO.projects.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2.5"
              >
                <div>
                  <div className="text-xs font-bold text-white">{p.title}</div>
                  <div className="text-[11px] text-slate-400">{p.subtitle}</div>
                </div>
                <a
                  href={p.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-300 hover:text-cyan-200"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Contact */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-orange-400" />
            {PORTFOLIO.brand.email}
          </span>
          <span className="font-mono-tech">https://{PORTFOLIO.brand.domain}</span>
        </div>
      </div>
    </div>
  );
}
