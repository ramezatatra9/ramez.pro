import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { STUDIO_CONFIG, type LangCode } from './data/studioStore';
import {
  applyPaletteToDocument,
  getPaletteForStage,
  getStageIndexForSection,
  SCROLL_PALETTES,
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
import { RamezAIChat } from './components/RamezAIChat';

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

export function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HeroWorld | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<AmbientAudio | null>(null);

  const [entered, setEntered] = useState(false);
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [lang, setLang] = useState<LangCode>(getInitialLang);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollVelocity, setScrollVelocity] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [hoveredService, setHoveredService] = useState<{
    primary: string;
    secondary: string;
  } | null>(null);
  const [requestedService, setRequestedService] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  const stageIndex = useMemo(() => getStageIndexForSection(activeSection), [activeSection]);
  const activePalette = useMemo(() => getPaletteForStage(stageIndex), [stageIndex]);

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

  // Apply each of the 7 scroll-reactive themes seamlessly to CSS + WebGL
  useEffect(() => {
    applyPaletteToDocument(activePalette);
    worldRef.current?.setPalette(activePalette);
  }, [activePalette]);

  // Temporary 3D Gem & Ambient Mood Preview when hovering a Service Card
  useEffect(() => {
    worldRef.current?.setAccentOverride(hoveredService);
  }, [hoveredService]);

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

    const detectActiveSection = () => {
      const triggerY = window.innerHeight * 0.42;
      let matched = SECTION_IDS[0];
      for (let i = 0; i < SECTION_IDS.length; i++) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el && el.getBoundingClientRect().top <= triggerY) {
          matched = SECTION_IDS[i];
        }
      }
      setActiveSection(matched);
    };

    const updateScrollMetrics = (scroll: number, limit: number, velocity: number) => {
      const progress = limit > 0 ? Math.max(0, Math.min(1, scroll / limit)) : 0;
      setScrollProgress(progress);
      setScrollVelocity(velocity);
      worldRef.current?.setScrollState(progress, velocity);
      audioRef.current?.updateScroll(progress, velocity);
      detectActiveSection();
    };

    if (lenis) {
      lenis.on('scroll', ({ scroll, limit, velocity }) => {
        updateScrollMetrics(scroll, limit, velocity);
      });
    }

    const onNativeScroll = () => {
      detectActiveSection();
      if (lenis) return;
      const limit = document.documentElement.scrollHeight - window.innerHeight;
      updateScrollMetrics(window.scrollY, limit, 0);
    };
    detectActiveSection();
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
      {/* Cross-fading 7-Theme Full-Viewport Atmospheric Gradient Layer */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {SCROLL_PALETTES.map((pal, idx) => (
          <div
            key={pal.id}
            className="absolute inset-0 transition-opacity duration-700 ease-out"
            style={{
              background: pal.backdropGradient,
              opacity: idx === stageIndex ? 1 : 0,
            }}
          />
        ))}
      </div>

      {/* Fixed 3D WebGL Kinetic Gems & Alternating R / RAMEZ World */}
      <div
        ref={canvasHostRef}
        className={`pointer-events-none fixed inset-0 z-[1] transition-opacity duration-500 ${
          isHome ? 'opacity-100' : 'opacity-25'
        }`}
      />

      {/* Lightweight Non-WebGL Fallback Visual */}
      {!webglSupported && (
        <div className="pointer-events-none fixed inset-0 z-[1] flex items-center justify-center overflow-hidden">
          <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-cyan-400/25 bg-gradient-to-br from-blue-500/15 via-violet-500/15 to-cyan-400/15 animate-float-slow sm:h-72 sm:w-72">
            <span className="font-display text-4xl font-extrabold" style={{ color: activePalette.primary }}>
              {activePalette.nameForm}
            </span>
          </div>
        </div>
      )}

      {/* Futuristic Ambient Depth Orbs shifting visibly across all 7 scroll themes (and service hover) */}
      <div className="pointer-events-none fixed inset-0 z-[2] overflow-hidden">
        <div
          className="absolute -left-24 -top-24 h-[24rem] w-[24rem] rounded-full blur-[95px] transition-colors duration-500 sm:h-[36rem] sm:w-[36rem] sm:blur-[135px]"
          style={{
            backgroundColor: hoveredService ? `${hoveredService.primary}44` : activePalette.glow1,
          }}
        />
        <div
          className="absolute right-[-10%] top-[34%] h-[24rem] w-[24rem] rounded-full blur-[95px] transition-colors duration-500 sm:h-[38rem] sm:w-[38rem] sm:blur-[140px]"
          style={{
            backgroundColor: hoveredService ? `${hoveredService.secondary}44` : activePalette.glow2,
          }}
        />
        <div
          className="hidden sm:block absolute bottom-[-14%] left-[25%] h-[30rem] w-[30rem] rounded-full blur-[130px] transition-colors duration-700"
          style={{ backgroundColor: activePalette.glow3 }}
        />
      </div>

      {/* Subtle Micro-Dot Texture */}
      <div className="noise-overlay pointer-events-none fixed inset-0 z-[2] hidden opacity-35 sm:block" />

      {/* Harmonized Cursor Lens + Ambient Spotlight + Click Ripple */}
      <CursorSpotlight palette={activePalette} />
      <ClickRipple onBurst={() => worldRef.current?.triggerPulse(1.1)} />

      {/* Refined Brand Reveal on Entry / Refresh */}
      {!entered && <EntranceScreen lang={lang} onDone={handleFinishIntro} />}

      {/* Top Glass Navigation */}
      <Navbar
        activeSection={activeSection}
        currentRoute={route}
        soundEnabled={soundEnabled}
        lang={lang}
        onToggleSound={handleToggleSound}
        onToggleLang={handleToggleLang}
        onNavigateSection={handleNavigateSection}
      />

      {/* 7-Stage Vertical Scroll Rail */}
      {isHome && (
        <ScrollProgressRail
          progress={scrollProgress}
          stageIndex={stageIndex}
          palette={activePalette}
          lang={lang}
          onNavigate={handleNavigateSection}
        />
      )}

      {/* Active Theme Mood Pill */}
      {isHome && (
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-30 hidden -translate-x-1/2 sm:block">
          <div className="glass-surface-strong flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono-tech text-[10px]">
            <span
              className="h-2 w-2 rounded-full transition-colors duration-500"
              style={{
                backgroundColor: activePalette.primary,
                boxShadow: `0 0 10px ${activePalette.primary}`,
              }}
            />
            <span style={{ color: activePalette.primary }}>
              {lang === 'ar' ? activePalette.labelAr : activePalette.labelEn}
            </span>
          </div>
        </div>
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
            onGemBurst={() => {
              worldRef.current?.triggerPulse(1.45);
              audioRef.current?.playChime(783.99);
            }}
          />
          <ServicesSection
            lang={lang}
            onHoverService={(accent) => {
              if (accent) audioRef.current?.playChime(523.25);
              setHoveredService(accent);
            }}
          />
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
          <AIWorkflowSection lang={lang} />
          <ProgressSection lang={lang} stats={STUDIO_CONFIG.progressStats} />
          <AboutSection lang={lang} />
          <ContactSection
            lang={lang}
            contact={STUDIO_CONFIG.contact}
            initialService={requestedService}
            onNotify={showToast}
            onSuccessAudio={() => audioRef.current?.playSuccess()}
            onNavigateSection={handleNavigateSection}
          />
        </main>
      )}

      {/* Ramez Pro AI Concierge Floating Assistant */}
      {entered && (
        <RamezAIChat
          lang={lang}
          onStartProjectWithContext={(service) => {
            if (service) setRequestedService(service);
            handleNavigateSection('contact');
          }}
        />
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
