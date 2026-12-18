import { useEffect, useState } from 'react';
import { ArrowDownRight, Sparkles } from 'lucide-react';
import type { LangCode } from '../data/studioStore';
import { getCopy, HERO_ROLES } from '../i18n/translations';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  lang: LangCode;
  scrollProgress: number;
  onNavigate: (id: string) => void;
}

export function HeroSection({ lang, scrollProgress, onNavigate }: HeroSectionProps) {
  const [roleIdx, setRoleIdx] = useState(0);
  const t = getCopy(lang);
  const roles = HERO_ROLES[lang];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % roles.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [roles.length]);

  const fadeProgress = Math.min(1, scrollProgress * 4.2);
  const heroOpacity = Math.max(0.18, 1 - fadeProgress * 0.82);
  const heroShiftY = fadeProgress * -28;
  const activeRole = roles[roleIdx % roles.length];

  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-between px-5 pt-32 pb-8 sm:px-8 md:justify-center md:pt-28 md:pb-12"
    >
      <div
        className="mx-auto w-full max-w-6xl transition-transform duration-75 will-change-transform"
        style={{
          opacity: heroOpacity,
          transform: `translate3d(0, ${heroShiftY}px, 0)`,
        }}
      >
        <div className="max-w-2xl">
          {/* Status badge: RAMEZ PRO · rotating programming specialty */}
          <div className="glass-surface mb-5 inline-flex flex-wrap items-center gap-2 rounded-full px-3.5 py-1.5 sm:mb-6 sm:gap-2.5 sm:px-4">
            <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent-cyan)' }} />
            <span
              className="font-mono-tech text-[11px] font-semibold tracking-wider uppercase sm:text-xs"
              style={{ color: 'var(--accent-cyan)' }}
            >
              {t.hero.eyebrow}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>·</span>
            <span
              key={activeRole}
              className={`text-[11px] font-medium transition-opacity duration-500 sm:text-xs ${
                lang === 'ar' ? 'font-arabic' : 'font-mono-tech'
              }`}
              style={{ color: 'var(--text-secondary)' }}
            >
              {activeRole}
            </span>
          </div>

          <div
            className="mb-1.5 font-display text-base font-bold tracking-wide sm:mb-2 sm:text-xl"
            style={{ color: 'var(--accent-cyan)' }}
          >
            {t.hero.brandLine}
          </div>

          <h1
            className={`font-display text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-6xl lg:text-[4.25rem] ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
            style={{ color: 'var(--text-heading)' }}
          >
            <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              {t.hero.headlineMain}
            </span>
            <span
              className={`mt-2.5 block text-lg font-semibold sm:mt-3 sm:text-2xl lg:text-3xl ${
                lang === 'ar' ? 'font-display' : 'font-arabic'
              }`}
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.hero.headlineSub}
            </span>
          </h1>

          <p
            className={`mt-4 max-w-xl text-sm leading-relaxed sm:mt-6 sm:text-lg ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.hero.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
            <MagneticButton
              onClick={() => onNavigate('projects')}
              cursorLabel="Explore"
              className="group inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-6 py-3.5 text-xs font-bold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.3)] transition hover:shadow-[0_0_44px_rgba(59,130,246,0.48)] sm:px-7 sm:py-4 sm:text-sm"
            >
              <span>{t.hero.ctaPrimary}</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5 rtl:rotate-90" />
            </MagneticButton>

            <MagneticButton
              onClick={() => onNavigate('contact')}
              cursorLabel="Start"
              className="glass-surface inline-flex cursor-pointer items-center gap-2 rounded-2xl px-6 py-3.5 text-xs font-semibold transition hover:border-cyan-400/50 sm:px-7 sm:py-4 sm:text-sm"
            >
              <span style={{ color: 'var(--text-heading)' }}>{t.hero.ctaSecondary}</span>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Dedicated clean visual pocket on mobile so 3D R & crystal gems sit below buttons without text overlap */}
      <div aria-hidden="true" className="h-52 w-full md:hidden" />

      {/* Bottom Scroll & Pointer Hint */}
      <div
        className="mx-auto flex w-full max-w-6xl items-center justify-between text-xs md:mt-20"
        style={{ color: 'var(--text-muted)' }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-4.5 items-start justify-center rounded-full border border-slate-500/40 p-1 sm:h-8 sm:w-5">
            <span className="h-1.5 w-1 rounded-full bg-cyan-400 animate-bounce" />
          </div>
          <span
            className={`font-mono-tech text-[11px] tracking-wider sm:text-xs ${
              lang === 'ar' ? 'font-arabic' : 'uppercase'
            }`}
          >
            {t.hero.scrollHint}
          </span>
        </div>
        <span className="hidden font-mono-tech sm:inline">{t.hero.pointerHint}</span>
      </div>
    </section>
  );
}
