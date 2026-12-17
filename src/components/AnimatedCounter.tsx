import { useEffect, useState } from 'react';

interface AnimatedCounterProps {
  value: string;
  active: boolean;
}

/**
 * Animates numeric values like "28+", "6+", "99.9%", "99" smoothly when visible.
 */
export function AnimatedCounter({ value, active }: AnimatedCounterProps) {
  const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = match ? parseFloat(match[1]) : 0;
  const suffix = match ? match[2] : '';
  const hasDecimal = match ? match[1].includes('.') : false;

  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active || !match) return;
    let raf = 0;
    const start = performance.now();
    const duration = 1100;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(target * eased);
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target, match]);

  if (!match) return <>{value}</>;

  return (
    <>
      {hasDecimal ? display.toFixed(1) : Math.round(display)}
      {suffix}
    </>
  );
}
