import type { LangCode } from '../data/studioStore';

interface ScrollProgressRailProps {
  progress: number;
  activeSection: string;
  lang: LangCode;
  onNavigate: (id: string) => void;
}

const SECTIONS = [
  { id: 'hero', label: '00' },
  { id: 'services', label: '01' },
  { id: 'projects', label: '02' },
  { id: 'workflow', label: '03' },
  { id: 'ai-workflow', label: '04' },
  { id: 'progress', label: '05' },
  { id: 'about', label: '06' },
  { id: 'contact', label: '07' },
];

export function ScrollProgressRail({
  progress,
  activeSection,
  lang,
  onNavigate,
}: ScrollProgressRailProps) {
  const isRtl = lang === 'ar';

  return (
    <aside
      className={`fixed top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex ${
        isRtl ? 'left-4' : 'right-4'
      }`}
    >
      <div className="font-mono-tech text-[10px]" style={{ color: 'var(--text-muted)' }}>
        {Math.round(progress * 100)}%
      </div>

      <div className="relative flex flex-col items-center gap-2.5 py-2">
        <div className="absolute bottom-2 top-2 w-[2px] rounded-full bg-slate-500/20">
          <div
            className="w-full rounded-full bg-gradient-to-b from-cyan-400 via-blue-500 to-violet-500 transition-all duration-150"
            style={{ height: `${Math.round(progress * 100)}%` }}
          />
        </div>

        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onNavigate(sec.id)}
              data-cursor={sec.label}
              aria-label={`Jump to ${sec.id}`}
              className="group relative z-10 flex cursor-pointer items-center"
            >
              <span
                className={`block h-2.5 w-2.5 rounded-full border transition-all duration-300 ${
                  isActive
                    ? 'scale-125 border-cyan-300 bg-cyan-400 shadow-[0_0_12px_#22d3ee]'
                    : 'border-slate-500/50 bg-slate-900/60 group-hover:border-cyan-400'
                }`}
              />
              <span
                className={`glass-surface-strong pointer-events-none absolute rounded-md px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider opacity-0 transition group-hover:opacity-100 ${
                  isRtl ? 'left-6' : 'right-6'
                }`}
                style={{ color: 'var(--text-primary)' }}
              >
                {sec.label}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
