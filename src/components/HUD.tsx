import {
  Camera,
  ChevronRight,
  Compass,
  LayoutGrid,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PORTFOLIO, WAYPOINTS, type ZoneWaypoint } from '../data/portfolio';
import type { ActiveZoneInfo } from '../world/InteractiveZones';
import type { CameraMode } from '../world/WorldEngine';
import { Minimap } from './Minimap';

interface HUDProps {
  speedKmh: number;
  carPose: { x: number; z: number; yaw: number };
  activeZone: ActiveZoneInfo | null;
  muted: boolean;
  cameraMode: CameraMode;
  pinScore: { knocked: number; total: number };
  goalsScored: number;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onResetCar: () => void;
  onResetProps: () => void;
  onOpenClassic: () => void;
  onTeleport: (wp: ZoneWaypoint) => void;
  onOpenZone: (zone: ActiveZoneInfo) => void;
}

export function HUD({
  speedKmh,
  carPose,
  activeZone,
  muted,
  cameraMode,
  pinScore,
  goalsScored,
  onToggleMute,
  onToggleCamera,
  onResetCar,
  onResetProps,
  onOpenClassic,
  onTeleport,
  onOpenZone,
}: HUDProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Brand + Quick Teleport Pills */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-700/70 bg-slate-950/75 px-4 py-2.5 backdrop-blur-md shadow-xl">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 font-bold text-slate-950">
              R
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-white">
                  {PORTFOLIO.brand.domain}
                </span>
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {PORTFOLIO.brand.availability}
              </p>
            </div>
          </div>

          {/* Quick Jump Waypoint Bar */}
          <div className="hidden lg:flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-800/80 bg-slate-950/70 p-1.5 backdrop-blur-md">
            <span className="px-2 font-mono-tech text-[10px] text-slate-400 flex items-center gap-1">
              <Compass className="h-3 w-3 text-cyan-400" />
              JUMP:
            </span>
            {WAYPOINTS.map((wp) => (
              <button
                key={wp.id}
                onClick={() => onTeleport(wp)}
                className="cursor-pointer rounded-xl px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white flex items-center gap-1.5"
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: wp.color }} />
                {wp.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onOpenClassic}
            title="Switch to Classic Portfolio View"
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 backdrop-blur-md transition hover:bg-cyan-500/25"
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden sm:inline">Classic View</span>
          </button>

          <button
            onClick={onToggleCamera}
            title={`Camera: ${cameraMode}`}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/75 px-3 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-slate-500"
          >
            <Camera className="h-4 w-4 text-indigo-400" />
            <span className="hidden md:inline capitalize">{cameraMode}</span>
          </button>

          <button
            onClick={onResetCar}
            title="Reset Car to Plaza"
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/75 px-3 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-slate-500"
          >
            <RotateCcw className="h-4 w-4 text-orange-400" />
            <span className="hidden md:inline">Respawn</span>
          </button>

          <button
            onClick={onToggleMute}
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
            className="cursor-pointer rounded-xl border border-slate-700/80 bg-slate-950/75 p-2 text-slate-200 backdrop-blur-md transition hover:border-slate-500"
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
          </button>
        </div>
      </div>

      {/* Center Active Zone Prompt */}
      {activeZone && (
        <div className="pointer-events-auto self-center animate-float-slow">
          <button
            onClick={() => onOpenZone(activeZone)}
            style={{ borderColor: activeZone.accent }}
            className="cursor-pointer flex items-center gap-3 rounded-2xl border-2 bg-slate-950/90 px-5 py-3 shadow-2xl backdrop-blur-xl transition hover:scale-105"
          >
            <span
              className="h-3 w-3 rounded-full animate-ping"
              style={{ backgroundColor: activeZone.accent }}
            />
            <div className="text-left">
              <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400">
                Zone Reached · Press ENTER
              </div>
              <div className="text-sm font-bold text-white">{activeZone.label}</div>
            </div>
            <ChevronRight className="h-5 w-5 text-white" />
          </button>
        </div>
      )}

      {/* Bottom Bar */}
      <div className="flex items-end justify-between gap-3">
        {/* Left: Speedometer + Mini-game Score + Key Hints */}
        <div className="flex flex-col gap-2">
          {(pinScore.knocked > 0 || goalsScored > 0) && (
            <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-amber-500/35 bg-slate-950/80 px-3.5 py-2 text-xs backdrop-blur-md">
              <Trophy className="h-4 w-4 text-amber-400" />
              <span className="font-mono-tech text-amber-200">
                Pins: {pinScore.knocked}/{pinScore.total}
              </span>
              {goalsScored > 0 && (
                <span className="font-mono-tech text-emerald-300">Goals: {goalsScored}</span>
              )}
              <button
                onClick={onResetProps}
                className="cursor-pointer rounded-lg bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300 hover:bg-slate-700"
              >
                Reset Props
              </button>
            </div>
          )}

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-slate-700/70 bg-slate-950/80 px-4 py-2.5 backdrop-blur-md shadow-xl">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono-tech text-2xl font-bold text-white sm:text-3xl">
                  {speedKmh}
                </span>
                <span className="font-mono-tech text-xs text-cyan-400">KM/H</span>
              </div>
              <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-orange-400 transition-all duration-100"
                  style={{ width: `${Math.min(100, (speedKmh / 110) * 100)}%` }}
                />
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 rounded-2xl border border-slate-800/80 bg-slate-950/70 px-3.5 py-2.5 text-xs text-slate-400 backdrop-blur-md">
              <span className="font-mono-tech text-slate-200">WASD</span> Drive
              <span className="text-slate-700">|</span>
              <span className="font-mono-tech text-slate-200">SHIFT</span> Boost
              <span className="text-slate-700">|</span>
              <span className="font-mono-tech text-slate-200">R</span> Flip
              <span className="text-slate-700">|</span>
              <span className="font-mono-tech text-slate-200">CLICK</span> Screens
            </div>
          </div>
        </div>

        {/* Right: Interactive Radar Minimap */}
        <Minimap carPose={carPose} onTeleport={onTeleport} />
      </div>
    </div>
  );
}
