import { useEffect, useState } from 'react';
import type { ThemeMode } from '../data/studioStore';
import { prefersReducedMotion } from '../utils/performance';

interface EntranceScreenProps {
  theme: ThemeMode;
  onDone: () => void;
}

/**
 * Effortless, distraction-free cinematic brand reveal.
 * No modal box, no blocking buttons — gently unveils the live 3D studio.
 */
export function EntranceScreen({ theme, onDone }: EntranceScreenProps) {
  const [fading, setFading] = useState(false);
  const isDark = theme === 'dark';

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const holdMs = reduced ? 120 : 620;
    const fadeMs = reduced ? 150 : 480;

    const t1 = window.setTimeout(() => setFading(true), holdMs);
    const t2 = window.setTimeout(onDone, holdMs + fadeMs);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      onClick={() => {
        setFading(true);
        window.setTimeout(onDone, 220);
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center transition-all duration-500 ease-out ${
        fading ? 'pointer-events-none opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
      style={{
        background: isDark
          ? 'radial-gradient(circle at 50% 45%, rgba(37, 99, 235, 0.16), #040814 68%)'
          : 'radial-gradient(circle at 50% 45%, rgba(59, 130, 246, 0.12), #f3f6fc 70%)',
      }}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/35 bg-gradient-to-br from-cyan-400/15 via-blue-500/15 to-violet-500/20 shadow-[0_0_40px_rgba(34,211,238,0.22)]">
          <span className="font-display text-3xl font-extrabold bg-gradient-to-br from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
            R
          </span>
        </div>

        <div className="font-display text-sm font-bold tracking-[0.36em] uppercase bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
          RAMEZ PRO
        </div>

        <div className="h-[2px] w-24 overflow-hidden rounded-full bg-slate-500/20">
          <div className="h-full w-full origin-left bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
