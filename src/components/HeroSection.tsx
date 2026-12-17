import { useEffect, useState } from 'react';
import { ArrowDownRight, FileText, Sparkles } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

const ROLES_EN = [
  'Full-Stack Architecture',
  'Interactive WebGL & Shaders',
  'AI Agent Workflows',
  'High-Craft Design Systems',
];

const ROLES_AR = [
  'هندسة الأنظمة المتكاملة',
  'الرسوميات التفاعلية 3D',
  'أنظمة ووكلاء الذكاء الاصطناعي',
  'تصميم واجهات عالية الأداء',
];

interface HeroSectionProps {
  lang: 'en' | 'ar';
  scrollProgress: number;
  onNavigate: (id: string) => void;
  onOpenResume: () => void;
}

export function HeroSection({ lang, scrollProgress, onNavigate, onOpenResume }: HeroSectionProps) {
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % ROLES_EN.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  // Gentle cinema parallax & fade as user begins scrolling
  const fadeProgress = Math.min(1, scrollProgress * 4.2);
  const heroOpacity = Math.max(0.15, 1 - fadeProgress * 0.85);
  const heroShiftY = fadeProgress * -34;

  const activeRole = lang === 'ar' ? ROLES_AR[roleIdx] : ROLES_EN[roleIdx];

  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-center px-5 pt-24 pb-12 sm:px-8"
    >
      <div
        className="mx-auto w-full max-w-6xl transition-transform duration-75 will-change-transform"
        style={{
          opacity: heroOpacity,
          transform: `translate3d(0, ${heroShiftY}px, 0)`,
        }}
      >
        <div className="max-w-3xl">
          {/* Status badge with rotating specialty */}
          <div className="mb-6 inline-flex flex-wrap items-center gap-2.5 rounded-full border border-cyan-300/25 bg-cyan-400/10 px-4 py-1.5 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span className="font-mono-tech text-xs font-medium tracking-wider text-cyan-200/90 uppercase">
              {PORTFOLIO.brand.domain}
            </span>
            <span className="text-slate-500">·</span>
            <span
              key={activeRole}
              className={`text-xs font-medium text-indigo-200 transition-opacity duration-500 ${
                lang === 'ar' ? 'font-arabic' : 'font-mono-tech'
              }`}
            >
              {activeRole}
            </span>
          </div>

          {/* Refined Editorial Display Headline */}
          <h1 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight text-slate-100 sm:text-7xl lg:text-[5.25rem]">
            <span className="block text-slate-300/90 font-semibold text-2xl sm:text-3xl mb-2 tracking-normal">
              {lang === 'ar' ? 'أهلاً، أنا رامز —' : "Hi, I'm Ramez —"}
            </span>
            <span className="block bg-gradient-to-r from-cyan-200 via-indigo-200 to-amber-200 bg-clip-text text-transparent">
              Creative Software
            </span>
            <span className="block text-slate-100">&amp; 3D Engineer.</span>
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

            <button
              onClick={onOpenResume}
              data-cursor="CV"
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-sm font-semibold text-slate-300 backdrop-blur-md transition hover:border-indigo-400/50 hover:text-white"
            >
              <FileText className="h-4 w-4 text-indigo-300" />
              {lang === 'ar' ? 'السيرة الذاتية' : 'Resume / CV'}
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
