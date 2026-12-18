import { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../data/studioStore';
import { prefersReducedMotion } from '../utils/performance';

interface CursorSpotlightProps {
  theme: ThemeMode;
}

/**
 * Interactive Color-Inverting Lens (mix-blend-mode: difference) + Ambient Glass Spotlight.
 * Inverts underlying colors wherever the mouse moves across the viewport.
 */
export function CursorSpotlight({ theme }: CursorSpotlightProps) {
  const spotRef = useRef<HTMLDivElement | null>(null);
  const invertLensRef = useRef<HTMLDivElement | null>(null);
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
      const cursorText = interactiveEl?.getAttribute('data-cursor') || null;
      setLabel(cursorText);
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      current.x += (target.x - current.x) * 0.22;
      current.y += (target.y - current.y) * 0.22;

      if (invertLensRef.current) {
        invertLensRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      }
      if (spotRef.current) {
        spotRef.current.style.background =
          theme === 'dark'
            ? `radial-gradient(500px circle at ${current.x}px ${current.y}px, rgba(34, 211, 238, 0.08), rgba(139, 92, 246, 0.045) 40%, transparent 72%)`
            : `radial-gradient(480px circle at ${current.x}px ${current.y}px, rgba(59, 130, 246, 0.085), rgba(139, 92, 246, 0.045) 40%, transparent 72%)`;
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
      {/* Subtle ambient glass illumination following pointer */}
      <div
        ref={spotRef}
        className="pointer-events-none fixed inset-0 z-[2] hidden md:block"
      />

      {/* Color-Inverting Difference Lens following mouse movement */}
      <div
        ref={invertLensRef}
        style={{ mixBlendMode: 'difference' }}
        className={`pointer-events-none fixed left-0 top-0 z-50 hidden items-center justify-center rounded-full bg-white transition-[width,height,margin] duration-200 ease-out md:flex ${
          expanded ? '-ml-11 -mt-11 h-22 w-22' : '-ml-6 -mt-6 h-12 w-12'
        }`}
      >
        {label && (
          <span className="font-mono-tech text-[9px] font-extrabold tracking-widest text-black uppercase">
            {label}
          </span>
        )}
      </div>

      {/* Crisp center pinpoint */}
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-50 -ml-1 -mt-1 hidden h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] md:block"
      />
    </>
  );
}
