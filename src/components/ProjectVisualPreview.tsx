import type { ProjectItem } from '../data/portfolio';

interface ProjectVisualPreviewProps {
  project: ProjectItem;
}

/**
 * Crisp interactive visual preview artwork inside each project card
 * that scales smoothly on card hover.
 */
export function ProjectVisualPreview({ project }: ProjectVisualPreviewProps) {
  const { id, accentColor, secondaryColor } = project;

  return (
    <div
      className="relative mb-5 h-44 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#050916]"
      style={{
        background: `radial-gradient(circle at 80% 20%, ${accentColor}28, transparent 60%), #050916`,
      }}
    >
      {/* Top fake browser chrome */}
      <div className="flex items-center justify-between border-b border-white/8 bg-white/[0.03] px-3.5 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-400/70" />
          <span className="h-2 w-2 rounded-full bg-amber-400/70" />
          <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
        </div>
        <span className="font-mono-tech text-[10px] text-slate-400">
          ramez.pro/{id}
        </span>
      </div>

      {/* Custom visual artwork per project */}
      <div className="flex h-[calc(100%-2rem)] w-full items-center justify-center p-4 transition-transform duration-500 ease-out group-hover:scale-105">
        {id.includes('nebula') && (
          <div className="flex h-full w-full items-end justify-between gap-2 px-2 pb-1">
            {[42, 68, 54, 88, 64, 96, 75, 92, 82, 98].map((h, i) => (
              <div
                key={i}
                className="w-full rounded-t-md transition-all duration-500 group-hover:brightness-125"
                style={{
                  height: `${h}%`,
                  background: `linear-gradient(180deg, ${accentColor}, ${secondaryColor}33)`,
                }}
              />
            ))}
          </div>
        )}

        {id.includes('synthetix') && (
          <div className="relative flex w-full items-center justify-around">
            <div
              className="h-10 w-10 rounded-xl border-2 bg-slate-900 shadow-lg"
              style={{ borderColor: accentColor }}
            />
            <div className="h-[2px] w-12 bg-gradient-to-r from-rose-400 to-purple-400" />
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 bg-slate-900 font-mono-tech text-xs font-bold text-white shadow-xl"
              style={{ borderColor: secondaryColor }}
            >
              AI
            </div>
            <div className="h-[2px] w-12 bg-gradient-to-r from-purple-400 to-cyan-400" />
            <div className="h-10 w-10 rounded-full border-2 border-cyan-400 bg-slate-900 shadow-lg" />
          </div>
        )}

        {id.includes('pulse') && (
          <div className="relative flex flex-col items-center gap-3">
            <div
              className="h-16 w-16 rotate-12 rounded-2xl border-2 transition-transform duration-500 group-hover:rotate-45"
              style={{
                borderColor: accentColor,
                background: `linear-gradient(135deg, ${accentColor}44, ${secondaryColor}22)`,
                boxShadow: `0 0 28px ${accentColor}44`,
              }}
            />
            <div className="flex gap-2">
              {['#f97316', '#22d3ee', '#a855f7', '#fbbf24'].map((c) => (
                <span
                  key={c}
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-white/30"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        )}

        {id.includes('vortex') && (
          <div className="w-full space-y-2 px-3">
            {[
              { w: '65%', c: accentColor },
              { w: '88%', c: '#a78bfa' },
              { w: '50%', c: '#38bdf8' },
              { w: '76%', c: '#64748b' },
            ].map((line, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="font-mono-tech text-[9px] text-slate-500">0{i + 1}</span>
                <div
                  className="h-2 rounded-full opacity-80"
                  style={{ width: line.w, backgroundColor: line.c }}
                />
              </div>
            ))}
          </div>
        )}

        {id.includes('aether') && (
          <div
            className="flex h-24 w-48 flex-col justify-between rounded-2xl border border-white/20 p-3.5 shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${accentColor}88, ${secondaryColor}44)`,
            }}
          >
            <div className="flex justify-between font-mono-tech text-[9px] text-emerald-100">
              <span>AETHER OS</span>
              <span>MULTI-FX</span>
            </div>
            <div className="font-mono-tech text-sm font-bold text-white">$ 1,482,940</div>
          </div>
        )}
      </div>
    </div>
  );
}
