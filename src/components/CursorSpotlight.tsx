import { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../data/studioStore';
import { prefersReducedMotion } from '../utils/performance';

interface CursorSpotlightProps {
  theme: ThemeMode;
}

/**
 * Harmonized Futuristic Cursor Lens & Ambient Glass Spotlight.
 * Shifts hues smoothly within the Blue / Violet / Cyan spectrum using backdrop-filter
 * instead of harsh raw inversion, keeping every element aligned with the studio palette.
 */
export function CursorSpotlight({ theme }: CursorSpotlightProps) {
  const spotRef = useRef<HTMLDivElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState(false);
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
      const targetEl = e.target as HTMLElement | null;
      const interactiveEl = targetEl?.closest?.('a, button, [data-cursor]') as HTMLElement | null;
      setExpanded(Boolean(interactiveEl));
      setLabel(interactiveEl?.getAttribute('data-cursor') || null);
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      current.x += (target.x - current.x) * 0.2;
      current.y += (target.y - current.y) * 0.2;

      if (lensRef.current) {
        lensRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      }
      if (spotRef.current) {
        spotRef.current.style.background =
          theme === 'dark'
            ? `radial-gradient(520px circle at ${current.x}px ${current.y}px, rgba(34, 211, 238, 0.085), rgba(139, 92, 246, 0.05) 38%, transparent 72%)`
            : `radial-gradient(500px circle at ${current.x}px ${current.y}px, rgba(59, 130, 246, 0.085), rgba(139, 92, 246, 0.05) 38%, transparent 72%)`;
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

  return (
    <>
      {/* Ambient cursor illumination */}
      <div ref={spotRef} className="pointer-events-none fixed inset-0 z-[2] hidden md:block" />

      {/* Palette-harmonized chromatic glass lens */}
      <div
        ref={lensRef}
        style={{
          backdropFilter: 'hue-rotate(48deg) saturate(145%) brightness(1.12)',
          WebkitBackdropFilter: 'hue-rotate(48deg) saturate(145%) brightness(1.12)',
          background:
            theme === 'dark'
              ? 'radial-gradient(circle, rgba(56, 189, 248, 0.1) 0%, rgba(139, 92, 246, 0.08) 70%, transparent 100%)'
              : 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, rgba(124, 58, 237, 0.08) 70%, transparent 100%)',
          boxShadow: expanded
            ? '0 0 28px rgba(34, 211, 238, 0.25), inset 0 0 14px rgba(139, 92, 246, 0.2)'
            : '0 0 16px rgba(59, 130, 246, 0.14)',
        }}
        className={`pointer-events-none fixed left-0 top-0 z-50 hidden items-center justify-center rounded-full border transition-[width,height,margin,border-color,box-shadow] duration-200 ease-out md:flex ${
          expanded
            ? '-ml-10 -mt-10 h-20 w-20 border-cyan-400/65'
            : '-ml-5 -mt-5 h-10 w-10 border-violet-400/45'
        }`}
      >
        {label && (
          <span
            className="font-mono-tech text-[9px] font-bold tracking-widest uppercase"
            style={{ color: theme === 'dark' ? '#a5f3fc' : '#1d4ed8' }}
          >
            {label}
          </span>
        )}
      </div>

      {/* Precision center dot */}
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-50 -ml-1 -mt-1 hidden h-2 w-2 rounded-full bg-gradient-to-r from-cyan-400 to-violet-400 shadow-[0_0_10px_#22d3ee] md:block"
      />
    </>
  );
}
