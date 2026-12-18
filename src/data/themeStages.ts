import type { ThemeMode } from './studioStore';

export type NameFormMode = 'R' | 'RAMEZ';
export type GemFormationMode =
  | 'crown'
  | 'helix'
  | 'cascade'
  | 'steps'
  | 'vortex'
  | 'constellation'
  | 'bloom';

export interface ScrollPalette {
  id: string;
  stageIndex: number;
  nameForm: NameFormMode;
  gemMode: GemFormationMode;
  labelEn: string;
  labelAr: string;
  bg: string;
  backdropGradient: string;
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
 * 7 Expressive Scroll-Driven Themes (each tied to its exact section on the page).
 * Alternates the 3D centerpiece between "R" and "RAMEZ" and morphs the gem formation.
 */
export const DARK_SCROLL_PALETTES: ScrollPalette[] = [
  {
    id: 'cosmic-blue',
    stageIndex: 0,
    nameForm: 'R',
    gemMode: 'crown',
    labelEn: '01 · Cosmic Blue',
    labelAr: '01 · أزرق كوني',
    bg: '#04091a',
    backdropGradient:
      'radial-gradient(ellipse 85% 65% at 75% 25%, rgba(37, 99, 235, 0.34), transparent 65%), radial-gradient(ellipse 70% 60% at 15% 80%, rgba(34, 211, 238, 0.20), transparent 65%), linear-gradient(160deg, #030714 0%, #071330 55%, #040814 100%)',
    glass: 'rgba(9, 18, 44, 0.62)',
    glassStrong: 'rgba(7, 14, 34, 0.88)',
    border: 'rgba(56, 189, 248, 0.28)',
    primary: '#22d3ee',
    secondary: '#3b82f6',
    tertiary: '#818cf8',
    glow1: 'rgba(59, 130, 246, 0.32)',
    glow2: 'rgba(34, 211, 238, 0.24)',
    glow3: 'rgba(129, 140, 248, 0.20)',
  },
  {
    id: 'emerald-aurora',
    stageIndex: 1,
    nameForm: 'RAMEZ',
    gemMode: 'helix',
    labelEn: '02 · Emerald Tech',
    labelAr: '02 · تقنية زمردية',
    bg: '#031718',
    backdropGradient:
      'radial-gradient(ellipse 80% 65% at 20% 30%, rgba(16, 185, 129, 0.32), transparent 65%), radial-gradient(ellipse 75% 60% at 85% 75%, rgba(6, 182, 212, 0.24), transparent 65%), linear-gradient(160deg, #021114 0%, #06292a 55%, #031518 100%)',
    glass: 'rgba(5, 29, 32, 0.64)',
    glassStrong: 'rgba(4, 21, 24, 0.90)',
    border: 'rgba(16, 185, 129, 0.30)',
    primary: '#10b981',
    secondary: '#06b6d4',
    tertiary: '#34d399',
    glow1: 'rgba(16, 185, 129, 0.30)',
    glow2: 'rgba(6, 182, 212, 0.26)',
    glow3: 'rgba(52, 211, 153, 0.20)',
  },
  {
    id: 'royal-sapphire',
    stageIndex: 2,
    nameForm: 'R',
    gemMode: 'cascade',
    labelEn: '03 · Royal Sapphire',
    labelAr: '03 · ياقوت ملكي',
    bg: '#071230',
    backdropGradient:
      'radial-gradient(ellipse 80% 65% at 80% 35%, rgba(56, 189, 248, 0.30), transparent 65%), radial-gradient(ellipse 70% 60% at 20% 70%, rgba(99, 102, 241, 0.30), transparent 65%), linear-gradient(160deg, #050d24 0%, #0b1f4d 55%, #060f28 100%)',
    glass: 'rgba(10, 24, 62, 0.64)',
    glassStrong: 'rgba(7, 17, 46, 0.90)',
    border: 'rgba(99, 102, 241, 0.32)',
    primary: '#38bdf8',
    secondary: '#6366f1',
    tertiary: '#a5b4fc',
    glow1: 'rgba(56, 189, 248, 0.28)',
    glow2: 'rgba(99, 102, 241, 0.30)',
    glow3: 'rgba(165, 180, 252, 0.20)',
  },
  {
    id: 'neon-violet',
    stageIndex: 3,
    nameForm: 'RAMEZ',
    gemMode: 'steps',
    labelEn: '04 · Ultraviolet Flow',
    labelAr: '04 · تدفق بنفسجي',
    bg: '#13072b',
    backdropGradient:
      'radial-gradient(ellipse 80% 65% at 25% 25%, rgba(168, 85, 247, 0.34), transparent 65%), radial-gradient(ellipse 75% 60% at 80% 75%, rgba(139, 92, 246, 0.28), transparent 65%), linear-gradient(160deg, #0d041f 0%, #200b47 55%, #110626 100%)',
    glass: 'rgba(26, 11, 56, 0.64)',
    glassStrong: 'rgba(18, 8, 40, 0.90)',
    border: 'rgba(168, 85, 247, 0.32)',
    primary: '#c084fc',
    secondary: '#8b5cf6',
    tertiary: '#e879f9',
    glow1: 'rgba(168, 85, 247, 0.32)',
    glow2: 'rgba(232, 121, 249, 0.24)',
    glow3: 'rgba(139, 92, 246, 0.22)',
  },
  {
    id: 'cyber-plasma',
    stageIndex: 4,
    nameForm: 'R',
    gemMode: 'vortex',
    labelEn: '05 · AI Neural Plasma',
    labelAr: '05 · بلازما الذكاء',
    bg: '#1c0620',
    backdropGradient:
      'radial-gradient(ellipse 80% 65% at 75% 30%, rgba(236, 72, 153, 0.34), transparent 65%), radial-gradient(ellipse 70% 60% at 20% 75%, rgba(34, 211, 238, 0.22), transparent 65%), linear-gradient(160deg, #140417 0%, #2c0933 55%, #16051a 100%)',
    glass: 'rgba(36, 10, 44, 0.64)',
    glassStrong: 'rgba(24, 6, 30, 0.90)',
    border: 'rgba(236, 72, 153, 0.32)',
    primary: '#f472b6',
    secondary: '#ec4899',
    tertiary: '#22d3ee',
    glow1: 'rgba(236, 72, 153, 0.32)',
    glow2: 'rgba(34, 211, 238, 0.24)',
    glow3: 'rgba(244, 114, 182, 0.22)',
  },
  {
    id: 'solar-gold',
    stageIndex: 5,
    nameForm: 'RAMEZ',
    gemMode: 'constellation',
    labelEn: '06 · Solar Obsidian',
    labelAr: '06 · أوبسيديان ذهبي',
    bg: '#190f05',
    backdropGradient:
      'radial-gradient(ellipse 80% 65% at 25% 30%, rgba(245, 158, 11, 0.30), transparent 65%), radial-gradient(ellipse 70% 60% at 80% 75%, rgba(249, 115, 22, 0.26), transparent 65%), linear-gradient(160deg, #120a03 0%, #291808 55%, #150c04 100%)',
    glass: 'rgba(34, 20, 9, 0.64)',
    glassStrong: 'rgba(24, 14, 6, 0.90)',
    border: 'rgba(251, 191, 36, 0.30)',
    primary: '#fbbf24',
    secondary: '#f97316',
    tertiary: '#fb7185',
    glow1: 'rgba(245, 158, 11, 0.28)',
    glow2: 'rgba(249, 115, 22, 0.26)',
    glow3: 'rgba(251, 113, 133, 0.18)',
  },
  {
    id: 'aurora-crimson',
    stageIndex: 6,
    nameForm: 'R',
    gemMode: 'bloom',
    labelEn: '07 · Aurora Launch',
    labelAr: '07 · شفق الإطلاق',
    bg: '#190714',
    backdropGradient:
      'radial-gradient(ellipse 80% 65% at 70% 25%, rgba(244, 63, 94, 0.32), transparent 65%), radial-gradient(ellipse 70% 60% at 20% 75%, rgba(56, 189, 248, 0.24), transparent 65%), linear-gradient(160deg, #120510 0%, #2b0b22 55%, #140614 100%)',
    glass: 'rgba(34, 10, 28, 0.64)',
    glassStrong: 'rgba(24, 7, 20, 0.90)',
    border: 'rgba(244, 63, 94, 0.32)',
    primary: '#fb7185',
    secondary: '#f43f5e',
    tertiary: '#38bdf8',
    glow1: 'rgba(244, 63, 94, 0.30)',
    glow2: 'rgba(56, 189, 248, 0.24)',
    glow3: 'rgba(251, 113, 133, 0.22)',
  },
];

export const LIGHT_SCROLL_PALETTES: ScrollPalette[] = [
  {
    id: 'pearl-cosmic',
    stageIndex: 0,
    nameForm: 'R',
    gemMode: 'crown',
    labelEn: '01 · Pearl Azure',
    labelAr: '01 · لؤلؤي أزرق',
    bg: '#eef4ff',
    backdropGradient:
      'radial-gradient(ellipse 80% 60% at 75% 25%, rgba(59, 130, 246, 0.22), transparent 65%), radial-gradient(ellipse 70% 60% at 15% 80%, rgba(6, 182, 212, 0.16), transparent 65%), linear-gradient(160deg, #f5f8ff 0%, #e5eeff 100%)',
    glass: 'rgba(255, 255, 255, 0.74)',
    glassStrong: 'rgba(255, 255, 255, 0.92)',
    border: 'rgba(59, 130, 246, 0.24)',
    primary: '#0284c7',
    secondary: '#2563eb',
    tertiary: '#4f46e5',
    glow1: 'rgba(59, 130, 246, 0.18)',
    glow2: 'rgba(6, 182, 212, 0.14)',
    glow3: 'rgba(79, 70, 229, 0.12)',
  },
  {
    id: 'pearl-emerald',
    stageIndex: 1,
    nameForm: 'RAMEZ',
    gemMode: 'helix',
    labelEn: '02 · Pearl Mint',
    labelAr: '02 · لؤلؤي زمردي',
    bg: '#eaf8f5',
    backdropGradient:
      'radial-gradient(ellipse 80% 60% at 20% 30%, rgba(16, 185, 129, 0.22), transparent 65%), radial-gradient(ellipse 70% 60% at 85% 75%, rgba(6, 182, 212, 0.18), transparent 65%), linear-gradient(160deg, #f2fbf9 0%, #dff5f0 100%)',
    glass: 'rgba(255, 255, 255, 0.76)',
    glassStrong: 'rgba(255, 255, 255, 0.92)',
    border: 'rgba(16, 185, 129, 0.26)',
    primary: '#059669',
    secondary: '#0891b2',
    tertiary: '#10b981',
    glow1: 'rgba(16, 185, 129, 0.18)',
    glow2: 'rgba(6, 182, 212, 0.15)',
    glow3: 'rgba(16, 185, 129, 0.12)',
  },
  {
    id: 'pearl-sapphire',
    stageIndex: 2,
    nameForm: 'R',
    gemMode: 'cascade',
    labelEn: '03 · Pearl Indigo',
    labelAr: '03 · لؤلؤي نيلي',
    bg: '#ecf0ff',
    backdropGradient:
      'radial-gradient(ellipse 80% 60% at 80% 30%, rgba(99, 102, 241, 0.22), transparent 65%), radial-gradient(ellipse 70% 60% at 20% 75%, rgba(56, 189, 248, 0.18), transparent 65%), linear-gradient(160deg, #f4f6ff 0%, #e1e8ff 100%)',
    glass: 'rgba(255, 255, 255, 0.76)',
    glassStrong: 'rgba(255, 255, 255, 0.92)',
    border: 'rgba(99, 102, 241, 0.24)',
    primary: '#0284c7',
    secondary: '#4f46e5',
    tertiary: '#6366f1',
    glow1: 'rgba(99, 102, 241, 0.18)',
    glow2: 'rgba(56, 189, 248, 0.15)',
    glow3: 'rgba(99, 102, 241, 0.12)',
  },
  {
    id: 'pearl-violet',
    stageIndex: 3,
    nameForm: 'RAMEZ',
    gemMode: 'steps',
    labelEn: '04 · Pearl Lavender',
    labelAr: '04 · لؤلؤي بنفسجي',
    bg: '#f4eeff',
    backdropGradient:
      'radial-gradient(ellipse 80% 60% at 25% 25%, rgba(168, 85, 247, 0.22), transparent 65%), radial-gradient(ellipse 70% 60% at 80% 75%, rgba(139, 92, 246, 0.18), transparent 65%), linear-gradient(160deg, #f9f5ff 0%, #ece0ff 100%)',
    glass: 'rgba(255, 255, 255, 0.76)',
    glassStrong: 'rgba(255, 255, 255, 0.92)',
    border: 'rgba(139, 92, 246, 0.26)',
    primary: '#7c3aed',
    secondary: '#9333ea',
    tertiary: '#c026d3',
    glow1: 'rgba(168, 85, 247, 0.18)',
    glow2: 'rgba(192, 38, 211, 0.14)',
    glow3: 'rgba(139, 92, 246, 0.14)',
  },
  {
    id: 'pearl-plasma',
    stageIndex: 4,
    nameForm: 'R',
    gemMode: 'vortex',
    labelEn: '05 · Pearl Magenta',
    labelAr: '05 · لؤلؤي وردي',
    bg: '#fdf0f7',
    backdropGradient:
      'radial-gradient(ellipse 80% 60% at 75% 30%, rgba(236, 72, 153, 0.22), transparent 65%), radial-gradient(ellipse 70% 60% at 20% 75%, rgba(6, 182, 212, 0.16), transparent 65%), linear-gradient(160deg, #fef6fa 0%, #fbe2f0 100%)',
    glass: 'rgba(255, 255, 255, 0.78)',
    glassStrong: 'rgba(255, 255, 255, 0.94)',
    border: 'rgba(236, 72, 153, 0.24)',
    primary: '#db2777',
    secondary: '#be185d',
    tertiary: '#0891b2',
    glow1: 'rgba(236, 72, 153, 0.18)',
    glow2: 'rgba(6, 182, 212, 0.14)',
    glow3: 'rgba(219, 39, 119, 0.12)',
  },
  {
    id: 'pearl-solar',
    stageIndex: 5,
    nameForm: 'RAMEZ',
    gemMode: 'constellation',
    labelEn: '06 · Pearl Champagne',
    labelAr: '06 · لؤلؤي ذهبي',
    bg: '#fcf5eb',
    backdropGradient:
      'radial-gradient(ellipse 80% 60% at 25% 30%, rgba(245, 158, 11, 0.22), transparent 65%), radial-gradient(ellipse 70% 60% at 80% 75%, rgba(249, 115, 22, 0.16), transparent 65%), linear-gradient(160deg, #fefaf4 0%, #f8ebd7 100%)',
    glass: 'rgba(255, 255, 255, 0.80)',
    glassStrong: 'rgba(255, 255, 255, 0.94)',
    border: 'rgba(245, 158, 11, 0.26)',
    primary: '#d97706',
    secondary: '#ea580c',
    tertiary: '#e11d48',
    glow1: 'rgba(245, 158, 11, 0.18)',
    glow2: 'rgba(249, 115, 22, 0.14)',
    glow3: 'rgba(225, 29, 72, 0.10)',
  },
  {
    id: 'pearl-aurora',
    stageIndex: 6,
    nameForm: 'R',
    gemMode: 'bloom',
    labelEn: '07 · Pearl Crimson',
    labelAr: '07 · لؤلؤي شفق',
    bg: '#fcf0f3',
    backdropGradient:
      'radial-gradient(ellipse 80% 60% at 70% 25%, rgba(244, 63, 94, 0.20), transparent 65%), radial-gradient(ellipse 70% 60% at 20% 75%, rgba(59, 130, 246, 0.16), transparent 65%), linear-gradient(160deg, #fef6f8 0%, #f9e1e8 100%)',
    glass: 'rgba(255, 255, 255, 0.78)',
    glassStrong: 'rgba(255, 255, 255, 0.94)',
    border: 'rgba(244, 63, 94, 0.24)',
    primary: '#e11d48',
    secondary: '#f43f5e',
    tertiary: '#2563eb',
    glow1: 'rgba(244, 63, 94, 0.17)',
    glow2: 'rgba(59, 130, 246, 0.14)',
    glow3: 'rgba(225, 29, 72, 0.12)',
  },
];

export function getStageIndexForSection(sectionId: string): number {
  switch (sectionId) {
    case 'hero':
      return 0;
    case 'services':
      return 1;
    case 'projects':
      return 2;
    case 'workflow':
      return 3;
    case 'ai-workflow':
      return 4;
    case 'progress':
    case 'about':
      return 5;
    case 'contact':
      return 6;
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
