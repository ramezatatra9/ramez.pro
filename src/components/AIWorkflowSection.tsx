import { lazy, Suspense } from 'react';
import { CheckCircle2, Cpu, UserCheck } from 'lucide-react';
import type { LangCode, ThemeMode } from '../data/studioStore';
import { useReveal } from '../hooks/useReveal';
import { getCopy } from '../i18n/translations';
import { TiltCard } from './TiltCard';

const AIChipScene = lazy(() => import('../scene/AIChipScene'));

interface AIWorkflowSectionProps {
  lang: LangCode;
  theme: ThemeMode;
}

export function AIWorkflowSection({ lang, theme }: AIWorkflowSectionProps) {
  const { ref, visible } = useReveal(0.1);
  const t = getCopy(lang);

  return (
    <section id="ai-workflow" className="relative py-24 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="glass-surface relative overflow-hidden rounded-[2rem] p-7 sm:p-12">
          {/* Ambient neon corner glow */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-500/15 blur-3xl" />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
            {/* Narrative & 85% / Human Split */}
            <div className="lg:col-span-7">
              <div className="font-mono-tech text-xs font-semibold tracking-[0.25em] text-cyan-400 uppercase">
                {t.aiWorkflow.kicker}
              </div>

              <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
                <span className="block" style={{ color: 'var(--text-heading)' }}>
                  {t.aiWorkflow.titleTop}
                </span>
                <span className="mt-1 block bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                  {t.aiWorkflow.titleBottom}
                </span>
              </h2>

              <p
                className={`mt-5 text-sm leading-relaxed sm:text-base ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.aiWorkflow.description}
              </p>

              {/* Visual Ratio Bar (85% AI Production / Human Direction) */}
              <div className="mt-7 space-y-4">
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-500/20 p-0.5">
                  <div className="flex h-full w-full overflow-hidden rounded-full">
                    <div
                      className="h-full rounded-s-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-1000"
                      style={{ width: visible ? '85%' : '0%' }}
                    />
                    <div
                      className="h-full rounded-e-full bg-amber-400/90 transition-all duration-1000"
                      style={{ width: visible ? '15%' : '0%' }}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <TiltCard accentColor="#22d3ee" className="p-5">
                    <div className="flex items-center justify-between">
                      <Cpu className="h-5 w-5 text-cyan-400" />
                      <span className="font-mono-tech text-2xl font-extrabold text-cyan-400">
                        {t.aiWorkflow.aiShareNum}
                      </span>
                    </div>
                    <h3
                      className={`mt-3 text-sm font-bold ${lang === 'ar' ? 'font-arabic' : ''}`}
                      style={{ color: 'var(--text-heading)' }}
                    >
                      {t.aiWorkflow.aiShareTitle}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        lang === 'ar' ? 'font-arabic' : ''
                      }`}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.aiWorkflow.aiShareDesc}
                    </p>
                  </TiltCard>

                  <TiltCard accentColor="#8b5cf6" className="p-5">
                    <div className="flex items-center justify-between">
                      <UserCheck className="h-5 w-5 text-violet-400" />
                      <span className="font-mono-tech text-xs font-bold text-violet-400">
                        VISION &amp; QA
                      </span>
                    </div>
                    <h3
                      className={`mt-3 text-sm font-bold ${lang === 'ar' ? 'font-arabic' : ''}`}
                      style={{ color: 'var(--text-heading)' }}
                    >
                      {t.aiWorkflow.humanShareTitle}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        lang === 'ar' ? 'font-arabic' : ''
                      }`}
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.aiWorkflow.humanShareDesc}
                    </p>
                  </TiltCard>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {t.aiWorkflow.pillars.map((pillar) => (
                  <div
                    key={pillar}
                    className={`flex items-center gap-2 text-xs font-medium ${
                      lang === 'ar' ? 'font-arabic' : ''
                    }`}
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                    <span>{pillar}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Glowing 3D AI Chip Column */}
            <div className="lg:col-span-5">
              <div className="glass-surface relative overflow-hidden rounded-3xl p-4">
                <div className="mb-2 flex items-center justify-between px-2 pt-1 font-mono-tech text-[10px]">
                  <span className="text-cyan-400">NEURAL CORE // 3D CHIP</span>
                  <span style={{ color: 'var(--text-muted)' }}>INTERACTIVE</span>
                </div>
                <Suspense
                  fallback={
                    <div className="flex h-80 items-center justify-center font-mono-tech text-xs text-cyan-400 sm:h-96">
                      Loading 3D AI Chip...
                    </div>
                  }
                >
                  {visible && <AIChipScene theme={theme} />}
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
