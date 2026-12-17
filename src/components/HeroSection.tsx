import { ArrowDownRight, Sparkles } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface HeroSectionProps {
  lang: 'en' | 'ar';
  onNavigate: (id: string) => void;
}

export function HeroSection({ lang, onNavigate }: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-center px-5 pt-24 pb-12 sm:px-8"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="max-w-3xl">
          {/* Status badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span className="font-mono-tech text-xs font-semibold tracking-wider text-cyan-200 uppercase">
              {PORTFOLIO.brand.domain} · Interactive 3D Experience
            </span>
          </div>

          {/* Giant Kinetic Display Headline */}
          <h1 className="font-display text-5xl font-extrabold leading-[0.94] tracking-tight text-white sm:text-7xl lg:text-[5.5rem]">
            <span className="block text-slate-200">{PORTFOLIO.brand.name.toUpperCase()}</span>
            <span className="mt-1 block bg-gradient-to-r from-cyan-300 via-indigo-300 to-orange-300 bg-clip-text text-transparent">
              {PORTFOLIO.brand.heroTitleTop}
            </span>
            <span className="block text-white">{PORTFOLIO.brand.heroTitleBottom}</span>
          </h1>

          {/* Tagline EN / AR */}
          <p
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className={`mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg ${
              lang === 'ar' ? 'font-arabic text-right' : ''
            }`}
          >
            {lang === 'ar' ? PORTFOLIO.brand.taglineAr : PORTFOLIO.brand.tagline}
          </p>

          {/* Dual CTAs */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              onClick={() => onNavigate('projects')}
              data-cursor="Explore"
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-7 py-4 text-sm font-bold text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.3)] transition hover:scale-[1.03] hover:shadow-[0_0_45px_rgba(34,211,238,0.5)] active:scale-95"
            >
              {lang === 'ar' ? 'استكشف أعمالي' : 'Explore Selected Work'}
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>

            <button
              onClick={() => onNavigate('contact')}
              data-cursor="Say Hi"
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-4 text-sm font-semibold text-white backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-white/10"
            >
              {lang === 'ar' ? 'تواصل معي' : 'Start a Conversation'}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Hint */}
      <div className="mx-auto mt-16 flex w-full max-w-6xl items-center justify-between text-xs text-slate-400 sm:mt-24">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-5 items-start justify-center rounded-full border border-white/25 p-1">
            <span className="h-1.5 w-1 rounded-full bg-cyan-400 animate-bounce" />
          </div>
          <span className="font-mono-tech tracking-widest uppercase">
            {lang === 'ar' ? 'مرّر للأسفل للتفاعل' : 'Scroll to morph & explore'}
          </span>
        </div>
        <span className="hidden font-mono-tech text-slate-500 sm:inline">
          MOVE CURSOR TO BEND THE 3D FIELD
        </span>
      </div>
    </section>
  );
}
