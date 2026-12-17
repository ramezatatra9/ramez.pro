import { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Copy,
  FileText,
  Globe,
  Layers,
  Palette,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { PORTFOLIO, type ProjectItem } from '../data/portfolio';

export type ThemePreset = 'midnight' | 'obsidian' | 'nebula';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenResume: () => void;
  onCycleTheme: () => void;
  onToggleLang: () => void;
  onToggleSound: () => void;
  onCopyEmail: () => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: 'nav' | 'project' | 'resume' | 'theme' | 'lang' | 'sound' | 'copy';
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigate,
  onSelectProject,
  onOpenResume,
  onCycleTheme,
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
        label: 'Go to Hero',
        hint: 'Top',
        icon: 'nav',
        run: () => onNavigate('hero'),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        label: 'Go to About & Skills',
        hint: '01',
        icon: 'nav',
        run: () => onNavigate('about'),
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        label: 'Go to Selected Work',
        hint: '02',
        icon: 'nav',
        run: () => onNavigate('projects'),
      },
      {
        id: 'nav-exp',
        group: 'Navigation',
        label: 'Go to Engineering Journey',
        hint: '03',
        icon: 'nav',
        run: () => onNavigate('experience'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        label: 'Go to Contact Portal',
        hint: '04',
        icon: 'nav',
        run: () => onNavigate('contact'),
      },
      ...PORTFOLIO.projects.map((p) => ({
        id: `proj-${p.id}`,
        group: 'Projects',
        label: p.title,
        hint: p.category,
        icon: 'project' as const,
        run: () => onSelectProject(p),
      })),
      {
        id: 'act-resume',
        group: 'Actions',
        label: 'Open Interactive Resume / CV (Print PDF)',
        hint: 'CV',
        icon: 'resume',
        run: onOpenResume,
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: 'Switch Visual Theme (Midnight / Obsidian / Nebula)',
        hint: 'Theme',
        icon: 'theme',
        run: onCycleTheme,
      },
      {
        id: 'act-lang',
        group: 'Actions',
        label: 'Toggle Language (English / العربية)',
        hint: 'EN / AR',
        icon: 'lang',
        run: onToggleLang,
      },
      {
        id: 'act-sound',
        group: 'Actions',
        label: 'Toggle Soothing Ambient Music',
        hint: 'Audio',
        icon: 'sound',
        run: onToggleSound,
      },
      {
        id: 'act-email',
        group: 'Actions',
        label: `Copy Email (${PORTFOLIO.brand.email})`,
        hint: 'Clipboard',
        icon: 'copy',
        run: onCopyEmail,
      },
    ],
    [
      onNavigate,
      onSelectProject,
      onOpenResume,
      onCycleTheme,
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
        return <Layers className="h-4 w-4 text-indigo-400" />;
      case 'resume':
        return <FileText className="h-4 w-4 text-purple-300" />;
      case 'theme':
        return <Palette className="h-4 w-4 text-amber-400" />;
      case 'lang':
        return <Globe className="h-4 w-4 text-emerald-400" />;
      case 'sound':
        return <Volume2 className="h-4 w-4 text-cyan-300" />;
      case 'copy':
        return <Copy className="h-4 w-4 text-orange-400" />;
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#040712]/75 px-4 pt-24 backdrop-blur-xl"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/15 bg-[#0a1024] shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
          <Search className="h-4 w-4 text-cyan-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, project, or action..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No matching commands found.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  item.run();
                  onClose();
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition hover:bg-white/8"
              >
                <div className="flex items-center gap-3">
                  {renderIcon(item.icon)}
                  <div>
                    <div className="text-sm font-medium text-slate-100">{item.label}</div>
                    <div className="text-[10px] text-slate-500">{item.group}</div>
                  </div>
                </div>
                <span className="rounded-lg bg-white/5 px-2 py-0.5 font-mono-tech text-[10px] text-slate-400">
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
