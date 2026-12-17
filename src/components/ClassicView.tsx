import { ArrowUpRight, Gamepad2, Mail, User, X } from 'lucide-react';
import { PORTFOLIO, type ProjectItem } from '../data/portfolio';

interface ClassicViewProps {
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
}

/**
 * Clean, fast 2D classic portfolio view for visitors or recruiters who want
 * to inspect all projects, skills, and contact info without driving.
 */
export function ClassicView({
  onClose,
  onSelectProject,
  onOpenAbout,
  onOpenContact,
}: ClassicViewProps) {
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#070b18]/95 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-2xl font-bold text-white">
                {PORTFOLIO.brand.name}
                <span className="text-cyan-400">.pro</span>
              </span>
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                Available
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-400">{PORTFOLIO.brand.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={onOpenAbout}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-purple-400"
            >
              <User className="h-4 w-4 text-purple-400" />
              About &amp; Skills
            </button>
            <button
              onClick={onOpenContact}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-orange-400"
            >
              <Mail className="h-4 w-4 text-orange-400" />
              Contact
            </button>
            <button
              onClick={onClose}
              className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg"
            >
              <Gamepad2 className="h-4 w-4" />
              Back to 3D World
            </button>
            <button
              onClick={onClose}
              aria-label="Close classic view"
              className="cursor-pointer rounded-xl border border-slate-800 p-2 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="mt-8">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="text-xl font-bold text-white">Selected Works &amp; Platforms</h2>
            <span className="font-mono-tech text-xs text-slate-400">
              {PORTFOLIO.projects.length} CASE STUDIES
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PORTFOLIO.projects.map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectProject(p)}
                className="group cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/65 p-5 transition hover:-translate-y-1 hover:border-slate-600"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: `${p.accentColor}22`,
                      color: p.accentColor,
                    }}
                  >
                    {p.category}
                  </span>
                  <span className="font-mono-tech text-xs text-slate-500">{p.year}</span>
                </div>

                <h3 className="mt-3 flex items-center justify-between text-lg font-bold text-white group-hover:text-cyan-300">
                  {p.title}
                  <ArrowUpRight className="h-4 w-4 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-400">{p.subtitle}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-300">
                  {p.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.techStack.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="rounded-lg bg-slate-800/90 px-2 py-1 font-mono-tech text-[11px] text-slate-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
