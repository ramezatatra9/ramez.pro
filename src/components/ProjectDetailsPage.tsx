import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Sparkles,
} from 'lucide-react';
import type { LangCode, StudioProject } from '../data/studioStore';
import { getCopy } from '../i18n/translations';
import { MagneticButton } from './MagneticButton';
import { TiltCard } from './TiltCard';

interface ProjectDetailsPageProps {
  project: StudioProject | undefined;
  allProjects: StudioProject[];
  lang: LangCode;
  onBack: () => void;
  onOpenProject: (id: string) => void;
  onStartSimilar: () => void;
}

export function ProjectDetailsPage({
  project,
  allProjects,
  lang,
  onBack,
  onOpenProject,
  onStartSimilar,
}: ProjectDetailsPageProps) {
  const t = getCopy(lang);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  if (!project) {
    return (
      <main className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-5 pt-28 pb-16 text-center">
        <div className="glass-surface-strong rounded-3xl p-8 sm:p-12">
          <Layers className="mx-auto h-10 w-10 text-cyan-400" />
          <h1
            className={`mt-4 font-display text-2xl font-bold sm:text-3xl ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
            style={{ color: 'var(--text-heading)' }}
          >
            {lang === 'ar' ? 'المشروع غير موجود' : 'Project Not Found'}
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar'
              ? 'قد يكون تم حذف هذا المشروع أو تغيير رابطه.'
              : 'This project may have been removed or its link changed.'}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 text-xs font-bold text-slate-950"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{lang === 'ar' ? 'العودة إلى المشاريع' : 'Back to Projects'}</span>
          </button>
        </div>
      </main>
    );
  }

  const title = lang === 'ar' ? project.titleAr || project.title : project.title;
  const typeLabel = lang === 'ar' ? project.typeAr || project.type : project.type;
  const shortDesc = lang === 'ar' ? project.shortDescAr || project.shortDesc : project.shortDesc;
  const fullDesc = lang === 'ar' ? project.fullDescAr || project.fullDesc : project.fullDesc;
  const highlights =
    lang === 'ar' && project.highlightsAr.length > 0 ? project.highlightsAr : project.highlights;

  const images = [project.coverImage, ...project.galleryImages].filter((img) => img && img.trim());
  const currentImg = images[activeImageIdx] || images[0] || '';

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const prevProject =
    allProjects.length > 1
      ? allProjects[(currentIndex - 1 + allProjects.length) % allProjects.length]
      : null;
  const nextProject =
    allProjects.length > 1 ? allProjects[(currentIndex + 1) % allProjects.length] : null;

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-6xl px-5 pt-28 pb-24 sm:px-8">
      {/* Top Breadcrumb & Back */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          data-cursor="Back"
          className="glass-surface inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition hover:border-cyan-400/50"
          style={{ color: 'var(--text-primary)' }}
        >
          <ArrowLeft className="h-4 w-4 text-cyan-400 rtl:rotate-180" />
          <span>{lang === 'ar' ? 'العودة إلى المشاريع' : 'Back to Projects'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.3)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{t.projects.liveLink}</span>
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="glass-surface inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold hover:border-cyan-400/50"
              style={{ color: 'var(--text-primary)' }}
            >
              <Github className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'الكود المصدري' : 'Repository'}</span>
            </a>
          )}
        </div>
      </div>

      {/* Header Glass Hero */}
      <TiltCard accentColor={project.accentColor || '#3b82f6'} className="p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="rounded-full px-3.5 py-1 text-xs font-bold"
            style={{
              backgroundColor: `${project.accentColor || '#3b82f6'}24`,
              color: project.accentColor || '#3b82f6',
              border: `1px solid ${project.accentColor || '#3b82f6'}55`,
            }}
          >
            {typeLabel}
          </span>
          {project.year && (
            <span className="rounded-full border border-slate-500/20 bg-slate-500/10 px-3 py-1 font-mono-tech text-xs" style={{ color: 'var(--text-secondary)' }}>
              {project.year}
            </span>
          )}
        </div>

        <h1
          className={`mt-5 font-display text-3xl font-extrabold sm:text-5xl ${
            lang === 'ar' ? 'font-arabic' : ''
          }`}
          style={{ color: 'var(--text-heading)' }}
        >
          {title}
        </h1>

        <p
          className={`mt-3 max-w-3xl text-base leading-relaxed sm:text-lg ${
            lang === 'ar' ? 'font-arabic' : ''
          }`}
          style={{ color: 'var(--text-secondary)' }}
        >
          {shortDesc}
        </p>

        {/* Media Gallery */}
        {currentImg && (
          <div className="mt-8 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-500/25 bg-slate-950/60">
              <img
                src={currentImg}
                alt={title}
                className="max-h-[540px] w-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="flex flex-wrap gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`cursor-pointer overflow-hidden rounded-xl border transition ${
                      activeImageIdx === idx
                        ? 'border-cyan-400 ring-2 ring-cyan-400/40'
                        : 'border-slate-500/25 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${title} ${idx + 1}`}
                      loading="lazy"
                      className="h-16 w-24 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </TiltCard>

      {/* Details Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="glass-surface rounded-3xl p-6 sm:p-8">
            <h2
              className={`font-display text-lg font-bold ${lang === 'ar' ? 'font-arabic' : ''}`}
              style={{ color: 'var(--text-heading)' }}
            >
              {lang === 'ar' ? 'نظرة تفصيلية على المشروع' : 'Project Overview'}
            </h2>
            <p
              className={`mt-4 whitespace-pre-line text-sm leading-relaxed sm:text-base ${
                lang === 'ar' ? 'font-arabic' : ''
              }`}
              style={{ color: 'var(--text-secondary)' }}
            >
              {fullDesc || shortDesc}
            </p>
          </div>

          {highlights.length > 0 && (
            <div className="glass-surface rounded-3xl p-6 sm:p-8">
              <h2
                className={`font-display text-lg font-bold ${lang === 'ar' ? 'font-arabic' : ''}`}
                style={{ color: 'var(--text-heading)' }}
              >
                {t.projects.highlightsLabel}
              </h2>
              <ul className="mt-4 space-y-3">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm" style={{ color: 'var(--text-primary)' }}>
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: project.accentColor || '#22d3ee' }}
                    />
                    <span className={lang === 'ar' ? 'font-arabic' : ''}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sidebar: Services, Tech Stack & CTA */}
        <div className="space-y-6 lg:col-span-4">
          {project.servicesUsed.length > 0 && (
            <div className="glass-surface rounded-3xl p-6">
              <h3 className="font-mono-tech text-xs font-bold uppercase tracking-wider text-cyan-400">
                {t.projects.servicesLabel}
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.servicesUsed.map((s) => (
                  <span
                    key={s}
                    className="rounded-xl border border-slate-500/20 bg-slate-500/10 px-3 py-1.5 text-xs font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {project.techStack.length > 0 && (
            <div className="glass-surface rounded-3xl p-6">
              <h3 className="font-mono-tech text-xs font-bold uppercase tracking-wider text-violet-400">
                {t.projects.techLabel}
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-xl border border-slate-500/20 bg-slate-500/10 px-3 py-1.5 font-mono-tech text-xs"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="glass-surface rounded-3xl p-6">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
              <Sparkles className="h-4 w-4" />
              <span>{lang === 'ar' ? 'هل تريد مشروعاً مشابهاً؟' : 'Want a similar solution?'}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar'
                ? 'شاركنا فكرتك لنبنيها بتخطيط منظم وتطوير مدعوم بالذكاء الاصطناعي.'
                : 'Share your requirements and let Ramez Pro build your tailored digital product.'}
            </p>
            <MagneticButton
              onClick={onStartSimilar}
              className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-5 py-3 text-xs font-bold text-slate-950"
            >
              <span>{t.hero.ctaSecondary}</span>
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Prev / Next Navigation */}
      {(prevProject || nextProject) && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-500/20 pt-6">
          {prevProject ? (
            <button
              type="button"
              onClick={() => {
                setActiveImageIdx(0);
                onOpenProject(prevProject.id);
              }}
              className="glass-surface inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold hover:border-cyan-400/50"
              style={{ color: 'var(--text-primary)' }}
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              <span>{lang === 'ar' ? prevProject.titleAr || prevProject.title : prevProject.title}</span>
            </button>
          ) : (
            <div />
          )}

          {nextProject && (
            <button
              type="button"
              onClick={() => {
                setActiveImageIdx(0);
                onOpenProject(nextProject.id);
              }}
              className="glass-surface inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold hover:border-cyan-400/50"
              style={{ color: 'var(--text-primary)' }}
            >
              <span>{lang === 'ar' ? nextProject.titleAr || nextProject.title : nextProject.title}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          )}
        </div>
      )}
    </main>
  );
}
