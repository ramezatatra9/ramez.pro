import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  accentColor?: string;
  className?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  cursorLabel?: string;
}

/**
 * Interactive 3D perspective tilt card with mouse-following radial spotlight glow.
 */
export function TiltCard({
  children,
  accentColor = '#22d3ee',
  className = '',
  onClick,
  onMouseEnter,
  onMouseLeave,
  cursorLabel,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rx = (0.5 - py) * 9;
    const ry = (px - 0.5) * 10;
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
        setTilt((prev) => ({ ...prev, hovering: true }));
        onMouseEnter?.();
      }}
      onMouseLeave={handleLeave}
      data-cursor={cursorLabel}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${
          tilt.hovering ? 1.015 : 1
        })`,
        transition: tilt.hovering
          ? 'transform 120ms ease-out'
          : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`relative overflow-hidden rounded-3xl border border-white/[0.08] ring-1 ring-inset ring-white/[0.04] bg-[#0b1226]/72 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.65)] backdrop-blur-2xl ${className}`}
    >
      {/* Dynamic spotlight glow following mouse */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.hovering ? 1 : 0,
          background: `radial-gradient(520px circle at ${tilt.gx}% ${tilt.gy}%, ${accentColor}26, transparent 55%)`,
        }}
      />
      {/* Top subtle specular edge */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px transition-opacity duration-300"
        style={{
          opacity: tilt.hovering ? 0.9 : 0.25,
          background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
