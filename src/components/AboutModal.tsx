import { useEffect } from 'react';
import { Briefcase, Code2, Sparkles, X } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface AboutModalProps {
  onClose: () => void;
  onOpenContact: () => void;
}

export function AboutModal({ onClose, onOpenContact }: AboutModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-purple-500/35 bg-[#0b1226] shadow-2xl"
      >
        {/* Header */}
        <div className="relative border-b border-slate-800 bg-gradient-to-br from-purple-500/20 via-indigo-500/10 to-slate-950 px-6 py-6 sm:px-8">
          <button
            onClick={onClose}
            aria-label="Close about modal"
            className="cursor-pointer absolute right-5 top-5 rounded-xl border border-slate-700/80 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/40 bg-purple-500/15 px-3 py-1 text-xs font-bold text-purple-300">
            <Sparkles className="h-3.5 w-3.5" />
            ABOUT {PORTFOLIO.brand.name.toUpperCase()} · {PORTFOLIO.brand.domain}
          </div>
          <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            {PORTFOLIO.about.headline}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{PORTFOLIO.brand.location}</p>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PORTFOLIO.about.stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center"
              >
                <div className="font-mono-tech text-2xl font-bold text-purple-300">{s.value}</div>
                <div className="mt-1 text-xs text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Bio EN + AR */}
          <div className="grid gap-4 md:grid-cols-2">
            <p className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 text-sm leading-relaxed text-slate-200">
              {PORTFOLIO.about.bio}
            </p>
            <p
              dir="rtl"
              className="font-arabic rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 text-sm leading-relaxed text-slate-200"
            >
              {PORTFOLIO.about.bioAr}
            </p>
          </div>

          {/* Skills Grid */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-300">
              <Code2 className="h-4 w-4 text-cyan-400" />
              Technical Stack &amp; Capabilities
            </h3>
            <div className="grid gap-4 md:grid-cols-3">
              {PORTFOLIO.about.skills.map((group) => (
                <div
                  key={group.title}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4"
                >
                  <div
                    className="mb-3 text-sm font-bold"
                    style={{ color: group.accent }}
                  >
                    {group.title}
                  </div>
                  <div className="space-y-3">
                    {group.items.map((skill) => (
                      <div key={skill.name}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="text-slate-200">{skill.name}</span>
                          <span className="font-mono-tech text-slate-400">{skill.level}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${skill.level}%`,
                              backgroundColor: group.accent,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Experience Timeline */}
          <div>
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-300">
              <Briefcase className="h-4 w-4 text-orange-400" />
              Experience Timeline
            </h3>
            <div className="space-y-3">
              {PORTFOLIO.about.experience.map((exp) => (
                <div
                  key={exp.period + exp.company}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/50 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-sm font-bold text-white">
                      {exp.role}{' '}
                      <span className="text-cyan-400">@ {exp.company}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{exp.summary}</p>
                  </div>
                  <span className="shrink-0 self-start rounded-lg bg-slate-800 px-2.5 py-1 font-mono-tech text-xs text-slate-300 sm:self-center">
                    {exp.period}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-800 pt-4">
            <button
              onClick={onOpenContact}
              className="cursor-pointer rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:opacity-90"
            >
              Work With Ramez →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
