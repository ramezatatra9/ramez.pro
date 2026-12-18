import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { LangCode, ProgressStatItem } from '../data/studioStore';
import { useReveal } from '../hooks/useReveal';
import { getCopy } from '../i18n/translations';
import { TiltCard } from './TiltCard';

interface AnimatedValueProps {
  item: ProgressStatItem;
  active: boolean;
  lang: LangCode;
}

function AnimatedStatValue({ item, active, lang }: AnimatedValueProps) {
  const [display, setDisplay] = useState(0);
  const playedRef = useRef(false);

  useEffect(() => {
    if (!active || item.mode !== 'number' || playedRef.current) return;
    playedRef.current = true;

    const target = item.numericValue;
    const duration = 1200;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(target * eased);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, item.mode, item.numericValue]);

  useEffect(() => {
    // Allow live updates from dashboard to reflect immediately
    if (playedRef.current && item.mode === 'number') {
      setDisplay(item.numericValue);
    }
  }, [item.numericValue, item.mode]);

  if (item.mode === 'descriptor') {
    return (
      <span className={lang === 'ar' ? 'font-arabic' : 'font-display'}>
        {lang === 'ar' ? item.textAr : item.textEn}
      </span>
    );
  }

  const hasDecimal = String(item.numericValue).includes('.');
  const decimals = hasDecimal ? String(item.numericValue).split('.')[1].length : 0;
  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <span className="tabular-nums font-display">
      {item.prefix || ''}
      {formatted}
      {item.suffix || ''}
    </span>
  );
}

interface ProgressSectionProps {
  lang: LangCode;
  stats: ProgressStatItem[];
  onOpenDashboard: () => void;
}

export function ProgressSection({ lang, stats, onOpenDashboard }: ProgressSectionProps) {
  const { ref, visible } = useReveal(0.15);
  const t = getCopy(lang);
  const visibleStats = stats.filter((s) => s.enabled);

  if (visibleStats.length === 0) {
    return null;
  }

  return (
    <section id="progress" className="relative py-24 sm:py-28">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="font-mono-tech text-xs font-semibold tracking-[0.25em] text-cyan-400 uppercase">
              {t.progress.kicker}
            </div>
            <h2
              className={`mt-3 font-display text-3xl font-bold sm:text-5xl ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
              style={{ color: 'var(--text-heading)' }}
            >
              {t.progress.title}
            </h2>
            <p
              className={`mt-3 text-sm leading-relaxed sm:text-base ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.progress.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenDashboard}
            data-cursor="Edit"
            className="glass-surface inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition hover:border-violet-400/50"
            style={{ color: 'var(--text-primary)' }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-violet-400" />
            <span>{t.progress.editBtn}</span>
          </button>
        </div>

        <div
          className={`grid gap-5 ${
            visibleStats.length === 1
              ? 'max-w-md'
              : visibleStats.length === 2
                ? 'sm:grid-cols-2'
                : visibleStats.length === 3
                  ? 'sm:grid-cols-3'
                  : 'sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {visibleStats.map((stat) => (
            <TiltCard
              key={stat.id}
              accentColor={stat.accent}
              className="flex flex-col justify-between p-6 text-center sm:p-7"
            >
              <div className="mb-3 flex items-center justify-center">
                <span
                  className="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase"
                  style={{
                    backgroundColor: `${stat.accent}1f`,
                    color: stat.accent,
                    border: `1px solid ${stat.accent}44`,
                  }}
                >
                  {stat.mode === 'number' ? 'LIVE METRIC' : t.progress.descriptiveBadge}
                </span>
              </div>

              <div
                className="text-3xl font-extrabold sm:text-4xl"
                style={{ color: 'var(--text-heading)' }}
              >
                <AnimatedStatValue item={stat} active={visible} lang={lang} />
              </div>

              <div
                className={`mt-2.5 text-xs leading-relaxed sm:text-sm ${
                  lang === 'ar' ? 'font-arabic' : ''
                }`}
                style={{ color: 'var(--text-secondary)' }}
              >
                {lang === 'ar' ? stat.labelAr : stat.labelEn}
              </div>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
