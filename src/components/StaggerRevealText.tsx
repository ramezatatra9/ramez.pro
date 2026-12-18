import { prefersReducedMotion } from '../utils/performance';

interface StaggerRevealTextProps {
  text: string;
  visible: boolean;
  className?: string;
  gradient?: boolean;
}

/**
 * Staggered Word Reveal animation:
 * Words smoothly glide upward from subtle blur-sm -> blur-0 with 45ms stagger.
 * Splits strictly on spaces so Arabic ligatures inside every word remain intact.
 */
export function StaggerRevealText({
  text,
  visible,
  className = '',
  gradient = false,
}: StaggerRevealTextProps) {
  const reduced = prefersReducedMotion();
  const words = text.trim().split(/\s+/);

  if (reduced) {
    return (
      <span className={`${gradient ? 'theme-gradient-text' : ''} ${className}`}>{text}</span>
    );
  }

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className={`inline-block transition-all duration-350 ease-out will-change-transform ${
            gradient ? 'theme-gradient-text' : ''
          }`}
          style={{
            transitionDelay: visible ? `${Math.min(idx * 45, 360)}ms` : '0ms',
            opacity: visible ? 1 : 0,
            transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
            filter: visible ? 'blur(0px)' : 'blur(5px)',
          }}
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  );
}
