import { WAYPOINTS, type ZoneWaypoint } from '../data/portfolio';

interface MinimapProps {
  carPose: { x: number; z: number; yaw: number };
  onTeleport: (wp: ZoneWaypoint) => void;
}

/**
 * Interactive 2D Radar Minimap mapping world bounds (X: -68..68, Z: -82..54)
 * into a 160x160 HUD widget. Click any waypoint dot to teleport directly!
 */
export function Minimap({ carPose, onTeleport }: MinimapProps) {
  const toPercent = (wx: number, wz: number) => ({
    left: `${Math.max(4, Math.min(96, ((wx + 68) / 136) * 100))}%`,
    top: `${Math.max(4, Math.min(96, ((wz + 82) / 136) * 100))}%`,
  });

  const carPos = toPercent(carPose.x, carPose.z);
  const carDeg = (-carPose.yaw * 180) / Math.PI;

  return (
    <div className="pointer-events-auto hidden sm:flex flex-col gap-1.5 rounded-2xl border border-slate-700/70 bg-slate-950/75 p-2.5 backdrop-blur-md shadow-xl">
      <div className="flex items-center justify-between px-1">
        <span className="font-mono-tech text-[10px] font-semibold tracking-wider text-slate-400">
          RADAR · CLICK TO TELEPORT
        </span>
      </div>

      <div className="relative h-36 w-36 overflow-hidden rounded-xl border border-slate-800 bg-[#0d152a]">
        {/* Road cross lines */}
        <div
          className="absolute top-[16%] bottom-[16%] w-1 -translate-x-1/2 bg-slate-700/60"
          style={{ left: '50%' }}
        />
        <div
          className="absolute left-[22%] right-[22%] h-1 -translate-y-1/2 bg-slate-700/60"
          style={{ top: `${((4 + 82) / 136) * 100}%` }}
        />

        {/* Waypoint pins */}
        {WAYPOINTS.map((wp) => {
          const pos = toPercent(wp.x, wp.z);
          return (
            <button
              key={wp.id}
              title={`Teleport to ${wp.label}`}
              onClick={() => onTeleport(wp)}
              style={{ left: pos.left, top: pos.top, backgroundColor: wp.color }}
              className="group absolute z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full ring-2 ring-slate-950 transition hover:scale-150"
            >
              <span className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow group-hover:block">
                {wp.label}
              </span>
            </button>
          );
        })}

        {/* Car arrow */}
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
          style={{ left: carPos.left, top: carPos.top }}
        >
          <div
            style={{ transform: `rotate(${carDeg}deg)` }}
            className="h-3.5 w-3.5 flex items-center justify-center"
          >
            <div className="h-0 w-0 border-x-[5px] border-b-[11px] border-x-transparent border-b-white drop-shadow-[0_0_6px_rgba(34,211,238,0.9)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
