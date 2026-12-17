import { useEffect, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';

interface PreloaderProps {
  onDone: () => void;
}

export function Preloader({ onDone }: PreloaderProps) {
  const [percent, setPercent] = useState(0);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 950;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(100, Math.round(((now - start) / duration) * 100));
      setPercent(p);
      if (p < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setClosing(true);
          setTimeout(onDone, 550);
        }, 160);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040711] transition-all duration-700 ease-out ${
        closing ? 'opacity-0 -translate-y-6 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="font-mono-tech text-xs tracking-[0.35em] text-cyan-400/80 uppercase">
          {PORTFOLIO.brand.domain}
        </div>
        <div className="font-display text-5xl font-extrabold tracking-tight text-white sm:text-7xl">
          {String(percent).padStart(2, '0')}
          <span className="text-cyan-400">%</span>
        </div>
        <div className="h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-orange-400 transition-all duration-100"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
