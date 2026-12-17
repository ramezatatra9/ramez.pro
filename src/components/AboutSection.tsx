import { PORTFOLIO } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';
import { AnimatedCounter } from './AnimatedCounter';
import { TiltCard } from './TiltCard';

interface AboutSectionProps {
  lang: 'en' | 'ar';
}

export function AboutSection({ lang }: AboutSectionProps) {
  const { ref, visible } = useReveal(0.12);

  return (
    <section id="about" className="relative py-24 sm:py-32">
      {/* Kinetic Dual Marquee Band */}
      <div className="marquee-pause mb-20 overflow-hidden border-y border-white/10 bg-white/[0.02] py-4 backdrop-blur-sm">
        <div className="animate-marquee-left items-center gap-10">
          {[...PORTFOLIO.marqueeItems, ...PORTFOLIO.marqueeItems].map((item, idx) => (
            <span
              key={idx}
              className="flex items-center gap-10 font-display text-xl font-bold tracking-wider text-slate-300/70 sm:text-2xl"
            >
              <span className="transition-colors hover:text-cyan-300">{item}</span>
              <span className="h-2 w-2 rounded-full bg-cyan-400/70" />
            </span>
          ))}
        </div>
      </div>

      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="font-mono-tech text-xs font-semibold tracking-[0.25em] text-purple-300 uppercase">
              01 / ABOUT &amp; CRAFT
            </div>
            <h2
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              className={`mt-3 font-display text-3xl font-bold text-white sm:text-5xl ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
            >
              {lang === 'ar' ? PORTFOLIO.about.headlineAr : PORTFOLIO.about.headline}
            </h2>
          </div>

          <p
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className={`max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
          >
            {lang === 'ar' ? PORTFOLIO.about.bioAr : PORTFOLIO.about.bio}
          </p>
        </div>

        {/* Stat Metrics Row */}
        <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {PORTFOLIO.about.stats.map((stat) => (
            <TiltCard key={stat.label} accentColor="#a855f7" className="p-5 text-center">
              <div className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                <AnimatedCounter value={stat.value} active={visible} />
              </div>
              <div
                className={`mt-1.5 text-xs text-slate-400 ${lang === 'ar' ? 'font-arabic' : ''}`}
              >
                {lang === 'ar' ? stat.labelAr : stat.label}
              </div>
            </TiltCard>
          ))}
        </div>

        {/* Skills 3-Column Bento */}
        <div className="grid gap-5 md:grid-cols-3">
          {PORTFOLIO.about.skills.map((group) => (
            <TiltCard key={group.title} accentColor={group.accent} className="p-6">
              <div className="mb-5 flex items-center justify-between">
                <h3
                  className={`text-base font-bold ${lang === 'ar' ? 'font-arabic' : ''}`}
                  style={{ color: group.accent }}
                >
                  {lang === 'ar' ? group.titleAr : group.title}
                </h3>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: group.accent,
                    boxShadow: `0 0 12px ${group.accent}`,
                  }}
                />
              </div>

              <div className="space-y-4">
                {group.items.map((skill) => (
                  <div key={skill.name}>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-medium text-slate-200">{skill.name}</span>
                      <span className="font-mono-tech text-slate-400">{skill.level}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: visible ? `${skill.level}%` : '0%',
                          background: `linear-gradient(90deg, ${group.accent}, #ffffff99)`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
