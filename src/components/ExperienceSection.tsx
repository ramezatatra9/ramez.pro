import { PORTFOLIO } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';
import { TiltCard } from './TiltCard';

interface ExperienceSectionProps {
  lang: 'en' | 'ar';
}

export function ExperienceSection({ lang }: ExperienceSectionProps) {
  const { ref, visible } = useReveal(0.12);

  return (
    <section id="experience" className="relative py-24 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-5xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="mb-14">
          <div className="font-mono-tech text-xs font-semibold tracking-[0.25em] text-indigo-300 uppercase">
            03 / ENGINEERING JOURNEY
          </div>
          <h2
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className={`mt-3 font-display text-3xl font-bold text-white sm:text-5xl ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
          >
            {lang === 'ar' ? 'مسيرة الخبرة والأثر' : 'Experience & Milestones'}
          </h2>
        </div>

        <div className="relative space-y-6 pl-6 sm:pl-10">
          {/* Glowing vertical line */}
          <div className="absolute bottom-4 left-2 top-4 w-[2px] rounded-full bg-white/10 sm:left-3">
            <div
              className="w-full rounded-full bg-gradient-to-b from-cyan-400 via-indigo-400 to-orange-400 transition-all duration-1000"
              style={{ height: visible ? '100%' : '0%' }}
            />
          </div>

          {PORTFOLIO.about.experience.map((exp, idx) => (
            <div key={exp.period + exp.company} className="relative">
              {/* Node dot */}
              <span
                className="absolute -left-[22px] top-7 h-3.5 w-3.5 rounded-full border-2 border-[#050814] bg-cyan-400 shadow-[0_0_14px_#22d3ee] sm:-left-[34px]"
                style={{
                  transitionDelay: `${idx * 120}ms`,
                }}
              />

              <TiltCard accentColor="#818cf8" className="p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-white sm:text-xl">
                      {exp.role} <span className="text-cyan-300">@ {exp.company}</span>
                    </h3>
                  </div>
                  <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 font-mono-tech text-xs text-slate-300">
                    {exp.period}
                  </span>
                </div>

                <p
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  className={`mt-3 text-sm leading-relaxed text-slate-300 ${
                    lang === 'ar' ? 'font-arabic' : ''
                  }`}
                >
                  {lang === 'ar' ? exp.summaryAr : exp.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {exp.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-white/5 px-2.5 py-1 font-mono-tech text-[11px] text-indigo-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
