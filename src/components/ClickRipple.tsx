import { useEffect, useState } from 'react';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

/**
 * Subtle expanding energy ripple on pointer clicks anywhere on the page.
 */
export function ClickRipple({ onBurst }: { onBurst?: () => void }) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => {
    let nextId = 1;
    const onDown = (e: PointerEvent) => {
      const id = nextId++;
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      onBurst?.();
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    };

    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [onBurst]);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y }}
          className="absolute -ml-6 -mt-6 h-12 w-12 rounded-full border border-cyan-300/60 animate-[ping_650ms_cubic-bezier(0,0,0.2,1)_forwards]"
        />
      ))}
    </div>
  );
}
