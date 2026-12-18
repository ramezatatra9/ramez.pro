import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { prefersReducedMotion } from '../utils/performance';

interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  cursorLabel?: string;
  ariaLabel?: string;
  strength?: number;
}

/**
 * Interactive Magnetic Button that gently gravitates toward the user's cursor.
 */
export function MagneticButton({
  children,
  onClick,
  type = 'button',
  className = '',
  cursorLabel,
  ariaLabel,
  strength = 0.28,
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion()) return;
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({ x: dx * strength, y: dy * strength });
  };

  const handleLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <button
      ref={btnRef}
      type={type}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      data-cursor={cursorLabel}
      aria-label={ariaLabel}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 90ms ease-out',
      }}
      className={className}
    >
      {children}
    </button>
  );
}
