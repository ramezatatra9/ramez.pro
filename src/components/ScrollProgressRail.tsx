import type { LangCode } from '../data/studioStore';
import type { ScrollPalette } from '../data/themeStages';

interface ScrollProgressRailProps {
  progress: number;
  activeSection: string;
  stageIndex: number;
  palette: ScrollPalette;
  lang: LangCode;
  onNavigate: (id: string) => void;
}

const STAGES = [
  { id: 'hero', letter: 'R', stage: 0 },
  { id: 'services', letter: 'A', stage: 1 },
  { id: 'workflow', letter: 'M', stage: 2 },
  { id: 'about', letter: 'E', stage: 3 },
  { id: 'contact', letter: 'Z', stage: 4 },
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
      <div className="font-mono-tech text-[10px]" style={{ color: palette.primary }}>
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
              data-cursor={item.letter}
              aria-label={`Jump to ${item.id}`}
              className="group relative z-10 flex cursor-pointer items-center justify-center"
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full border font-display text-[10px] font-bold transition-all duration-300 ${
                  isActive ? 'scale-115 text-slate-950' : 'border-slate-500/40 bg-slate-950/60 text-slate-400 group-hover:text-white'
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
              >
                {item.letter}
              </span>
              <span
                className={`glass-surface-strong pointer-events-none absolute whitespace-nowrap rounded-md px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider opacity-0 transition group-hover:opacity-100 ${
                  isRtl ? 'left-8' : 'right-8'
                }`}
                style={{ color: 'var(--text-primary)' }}
              >
                {item.id}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
