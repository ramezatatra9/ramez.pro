import { useMemo, useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';
import { PORTFOLIO, type ProjectItem } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';
import { ProjectVisualPreview } from './ProjectVisualPreview';
import { TiltCard } from './TiltCard';

type FilterKey = 'all' | 'ai' | '3d' | 'systems';

const FILTERS: { key: FilterKey; en: string; ar: string }[] = [
  { key: 'all', en: 'All Projects', ar: 'الكل' },
  { key: 'ai', en: 'AI & Data', ar: 'ذكاء وبيانات' },
  { key: '3d', en: '3D & WebGL', ar: 'رسوميات 3D' },
  { key: 'systems', en: 'Systems & FinTech', ar: 'أنظمة وتقنية مالية' },
];

interface ProjectsSectionProps {
  lang: 'en' | 'ar';
  onSelectProject: (project: ProjectItem) => void;
  onHoverProject: (project: ProjectItem | null) => void;
}

export function ProjectsSection({
  lang,
  onSelectProject,
  onHoverProject,
}: ProjectsSectionProps) {
  const { ref, visible } = useReveal(0.08);
  const [filter, setFilter] = useState<FilterKey>('all');

  const filteredProjects = useMemo(() => {
    if (filter === 'all') return PORTFOLIO.projects;
    if (filter === 'ai') {
      return PORTFOLIO.projects.filter(
        (p) => p.category.includes('AI') || p.category.includes('Data'),
      );
    }
    if (filter === '3d') {
      return PORTFOLIO.projects.filter((p) => p.category.includes('WebGL'));
    }
    return PORTFOLIO.projects.filter(
      (p) => p.category.includes('Developer') || p.category.includes('FinTech'),
    );
  }, [filter]);

  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="font-mono-tech text-xs font-semibold tracking-[0.25em] text-cyan-300 uppercase">
              02 / SELECTED WORK
            </div>
            <h2
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              className={`mt-3 font-display text-3xl font-bold text-white sm:text-5xl ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
            >
              {lang === 'ar' ? 'مشاريع ومنصات مختارة' : 'Featured Builds & Systems'}
            </h2>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono-tech text-xs text-slate-300 backdrop-blur-md">
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            {lang === 'ar'
              ? 'مرّر الماوس لتغيير ألوان العالم 3D'
              : 'HOVER A CARD TO SHIFT THE 3D FIELD'}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                data-cursor="Filter"
                className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  lang === 'ar' ? 'font-arabic' : ''
                } ${
                  active
                    ? 'bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20'
                    : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {lang === 'ar' ? f.ar : f.en}
              </button>
            );
          })}
        </div>

        {/* Interactive Projects Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {filteredProjects.map((project, idx) => {
            const isHeroSpan = idx === 0 && filteredProjects.length % 2 === 1;
            return (
              <TiltCard
                key={project.id}
                accentColor={project.accentColor}
                cursorLabel="Inspect"
                onClick={() => onSelectProject(project)}
                onMouseEnter={() => onHoverProject(project)}
                onMouseLeave={() => onHoverProject(null)}
                className={`group cursor-pointer p-6 sm:p-8 ${
                  isHeroSpan ? 'md:col-span-2' : ''
                }`}
              >
                <div
                  className={`flex h-full flex-col justify-between gap-6 ${
                    isHeroSpan ? 'md:flex-row md:items-center' : ''
                  }`}
                >
                  <div className={isHeroSpan ? 'md:max-w-xl' : ''}>
                    <ProjectVisualPreview project={project} />
                    {/* Top Row */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="font-mono-tech text-xs font-bold"
                          style={{ color: project.accentColor }}
                        >
                          {project.number}
                        </span>
                        <span
                          className="rounded-full px-3 py-0.5 text-[11px] font-bold"
                          style={{
                            backgroundColor: `${project.accentColor}20`,
                            color: project.accentColor,
                            border: `1px solid ${project.accentColor}44`,
                          }}
                        >
                          {project.category}
                        </span>
                      </div>
                      <span className="font-mono-tech text-xs text-slate-400">{project.year}</span>
                    </div>

                    {/* Title */}
                    <h3 className="mt-4 flex items-center gap-2 font-display text-2xl font-bold text-white transition-colors group-hover:text-cyan-200 sm:text-3xl">
                      {project.title}
                      <ArrowUpRight className="h-5 w-5 opacity-50 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100" />
                    </h3>
                    <p className="mt-1 text-sm font-medium text-slate-400">{project.subtitle}</p>

                    <p
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      className={`mt-4 text-sm leading-relaxed text-slate-300 ${
                        lang === 'ar' ? 'font-arabic' : ''
                      }`}
                    >
                      {lang === 'ar' ? project.descriptionAr : project.description}
                    </p>

                    {/* Tech Pills */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.techStack.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-1 font-mono-tech text-[11px] text-slate-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Right / Bottom Live Telemetry Preview Card */}
                  <div
                    className={`grid grid-cols-3 gap-2.5 rounded-2xl border border-white/10 bg-[#060a17]/80 p-4 ${
                      isHeroSpan ? 'md:w-80 md:shrink-0 md:grid-cols-1 md:gap-3' : ''
                    }`}
                  >
                    {project.metrics.map((m) => (
                      <div
                        key={m.label}
                        className={
                          isHeroSpan
                            ? 'flex items-center justify-between border-b border-white/5 pb-2 last:border-none last:pb-0'
                            : 'text-center'
                        }
                      >
                        <div className="text-[11px] text-slate-400">{m.label}</div>
                        <div
                          className="font-mono-tech text-base font-bold sm:text-lg"
                          style={{ color: project.accentColor }}
                        >
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
