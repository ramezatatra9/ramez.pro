import { ArrowUp, Music2 } from 'lucide-react';

interface WaveVisualizerProps {
  soundEnabled: boolean;
  scrollVelocity: number;
  scrollProgress: number;
  onToggleSound: () => void;
  onBackToTop: () => void;
}

const BAR_PHASES = [0.4, 0.85, 0.6, 1.0, 0.55, 0.78, 0.45];

export function WaveVisualizer({
  soundEnabled,
  scrollVelocity,
  scrollProgress,
  onToggleSound,
  onBackToTop,
}: WaveVisualizerProps) {
  const boost = Math.min(1, Math.abs(scrollVelocity) / 28);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex items-center justify-between px-4 sm:px-6">
      {/* Bottom-left Audio & Motion Visualizer Pill */}
      <button
        onClick={onToggleSound}
        data-cursor={soundEnabled ? 'Mute' : 'Music'}
        title={soundEnabled ? 'Pause Ambient Music' : 'Play Soothing Ambient Music'}
        className="pointer-events-auto flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-[#080d1e]/75 px-3.5 py-2 backdrop-blur-xl shadow-xl transition hover:border-cyan-400/40"
      >
        <Music2
          className={`h-3.5 w-3.5 transition-colors ${
            soundEnabled ? 'text-cyan-300' : 'text-slate-400'
          }`}
        />

        <div className="flex h-4 items-end gap-[3px]">
          {BAR_PHASES.map((base, idx) => {
            const activeHeight = soundEnabled
              ? Math.round((0.35 + base * 0.45 + boost * 0.35) * 16)
              : Math.round((0.2 + boost * base * 0.7) * 14);
            return (
              <span
                key={idx}
                className={`w-[2.5px] rounded-full transition-all duration-150 ${
                  soundEnabled ? 'bg-cyan-400 animate-pulse' : 'bg-slate-500/70'
                }`}
                style={{
                  height: `${Math.max(3, Math.min(16, activeHeight))}px`,
                  animationDelay: `${idx * 110}ms`,
                }}
              />
            );
          })}
        </div>

        <span className="hidden font-mono-tech text-[10px] tracking-wider text-slate-300 sm:inline">
          {soundEnabled ? 'AMBIENT ON' : 'PLAY AMBIENT'}
        </span>
      </button>

      {/* Bottom-right Smooth Back-to-Top Pill (appears after scrolling Hero) */}
      <button
        onClick={onBackToTop}
        data-cursor="Top"
        aria-label="Back to top"
        className={`pointer-events-auto flex cursor-pointer items-center gap-1.5 rounded-2xl border border-white/10 bg-[#080d1e]/75 px-3.5 py-2 font-mono-tech text-[11px] text-slate-200 backdrop-blur-xl shadow-xl transition-all duration-300 hover:border-cyan-400/50 hover:text-cyan-200 ${
          scrollProgress > 0.12
            ? 'opacity-100 translate-y-0'
            : 'pointer-events-none opacity-0 translate-y-4'
        }`}
      >
        <ArrowUp className="h-3.5 w-3.5 text-cyan-400" />
        <span className="hidden sm:inline">TOP</span>
      </button>
    </div>
  );
}
