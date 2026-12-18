import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  STUDIO_CONFIG,
  type LangCode,
  type ThemeMode,
} from './data/studioStore';
import {
  applyPaletteToDocument,
  getPaletteForStage,
  getStageIndexForSection,
} from './data/themeStages';
import { HeroWorld } from './scene/HeroWorld';
import { AmbientAudio } from './audio/AmbientAudio';
import { isMobileOrTouch, isWebGLAvailable, prefersReducedMotion } from './utils/performance';
import { EntranceScreen } from './components/EntranceScreen';
import { CursorSpotlight } from './components/CursorSpotlight';
import { ClickRipple } from './components/ClickRipple';
import { Navbar } from './components/Navbar';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { WaveVisualizer } from './components/WaveVisualizer';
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

  const [entered, setEntered] = useState(false);
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [lang, setLang] = useState<LangCode>(getInitialLang);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [toast, setToast] = useState<string | null>(null);

  const stageIndex = useMemo(() => getStageIndexForSection(activeSection), [activeSection]);
  const activePalette = useMemo(() => getPaletteForStage(theme, stageIndex), [theme, stageIndex]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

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
    try {
      localStorage.setItem('ramez_pro_theme', theme);
    } catch {
      // ignore
    }
    worldRef.current?.setThemeMode(theme);
  }, [theme]);

  // Dynamically apply each of the 5 scroll-reactive theme worlds (initial + 4 additional moods)
  useEffect(() => {
    applyPaletteToDocument(activePalette);
    worldRef.current?.setPalette(activePalette);
  }, [activePalette]);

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

  useEffect(() => {
    const audio = new AmbientAudio();
    audioRef.current = audio;

    const canWebGL = isWebGLAvailable();
    setWebglSupported(canWebGL);

    let world: HeroWorld | null = null;
    if (canWebGL && canvasHostRef.current) {
      try {
        world = new HeroWorld(canvasHostRef.current);
        world.setThemeMode(theme);
        world.setPalette(activePalette);
        world.setLang(lang);
        worldRef.current = world;
      } catch {
        setWebglSupported(false);
      }
    }

    const useLenis = !prefersReducedMotion() && !isMobileOrTouch();
    let lenis: Lenis | null = null;
    if (useLenis) {
      lenis = new Lenis({
        duration: 1.15,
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

  useEffect(() => {
    const isHome = route === '/';
    worldRef.current?.setPaused(!isHome);
  }, [route]);

  const handleFinishIntro = useCallback(() => {
    setEntered(true);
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

  const projectMatch = route.startsWith('/project/') ? route.replace('/project/', '') : null;
  const activeProject = projectMatch
    ? STUDIO_CONFIG.projects.find((p) => p.id === decodeURIComponent(projectMatch))
    : undefined;

  const isHome = route === '/';

  return (
    <div
      className="relative min-h-screen transition-colors duration-700"
      style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      {/* Fixed 3D WebGL Kinetic Constellation & 5-Theme Morphing Horizon */}
      <div
        ref={canvasHostRef}
        className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-500 ${
          isHome ? 'opacity-100' : 'opacity-25'
        }`}
      />

      {/* Lightweight Non-WebGL Fallback Visual */}
      {!webglSupported && (
        <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden">
          <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-cyan-400/25 bg-gradient-to-br from-blue-500/15 via-violet-500/15 to-cyan-400/15 animate-float-slow sm:h-72 sm:w-72">
            <span className="font-display text-6xl font-extrabold text-cyan-400/35">
              {['R', 'A', 'M', 'E', 'Z'][stageIndex]}
            </span>
            <div className="absolute -inset-8 rounded-full border border-cyan-400/20 animate-orbit-slow" />
            <div className="absolute -inset-16 rounded-full border border-violet-400/20 animate-orbit-reverse" />
          </div>
        </div>
      )}

      {/* Futuristic Ambient Depth Orbs shifting dynamically with the 5 scroll themes */}
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        <div
          className="absolute -left-28 -top-28 h-[22rem] w-[22rem] rounded-full blur-[90px] transition-colors duration-700 sm:h-[34rem] sm:w-[34rem] sm:blur-[130px]"
          style={{ backgroundColor: 'var(--glow-blue)' }}
        />
        <div
          className="absolute right-[-12%] top-[32%] h-[22rem] w-[22rem] rounded-full blur-[95px] transition-colors duration-700 sm:h-[36rem] sm:w-[36rem] sm:blur-[140px]"
          style={{ backgroundColor: 'var(--glow-violet)' }}
        />
      </div>

      {/* Subtle Micro-Dot Texture */}
      <div className="noise-overlay pointer-events-none fixed inset-0 z-[1] hidden opacity-35 sm:block" />

      {/* Harmonized Cursor Lens + Ambient Spotlight + Click Ripple */}
      <CursorSpotlight theme={theme} palette={activePalette} />
      <ClickRipple onBurst={() => worldRef.current?.triggerPulse()} />

      {/* Minimal Cinematic Brand Reveal */}
      {!entered && <EntranceScreen theme={theme} onDone={handleFinishIntro} />}

      {/* Top Glass Navigation */}
      <Navbar
        activeSection={activeSection}
        currentRoute={route}
        soundEnabled={soundEnabled}
        lang={lang}
        theme={theme}
        onToggleSound={handleToggleSound}
        onToggleLang={handleToggleLang}
        onToggleTheme={handleToggleTheme}
        onNavigateSection={handleNavigateSection}
      />

      {/* Kinetic R-A-M-E-Z Vertical Scroll Rail */}
      {isHome && (
        <ScrollProgressRail
          progress={scrollProgress}
          activeSection={activeSection}
          stageIndex={stageIndex}
          palette={activePalette}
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
        <div className="glass-surface-strong pointer-events-none fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-full px-4 py-2 font-mono-tech text-xs text-cyan-400">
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
            projects={STUDIO_CONFIG.projects}
            onOpenProject={(id) => {
              audioRef.current?.playChime(659.25);
              navigateRoute(`/project/${encodeURIComponent(id)}`);
            }}
            onStartProject={() => handleNavigateSection('contact')}
          />
          <WorkflowSection lang={lang} />
          <AIWorkflowSection lang={lang} theme={theme} />
          <ProgressSection lang={lang} stats={STUDIO_CONFIG.progressStats} />
          <AboutSection lang={lang} />
          <ContactSection
            lang={lang}
            contact={STUDIO_CONFIG.contact}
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
            allProjects={STUDIO_CONFIG.projects}
            lang={lang}
            onBack={() => handleNavigateSection('projects')}
            onOpenProject={(id) => navigateRoute(`/project/${encodeURIComponent(id)}`)}
            onStartSimilar={() => handleNavigateSection('contact')}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
