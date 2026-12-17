import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { PORTFOLIO, type ProjectItem } from './data/portfolio';
import { ScrollWorld } from './scene/ScrollWorld';
import { AmbientAudio } from './audio/AmbientAudio';
import { Preloader } from './components/Preloader';
import { MagneticCursor } from './components/MagneticCursor';
import { Navbar } from './components/Navbar';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { WaveVisualizer } from './components/WaveVisualizer';
import { CommandPalette, type ThemePreset } from './components/CommandPalette';
import { ClickRipple } from './components/ClickRipple';
import { ResumeModal } from './components/ResumeModal';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ContactSection } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';

const THEME_CONFIG: Record<
  ThemePreset,
  { bg: string; fog: string; orb1: string; orb2: string; accent: [string, string] }
> = {
  midnight: {
    bg: '#060916',
    fog: '#060916',
    orb1: 'rgba(34, 211, 238, 0.08)',
    orb2: 'rgba(99, 102, 241, 0.09)',
    accent: ['#22d3ee', '#818cf8'],
  },
  obsidian: {
    bg: '#0c0a09',
    fog: '#0c0a09',
    orb1: 'rgba(251, 146, 60, 0.09)',
    orb2: 'rgba(244, 63, 94, 0.08)',
    accent: ['#fb923c', '#f43f5e'],
  },
  nebula: {
    bg: '#090717',
    fog: '#090717',
    orb1: 'rgba(168, 85, 247, 0.1)',
    orb2: 'rgba(20, 184, 166, 0.08)',
    accent: ['#c084fc', '#2dd4bf'],
  },
};

const SECTION_PALETTES: Record<string, [string, string]> = {
  hero: ['#22d3ee', '#818cf8'],
  about: ['#a855f7', '#22d3ee'],
  projects: ['#38bdf8', '#f43f5e'],
  experience: ['#818cf8', '#10b981'],
  contact: ['#f97316', '#f43f5e'],
};

const SECTION_IDS = ['hero', 'about', 'projects', 'experience', 'contact'];
const THEME_ORDER: ThemePreset[] = ['midnight', 'obsidian', 'nebula'];

export function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<ScrollWorld | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<AmbientAudio | null>(null);

  const [preloaderDone, setPreloaderDone] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [theme, setTheme] = useState<ThemePreset>('midnight');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  }, []);

  // Initialize 3D WebGL Scene + Soothing Ambient Audio + Lenis Smooth Inertial Scroll
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const world = new ScrollWorld(host);
    worldRef.current = world;

    const audio = new AmbientAudio();
    audioRef.current = audio;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ({ scroll, limit, velocity }) => {
      const progress = limit > 0 ? scroll / limit : 0;
      setScrollProgress(progress);
      setScrollVelocity(velocity);
      world.setScrollState(progress, velocity);
      audio.updateScroll(progress, velocity);

      const mid = window.innerHeight * 0.45;
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el && el.getBoundingClientRect().top <= mid) {
          setActiveSection(SECTION_IDS[i]);
          break;
        }
      }
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      world.dispose();
      audio.dispose();
      lenisRef.current = null;
      worldRef.current = null;
      audioRef.current = null;
    };
  }, []);

  // Global Cmd/Ctrl + K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync 3D shader & fog colors with theme + active section + hovered project
  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;
    const cfg = THEME_CONFIG[theme];
    world.setFogColor(cfg.fog);

    if (hoveredProject) {
      world.setAccentColors(hoveredProject.accentColor, hoveredProject.secondaryColor);
    } else if (theme !== 'midnight' && activeSection === 'hero') {
      world.setAccentColors(cfg.accent[0], cfg.accent[1]);
    } else {
      const [primary, secondary] = SECTION_PALETTES[activeSection] || cfg.accent;
      world.setAccentColors(primary, secondary);
    }
  }, [activeSection, hoveredProject, theme]);

  // Pause Lenis background scroll while modal or command palette is open
  useEffect(() => {
    if (selectedProject || commandOpen || resumeOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [selectedProject, commandOpen, resumeOpen]);

  const handleNavigate = useCallback((id: string) => {
    audioRef.current?.playChime(659.25);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: 0 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleToggleSound = useCallback(() => {
    if (!audioRef.current) return;
    const next = audioRef.current.toggle();
    setSoundEnabled(next);
    showToast(next ? 'Ambient Soundscape: On' : 'Ambient Soundscape: Muted');
  }, [showToast]);

  const handleToggleLang = useCallback(() => {
    audioRef.current?.playChime(783.99);
    setLang((prev) => {
      const next = prev === 'en' ? 'ar' : 'en';
      showToast(next === 'ar' ? 'تم التبديل إلى العربية' : 'Switched to English');
      return next;
    });
  }, [showToast]);

  const handleCycleTheme = useCallback(() => {
    audioRef.current?.playChime(587.33);
    setTheme((prev) => {
      const next = THEME_ORDER[(THEME_ORDER.indexOf(prev) + 1) % THEME_ORDER.length];
      showToast(`Theme: ${next.charAt(0).toUpperCase() + next.slice(1)}`);
      return next;
    });
  }, [showToast]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO.brand.email);
      audioRef.current?.playChime(880);
      showToast(`Copied ${PORTFOLIO.brand.email}`);
    } catch {
      showToast(PORTFOLIO.brand.email);
    }
  }, [showToast]);

  const themeCfg = THEME_CONFIG[theme];

  return (
    <div
      className="relative min-h-screen text-slate-100 transition-colors duration-700"
      style={{ backgroundColor: themeCfg.bg }}
    >
      {/* Fixed 3D WebGL Morphing Core & Starfield Backdrop */}
      <div ref={canvasHostRef} className="pointer-events-none fixed inset-0 z-0" />

      {/* Soft Velvety Aurora Depth Layers */}
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        <div
          className="absolute -left-32 -top-32 h-[34rem] w-[34rem] rounded-full blur-[120px] transition-colors duration-700"
          style={{ backgroundColor: themeCfg.orb1 }}
        />
        <div
          className="absolute right-[-10%] top-[35%] h-[36rem] w-[36rem] rounded-full blur-[130px] transition-colors duration-700"
          style={{ backgroundColor: themeCfg.orb2 }}
        />
        <div
          className="absolute bottom-[-12%] left-[25%] h-[30rem] w-[30rem] rounded-full blur-[120px] transition-colors duration-700"
          style={{ backgroundColor: themeCfg.orb1 }}
        />
      </div>

      {/* Subtle Ambient Vignette & Micro-Dot Texture */}
      <div className="noise-overlay pointer-events-none fixed inset-0 z-[1] opacity-30" />
      <div
        className="pointer-events-none fixed inset-0 z-[1] transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at center, transparent 32%, ${themeCfg.bg} 115%)`,
        }}
      />

      {/* Custom Magnetic Cursor & Click Ripples */}
      <MagneticCursor />
      <ClickRipple onBurst={() => worldRef.current?.triggerPulse()} />

      {/* Preloader */}
      {!preloaderDone && <Preloader onDone={() => setPreloaderDone(true)} />}

      {/* Fixed Top Navigation & Right Scroll Rail */}
      <Navbar
        activeSection={activeSection}
        soundEnabled={soundEnabled}
        lang={lang}
        theme={theme}
        onToggleSound={handleToggleSound}
        onToggleLang={handleToggleLang}
        onCycleTheme={handleCycleTheme}
        onOpenCommand={() => setCommandOpen(true)}
        onNavigate={handleNavigate}
      />

      <ScrollProgressRail
        progress={scrollProgress}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      {/* Bottom Wave Audio Visualizer & Back-to-Top */}
      <WaveVisualizer
        soundEnabled={soundEnabled}
        scrollVelocity={scrollVelocity}
        scrollProgress={scrollProgress}
        onToggleSound={handleToggleSound}
        onBackToTop={() => handleNavigate('hero')}
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="pointer-events-none fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-full border border-white/15 bg-[#0b1226]/90 px-4 py-2 font-mono-tech text-xs text-cyan-200 shadow-2xl backdrop-blur-xl">
          {toast}
        </div>
      )}

      {/* Scrollable Editorial Foreground */}
      <main className="relative z-10">
        <HeroSection
          lang={lang}
          scrollProgress={scrollProgress}
          onNavigate={handleNavigate}
          onOpenResume={() => setResumeOpen(true)}
        />
        <AboutSection lang={lang} />
        <ProjectsSection
          lang={lang}
          onSelectProject={(p) => {
            audioRef.current?.playChime(587.33);
            setSelectedProject(p);
          }}
          onHoverProject={(p) => {
            if (p) audioRef.current?.playChime(523.25);
            setHoveredProject(p);
          }}
        />
        <ExperienceSection lang={lang} />
        <ContactSection lang={lang} />
      </main>

      {/* Command Palette (Cmd/Ctrl + K) */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={handleNavigate}
        onSelectProject={(p) => setSelectedProject(p)}
        onOpenResume={() => setResumeOpen(true)}
        onCycleTheme={handleCycleTheme}
        onToggleLang={handleToggleLang}
        onToggleSound={handleToggleSound}
        onCopyEmail={handleCopyEmail}
      />

      {/* Interactive Printable CV / Resume Modal */}
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

      {/* Project Case Study Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onSelectProject={(p) => setSelectedProject(p)}
        />
      )}
    </div>
  );
}

export default App;
