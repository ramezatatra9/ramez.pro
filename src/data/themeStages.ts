import type { ThemeMode } from './studioStore';

export interface ScrollPalette {
  id: string;
  labelEn: string;
  labelAr: string;
  bg: string;
  glass: string;
  glassStrong: string;
  border: string;
  primary: string;
  secondary: string;
  tertiary: string;
  glow1: string;
  glow2: string;
  glow3: string;
}

/**
 * 5 Distinct Scroll-Driven Atmospheric Worlds (Initial state + 4 evolving theme states).
 * Transitions automatically as the visitor moves across the site sections.
 */
export const DARK_SCROLL_PALETTES: ScrollPalette[] = [
  {
    id: 'midnight-cyber',
    labelEn: 'Midnight Cyber',
    labelAr: 'منتصف الليل السيبراني',
    bg: '#040814',
    glass: 'rgba(10, 17, 38, 0.62)',
    glassStrong: 'rgba(8, 14, 32, 0.88)',
    border: 'rgba(56, 189, 248, 0.22)',
    primary: '#22d3ee',
    secondary: '#3b82f6',
    tertiary: '#8b5cf6',
    glow1: 'rgba(37, 99, 235, 0.24)',
    glow2: 'rgba(139, 92, 246, 0.20)',
    glow3: 'rgba(34, 211, 238, 0.18)',
  },
  {
    id: 'abyssal-aurora',
    labelEn: 'Abyssal Aurora',
    labelAr: 'الشفق البحري',
    bg: '#031018',
    glass: 'rgba(6, 24, 36, 0.64)',
    glassStrong: 'rgba(4, 18, 28, 0.90)',
    border: 'rgba(16, 185, 129, 0.24)',
    primary: '#10b981',
    secondary: '#06b6d4',
    tertiary: '#38bdf8',
    glow1: 'rgba(16, 185, 129, 0.22)',
    glow2: 'rgba(6, 182, 212, 0.22)',
    glow3: 'rgba(56, 189, 248, 0.16)',
  },
  {
    id: 'quantum-violet',
    labelEn: 'Quantum Violet',
    labelAr: 'السديم البنفسجي',
    bg: '#0b051b',
    glass: 'rgba(22, 10, 46, 0.64)',
    glassStrong: 'rgba(16, 7, 36, 0.90)',
    border: 'rgba(168, 85, 247, 0.26)',
    primary: '#c084fc',
    secondary: '#8b5cf6',
    tertiary: '#ec4899',
    glow1: 'rgba(168, 85, 247, 0.24)',
    glow2: 'rgba(236, 72, 153, 0.18)',
    glow3: 'rgba(99, 102, 241, 0.18)',
  },
  {
    id: 'solar-obsidian',
    labelEn: 'Solar Obsidian',
    labelAr: 'الأوبسيديان الذهبي',
    bg: '#100906',
    glass: 'rgba(28, 16, 11, 0.64)',
    glassStrong: 'rgba(20, 11, 8, 0.90)',
    border: 'rgba(251, 146, 60, 0.24)',
    primary: '#fbbf24',
    secondary: '#f97316',
    tertiary: '#f43f5e',
    glow1: 'rgba(249, 115, 22, 0.22)',
    glow2: 'rgba(244, 63, 94, 0.18)',
    glow3: 'rgba(251, 191, 36, 0.15)',
  },
  {
    id: 'crimson-horizon',
    labelEn: 'Crimson Horizon',
    labelAr: 'الأفق القرمزي',
    bg: '#0d0615',
    glass: 'rgba(26, 11, 38, 0.64)',
    glassStrong: 'rgba(18, 8, 28, 0.90)',
    border: 'rgba(244, 63, 94, 0.25)',
    primary: '#f43f5e',
    secondary: '#818cf8',
    tertiary: '#22d3ee',
    glow1: 'rgba(244, 63, 94, 0.22)',
    glow2: 'rgba(129, 140, 248, 0.22)',
    glow3: 'rgba(34, 211, 238, 0.15)',
  },
];

export const LIGHT_SCROLL_PALETTES: ScrollPalette[] = [
  {
    id: 'pearl-cyber',
    labelEn: 'Pearl Blue',
    labelAr: 'لؤلؤي أزرق',
    bg: '#f3f6fc',
    glass: 'rgba(255, 255, 255, 0.74)',
    glassStrong: 'rgba(255, 255, 255, 0.92)',
    border: 'rgba(59, 130, 246, 0.20)',
    primary: '#0891b2',
    secondary: '#2563eb',
    tertiary: '#7c3aed',
    glow1: 'rgba(59, 130, 246, 0.14)',
    glow2: 'rgba(139, 92, 246, 0.12)',
    glow3: 'rgba(6, 182, 212, 0.12)',
  },
  {
    id: 'pearl-aurora',
    labelEn: 'Pearl Mint',
    labelAr: 'لؤلؤي زمردي',
    bg: '#eff9f7',
    glass: 'rgba(255, 255, 255, 0.76)',
    glassStrong: 'rgba(255, 255, 255, 0.92)',
    border: 'rgba(16, 185, 129, 0.22)',
    primary: '#059669',
    secondary: '#0891b2',
    tertiary: '#2563eb',
    glow1: 'rgba(16, 185, 129, 0.14)',
    glow2: 'rgba(6, 182, 212, 0.13)',
    glow3: 'rgba(59, 130, 246, 0.10)',
  },
  {
    id: 'pearl-violet',
    labelEn: 'Pearl Lavender',
    labelAr: 'لؤلؤي بنفسجي',
    bg: '#f5f1fc',
    glass: 'rgba(255, 255, 255, 0.76)',
    glassStrong: 'rgba(255, 255, 255, 0.92)',
    border: 'rgba(139, 92, 246, 0.22)',
    primary: '#7c3aed',
    secondary: '#a855f7',
    tertiary: '#ec4899',
    glow1: 'rgba(139, 92, 246, 0.15)',
    glow2: 'rgba(236, 72, 153, 0.11)',
    glow3: 'rgba(99, 102, 241, 0.11)',
  },
  {
    id: 'pearl-solar',
    labelEn: 'Pearl Champagne',
    labelAr: 'لؤلؤي دافئ',
    bg: '#fbf5ef',
    glass: 'rgba(255, 255, 255, 0.78)',
    glassStrong: 'rgba(255, 255, 255, 0.94)',
    border: 'rgba(249, 115, 22, 0.22)',
    primary: '#d97706',
    secondary: '#ea580c',
    tertiary: '#e11d48',
    glow1: 'rgba(249, 115, 22, 0.13)',
    glow2: 'rgba(244, 63, 94, 0.10)',
    glow3: 'rgba(245, 158, 11, 0.11)',
  },
  {
    id: 'pearl-crimson',
    labelEn: 'Pearl Rose',
    labelAr: 'لؤلؤي وردي',
    bg: '#f9f2f7',
    glass: 'rgba(255, 255, 255, 0.76)',
    glassStrong: 'rgba(255, 255, 255, 0.92)',
    border: 'rgba(225, 29, 72, 0.20)',
    primary: '#e11d48',
    secondary: '#6366f1',
    tertiary: '#0891b2',
    glow1: 'rgba(244, 63, 94, 0.13)',
    glow2: 'rgba(99, 102, 241, 0.12)',
    glow3: 'rgba(6, 182, 212, 0.10)',
  },
];

export function getStageIndexForSection(sectionId: string): number {
  switch (sectionId) {
    case 'hero':
      return 0;
    case 'services':
    case 'projects':
      return 1;
    case 'workflow':
    case 'ai-workflow':
      return 2;
    case 'progress':
    case 'about':
      return 3;
    case 'contact':
      return 4;
    default:
      return 0;
  }
}

export function getPaletteForStage(theme: ThemeMode, stageIdx: number): ScrollPalette {
  const list = theme === 'dark' ? DARK_SCROLL_PALETTES : LIGHT_SCROLL_PALETTES;
  return list[Math.max(0, Math.min(list.length - 1, stageIdx))];
}

export function applyPaletteToDocument(palette: ScrollPalette): void {
  const root = document.documentElement;
  root.style.setProperty('--bg-primary', palette.bg);
  root.style.setProperty('--bg-glass', palette.glass);
  root.style.setProperty('--bg-glass-strong', palette.glassStrong);
  root.style.setProperty('--border-glass', palette.border);
  root.style.setProperty('--accent-cyan', palette.primary);
  root.style.setProperty('--accent-blue', palette.secondary);
  root.style.setProperty('--accent-violet', palette.tertiary);
  root.style.setProperty('--glow-blue', palette.glow1);
  root.style.setProperty('--glow-violet', palette.glow2);
  root.style.setProperty('--glow-cyan', palette.glow3);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', palette.bg);
  }
}
