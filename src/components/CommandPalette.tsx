import { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Copy,
  Globe,
  Layers,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import type { LangCode, StudioProject, ThemeMode } from '../data/studioStore';

interface CommandPaletteProps {
  open: boolean;
  lang: LangCode;
  theme: ThemeMode;
  projects: StudioProject[];
  email: string;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenProject: (projectId: string) => void;
  onOpenDashboard: () => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onToggleSound: () => void;
  onCopyEmail: () => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: 'nav' | 'project' | 'dashboard' | 'theme' | 'lang' | 'sound' | 'copy';
  run: () => void;
}

export function CommandPalette({
  open,
  lang,
  theme,
  projects,
  email,
  onClose,
  onNavigateSection,
  onOpenProject,
  onOpenDashboard,
  onToggleTheme,
  onToggleLang,
  onToggleSound,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: 'nav-hero',
        group: 'Navigation',
        label: lang === 'ar' ? 'الرئيسية — Hero' : 'Go to Hero',
        hint: '00',
        icon: 'nav',
        run: () => onNavigateSection('hero'),
      },
      {
        id: 'nav-services',
        group: 'Navigation',
        label: lang === 'ar' ? 'خدماتنا — Our Services' : 'Go to Our Services',
        hint: '01',
        icon: 'nav',
        run: () => onNavigateSection('services'),
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        label: lang === 'ar' ? 'المشاريع — Featured Projects' : 'Go to Featured Projects',
        hint: '02',
        icon: 'nav',
        run: () => onNavigateSection('projects'),
      },
      {
        id: 'nav-workflow',
        group: 'Navigation',
        label: lang === 'ar' ? 'منهجية العمل — How We Work' : 'Go to How We Work',
        hint: '03',
        icon: 'nav',
        run: () => onNavigateSection('workflow'),
      },
      {
        id: 'nav-ai',
        group: 'Navigation',
        label: lang === 'ar' ? 'الذكاء الاصطناعي — AI Workflow' : 'Go to AI-Powered Workflow',
        hint: '04',
        icon: 'nav',
        run: () => onNavigateSection('ai-workflow'),
      },
      {
        id: 'nav-progress',
        group: 'Navigation',
        label: lang === 'ar' ? 'المؤشرات — Our Progress' : 'Go to Our Progress',
        hint: '05',
        icon: 'nav',
        run: () => onNavigateSection('progress'),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        label: lang === 'ar' ? 'عنّا — About Ramez Pro' : 'Go to About Ramez Pro',
        hint: '06',
        icon: 'nav',
        run: () => onNavigateSection('about'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        label: lang === 'ar' ? 'تواصل معنا — Contact' : 'Go to Contact Section',
        hint: '07',
        icon: 'nav',
        run: () => onNavigateSection('contact'),
      },
      ...projects.map((p) => ({
        id: `proj-${p.id}`,
        group: 'Projects',
        label: lang === 'ar' ? p.titleAr || p.title : p.title,
        hint: p.type,
        icon: 'project' as const,
        run: () => onOpenProject(p.id),
      })),
      {
        id: 'act-dashboard',
        group: 'Studio',
        label:
          lang === 'ar'
            ? 'فتح لوحة تحكم الاستوديو (المشاريع والإحصائيات والطلبات)'
            : 'Open Studio Control Panel (Projects, Metrics & Inbox)',
        hint: 'Panel',
        icon: 'dashboard',
        run: onOpenDashboard,
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label:
          theme === 'dark'
            ? lang === 'ar'
              ? 'التبديل إلى الوضع النهاري (Light Mode)'
              : 'Switch to Light Mode'
            : lang === 'ar'
              ? 'التبديل إلى الوضع الليلي (Dark Mode)'
              : 'Switch to Dark Mode',
        hint: 'Theme',
        icon: 'theme',
        run: onToggleTheme,
      },
      {
        id: 'act-lang',
        group: 'Actions',
        label: lang === 'ar' ? 'Switch Language to English' : 'التبديل إلى اللغة العربية',
        hint: 'EN / AR',
        icon: 'lang',
        run: onToggleLang,
      },
      {
        id: 'act-sound',
        group: 'Actions',
        label: lang === 'ar' ? 'تشغيل / كتم الصوت المحيطي' : 'Toggle Ambient Audio',
        hint: 'Audio',
        icon: 'sound',
        run: onToggleSound,
      },
      {
        id: 'act-email',
        group: 'Actions',
        label: `${lang === 'ar' ? 'نسخ البريد الإلكتروني' : 'Copy Email'} (${email})`,
        hint: 'Copy',
        icon: 'copy',
        run: onCopyEmail,
      },
    ],
    [
      lang,
      theme,
      projects,
      email,
      onNavigateSection,
      onOpenProject,
      onOpenDashboard,
      onToggleTheme,
      onToggleLang,
      onToggleSound,
      onCopyEmail,
    ],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        i.hint.toLowerCase().includes(q),
    );
  }, [items, query]);

  if (!open) return null;

  const renderIcon = (kind: CommandItem['icon']) => {
    switch (kind) {
      case 'nav':
        return <Compass className="h-4 w-4 text-cyan-400" />;
      case 'project':
        return <Layers className="h-4 w-4 text-blue-400" />;
      case 'dashboard':
        return <SlidersHorizontal className="h-4 w-4 text-violet-400" />;
      case 'theme':
        return theme === 'dark' ? (
          <Sun className="h-4 w-4 text-amber-400" />
        ) : (
          <Moon className="h-4 w-4 text-violet-500" />
        );
      case 'lang':
        return <Globe className="h-4 w-4 text-emerald-400" />;
      case 'sound':
        return <Volume2 className="h-4 w-4 text-cyan-400" />;
      case 'copy':
        return <Copy className="h-4 w-4 text-blue-400" />;
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-24 backdrop-blur-xl"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-surface-strong w-full max-w-xl overflow-hidden rounded-3xl"
      >
        <div className="flex items-center gap-3 border-b border-slate-500/20 px-4 py-3.5">
          <Search className="h-4 w-4 text-cyan-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'ابحث عن قسم، مشروع، أو إجراء...'
                : 'Jump to a section, project, or studio action...'
            }
            className="w-full bg-transparent text-sm focus:outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-500/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              {lang === 'ar' ? 'لا توجد نتائج مطابقة.' : 'No matching commands found.'}
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.run();
                  onClose();
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-start transition hover:bg-slate-500/10"
              >
                <div className="flex items-center gap-3">
                  {renderIcon(item.icon)}
                  <div>
                    <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      {item.label}
                    </div>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {item.group}
                    </div>
                  </div>
                </div>
                <span
                  className="rounded-lg bg-slate-500/15 px-2 py-0.5 font-mono-tech text-[10px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.hint}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
