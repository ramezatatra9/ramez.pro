import { Cpu, Database, Globe, Layers, RefreshCw, Smartphone } from 'lucide-react';

interface Service3DIconProps {
  serviceId: string;
  accent: string;
  secondary: string;
}

/**
 * Interactive layered 3D glass & chrome sculpture badge for each service card.
 * Uses GPU-friendly CSS 3D depth transforms so all 6 cards stay crisp at 60fps.
 */
export function Service3DIcon({ serviceId, accent, secondary }: Service3DIconProps) {
  const renderIcon = () => {
    switch (serviceId) {
      case 'web-development':
        return <Globe className="h-7 w-7" style={{ color: accent }} />;
      case 'mobile-applications':
        return <Smartphone className="h-7 w-7" style={{ color: accent }} />;
      case 'ai-powered-solutions':
        return <Cpu className="h-7 w-7" style={{ color: accent }} />;
      case 'business-systems':
        return <Database className="h-7 w-7" style={{ color: accent }} />;
      case 'ui-ux-design':
        return <Layers className="h-7 w-7" style={{ color: accent }} />;
      default:
        return <RefreshCw className="h-7 w-7" style={{ color: accent }} />;
    }
  };

  return (
    <div className="perspective-800 relative h-16 w-16 shrink-0">
      {/* Ambient aura */}
      <div
        className="absolute -inset-2 rounded-2xl opacity-45 blur-xl transition-all duration-500 group-hover:scale-125 group-hover:opacity-80"
        style={{
          background: `radial-gradient(circle, ${accent}, ${secondary}55, transparent 70%)`,
        }}
      />

      {/* Outer tilted 3D glass orbit ring */}
      <div
        className="preserve-3d relative flex h-16 w-16 items-center justify-center rounded-2xl border transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:rotate-x-12 group-hover:rotate-y-12"
        style={{
          borderColor: `${accent}55`,
          background: `linear-gradient(135deg, ${accent}24 0%, ${secondary}18 100%)`,
          boxShadow: `0 12px 28px -8px ${accent}55, inset 0 1px 0 rgba(255,255,255,0.4)`,
        }}
      >
        {/* Back 3D floating plate */}
        <span
          className="pointer-events-none absolute -right-1.5 -top-1.5 h-4 w-4 rounded-md border transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
          style={{
            borderColor: `${secondary}88`,
            backgroundColor: `${secondary}33`,
          }}
        />
        <span
          className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-3 w-3 rounded-full transition-transform duration-500 group-hover:-translate-x-1 group-hover:translate-y-1"
          style={{
            backgroundColor: accent,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />

        {/* Core icon */}
        <div className="relative z-10 transition-transform duration-500 group-hover:scale-110">
          {renderIcon()}
        </div>
      </div>
    </div>
  );
}
