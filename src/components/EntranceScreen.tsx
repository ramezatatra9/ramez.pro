import { useEffect, useState } from 'react';
import type { LangCode } from '../data/studioStore';
import { prefersReducedMotion } from '../utils/performance';

interface EntranceScreenProps {
  lang: LangCode;
  onDone: () => void;
}

/**
 * Refined, ultra-clean luxury reveal on site entry or refresh (3.5 seconds):
 * Breathing crystal frame, R -> RAMEZ PRO typographic expansion, smooth progress bar,
 * and silky iris fade (tap anywhere to skip immediately).
 */
export function EntranceScreen({ lang, onDone }: EntranceScreenProps) {
  const [phase, setPhase] = useState<'enter' | 'expand' | 'exit'>('enter');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (reduced) {
      setProgress(100);
      const t1 = window.setTimeout(() => setPhase('exit'), 140);
      const t2 = window.setTimeout(onDone, 280);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const totalHoldMs = 3050;
    const fadeOutMs = 450; // total = 3500ms (3.5s)
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(100, Math.round(((now - start) / totalHoldMs) * 100));
      setProgress(p);
      if (p < 100) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);

    const tExpand = window.setTimeout(() => setPhase('expand'), 350);
    const tExit = window.setTimeout(() => setPhase('exit'), totalHoldMs);
    const tDone = window.setTimeout(onDone, totalHoldMs + fadeOutMs);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(tExpand);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [onDone]);

  const handleSkip = () => {
    setPhase('exit');
    window.setTimeout(onDone, 220);
  };

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-hidden transition-all duration-500 ease-out ${
        phase === 'exit'
          ? 'pointer-events-none scale-105 opacity-0 blur-sm'
          : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(59, 130, 246, 0.24), rgba(4, 9, 26, 0.99) 68%)',
      }}
    >
      {/* Subtle orbital light ring */}
      <div className="pointer-events-none absolute flex items-center justify-center">
        <div
          className={`h-60 w-60 rounded-full border transition-all duration-1000 sm:h-76 sm:w-76 ${
            phase === 'expand' ? 'scale-110 opacity-50' : 'scale-90 opacity-15'
          }`}
          style={{
            borderColor: 'rgba(34, 211, 238, 0.32)',
            boxShadow: '0 0 90px rgba(34, 211, 238, 0.18)',
          }}
        />
      </div>

      {/* Minimal Centerpiece */}
      <div className="relative z-10 flex flex-col items-center gap-5 px-6 text-center">
        <div
          className={`flex items-center gap-3 rounded-2xl border px-7 py-3.5 backdrop-blur-md transition-all duration-700 ${
            phase === 'enter' ? 'scale-95 opacity-80' : 'scale-100 opacity-100'
          }`}
          style={{
            borderColor: 'rgba(56, 189, 248, 0.32)',
            background: 'rgba(10, 18, 42, 0.68)',
            boxShadow: '0 22px 55px -15px rgba(34, 211, 238, 0.28)',
          }}
        >
          <span className="font-display text-2xl font-extrabold tracking-[0.22em] bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 bg-clip-text text-transparent sm:text-3xl">
            RAMEZ
          </span>
          <span
            className={`overflow-hidden font-mono-tech text-xs font-bold tracking-[0.25em] text-cyan-400 transition-all duration-700 ${
              phase === 'expand' || phase === 'exit'
                ? 'max-w-[80px] opacity-100'
                : 'max-w-0 opacity-0'
            }`}
          >
            PRO
          </span>
        </div>

        <div
          className={`text-xs tracking-[0.22em] transition-all duration-700 ${
            lang === 'ar' ? 'font-arabic' : 'font-mono-tech uppercase'
          } ${phase === 'enter' ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-85'}`}
          style={{ color: '#cbd5e1' }}
        >
          {lang === 'ar' ? 'استوديو الحلول الرقمية والذكاء الاصطناعي' : 'AI-POWERED DIGITAL STUDIO'}
        </div>

        {/* Silky sleek progress line */}
        <div className="w-44 space-y-1.5">
          <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-slate-500/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-[width] duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between font-mono-tech text-[10px] text-slate-400">
            <span>{lang === 'ar' ? 'انقر للتخطي' : 'TAP TO SKIP'}</span>
            <span className="text-cyan-400">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
