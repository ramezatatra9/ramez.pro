import { useCallback, useEffect, useRef, useState } from 'react';
import { PORTFOLIO, type ProjectItem, type ZoneWaypoint } from './data/portfolio';
import { SoundEngine } from './audio/SoundEngine';
import { WorldEngine, type CameraMode } from './world/WorldEngine';
import type { ActiveZoneInfo } from './world/InteractiveZones';
import { LoadingScreen } from './components/LoadingScreen';
import { HUD } from './components/HUD';
import { MobileControls } from './components/MobileControls';
import { ProjectModal } from './components/ProjectModal';
import { AboutModal } from './components/AboutModal';
import { ContactModal } from './components/ContactModal';
import { ClassicView } from './components/ClassicView';

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WorldEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);

  const [entered, setEntered] = useState(false);
  const [speedKmh, setSpeedKmh] = useState(0);
  const [carPose, setCarPose] = useState({ x: 0, z: 8, yaw: 0 });
  const [activeZone, setActiveZone] = useState<ActiveZoneInfo | null>(null);
  const [muted, setMuted] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraMode>('isometric');
  const [pinScore, setPinScore] = useState({ knocked: 0, total: 10 });
  const [goalsScored, setGoalsScored] = useState(0);
  const [goalToast, setGoalToast] = useState(false);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [showAbout, setShowAbout] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [showClassic, setShowClassic] = useState(false);

  const openZoneModal = useCallback((zone: ActiveZoneInfo) => {
    if (zone.kind === 'project' && zone.project) {
      setSelectedProject(zone.project);
    } else if (zone.kind === 'about') {
      setShowAbout(true);
    } else if (zone.kind === 'contact') {
      setShowContact(true);
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const sound = new SoundEngine();
    soundRef.current = sound;

    const engine = new WorldEngine(container, sound, {
      onSpeedChange: (kmh) => setSpeedKmh(kmh),
      onCarPoseChange: (x, z, yaw) => setCarPose({ x, z, yaw }),
      onActiveZoneChange: (zone) => setActiveZone(zone),
      onTriggerZoneOpen: (zone) => openZoneModal(zone),
      onClickAction: ({ action, projectId, url }) => {
        if (action === 'project' && projectId) {
          const found = PORTFOLIO.projects.find((p) => p.id === projectId);
          if (found) setSelectedProject(found);
        } else if (action === 'about') {
          setShowAbout(true);
        } else if (action === 'social' && url) {
          window.open(url, '_blank', 'noopener,noreferrer');
        }
      },
      onPinScore: (knocked, total) => setPinScore({ knocked, total }),
      onGoalScore: () => {
        setGoalsScored((g) => g + 1);
        setGoalToast(true);
        setTimeout(() => setGoalToast(false), 2400);
      },
    });

    engineRef.current = engine;

    return () => {
      engine.dispose();
      sound.dispose();
      engineRef.current = null;
      soundRef.current = null;
    };
  }, [openZoneModal]);

  // Pause 3D driving inputs whenever a modal or loading screen is open
  const isOverlayOpen = !entered || !!selectedProject || showAbout || showContact || showClassic;
  useEffect(() => {
    engineRef.current?.setPaused(isOverlayOpen);
  }, [isOverlayOpen]);

  const handleEnterWorld = () => {
    soundRef.current?.init();
    setEntered(true);
  };

  const handleToggleMute = () => {
    if (!soundRef.current) return;
    setMuted(soundRef.current.toggleMute());
  };

  const handleToggleCamera = () => {
    const next: CameraMode = cameraMode === 'isometric' ? 'chase' : 'isometric';
    setCameraMode(next);
    engineRef.current?.setCameraMode(next);
  };

  const handleTeleport = (wp: ZoneWaypoint) => {
    engineRef.current?.teleportTo(wp.x, wp.z, wp.yaw);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#080c1a]">
      {/* 3D WebGL Canvas Mount */}
      <div ref={containerRef} className="h-full w-full" />

      {/* Goal Toast */}
      {goalToast && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-30 -translate-x-1/2 rounded-2xl border border-emerald-400/50 bg-emerald-500/20 px-6 py-3 text-lg font-extrabold tracking-wider text-emerald-200 backdrop-blur-lg shadow-2xl animate-bounce">
          GOOOAAAL!! ⚽
        </div>
      )}

      {/* Main HUD */}
      {entered && !showClassic && (
        <>
          <HUD
            speedKmh={speedKmh}
            carPose={carPose}
            activeZone={activeZone}
            muted={muted}
            cameraMode={cameraMode}
            pinScore={pinScore}
            goalsScored={goalsScored}
            onToggleMute={handleToggleMute}
            onToggleCamera={handleToggleCamera}
            onResetCar={() => engineRef.current?.resetCar()}
            onResetProps={() => engineRef.current?.resetPlaygroundProps()}
            onOpenClassic={() => setShowClassic(true)}
            onTeleport={handleTeleport}
            onOpenZone={openZoneModal}
          />
          <MobileControls onInput={(inp) => engineRef.current?.setTouchInput(inp)} />
        </>
      )}

      {/* Initial Loading & Splash Screen */}
      {!entered && (
        <LoadingScreen
          onEnterWorld={handleEnterWorld}
          onOpenClassic={() => {
            setEntered(true);
            setShowClassic(true);
          }}
        />
      )}

      {/* Classic 2D View */}
      {showClassic && (
        <ClassicView
          onClose={() => setShowClassic(false)}
          onSelectProject={(p) => setSelectedProject(p)}
          onOpenAbout={() => setShowAbout(true)}
          onOpenContact={() => setShowContact(true)}
        />
      )}

      {/* Project Case Study Modal */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onSelectProject={(p) => setSelectedProject(p)}
        />
      )}

      {/* About & Skills Modal */}
      {showAbout && (
        <AboutModal
          onClose={() => setShowAbout(false)}
          onOpenContact={() => {
            setShowAbout(false);
            setShowContact(true);
          }}
        />
      )}

      {/* Contact Modal */}
      {showContact && <ContactModal onClose={() => setShowContact(false)} />}
    </div>
  );
}

export default App;
