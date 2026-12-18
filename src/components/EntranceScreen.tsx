import { useEffect, useState } from 'react';
import type { ThemeMode } from '../data/studioStore';
import { prefersReducedMotion } from '../utils/performance';

interface EntranceScreenProps {
  theme: ThemeMode;
  onDone: () => void;
}

const LETTERS = ['R', 'A', 'M', 'E', 'Z'];

/**
 * Effortless kinetic brand reveal animating R · A · M · E · Z into the 3D scene.
 */
export function EntranceScreen({ theme, onDone }: EntranceScreenProps) {
  const [fading, setFading] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const isDark = theme === 'dark';

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (reduced) {
      const t1 = window.setTimeout(() => setFading(true), 120);
      const t2 = window.setTimeout(onDone, 260);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const stepTimer = window.setInterval(() => {
      setActiveIdx((prev) => (prev < LETTERS.length - 1 ? prev + 1 : prev));
    }, 125);

    const t1 = window.setTimeout(() => setFading(true), 760);
    const t2 = window.setTimeout(onDone, 1220);

    return () => {
      window.clearInterval(stepTimer);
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
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {LETTERS.map((ch, idx) => {
            const lit = idx <= activeIdx;
            const current = idx === activeIdx;
            return (
              <span
                key={ch}
                className={`flex h-11 w-11 items-center justify-center rounded-xl border font-display text-lg font-extrabold transition-all duration-300 sm:h-13 sm:w-13 sm:text-xl ${
                  current
                    ? 'scale-110 border-cyan-400/70 bg-cyan-400/20 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.35)]'
                    : lit
                      ? 'border-blue-400/40 bg-blue-500/10 text-blue-200'
                      : 'border-slate-500/20 bg-slate-500/5 text-slate-500/50'
                }`}
              >
                {ch}
              </span>
            );
          })}
        </div>

        <div className="h-[2px] w-32 overflow-hidden rounded-full bg-slate-500/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-200"
            style={{ width: `${((activeIdx + 1) / LETTERS.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
