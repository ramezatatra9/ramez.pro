import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Github, X } from 'lucide-react';
import { PORTFOLIO, type ProjectItem } from '../data/portfolio';

interface ProjectModalProps {
  project: ProjectItem;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectModal({ project, onClose, onSelectProject }: ProjectModalProps) {
  const index = PORTFOLIO.projects.findIndex((p) => p.id === project.id);
  const prevProject =
    PORTFOLIO.projects[(index - 1 + PORTFOLIO.projects.length) % PORTFOLIO.projects.length];
  const nextProject = PORTFOLIO.projects[(index + 1) % PORTFOLIO.projects.length];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-700/80 bg-[#0b1226] shadow-2xl"
      >
        {/* Top Accent Banner */}
        <div
          className="relative overflow-hidden border-b border-slate-800 px-6 py-6 sm:px-8"
          style={{
            background: `linear-gradient(135deg, ${project.accentColor}22 0%, rgba(11,18,38,0.95) 65%)`,
          }}
        >
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer absolute right-5 top-5 rounded-xl border border-slate-700/80 bg-slate-900/80 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2.5 pr-10">
            <span
              className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
              style={{
                backgroundColor: `${project.accentColor}26`,
                color: project.accentColor,
                border: `1px solid ${project.accentColor}66`,
              }}
            >
              {project.category}
            </span>
            <span className="rounded-full bg-slate-800/80 px-3 py-1 font-mono-tech text-xs text-slate-300">
              {project.year}
            </span>
            <span className="rounded-full bg-slate-800/80 px-3 py-1 text-xs text-slate-300">
              {project.role}
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-bold text-white sm:text-4xl">{project.title}</h2>
          <p className="mt-1 text-sm font-medium text-slate-300 sm:text-base">{project.subtitle}</p>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Key Metrics */}
          <div className="grid grid-cols-3 gap-3">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center"
              >
                <div
                  className="font-mono-tech text-xl font-bold sm:text-2xl"
                  style={{ color: project.accentColor }}
                >
                  {m.value}
                </div>
                <div className="mt-1 text-xs text-slate-400">{m.label}</div>
              </div>
            ))}
          </div>

          {/* Descriptions (EN + AR) */}
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
              {project.description}
            </p>
            <p
              dir="rtl"
              className="font-arabic rounded-2xl border border-slate-800/80 bg-slate-900/40 px-4 py-3 text-sm leading-relaxed text-slate-300"
            >
              {project.descriptionAr}
            </p>
          </div>

          {/* Engineering Highlights */}
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Architecture &amp; Key Highlights
            </h3>
            <ul className="space-y-2.5">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: project.accentColor }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              Tech Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-xl border border-slate-700/80 bg-slate-900 px-3 py-1.5 font-mono-tech text-xs font-semibold text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Links & Project Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                style={{ backgroundColor: project.accentColor }}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:opacity-90"
              >
                <ExternalLink className="h-4 w-4" />
                Live Project
              </a>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
              >
                <Github className="h-4 w-4" />
                Source Code
              </a>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onSelectProject(prevProject)}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-600 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                onClick={() => onSelectProject(nextProject)}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-600 hover:text-white"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
