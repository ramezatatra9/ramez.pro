import { useState } from 'react';
import { WORKFLOW_STEPS, type LangCode } from '../data/studioStore';
import { useReveal } from '../hooks/useReveal';
import { getCopy } from '../i18n/translations';
import { StaggerRevealText } from './StaggerRevealText';
import { TiltCard } from './TiltCard';

interface WorkflowSectionProps {
  lang: LangCode;
}

export function WorkflowSection({ lang }: WorkflowSectionProps) {
  const { ref, visible } = useReveal(0.1);
  const [activeIdx, setActiveIdx] = useState(0);
  const t = getCopy(lang);
  const activeStep = WORKFLOW_STEPS[activeIdx];
  const progressPercent = (activeIdx / Math.max(1, WORKFLOW_STEPS.length - 1)) * 100;

  return (
    <section id="workflow" className="relative py-24 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div
              className="font-mono-tech text-xs font-semibold tracking-[0.25em] uppercase"
              style={{ color: 'var(--accent-cyan)' }}
            >
              {t.workflow.kicker}
            </div>
            <h2
              className={`mt-3 font-display text-3xl font-bold sm:text-5xl ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
              style={{ color: 'var(--text-heading)' }}
            >
              <StaggerRevealText text={t.workflow.title} visible={visible} gradient />
            </h2>
            <p
              className={`mt-3 text-sm leading-relaxed sm:text-base ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.workflow.subtitle}
            </p>
          </div>

          <div className="glass-surface inline-flex items-center gap-3 self-start rounded-2xl px-4 py-3 lg:self-auto">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl font-mono-tech text-xs font-bold text-slate-950"
              style={{ backgroundColor: activeStep.accent }}
            >
              {activeStep.step}
            </span>
            <div>
              <div
                className="text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.workflow.activeLabel}
              </div>
              <div className="font-display text-xs font-bold" style={{ color: 'var(--text-heading)' }}>
                {activeStep.titleEn}
              </div>
            </div>
          </div>
        </div>

        {/* Continuous Glowing Pipeline Bus (01 -> 02 -> 03 -> 04 -> 05 -> 06) */}
        <div className="glass-surface relative mb-8 overflow-hidden rounded-2xl px-4 py-3.5 sm:px-6">
          <div className="relative flex items-center justify-between gap-2">
            {/* Base & Glowing Active Track */}
            <div className="pointer-events-none absolute inset-x-4 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-slate-500/20">
              <div
                className="h-full transition-all duration-500"
                style={{
                  width: `${progressPercent}%`,
                  background:
                    'linear-gradient(90deg, var(--accent-cyan), var(--accent-blue), var(--accent-violet))',
                  boxShadow: '0 0 12px var(--accent-cyan)',
                }}
              />
              {/* Traveling light pulse from 01 -> 06 */}
              <div
                className="animate-pipeline-pulse absolute top-0 h-full w-16 rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, var(--accent-cyan), #ffffff, transparent)',
                }}
              />
            </div>

            {WORKFLOW_STEPS.map((st, idx) => {
              const reached = idx <= activeIdx;
              const current = idx === activeIdx;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  data-cursor={st.step}
                  className="relative z-10 flex cursor-pointer flex-col items-center gap-1"
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border font-mono-tech text-[11px] font-bold transition-all duration-300 ${
                      current ? 'scale-115 text-slate-950' : ''
                    }`}
                    style={{
                      backgroundColor: current
                        ? st.accent
                        : reached
                          ? `${st.accent}33`
                          : 'rgba(10, 18, 42, 0.9)',
                      borderColor: reached ? st.accent : 'rgba(148, 163, 184, 0.28)',
                      color: current ? '#020617' : reached ? st.accent : 'var(--text-muted)',
                      boxShadow: current ? `0 0 18px ${st.accent}` : undefined,
                    }}
                  >
                    {st.step}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Connected Pipeline Grid */}
        <div className="relative">
          {/* Glowing horizontal & vertical pipeline filaments behind the cards on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-[24%] hidden h-[2px] lg:block"
            style={{
              background:
                'linear-gradient(90deg, transparent, var(--accent-cyan), var(--accent-blue), var(--accent-violet), transparent)',
              opacity: 0.35,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 bottom-[24%] hidden h-[2px] lg:block"
            style={{
              background:
                'linear-gradient(90deg, transparent, var(--accent-violet), var(--accent-blue), var(--accent-cyan), transparent)',
              opacity: 0.35,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[16%] top-[24%] bottom-[24%] hidden w-[2px] lg:block"
            style={{
              background: 'linear-gradient(180deg, var(--accent-blue), var(--accent-violet))',
              opacity: 0.35,
            }}
          />

          <div className="relative z-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((stage, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <TiltCard
                  key={stage.step}
                  accentColor={stage.accent}
                  beam={isSelected}
                  cursorLabel={stage.step}
                  onClick={() => setActiveIdx(idx)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className="group cursor-pointer p-6 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl font-mono-tech text-sm font-bold"
                      style={{
                        backgroundColor: `${stage.accent}22`,
                        color: stage.accent,
                        border: `1px solid ${stage.accent}55`,
                      }}
                    >
                      {stage.step}
                    </span>
                    <div className="h-[2px] w-16 overflow-hidden rounded-full bg-slate-500/20">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: isSelected ? '100%' : '35%',
                          backgroundColor: stage.accent,
                        }}
                      />
                    </div>
                  </div>

                  <h3
                    className="mt-5 font-display text-lg font-bold"
                    style={{ color: 'var(--text-heading)' }}
                  >
                    {stage.titleEn}
                  </h3>

                  <p
                    className={`mt-2.5 text-sm leading-relaxed ${
                      lang === 'ar' ? 'font-arabic' : ''
                    }`}
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {lang === 'ar' ? stage.subtitleAr : stage.subtitleEn}
                  </p>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
