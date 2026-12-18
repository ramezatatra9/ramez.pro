import { useState } from 'react';
import { Globe, Menu, Moon, Sparkles, Sun, Volume2, VolumeX, X } from 'lucide-react';
import type { LangCode, ThemeMode } from '../data/studioStore';
import { getCopy } from '../i18n/translations';

interface NavbarProps {
  activeSection: string;
  currentRoute: string;
  soundEnabled: boolean;
  lang: LangCode;
  theme: ThemeMode;
  onToggleSound: () => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onNavigateSection: (id: string) => void;
}

export function Navbar({
  activeSection,
  currentRoute,
  soundEnabled,
  lang,
  theme,
  onToggleSound,
  onToggleLang,
  onToggleTheme,
  onNavigateSection,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = getCopy(lang);
  const isHome = currentRoute === '/';

  const navItems = [
    { id: 'hero', label: t.nav.home },
    { id: 'services', label: t.nav.services },
    { id: 'projects', label: t.nav.projects },
    { id: 'workflow', label: t.nav.workflow },
    { id: 'ai-workflow', label: t.nav.ai },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
  ];

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex flex-col items-center px-4 pt-4 sm:px-6">
      <nav className="glass-surface-strong flex w-full max-w-6xl items-center justify-between rounded-2xl px-3.5 py-2.5 sm:px-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleLinkClick('hero')}
          data-cursor="Home"
          className="flex cursor-pointer items-center gap-2.5 text-start"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-500 text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.3)]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className="font-display text-sm font-bold tracking-tight"
                style={{ color: 'var(--text-heading)' }}
              >
                Ramez Pro
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
            </div>
            <div className="hidden text-[10px] sm:block" style={{ color: 'var(--text-muted)' }}>
              {t.brandBadge}
            </div>
          </div>
        </button>

        {/* Center Navigation Links (Desktop) */}
        <div className="hidden items-center gap-0.5 lg:flex">
          {navItems.map((item) => {
            const active = isHome && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                data-cursor="Go"
                className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  lang === 'ar' ? 'font-arabic' : ''
                } ${
                  active
                    ? 'bg-gradient-to-r from-cyan-400/20 to-violet-500/20 text-cyan-400 ring-1 ring-cyan-400/35'
                    : 'hover:bg-slate-500/10'
                }`}
                style={{ color: active ? undefined : 'var(--text-secondary)' }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Right Controls (Theme, Lang, Audio — NO Cmd+K, NO Dashboard) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            data-cursor="Theme"
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-500/20 bg-slate-500/10 px-2.5 py-1.5 text-xs font-semibold transition hover:border-violet-400/50"
            style={{ color: 'var(--text-primary)' }}
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-violet-600" />
            )}
            <span className="hidden md:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            data-cursor="Lang"
            title="Switch English / العربية"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-500/20 bg-slate-500/10 px-2.5 py-1.5 font-mono-tech text-xs font-semibold transition hover:border-cyan-400/50"
            style={{ color: 'var(--text-primary)' }}
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <span>{lang === 'ar' ? 'EN' : 'AR'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            data-cursor="Audio"
            aria-label={soundEnabled ? 'Mute Audio' : 'Enable Ambient Audio'}
            title={soundEnabled ? 'Mute Audio' : 'Play Ambient Audio'}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
              soundEnabled
                ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-400'
                : 'border-slate-500/20 bg-slate-500/10 hover:border-cyan-400/40'
            }`}
            style={{ color: soundEnabled ? undefined : 'var(--text-secondary)' }}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle Menu"
            className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-500/20 bg-slate-500/10 p-1.5 lg:hidden"
            style={{ color: 'var(--text-primary)' }}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Glass Drawer */}
      {mobileOpen && (
        <div className="glass-surface-strong mt-2 w-full max-w-6xl rounded-2xl p-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const active = isHome && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`cursor-pointer rounded-xl px-3 py-2.5 text-start text-xs font-semibold transition ${
                    lang === 'ar' ? 'font-arabic' : ''
                  } ${
                    active
                      ? 'bg-cyan-400/20 text-cyan-400 ring-1 ring-cyan-400/40'
                      : 'bg-slate-500/10 hover:bg-slate-500/20'
                  }`}
                  style={{ color: active ? undefined : 'var(--text-primary)' }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
