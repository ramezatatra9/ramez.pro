import { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../data/studioStore';
import { prefersReducedMotion } from '../utils/performance';

interface CursorSpotlightProps {
  theme: ThemeMode;
}

/**
 * Interactive Cursor Spotlight + Magnetic Cursor Ring.
 * Moves ambient glass lighting smoothly across the viewport following the pointer.
 */
export function CursorSpotlight({ theme }: CursorSpotlightProps) {
  const spotRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse || prefersReducedMotion()) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { x: target.x, y: target.y };
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      setVisible(true);
      target.x = e.clientX;
      target.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      }
      const el = (e.target as HTMLElement | null)?.closest?.('[data-cursor]') as HTMLElement | null;
      setLabel(el ? el.getAttribute('data-cursor') || '' : null);
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      current.x += (target.x - current.x) * 0.16;
      current.y += (target.y - current.y) * 0.16;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      }
      if (spotRef.current) {
        spotRef.current.style.background =
          theme === 'dark'
            ? `radial-gradient(540px circle at ${current.x}px ${current.y}px, rgba(34, 211, 238, 0.085), rgba(139, 92, 246, 0.05) 38%, transparent 72%)`
            : `radial-gradient(520px circle at ${current.x}px ${current.y}px, rgba(59, 130, 246, 0.09), rgba(139, 92, 246, 0.05) 38%, transparent 72%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, [theme]);

  if (!visible) return null;
  const isExpanded = label !== null;

  return (
    <>
      {/* Global interactive ambient spotlight */}
      <div
        ref={spotRef}
        className="pointer-events-none fixed inset-0 z-[2] hidden md:block transition-opacity duration-300"
      />

      {/* Precision magnetic pointer */}
      <div className="pointer-events-none fixed inset-0 z-50 hidden md:block">
        <div
          ref={dotRef}
          className="fixed left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]"
        />
        <div
          ref={ringRef}
          className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,margin,background-color,border-color] duration-200 ${
            isExpanded
              ? '-ml-10 -mt-10 h-20 w-20 border-cyan-400/70 bg-cyan-400/15 backdrop-blur-xs'
              : theme === 'dark'
                ? '-ml-5 -mt-5 h-10 w-10 border-white/25 bg-transparent'
                : '-ml-5 -mt-5 h-10 w-10 border-slate-500/35 bg-transparent'
          }`}
        >
          {label && (
            <span className="font-mono-tech text-[10px] font-bold tracking-widest text-cyan-300 uppercase">
              {label}
            </span>
          )}
        </div>
      </div>
    </>
  );
}
