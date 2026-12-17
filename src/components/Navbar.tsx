import { Globe, Volume2, VolumeX } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

interface NavbarProps {
  activeSection: string;
  soundEnabled: boolean;
  lang: 'en' | 'ar';
  onToggleSound: () => void;
  onToggleLang: () => void;
  onNavigate: (id: string) => void;
}

const NAV_ITEMS = [
  { id: 'hero', en: 'Home', ar: 'الرئيسية' },
  { id: 'about', en: 'About', ar: 'عنّي' },
  { id: 'projects', en: 'Work', ar: 'الأعمال' },
  { id: 'experience', en: 'Journey', ar: 'الخبرة' },
  { id: 'contact', en: 'Contact', ar: 'تواصل' },
];

export function Navbar({
  activeSection,
  soundEnabled,
  lang,
  onToggleSound,
  onToggleLang,
  onNavigate,
}: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex justify-center px-4 pt-4 sm:px-6">
      <nav className="flex w-full max-w-6xl items-center justify-between rounded-2xl border border-white/10 bg-[#070b1a]/70 px-4 py-2.5 backdrop-blur-xl shadow-2xl">
        {/* Brand */}
        <button
          onClick={() => onNavigate('hero')}
          data-cursor="Top"
          className="flex cursor-pointer items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-indigo-400 to-orange-400 font-display text-sm font-extrabold text-slate-950">
            R
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold tracking-tight text-white">
                {PORTFOLIO.brand.domain}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="hidden text-[10px] text-slate-400 sm:block">
              {lang === 'ar' ? PORTFOLIO.brand.availabilityAr : PORTFOLIO.brand.availability}
            </div>
          </div>
        </button>

        {/* Center Links */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                data-cursor="Go"
                className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-white/12 text-white shadow-inner'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {lang === 'ar' ? item.ar : item.en}
              </button>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleLang}
            data-cursor="Lang"
            title="Switch EN / AR"
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 font-mono-tech text-xs font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
          >
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            {lang === 'ar' ? 'EN' : 'AR'}
          </button>

          <button
            onClick={onToggleSound}
            data-cursor="Audio"
            title={soundEnabled ? 'Mute Ambient Sound' : 'Play Ambient Sound'}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              soundEnabled
                ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound'}</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
