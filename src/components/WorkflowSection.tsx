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

  return (
    <section id="workflow" className="relative py-24 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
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

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW_STEPS.map((stage, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <TiltCard
                key={stage.step}
                accentColor={stage.accent}
                cursorLabel={stage.step}
                onClick={() => setActiveIdx(idx)}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`group cursor-pointer p-6 transition-all ${
                  isSelected ? 'ring-1 ring-cyan-400/50' : ''
                }`}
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
    </section>
  );
}
