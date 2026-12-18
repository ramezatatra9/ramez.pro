import { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '../data/studioStore';
import type { ScrollPalette } from '../data/themeStages';
import { prefersReducedMotion } from '../utils/performance';

interface CursorSpotlightProps {
  theme: ThemeMode;
  palette: ScrollPalette;
}

/**
 * Harmonized Futuristic Cursor Lens & Ambient Glass Spotlight.
 * Dynamically adapts its ambient glow and chromatic border to the active scroll theme world.
 */
export function CursorSpotlight({ theme, palette }: CursorSpotlightProps) {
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
        spotRef.current.style.background = `radial-gradient(520px circle at ${current.x}px ${current.y}px, ${palette.glow1}, ${palette.glow2} 42%, transparent 74%)`;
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
  }, [palette]);

  if (!visible) return null;

  return (
    <>
      <div ref={spotRef} className="pointer-events-none fixed inset-0 z-[2] hidden md:block" />

      <div
        ref={lensRef}
        style={{
          backdropFilter: 'hue-rotate(36deg) saturate(140%) brightness(1.1)',
          WebkitBackdropFilter: 'hue-rotate(36deg) saturate(140%) brightness(1.1)',
          background: `radial-gradient(circle, ${palette.glow3} 0%, ${palette.glow2} 70%, transparent 100%)`,
          borderColor: expanded ? palette.primary : palette.tertiary,
          boxShadow: expanded
            ? `0 0 28px ${palette.glow1}, inset 0 0 14px ${palette.glow2}`
            : `0 0 16px ${palette.glow2}`,
        }}
        className={`pointer-events-none fixed left-0 top-0 z-50 hidden items-center justify-center rounded-full border transition-[width,height,margin,border-color,box-shadow] duration-200 ease-out md:flex ${
          expanded ? '-ml-10 -mt-10 h-20 w-20' : '-ml-5 -mt-5 h-10 w-10'
        }`}
      >
        {label && (
          <span
            className="font-mono-tech text-[9px] font-bold tracking-widest uppercase"
            style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}
          >
            {label}
          </span>
        )}
      </div>

      <div
        ref={dotRef}
        style={{
          backgroundColor: palette.primary,
          boxShadow: `0 0 10px ${palette.primary}`,
        }}
        className="pointer-events-none fixed left-0 top-0 z-50 -ml-1 -mt-1 hidden h-2 w-2 rounded-full md:block"
      />
    </>
  );
}
