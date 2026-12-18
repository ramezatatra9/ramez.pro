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
  const heroShiftY = fadeProgress * -36;
  const activeRole = roles[roleIdx % roles.length];

  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-center px-5 pt-28 pb-12 sm:px-8"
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
          <div className="glass-surface mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full px-4 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span className="font-mono-tech text-xs font-semibold tracking-wider text-cyan-400 uppercase">
              {t.hero.eyebrow}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>·</span>
            <span
              key={activeRole}
              className={`text-xs font-medium transition-opacity duration-500 ${
                lang === 'ar' ? 'font-arabic' : 'font-mono-tech'
              }`}
              style={{ color: 'var(--text-secondary)' }}
            >
              {activeRole}
            </span>
          </div>

          <div className="mb-2 font-display text-lg font-bold tracking-wide text-cyan-400 sm:text-xl">
            {t.hero.brandLine}
          </div>

          <h1
            className={`font-display text-4xl font-extrabold leading-[1.14] tracking-tight sm:text-6xl lg:text-[4.25rem] ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
            style={{ color: 'var(--text-heading)' }}
          >
            <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              {t.hero.headlineMain}
            </span>
            <span
              className={`mt-3 block text-xl font-semibold sm:text-2xl lg:text-3xl ${
                lang === 'ar' ? 'font-display' : 'font-arabic'
              }`}
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.hero.headlineSub}
            </span>
          </h1>

          <p
            className={`mt-6 max-w-xl text-base leading-relaxed sm:text-lg ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.hero.description}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <MagneticButton
              onClick={() => onNavigate('projects')}
              cursorLabel="Explore"
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-7 py-4 text-sm font-bold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.3)] transition hover:shadow-[0_0_44px_rgba(59,130,246,0.48)]"
            >
              <span>{t.hero.ctaPrimary}</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5 rtl:rotate-90" />
            </MagneticButton>

            <MagneticButton
              onClick={() => onNavigate('contact')}
              cursorLabel="Start"
              className="glass-surface inline-flex cursor-pointer items-center gap-2 rounded-2xl px-7 py-4 text-sm font-semibold transition hover:border-cyan-400/50"
            >
              <span style={{ color: 'var(--text-heading)' }}>{t.hero.ctaSecondary}</span>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Bottom Scroll & Pointer Hint */}
      <div
        className="mx-auto mt-14 flex w-full max-w-6xl items-center justify-between text-xs sm:mt-24"
        style={{ color: 'var(--text-muted)' }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-5 items-start justify-center rounded-full border border-slate-500/40 p-1">
            <span className="h-1.5 w-1 rounded-full bg-cyan-400 animate-bounce" />
          </div>
          <span className={`font-mono-tech tracking-wider ${lang === 'ar' ? 'font-arabic' : 'uppercase'}`}>
            {t.hero.scrollHint}
          </span>
        </div>
        <span className="hidden font-mono-tech sm:inline">{t.hero.pointerHint}</span>
      </div>
    </section>
  );
}
