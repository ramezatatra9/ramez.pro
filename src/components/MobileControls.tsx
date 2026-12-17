import { useRef, useState } from 'react';
import { Flame, Octagon } from 'lucide-react';
import type { VehicleInput } from '../world/Vehicle';

interface MobileControlsProps {
  onInput: (input: Partial<VehicleInput>) => void;
}

export function MobileControls({ onInput }: MobileControlsProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activeTouchId = useRef<number | null>(null);

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    setKnob({ x: dx, y: dy });
    onInput({
      forward: -(dy / maxR),
      steer: -(dx / maxR),
    });
  };

  const resetStick = () => {
    activeTouchId.current = null;
    setKnob({ x: 0, y: 0 });
    onInput({ forward: 0, steer: 0 });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex items-end justify-between px-4 sm:hidden">
      {/* Left Virtual Analog Joystick */}
      <div
        ref={padRef}
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          activeTouchId.current = t.identifier;
          updateStick(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === activeTouchId.current) {
              updateStick(t.clientX, t.clientY);
              break;
            }
          }
        }}
        onTouchEnd={resetStick}
        onTouchCancel={resetStick}
        className="pointer-events-auto relative h-28 w-28 rounded-full border-2 border-cyan-400/40 bg-slate-950/70 backdrop-blur-md"
      >
        <div
          style={{
            transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))`,
          }}
          className="absolute left-1/2 top-1/2 h-11 w-11 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 shadow-lg shadow-cyan-500/40"
        />
      </div>

      {/* Right Boost & Brake Pedals */}
      <div className="pointer-events-auto flex items-center gap-3">
        <button
          onTouchStart={() => onInput({ brake: true })}
          onTouchEnd={() => onInput({ brake: false })}
          onTouchCancel={() => onInput({ brake: false })}
          className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/50 bg-rose-500/20 text-rose-300 backdrop-blur-md active:scale-95"
        >
          <Octagon className="h-6 w-6" />
        </button>

        <button
          onTouchStart={() => onInput({ boost: true })}
          onTouchEnd={() => onInput({ boost: false })}
          onTouchCancel={() => onInput({ boost: false })}
          className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/60 bg-cyan-500/25 text-cyan-200 backdrop-blur-md active:scale-95"
        >
          <Flame className="h-7 w-7" />
        </button>
      </div>
    </div>
  );
}
