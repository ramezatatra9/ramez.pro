interface ScrollProgressRailProps {
  progress: number;
  activeSection: string;
  onNavigate: (id: string) => void;
}

const SECTIONS = [
  { id: 'hero', label: '00' },
  { id: 'about', label: '01' },
  { id: 'projects', label: '02' },
  { id: 'experience', label: '03' },
  { id: 'contact', label: '04' },
];

export function ScrollProgressRail({
  progress,
  activeSection,
  onNavigate,
}: ScrollProgressRailProps) {
  return (
    <aside className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex">
      <div className="font-mono-tech text-[10px] text-slate-400">
        {Math.round(progress * 100)}%
      </div>

      <div className="relative flex flex-col items-center gap-3 py-2">
        {/* Track line */}
        <div className="absolute bottom-2 top-2 w-[2px] rounded-full bg-white/10">
          <div
            className="w-full rounded-full bg-gradient-to-b from-cyan-400 via-indigo-400 to-orange-400 transition-all duration-150"
            style={{ height: `${Math.round(progress * 100)}%` }}
          />
        </div>

        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => onNavigate(sec.id)}
              data-cursor={sec.id}
              className="group relative z-10 flex cursor-pointer items-center"
            >
              <span
                className={`block h-2.5 w-2.5 rounded-full border transition-all duration-300 ${
                  isActive
                    ? 'scale-125 border-cyan-300 bg-cyan-400 shadow-[0_0_12px_#22d3ee]'
                    : 'border-slate-600 bg-[#050814] group-hover:border-white'
                }`}
              />
              <span className="pointer-events-none absolute right-6 rounded-md bg-slate-900/90 px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-slate-200 opacity-0 transition group-hover:opacity-100">
                {sec.id}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
