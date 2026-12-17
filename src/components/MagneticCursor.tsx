import { useEffect, useRef, useState } from 'react';

/**
 * Custom smooth magnetic ring + dot cursor for desktop pointers.
 * Expands and shows contextual label when hovering `[data-cursor]` elements.
 */
export function MagneticCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: target.x, y: target.y };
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
      ring.x += (target.x - ring.x) * 0.16;
      ring.y += (target.y - ring.y) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove);
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!visible) return null;

  const isExpanded = label !== null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 hidden md:block">
      {/* Center pinpoint dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee]"
      />

      {/* Smooth trailing magnetic ring */}
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,margin,background-color,border-color] duration-200 ${
          isExpanded
            ? '-ml-10 -mt-10 h-20 w-20 border-cyan-300/70 bg-cyan-400/15 backdrop-blur-xs'
            : '-ml-5 -mt-5 h-10 w-10 border-white/25 bg-transparent'
        }`}
      >
        {label && (
          <span className="font-mono-tech text-[10px] font-bold tracking-widest text-cyan-200 uppercase">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
