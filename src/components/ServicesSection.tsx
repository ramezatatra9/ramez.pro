import { useState } from 'react';
import { SERVICE_ITEMS, type LangCode } from '../data/studioStore';
import { useReveal } from '../hooks/useReveal';
import { getCopy } from '../i18n/translations';
import { Service3DIcon } from './Service3DIcon';
import { StaggerRevealText } from './StaggerRevealText';
import { TiltCard } from './TiltCard';

interface ServicesSectionProps {
  lang: LangCode;
  onHoverService?: (accent: { primary: string; secondary: string } | null) => void;
}

export function ServicesSection({ lang, onHoverService }: ServicesSectionProps) {
  const { ref, visible } = useReveal(0.1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const t = getCopy(lang);

  return (
    <section id="services" className="relative py-24 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="mb-12 max-w-2xl">
          <div
            className="font-mono-tech text-xs font-semibold tracking-[0.25em] uppercase"
            style={{ color: 'var(--accent-cyan)' }}
          >
            {t.services.kicker}
          </div>
          <h2
            className={`mt-3 font-display text-3xl font-bold sm:text-5xl ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
            style={{ color: 'var(--text-heading)' }}
          >
            <StaggerRevealText text={t.services.title} visible={visible} gradient />
          </h2>
          <p
            className={`mt-4 text-sm leading-relaxed sm:text-base ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.services.subtitle}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SERVICE_ITEMS.map((service) => (
            <TiltCard
              key={service.id}
              accentColor={service.accent}
              beam={hoveredId === service.id}
              cursorLabel="Service"
              onMouseEnter={() => {
                setHoveredId(service.id);
                onHoverService?.({ primary: service.accent, secondary: service.secondary });
              }}
              onMouseLeave={() => {
                setHoveredId(null);
                onHoverService?.(null);
              }}
              className="group p-6 sm:p-7"
            >
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <Service3DIcon
                      serviceId={service.id}
                      accent={service.accent}
                      secondary={service.secondary}
                    />
                    <span
                      className="font-mono-tech text-xs font-bold"
                      style={{ color: service.accent }}
                    >
                      {service.number}
                    </span>
                  </div>

                  <h3
                    className="font-display text-xl font-bold"
                    style={{ color: 'var(--text-heading)' }}
                  >
                    {service.titleEn}
                  </h3>
                  <div
                    className="mt-1 font-arabic text-sm font-semibold"
                    style={{ color: service.accent }}
                  >
                    {service.titleAr}
                  </div>

                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      lang === 'ar' ? 'font-arabic' : ''
                    }`}
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {lang === 'ar' ? service.descAr : service.descEn}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {service.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-xl border border-slate-500/20 bg-slate-500/10 px-2.5 py-1 font-mono-tech text-[11px]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
