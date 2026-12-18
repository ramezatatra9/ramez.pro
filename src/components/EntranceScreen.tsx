import { useEffect, useState } from 'react';
import type { LangCode, ThemeMode } from '../data/studioStore';
import { prefersReducedMotion } from '../utils/performance';

interface EntranceScreenProps {
  theme: ThemeMode;
  lang: LangCode;
  onDone: () => void;
}

/**
 * Refined, ultra-clean luxury reveal on site entry or refresh:
 * Breathing crystal frame, R -> RAMEZ PRO typographic expansion, and silky iris fade.
 */
export function EntranceScreen({ theme, lang, onDone }: EntranceScreenProps) {
  const [phase, setPhase] = useState<'enter' | 'expand' | 'exit'>('enter');
  const isDark = theme === 'dark';

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (reduced) {
      const t1 = window.setTimeout(() => setPhase('exit'), 140);
      const t2 = window.setTimeout(onDone, 280);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const tExpand = window.setTimeout(() => setPhase('expand'), 220);
    const tExit = window.setTimeout(() => setPhase('exit'), 980);
    const tDone = window.setTimeout(onDone, 1460);

    return () => {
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
        background: isDark
          ? 'radial-gradient(circle at 50% 45%, rgba(59, 130, 246, 0.22), rgba(4, 9, 26, 0.99) 68%)'
          : 'radial-gradient(circle at 50% 45%, rgba(59, 130, 246, 0.16), rgba(238, 244, 255, 0.99) 70%)',
      }}
    >
      {/* Subtle orbital light ring */}
      <div className="pointer-events-none absolute flex items-center justify-center">
        <div
          className={`h-56 w-56 rounded-full border transition-all duration-700 sm:h-72 sm:w-72 ${
            phase === 'expand' ? 'scale-110 opacity-45' : 'scale-90 opacity-15'
          }`}
          style={{
            borderColor: isDark ? 'rgba(34, 211, 238, 0.3)' : 'rgba(37, 99, 235, 0.25)',
            boxShadow: isDark
              ? '0 0 80px rgba(34, 211, 238, 0.16)'
              : '0 0 60px rgba(59, 130, 246, 0.12)',
          }}
        />
      </div>

      {/* Minimal Centerpiece */}
      <div className="relative z-10 flex flex-col items-center gap-5 px-6 text-center">
        <div
          className={`flex items-center gap-3 rounded-2xl border px-6 py-3 backdrop-blur-md transition-all duration-700 ${
            phase === 'enter' ? 'scale-95 opacity-80' : 'scale-100 opacity-100'
          }`}
          style={{
            borderColor: isDark ? 'rgba(56, 189, 248, 0.3)' : 'rgba(59, 130, 246, 0.25)',
            background: isDark ? 'rgba(10, 18, 42, 0.65)' : 'rgba(255, 255, 255, 0.78)',
            boxShadow: isDark
              ? '0 20px 50px -15px rgba(34, 211, 238, 0.28)'
              : '0 18px 40px -15px rgba(37, 99, 235, 0.18)',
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
          } ${phase === 'enter' ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-80'}`}
          style={{ color: isDark ? '#cbd5e1' : '#334155' }}
        >
          {lang === 'ar' ? 'استوديو الحلول الرقمية والذكاء الاصطناعي' : 'AI-POWERED DIGITAL STUDIO'}
        </div>

        {/* Silky sleek progress line */}
        <div className="h-[2px] w-36 overflow-hidden rounded-full bg-slate-500/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-700 ease-out"
            style={{ width: phase === 'enter' ? '28%' : '100%' }}
          />
        </div>
      </div>
    </div>
  );
}
