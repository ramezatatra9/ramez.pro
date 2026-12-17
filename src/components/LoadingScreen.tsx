import { useEffect, useState } from 'react';
import { Gamepad2, LayoutGrid, Sparkles } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface LoadingScreenProps {
  onEnterWorld: () => void;
  onOpenClassic: () => void;
}

export function LoadingScreen({ onEnterWorld, onOpenClassic }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 900;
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

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070b18]/92 backdrop-blur-xl px-6">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl" />
      </div>

      <div className="relative z-10 flex max-w-xl flex-col items-center text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-cyan-300 uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          Interactive 3D Portfolio World
        </div>

        <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl">
          {PORTFOLIO.brand.name}
          <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-orange-400 bg-clip-text text-transparent">
            .pro
          </span>
        </h1>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
          {PORTFOLIO.brand.tagline}
        </p>
        <p className="font-arabic mt-1.5 text-xs text-cyan-200/80 sm:text-sm" dir="rtl">
          {PORTFOLIO.brand.taglineAr}
        </p>

        {/* Progress Bar */}
        <div className="mt-8 w-full max-w-xs">
          <div className="mb-2 flex justify-between font-mono-tech text-xs text-slate-400">
            <span>INITIALIZING PHYSICS &amp; WORLD</span>
            <span className="text-cyan-300">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-orange-400 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Actions */}
        <div
          className={`mt-8 flex flex-col items-center gap-3 sm:flex-row transition-all duration-500 ${
            ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
          }`}
        >
          <button
            onClick={onEnterWorld}
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:scale-105 hover:shadow-cyan-400/40 active:scale-95"
          >
            <Gamepad2 className="h-5 w-5 transition-transform group-hover:-rotate-12" />
            START DRIVING
          </button>

          <button
            onClick={onOpenClassic}
            className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/80 px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
          >
            <LayoutGrid className="h-4 w-4 text-cyan-400" />
            Quick Classic View
          </button>
        </div>

        {/* Mini Key Hints */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
          <span className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 font-mono-tech">
            WASD / Arrows
          </span>
          <span>Drive</span>
          <span className="text-slate-700">•</span>
          <span className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 font-mono-tech">
            Shift
          </span>
          <span>Turbo</span>
          <span className="text-slate-700">•</span>
          <span className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 font-mono-tech">
            Space
          </span>
          <span>Brake</span>
          <span className="text-slate-700">•</span>
          <span className="rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 font-mono-tech">
            R
          </span>
          <span>Flip Car</span>
        </div>
      </div>
    </div>
  );
}
