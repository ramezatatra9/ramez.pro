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
    <>
      {/* Desktop Vertical 7-Stage Rail */}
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

      {/* Mobile Compact Interactive Stage & R/RAMEZ Bar (below Navbar) */}
      <div className="pointer-events-none fixed inset-x-0 top-[4.85rem] z-20 flex justify-center px-4 lg:hidden">
        <div className="glass-surface-strong pointer-events-auto relative flex w-full max-w-md items-center justify-between gap-2 overflow-hidden rounded-full px-3.5 py-1.5">
          {/* Thin top scroll progress filament */}
          <div
            className="absolute inset-x-0 top-0 h-[2px] origin-left transition-all duration-150"
            style={{
              width: `${Math.round(progress * 100)}%`,
              background: `linear-gradient(90deg, ${palette.primary}, ${palette.secondary}, ${palette.tertiary})`,
            }}
          />

          {/* Active Stage Theme Badge */}
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full transition-colors duration-300"
              style={{
                backgroundColor: palette.primary,
                boxShadow: `0 0 8px ${palette.primary}`,
              }}
            />
            <span
              className={`truncate text-[10px] font-bold ${
                lang === 'ar' ? 'font-arabic' : 'font-mono-tech'
              }`}
              style={{ color: palette.primary }}
            >
              {lang === 'ar' ? palette.labelAr : palette.labelEn}
            </span>
          </div>

          {/* Interactive 7-Stage Mini Pills + Active R / RAMEZ Badge */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1">
              {STAGES.map((item) => {
                const isActive = stageIndex === item.stage;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-label={`Go to ${item.id}`}
                    className="flex h-5 cursor-pointer items-center justify-center px-0.5"
                  >
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        isActive ? 'h-2 w-4' : 'h-1.5 w-1.5 bg-slate-500/45'
                      }`}
                      style={
                        isActive
                          ? {
                              backgroundColor: palette.primary,
                              boxShadow: `0 0 8px ${palette.primary}`,
                            }
                          : undefined
                      }
                    />
                  </button>
                );
              })}
            </div>

            <span
              className="rounded-full border px-2 py-0.5 font-mono-tech text-[9px] font-extrabold tracking-wider"
              style={{
                borderColor: `${palette.primary}66`,
                backgroundColor: `${palette.primary}1a`,
                color: palette.primary,
              }}
            >
              {palette.nameForm}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
