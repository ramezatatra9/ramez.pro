import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import type { ProjectItem } from './data/portfolio';
import { ScrollWorld } from './scene/ScrollWorld';
import { AmbientAudio } from './audio/AmbientAudio';
import { Preloader } from './components/Preloader';
import { MagneticCursor } from './components/MagneticCursor';
import { Navbar } from './components/Navbar';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ContactSection } from './components/ContactSection';
import { ProjectModal } from './components/ProjectModal';

const SECTION_PALETTES: Record<string, [string, string]> = {
  hero: ['#22d3ee', '#818cf8'],
  about: ['#a855f7', '#22d3ee'],
  projects: ['#38bdf8', '#f43f5e'],
  experience: ['#818cf8', '#10b981'],
  contact: ['#f97316', '#f43f5e'],
};

const SECTION_IDS = ['hero', 'about', 'projects', 'experience', 'contact'];

export function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<ScrollWorld | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<AmbientAudio | null>(null);

  const [preloaderDone, setPreloaderDone] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [lang, setLang] = useState<'en' | 'ar'>('en');

  // Initialize 3D WebGL Scene + Ambient Audio + Lenis Smooth Inertial Scroll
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
      world.setScrollState(progress, velocity);
      audio.updateScroll(progress, velocity);

      // Determine active section by viewport midpoint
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

  // Shift 3D shader & particle colors smoothly based on hovered project or active section
  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;
    if (hoveredProject) {
      world.setAccentColors(hoveredProject.accentColor, hoveredProject.secondaryColor);
    } else {
      const [primary, secondary] = SECTION_PALETTES[activeSection] || SECTION_PALETTES.hero;
      world.setAccentColors(primary, secondary);
    }
  }, [activeSection, hoveredProject]);

  // Pause Lenis background scroll while modal is open
  useEffect(() => {
    if (selectedProject) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [selectedProject]);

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

  const handleToggleSound = () => {
    if (!audioRef.current) return;
    setSoundEnabled(audioRef.current.toggle());
  };

  return (
    <div className="relative min-h-screen bg-[#060916] text-slate-100">
      {/* Fixed 3D WebGL Morphing Core & Starfield Backdrop */}
      <div
        ref={canvasHostRef}
        className="pointer-events-none fixed inset-0 z-0"
      />

      {/* Soft Velvety Aurora Depth Layers */}
      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        <div className="absolute -left-32 -top-32 h-[34rem] w-[34rem] rounded-full bg-cyan-500/[0.07] blur-[120px]" />
        <div className="absolute right-[-10%] top-[35%] h-[36rem] w-[36rem] rounded-full bg-indigo-500/[0.08] blur-[130px]" />
        <div className="absolute bottom-[-12%] left-[25%] h-[30rem] w-[30rem] rounded-full bg-violet-500/[0.06] blur-[120px]" />
      </div>

      {/* Subtle Ambient Vignette & Micro-Dot Texture */}
      <div className="noise-overlay pointer-events-none fixed inset-0 z-[1] opacity-30" />
      <div className="pointer-events-none fixed inset-0 z-[1] bg-[radial-gradient(circle_at_center,transparent_32%,#060916_115%)]" />

      {/* Custom Magnetic Cursor (Desktop) */}
      <MagneticCursor />

      {/* Preloader */}
      {!preloaderDone && <Preloader onDone={() => setPreloaderDone(true)} />}

      {/* Fixed Top Navigation & Right Scroll Rail */}
      <Navbar
        activeSection={activeSection}
        soundEnabled={soundEnabled}
        lang={lang}
        onToggleSound={handleToggleSound}
        onToggleLang={() => {
          audioRef.current?.playChime(783.99);
          setLang((l) => (l === 'en' ? 'ar' : 'en'));
        }}
        onNavigate={handleNavigate}
      />

      <ScrollProgressRail
        progress={scrollProgress}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      {/* Scrollable Editorial Foreground */}
      <main className="relative z-10">
        <HeroSection lang={lang} scrollProgress={scrollProgress} onNavigate={handleNavigate} />
        <AboutSection lang={lang} />
        <ProjectsSection
          lang={lang}
          onSelectProject={(p) => {
            audioRef.current?.playChime(587.33);
            setSelectedProject(p);
          }}
          onHoverProject={(p) => {
            if (p) audioRef.current?.playChime(440);
            setHoveredProject(p);
          }}
        />
        <ExperienceSection lang={lang} />
        <ContactSection lang={lang} />
      </main>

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
