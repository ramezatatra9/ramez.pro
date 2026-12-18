import { useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, FolderPlus, Layers, ShieldCheck } from 'lucide-react';
import type { LangCode, StudioProject } from '../data/studioStore';
import { useReveal } from '../hooks/useReveal';
import { getCopy } from '../i18n/translations';
import { MagneticButton } from './MagneticButton';
import { TiltCard } from './TiltCard';

interface ProjectsSectionProps {
  lang: LangCode;
  projects: StudioProject[];
  onOpenProject: (projectId: string) => void;
  onOpenDashboard: () => void;
  onStartProject: () => void;
}

export function ProjectsSection({
  lang,
  projects,
  onOpenProject,
  onOpenDashboard,
  onStartProject,
}: ProjectsSectionProps) {
  const { ref, visible } = useReveal(0.08);
  const t = getCopy(lang);
  const [selectedType, setSelectedType] = useState<string>('all');

  const projectTypes = useMemo(() => {
    const types = Array.from(new Set(projects.map((p) => p.type).filter(Boolean)));
    return ['all', ...types];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedType === 'all') return projects;
    return projects.filter((p) => p.type === selectedType);
  }, [projects, selectedType]);

  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-6xl px-5 sm:px-8 transition-all duration-1000 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="font-mono-tech text-xs font-semibold tracking-[0.25em] text-blue-400 uppercase">
              {t.projects.kicker}
            </div>
            <h2
              className={`mt-3 font-display text-3xl font-bold sm:text-5xl ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
              style={{ color: 'var(--text-heading)' }}
            >
              {t.projects.title}
            </h2>
            <p
              className={`mt-3 text-sm leading-relaxed sm:text-base ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.projects.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenDashboard}
            data-cursor="Manage"
            className="glass-surface inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition hover:border-cyan-400/50"
            style={{ color: 'var(--text-primary)' }}
          >
            <FolderPlus className="h-4 w-4 text-cyan-400" />
            <span>{t.projects.manageBtn}</span>
          </button>
        </div>

        {/* If no real projects have been added yet — Honest Glass Archive State */}
        {projects.length === 0 ? (
          <TiltCard accentColor="#3b82f6" className="p-8 sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 font-mono-tech text-[11px] font-semibold text-cyan-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{t.projects.emptyBadge}</span>
                </div>

                <h3
                  className={`mt-5 font-display text-2xl font-bold sm:text-4xl ${
                    lang === 'ar' ? 'font-arabic' : ''
                  }`}
                  style={{ color: 'var(--text-heading)' }}
                >
                  {t.projects.emptyTitle}
                </h3>

                <p
                  className={`mt-4 max-w-2xl text-sm leading-relaxed sm:text-base ${
                    lang === 'ar' ? 'font-arabic' : ''
                  }`}
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.projects.emptyDesc}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <MagneticButton
                    onClick={onOpenDashboard}
                    cursorLabel="Add"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_28px_rgba(34,211,238,0.28)]"
                  >
                    <FolderPlus className="h-4 w-4" />
                    <span>{t.projects.emptyPrimary}</span>
                  </MagneticButton>

                  <MagneticButton
                    onClick={onStartProject}
                    cursorLabel="Start"
                    className="glass-surface inline-flex cursor-pointer items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold transition hover:border-violet-400/50"
                  >
                    <span style={{ color: 'var(--text-heading)' }}>{t.projects.emptySecondary}</span>
                    <ArrowUpRight className="h-4 w-4 text-violet-400 rtl:-rotate-90" />
                  </MagneticButton>
                </div>
              </div>

              {/* Clean Futuristic Visual Slot Wireframe */}
              <div className="lg:col-span-4">
                <div className="glass-surface relative overflow-hidden rounded-2xl p-5">
                  <div className="mb-3 flex items-center justify-between border-b border-slate-500/20 pb-2.5">
                    <div className="flex gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-cyan-400/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-blue-500/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-violet-500/70" />
                    </div>
                    <span className="font-mono-tech text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      VERIFIED SLOT
                    </span>
                  </div>
                  <div className="space-y-3 py-2">
                    <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-cyan-400/35 bg-cyan-400/5">
                      <Layers className="h-8 w-8 text-cyan-400/70" />
                    </div>
                    <div className="h-2.5 w-3/4 rounded-full bg-slate-500/20" />
                    <div className="h-2 w-1/2 rounded-full bg-slate-500/15" />
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>
        ) : (
          <>
            {/* Type Filter Tabs */}
            {projectTypes.length > 2 && (
              <div className="mb-8 flex flex-wrap items-center gap-2">
                {projectTypes.map((type) => {
                  const active = selectedType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg'
                          : 'glass-surface hover:border-cyan-400/40'
                      }`}
                      style={{ color: active ? undefined : 'var(--text-secondary)' }}
                    >
                      {type === 'all' ? t.projects.allFilter : type}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Large 3D Tilt Project Cards */}
            <div className="grid gap-7 md:grid-cols-2">
              {filteredProjects.map((project, idx) => {
                const isWide = idx === 0 && filteredProjects.length % 2 === 1;
                const title = lang === 'ar' ? project.titleAr || project.title : project.title;
                const typeLabel = lang === 'ar' ? project.typeAr || project.type : project.type;
                const shortDesc =
                  lang === 'ar'
                    ? project.shortDescAr || project.shortDesc
                    : project.shortDesc;
                const highlights =
                  lang === 'ar' && project.highlightsAr.length > 0
                    ? project.highlightsAr
                    : project.highlights;

                return (
                  <TiltCard
                    key={project.id}
                    accentColor={project.accentColor || '#3b82f6'}
                    cursorLabel="View"
                    onClick={() => onOpenProject(project.id)}
                    className={`group cursor-pointer p-6 sm:p-8 ${isWide ? 'md:col-span-2' : ''}`}
                  >
                    <div
                      className={`flex h-full flex-col justify-between gap-6 ${
                        isWide ? 'lg:flex-row lg:items-center' : ''
                      }`}
                    >
                      {/* Real Project Preview Media */}
                      <div
                        className={`relative overflow-hidden rounded-2xl border border-slate-500/20 bg-slate-950/50 ${
                          isWide ? 'lg:w-1/2' : 'w-full'
                        }`}
                      >
                        {project.coverImage ? (
                          <img
                            src={project.coverImage}
                            alt={title}
                            loading="lazy"
                            className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-64"
                          />
                        ) : (
                          <div className="flex h-56 w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-blue-500/15 via-violet-500/15 to-cyan-400/15 sm:h-64">
                            <Layers className="h-10 w-10 text-cyan-400/80" />
                            <span className="font-mono-tech text-xs text-cyan-300">
                              {typeLabel}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Project Info */}
                      <div className={isWide ? 'lg:w-1/2' : ''}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className="rounded-full px-3 py-1 text-[11px] font-bold"
                            style={{
                              backgroundColor: `${project.accentColor || '#3b82f6'}22`,
                              color: project.accentColor || '#3b82f6',
                              border: `1px solid ${project.accentColor || '#3b82f6'}44`,
                            }}
                          >
                            {typeLabel}
                          </span>
                          {project.year && (
                            <span className="font-mono-tech text-xs" style={{ color: 'var(--text-muted)' }}>
                              {project.year}
                            </span>
                          )}
                        </div>

                        <h3
                          className={`mt-4 flex items-center gap-2 font-display text-2xl font-bold transition-colors group-hover:text-cyan-400 sm:text-3xl ${
                            lang === 'ar' ? 'font-arabic' : ''
                          }`}
                          style={{ color: 'var(--text-heading)' }}
                        >
                          <span>{title}</span>
                          <ArrowUpRight className="h-5 w-5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-rotate-90" />
                        </h3>

                        <p
                          className={`mt-3 text-sm leading-relaxed ${
                            lang === 'ar' ? 'font-arabic' : ''
                          }`}
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {shortDesc}
                        </p>

                        {/* Services & Tech */}
                        {(project.servicesUsed.length > 0 || project.techStack.length > 0) && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {[...project.servicesUsed, ...project.techStack]
                              .slice(0, 6)
                              .map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-lg border border-slate-500/20 bg-slate-500/10 px-2.5 py-1 font-mono-tech text-[11px]"
                                  style={{ color: 'var(--text-secondary)' }}
                                >
                                  {tag}
                                </span>
                              ))}
                          </div>
                        )}

                        {/* Key Highlights preview */}
                        {highlights.length > 0 && (
                          <ul className="mt-4 space-y-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                            {highlights.slice(0, 2).map((h) => (
                              <li key={h} className="flex items-center gap-2">
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: project.accentColor || '#22d3ee' }}
                                />
                                <span className={lang === 'ar' ? 'font-arabic' : ''}>{h}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400">
                            <span>{t.projects.viewDetails}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 rtl:-rotate-90" />
                          </span>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-500/25 px-3 py-1.5 text-xs font-semibold transition hover:border-cyan-400/50"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              <ExternalLink className="h-3.5 w-3.5 text-cyan-400" />
                              <span>{t.projects.liveLink}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
