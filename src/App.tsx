import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  loadStudioState,
  saveStudioState,
  type LangCode,
  type ProjectInquiry,
  type StudioState,
  type ThemeMode,
} from './data/studioStore';
import { HeroWorld } from './scene/HeroWorld';
import { AmbientAudio } from './audio/AmbientAudio';
import { isWebGLAvailable, prefersReducedMotion } from './utils/performance';
import { EntranceScreen } from './components/EntranceScreen';
import { CursorSpotlight } from './components/CursorSpotlight';
import { ClickRipple } from './components/ClickRipple';
import { Navbar } from './components/Navbar';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { WaveVisualizer } from './components/WaveVisualizer';
import { CommandPalette } from './components/CommandPalette';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { ProjectsSection } from './components/ProjectsSection';
import { WorkflowSection } from './components/WorkflowSection';
import { AIWorkflowSection } from './components/AIWorkflowSection';
import { ProgressSection } from './components/ProgressSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';

const ProjectDetailsPage = lazy(() =>
  import('./components/ProjectDetailsPage').then((m) => ({ default: m.ProjectDetailsPage })),
);
const StudioDashboard = lazy(() =>
  import('./components/StudioDashboard').then((m) => ({ default: m.StudioDashboard })),
);

const SECTION_IDS = [
  'hero',
  'services',
  'projects',
  'workflow',
  'ai-workflow',
  'progress',
  'about',
  'contact',
];

function getInitialLang(): LangCode {
  try {
    const saved = localStorage.getItem('ramez_pro_lang');
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('ramez_pro_theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

export function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HeroWorld | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<AmbientAudio | null>(null);

  const [studioState, setStudioState] = useState<StudioState>(() => loadStudioState());
  const [entered, setEntered] = useState(false);
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [lang, setLang] = useState<LangCode>(getInitialLang);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [commandOpen, setCommandOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  // Persist Studio State
  const updateStudioState = useCallback((updater: (prev: StudioState) => StudioState) => {
    setStudioState((prev) => {
      const next = updater(prev);
      saveStudioState(next);
      return next;
    });
  }, []);

  // Sync HTML dir/lang & theme attribute
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('ramez_pro_lang', lang);
    } catch {
      // ignore
    }
    worldRef.current?.setLang(lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#040814' : '#f3f6fc');
    }
    try {
      localStorage.setItem('ramez_pro_theme', theme);
    } catch {
      // ignore
    }
    worldRef.current?.setTheme(theme);
  }, [theme]);

  // Browser history routing
  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateRoute = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Initialize 3D HeroWorld (if WebGL supported), AmbientAudio, and Lenis Smooth Scroll
  useEffect(() => {
    const audio = new AmbientAudio();
    audioRef.current = audio;

    const canWebGL = isWebGLAvailable();
    setWebglSupported(canWebGL);

    let world: HeroWorld | null = null;
    if (canWebGL && canvasHostRef.current) {
      try {
        world = new HeroWorld(canvasHostRef.current);
        world.setTheme(theme);
        world.setLang(lang);
        worldRef.current = world;
      } catch {
        setWebglSupported(false);
      }
    }

    const reducedMotion = prefersReducedMotion();
    let lenis: Lenis | null = null;
    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
    }

    const updateScrollMetrics = (scroll: number, limit: number, velocity: number) => {
      const progress = limit > 0 ? Math.max(0, Math.min(1, scroll / limit)) : 0;
      setScrollProgress(progress);
      setScrollVelocity(velocity);
      worldRef.current?.setScrollState(progress, velocity);
      audioRef.current?.updateScroll(progress, velocity);

      const mid = window.innerHeight * 0.45;
      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el && el.getBoundingClientRect().top <= mid) {
          setActiveSection(SECTION_IDS[i]);
          break;
        }
      }
    };

    if (lenis) {
      lenis.on('scroll', ({ scroll, limit, velocity }) => {
        updateScrollMetrics(scroll, limit, velocity);
      });
    }

    const onNativeScroll = () => {
      if (lenis) return;
      const limit = document.documentElement.scrollHeight - window.innerHeight;
      updateScrollMetrics(window.scrollY, limit, 0);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });

    let rafId = 0;
    if (lenis) {
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onNativeScroll);
      lenis?.destroy();
      world?.dispose();
      audio.dispose();
      lenisRef.current = null;
      worldRef.current = null;
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause 3D HeroWorld when on subpages (/dashboard or /project/:id) to save CPU/GPU
  useEffect(() => {
    const isHome = route === '/';
    worldRef.current?.setPaused(!isHome);
  }, [route]);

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

  useEffect(() => {
    if (commandOpen) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [commandOpen]);

  const handleEnterExperience = useCallback((withAudio: boolean) => {
    setEntered(true);
    if (withAudio && audioRef.current) {
      audioRef.current.playIntroAndStart();
      setSoundEnabled(true);
    }
  }, []);

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      audioRef.current?.playChime(659.25);

      const scrollToTarget = () => {
        const el = document.getElementById(sectionId);
        if (!el) return;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: 0 });
        } else {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      };

      if (route !== '/') {
        navigateRoute('/');
        window.setTimeout(scrollToTarget, 80);
      } else {
        scrollToTarget();
      }
    },
    [route, navigateRoute],
  );

  const handleToggleSound = useCallback(() => {
    if (!audioRef.current) return;
    const next = audioRef.current.toggle();
    setSoundEnabled(next);
    showToast(
      next
        ? lang === 'ar'
          ? 'تم تشغيل الصوت المحيطي'
          : 'Ambient Audio: On'
        : lang === 'ar'
          ? 'تم كتم الصوت'
          : 'Ambient Audio: Muted',
    );
  }, [lang, showToast]);

  const handleToggleLang = useCallback(() => {
    audioRef.current?.playChime(783.99);
    setLang((prev) => {
      const next = prev === 'en' ? 'ar' : 'en';
      showToast(next === 'ar' ? 'تم التبديل إلى العربية' : 'Switched to English');
      return next;
    });
  }, [showToast]);

  const handleToggleTheme = useCallback(() => {
    audioRef.current?.playChime(587.33);
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(
        next === 'light'
          ? lang === 'ar'
            ? 'الوضع النهاري اللؤلؤي'
            : 'Light Mode'
          : lang === 'ar'
            ? 'الوضع الليلي المستقبلي'
            : 'Dark Mode',
      );
      return next;
    });
  }, [lang, showToast]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(studioState.contact.email);
      audioRef.current?.playChime(880);
      showToast(`${lang === 'ar' ? 'تم النسخ:' : 'Copied'} ${studioState.contact.email}`);
    } catch {
      showToast(studioState.contact.email);
    }
  }, [studioState.contact.email, lang, showToast]);

  const handleSaveInquiry = useCallback(
    (payload: Omit<ProjectInquiry, 'id' | 'createdAt' | 'status'>) => {
      const item: ProjectInquiry = {
        ...payload,
        id: `inq-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString(),
        status: 'new',
      };
      updateStudioState((prev) => ({
        ...prev,
        inquiries: [item, ...prev.inquiries],
      }));
    },
    [updateStudioState],
  );

  const projectMatch = route.startsWith('/project/') ? route.replace('/project/', '') : null;
  const activeProject = projectMatch
    ? studioState.projects.find((p) => p.id === decodeURIComponent(projectMatch))
    : undefined;

  const isHome = route === '/';
  const unreadInquiries = studioState.inquiries.filter((i) => i.status === 'new').length;

  return (
    <div
      className="relative min-h-screen transition-colors duration-500"
      style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      {/* Fixed 3D WebGL Engine (Hero Logo + Rings + Particles) */}
      <div
        ref={canvasHostRef}
        className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-700 ${
          isHome ? 'opacity-100' : 'opacity-25'
        }`}
      />

      {/* Lightweight Non-WebGL Fallback Visual */}
      {!webglSupported && (
        <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden">
          <div className="relative flex h-72 w-72 items-center justify-center rounded-full border border-cyan-400/25 bg-gradient-to-br from-blue-500/15 via-violet-500/15 to-cyan-400/15 blur-[1px] animate-float-slow">
            <span className="font-display text-8xl font-extrabold text-cyan-400/25">R</span>
            <div className="absolute -inset-8 rounded-full border border-cyan-400/20 animate-orbit-slow" />
            <div className="absolute -inset-16 rounded-full border border-violet-400/20 animate-orbit-reverse" />
          </div>
        </div>
      )}

      {/* Futuristic Ambient Depth Orbs (Electric Blue, Neon Violet, Cyan) */}
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        <div
          className="absolute -left-32 -top-32 h-[34rem] w-[34rem] rounded-full blur-[130px] transition-colors duration-700"
          style={{ backgroundColor: 'var(--glow-blue)' }}
        />
        <div
          className="absolute right-[-12%] top-[32%] h-[36rem] w-[36rem] rounded-full blur-[140px] transition-colors duration-700"
          style={{ backgroundColor: 'var(--glow-violet)' }}
        />
        <div
          className="absolute bottom-[-14%] left-[22%] h-[32rem] w-[32rem] rounded-full blur-[130px] transition-colors duration-700"
          style={{ backgroundColor: 'var(--glow-cyan)' }}
        />
      </div>

      {/* Subtle Micro-Dot Texture & Vignette */}
      <div className="noise-overlay pointer-events-none fixed inset-0 z-[1] opacity-40" />

      {/* Interactive Cursor Spotlight & Click Energy Ripple */}
      <CursorSpotlight theme={theme} />
      <ClickRipple onBurst={() => worldRef.current?.triggerPulse()} />

      {/* Cinematic Entrance Screen */}
      {!entered && (
        <EntranceScreen lang={lang} theme={theme} onEnter={handleEnterExperience} />
      )}

      {/* Top Glass Navigation */}
      <Navbar
        activeSection={activeSection}
        currentRoute={route}
        soundEnabled={soundEnabled}
        lang={lang}
        theme={theme}
        inquiryBadge={unreadInquiries}
        onToggleSound={handleToggleSound}
        onToggleLang={handleToggleLang}
        onToggleTheme={handleToggleTheme}
        onOpenCommand={() => setCommandOpen(true)}
        onNavigateSection={handleNavigateSection}
        onOpenDashboard={() => navigateRoute('/dashboard')}
      />

      {/* Right/Left Vertical Scroll Rail on Home */}
      {isHome && (
        <ScrollProgressRail
          progress={scrollProgress}
          activeSection={activeSection}
          lang={lang}
          onNavigate={handleNavigateSection}
        />
      )}

      {/* Bottom Audio Wave Pill & Back-to-Top */}
      <WaveVisualizer
        soundEnabled={soundEnabled}
        scrollVelocity={scrollVelocity}
        scrollProgress={scrollProgress}
        lang={lang}
        onToggleSound={handleToggleSound}
        onBackToTop={() => {
          if (isHome) handleNavigateSection('hero');
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          className="glass-surface-strong pointer-events-none fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-full px-4 py-2 font-mono-tech text-xs text-cyan-400"
        >
          {toast}
        </div>
      )}

      {/* ROUTE 1: STUDIO LANDING EXPERIENCE */}
      {isHome && (
        <main className="relative z-10">
          <HeroSection
            lang={lang}
            scrollProgress={scrollProgress}
            onNavigate={handleNavigateSection}
          />
          <ServicesSection lang={lang} />
          <ProjectsSection
            lang={lang}
            projects={studioState.projects}
            onOpenProject={(id) => {
              audioRef.current?.playChime(659.25);
              navigateRoute(`/project/${encodeURIComponent(id)}`);
            }}
            onOpenDashboard={() => navigateRoute('/dashboard')}
            onStartProject={() => handleNavigateSection('contact')}
          />
          <WorkflowSection lang={lang} />
          <AIWorkflowSection lang={lang} theme={theme} />
          <ProgressSection
            lang={lang}
            stats={studioState.progressStats}
            onOpenDashboard={() => navigateRoute('/dashboard')}
          />
          <AboutSection lang={lang} />
          <ContactSection
            lang={lang}
            contact={studioState.contact}
            onSaveInquiry={handleSaveInquiry}
            onOpenDashboard={() => navigateRoute('/dashboard')}
            onNotify={showToast}
            onSuccessAudio={() => audioRef.current?.playSuccess()}
          />
        </main>
      )}

      {/* ROUTE 2: INDEPENDENT PROJECT DETAILS PAGE */}
      {projectMatch !== null && (
        <Suspense
          fallback={
            <div className="relative z-10 flex min-h-screen items-center justify-center font-mono-tech text-xs text-cyan-400">
              Loading project case...
            </div>
          }
        >
          <ProjectDetailsPage
            project={activeProject}
            allProjects={studioState.projects}
            lang={lang}
            onBack={() => handleNavigateSection('projects')}
            onOpenProject={(id) => navigateRoute(`/project/${encodeURIComponent(id)}`)}
            onStartSimilar={() => handleNavigateSection('contact')}
          />
        </Suspense>
      )}

      {/* ROUTE 3: STUDIO CONTROL DASHBOARD */}
      {route === '/dashboard' && (
        <Suspense
          fallback={
            <div className="relative z-10 flex min-h-screen items-center justify-center font-mono-tech text-xs text-cyan-400">
              Loading Studio Control Panel...
            </div>
          }
        >
          <StudioDashboard
            lang={lang}
            state={studioState}
            onUpdateState={updateStudioState}
            onBackHome={() => navigateRoute('/')}
            onOpenProject={(id) => navigateRoute(`/project/${encodeURIComponent(id)}`)}
            onNotify={showToast}
          />
        </Suspense>
      )}

      {/* Command Palette (Cmd / Ctrl + K) */}
      <CommandPalette
        open={commandOpen}
        lang={lang}
        theme={theme}
        projects={studioState.projects}
        email={studioState.contact.email}
        onClose={() => setCommandOpen(false)}
        onNavigateSection={handleNavigateSection}
        onOpenProject={(id) => navigateRoute(`/project/${encodeURIComponent(id)}`)}
        onOpenDashboard={() => navigateRoute('/dashboard')}
        onToggleTheme={handleToggleTheme}
        onToggleLang={handleToggleLang}
        onToggleSound={handleToggleSound}
        onCopyEmail={handleCopyEmail}
      />
    </div>
  );
}

export default App;
