import { Compass, Cpu, Layers, ShieldCheck } from 'lucide-react';
import type { LangCode } from '../data/studioStore';
import { useReveal } from '../hooks/useReveal';
import { getCopy } from '../i18n/translations';
import { StaggerRevealText } from './StaggerRevealText';
import { TiltCard } from './TiltCard';

interface AboutSectionProps {
  lang: LangCode;
}

const STACK_ROW_1 = [
  'REACT & NEXT.JS',
  'TYPESCRIPT',
  'THREE.JS & WEBGL',
  'TAILWIND CSS',
  'AI-ASSISTED WORKFLOWS',
];

const STACK_ROW_2 = [
  'REST & CLOUD APIS',
  'POSTGRESQL & AUTH',
  'RESPONSIVE UI / UX',
  'GLASSMORPHISM 3D',
  'VERCEL DEPLOYMENT',
];

export function AboutSection({ lang }: AboutSectionProps) {
  const { ref, visible } = useReveal(0.12);
  const t = getCopy(lang);
  const icons = [Compass, Cpu, ShieldCheck];

  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Brand Narrative */}
          <div className="lg:col-span-7">
            <div
              className="font-mono-tech text-xs font-semibold tracking-[0.25em] uppercase"
              style={{ color: 'var(--accent-cyan)' }}
            >
              {t.about.kicker}
            </div>

            <h2
              className="mt-4 font-display text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl"
              style={{ color: 'var(--text-heading)' }}
            >
              <StaggerRevealText text={t.about.title} visible={visible} gradient />
            </h2>

            <div className="mt-6 space-y-4">
              <p
                className={`text-base leading-relaxed sm:text-lg ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
                style={{ color: 'var(--text-primary)' }}
              >
                {t.about.p1}
              </p>
              <p
                className={`text-sm leading-relaxed sm:text-base ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.about.p2}
              </p>
            </div>
          </div>

          {/* Transparent Studio Model Card */}
          <div className="lg:col-span-5">
            <TiltCard accentColor="#8b5cf6" className="p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-400">
                    <Layers className="h-4 w-4" />
                  </div>
                  <h3
                    className={`font-display text-base font-bold ${
                      lang === 'ar' ? 'font-arabic' : ''
                    }`}
                    style={{ color: 'var(--text-heading)' }}
                  >
                    {t.about.transparencyTitle}
                  </h3>
                </div>
                <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
              </div>

              <div className="space-y-4">
                {t.about.transparencyItems.map((item, idx) => {
                  const Icon = icons[idx % icons.length];
                  return (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-slate-500/20 bg-slate-500/10 p-4"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                        <Icon className="h-3.5 w-3.5" />
                        <span className={lang === 'ar' ? 'font-arabic' : ''}>{item.label}</span>
                      </div>
                      <div
                        className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${
                          lang === 'ar' ? 'font-arabic' : ''
                        }`}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.value}
                      </div>
                    </div>
                  );
                })}
              </div>
            </TiltCard>
          </div>
        </div>
      </div>

      {/* Live Studio Stack Marquee (Dual Kinetic Band) */}
      <div
        dir="ltr"
        className="marquee-pause glass-surface mt-20 overflow-hidden border-x-0 py-5"
      >
        <div className="animate-marquee-left items-center gap-8">
          {[...STACK_ROW_1, ...STACK_ROW_1, ...STACK_ROW_1].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="flex items-center gap-8 font-display text-lg font-extrabold tracking-widest text-slate-300/60 sm:text-2xl"
            >
              <span className="transition-colors hover:text-cyan-300">{item}</span>
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: 'var(--accent-cyan)',
                  boxShadow: '0 0 10px var(--accent-cyan)',
                }}
              />
            </span>
          ))}
        </div>

        <div className="animate-marquee-right mt-3 items-center gap-8">
          {[...STACK_ROW_2, ...STACK_ROW_2, ...STACK_ROW_2].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="flex items-center gap-8 font-mono-tech text-xs font-semibold tracking-[0.22em] text-slate-400/70 sm:text-sm"
            >
              <span className="transition-colors hover:text-violet-300">{item}</span>
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: 'var(--accent-violet)',
                  boxShadow: '0 0 8px var(--accent-violet)',
                }}
              />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
