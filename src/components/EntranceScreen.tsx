import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { LangCode, ThemeMode } from '../data/studioStore';
import { getCopy } from '../i18n/translations';

interface EntranceScreenProps {
  lang: LangCode;
  theme: ThemeMode;
  onEnter: (withAudio: boolean) => void;
}

export function EntranceScreen({ lang, theme, onEnter }: EntranceScreenProps) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const t = getCopy(lang);
  const isDark = theme === 'dark';

  useEffect(() => {
    const start = performance.now();
    const duration = 700;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(p);
      if (p < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setReady(true);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleLaunch = (withAudio: boolean) => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onEnter(withAudio);
    }, 520);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-5 transition-all duration-700 ease-out ${
        exiting ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100 scale-100'
      }`}
      style={{
        background: isDark
          ? 'radial-gradient(circle at 50% 35%, rgba(37, 99, 235, 0.22), rgba(4, 8, 20, 0.98) 68%)'
          : 'radial-gradient(circle at 50% 35%, rgba(59, 130, 246, 0.14), rgba(243, 246, 252, 0.98) 70%)',
        backdropFilter: 'blur(24px)',
      }}
    >
      {/* Ambient orbital rings */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="h-[26rem] w-[26rem] rounded-full border border-cyan-400/15 animate-orbit-slow sm:h-[36rem] sm:w-[36rem]" />
        <div className="absolute h-[19rem] w-[19rem] rounded-full border border-violet-400/20 animate-orbit-reverse sm:h-[27rem] sm:w-[27rem]" />
      </div>

      <div className="glass-surface-strong relative z-10 w-full max-w-xl rounded-[2rem] p-7 text-center sm:p-10">
        {/* Glass & Chrome R Emblem */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/35 bg-gradient-to-br from-cyan-400/20 via-blue-500/20 to-violet-500/25 shadow-[0_0_45px_rgba(34,211,238,0.28)]">
          <span className="font-display text-4xl font-extrabold bg-gradient-to-br from-white via-cyan-200 to-violet-300 bg-clip-text text-transparent drop-shadow">
            R
          </span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3.5 py-1 font-mono-tech text-[11px] font-semibold tracking-[0.22em] text-cyan-400 uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          {t.entrance.eyebrow}
        </div>

        <h1
          className={`mt-5 font-display text-2xl font-bold sm:text-4xl ${
            lang === 'ar' ? 'font-arabic' : ''
          }`}
          style={{ color: 'var(--text-heading)' }}
        >
          {t.entrance.title}
        </h1>

        <p
          className={`mx-auto mt-3 max-w-md text-sm leading-relaxed ${
            lang === 'ar' ? 'font-arabic' : ''
          }`}
          style={{ color: 'var(--text-secondary)' }}
        >
          {t.entrance.subtitle}
        </p>

        {/* Initialization Progress Bar */}
        <div className="mx-auto mt-6 max-w-xs">
          <div className="mb-2 flex items-center justify-between font-mono-tech text-[11px]" style={{ color: 'var(--text-muted)' }}>
            <span>{t.entrance.loading}</span>
            <span className="text-cyan-400">{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-500/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div
          className={`mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row transition-all duration-500 ${
            ready ? 'opacity-100 translate-y-0' : 'opacity-60 translate-y-1'
          }`}
        >
          <button
            type="button"
            onClick={() => handleLaunch(true)}
            className="group inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_35px_rgba(34,211,238,0.35)] transition hover:scale-[1.03] hover:shadow-[0_0_50px_rgba(59,130,246,0.5)] active:scale-95 sm:w-auto"
          >
            <Volume2 className="h-4 w-4" />
            <span>{t.entrance.enterWithAudio}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
          </button>

          <button
            type="button"
            onClick={() => handleLaunch(false)}
            className="glass-surface inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-xs font-semibold transition hover:border-cyan-400/50 sm:w-auto"
            style={{ color: 'var(--text-secondary)' }}
          >
            <VolumeX className="h-3.5 w-3.5" />
            <span>{t.entrance.enterSilent}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
