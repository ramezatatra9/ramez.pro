import type { LangCode } from '../data/studioStore';
import type { ScrollPalette } from '../data/themeStages';

interface ScrollProgressRailProps {
  progress: number;
  stageIndex: number;
  palette: ScrollPalette;
  lang: LangCode;
  onNavigate: (id: string) => void;
}

const STAGES = [
  { id: 'hero', token: 'R', stage: 0 },
  { id: 'services', token: 'RAMEZ', stage: 1 },
  { id: 'projects', token: 'R', stage: 2 },
  { id: 'workflow', token: 'RAMEZ', stage: 3 },
  { id: 'ai-workflow', token: 'R', stage: 4 },
  { id: 'about', token: 'RAMEZ', stage: 5 },
  { id: 'contact', token: 'R', stage: 6 },
];

export function ScrollProgressRail({
  progress,
  stageIndex,
  palette,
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
      <div className="font-mono-tech text-[10px] font-bold" style={{ color: palette.primary }}>
        {Math.round(progress * 100)}%
      </div>

      <div className="relative flex flex-col items-center gap-3 py-2">
        <div className="absolute bottom-2 top-2 w-[2px] rounded-full bg-slate-500/20">
          <div
            className="w-full rounded-full transition-all duration-300"
            style={{
              height: `${Math.round(progress * 100)}%`,
              background: `linear-gradient(180deg, ${palette.primary}, ${palette.secondary}, ${palette.tertiary})`,
            }}
          />
        </div>

        {STAGES.map((item) => {
          const isActive = stageIndex === item.stage;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              data-cursor={item.token}
              aria-label={`Jump to ${item.id}`}
              className="group relative z-10 flex cursor-pointer items-center justify-center"
            >
              <span
                className={`block h-3 w-3 rounded-full border transition-all duration-300 ${
                  isActive
                    ? 'scale-125'
                    : 'border-slate-500/45 bg-slate-950/60 group-hover:border-white'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: palette.primary,
                        borderColor: palette.primary,
                        boxShadow: `0 0 14px ${palette.primary}`,
                      }
                    : undefined
                }
              />
              <span
                className={`glass-surface-strong pointer-events-none absolute whitespace-nowrap rounded-lg px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider transition ${
                  isActive ? 'opacity-95' : 'opacity-0 group-hover:opacity-100'
                } ${isRtl ? 'left-6' : 'right-6'}`}
                style={{ color: isActive ? palette.primary : 'var(--text-primary)' }}
              >
                0{item.stage + 1} · {item.token}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
