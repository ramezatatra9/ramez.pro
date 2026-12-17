import { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: string;
  active: boolean;
}

/**
 * Smooth, jitter-free animated numeric counter using tabular-nums and
 * exponential ease-out. Runs once cleanly when scrolled into view.
 */
export function AnimatedCounter({ value, active }: AnimatedCounterProps) {
  const parsed = /^(\d+(?:\.\d+)?)(.*)$/.exec(value.trim());
  const isNumeric = parsed !== null;
  const target = parsed ? parseFloat(parsed[1]) : 0;
  const suffix = parsed ? parsed[2] : '';
  const decimals = parsed && parsed[1].includes('.') ? parsed[1].split('.')[1].length : 0;

  const [display, setDisplay] = useState<number>(0);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    if (!active || !isNumeric || hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    let rafId = 0;
    const duration = 1200;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth easeOutExpo curve
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(target * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, isNumeric, target]);

  if (!isNumeric) {
    return <span className="tabular-nums">{value}</span>;
  }

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <span className="tabular-nums inline-block">
      {formatted}
      {suffix}
    </span>
  );
}
