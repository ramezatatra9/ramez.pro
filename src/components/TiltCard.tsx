import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { isMobileOrTouch, prefersReducedMotion } from '../utils/performance';

interface TiltCardProps {
  children: ReactNode;
  accentColor?: string;
  className?: string;
  beam?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  cursorLabel?: string;
}

/**
 * Interactive 3D perspective glass card with mouse-following specular reflections
 * and optional rotating Animated Border Beam.
 */
export function TiltCard({
  children,
  accentColor = '#22d3ee',
  className = '',
  beam = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  cursorLabel,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (isMobileOrTouch()) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const reduced = prefersReducedMotion();
    const rx = reduced ? 0 : (0.5 - py) * 8.5;
    const ry = reduced ? 0 : (px - 0.5) * 9.5;
    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      hovering: true,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
    onMouseLeave?.();
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseEnter={() => {
        if (!isMobileOrTouch()) {
          setTilt((prev) => ({ ...prev, hovering: true }));
        }
        onMouseEnter?.();
      }}
      onMouseLeave={handleLeave}
      data-cursor={cursorLabel}
      style={
        isMobileOrTouch()
          ? undefined
          : {
              transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${
                tilt.hovering && !prefersReducedMotion() ? 1.014 : 1
              })`,
              transition: tilt.hovering
                ? 'transform 120ms ease-out, border-color 220ms ease'
                : 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
            }
      }
      className={`glass-surface relative overflow-hidden rounded-3xl ${className}`}
    >
      {/* Optional Animated Rotating Conic Border Beam */}
      {beam && (
        <div aria-hidden="true" className="border-beam-layer">
          <div className="border-beam-spinner" />
        </div>
      )}

      {/* Dynamic glass reflection & radial spotlight */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hovering ? 1 : 0,
          background: `radial-gradient(500px circle at ${tilt.gx}% ${tilt.gy}%, ${accentColor}24, transparent 58%)`,
        }}
      />

      {/* Glowing top rim */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px transition-opacity duration-300"
        style={{
          opacity: tilt.hovering ? 0.95 : 0.35,
          background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
        }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
