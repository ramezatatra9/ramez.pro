import * as THREE from 'three';
import type { ProjectItem } from '../data/portfolio';

/**
 * Procedurally paints a crisp, high-DPI UI showcase texture for each project's
 * 3D billboard in the world — tailored UI art per project category!
 */
export function createProjectBillboardTexture(project: ProjectItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#090f24');
  bg.addColorStop(1, '#111a36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle glow orb
  const orb = ctx.createRadialGradient(780, 200, 20, 780, 200, 380);
  orb.addColorStop(0, `${project.accentColor}44`);
  orb.addColorStop(1, 'transparent');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, 1024, 640);

  // Outer glowing border
  ctx.strokeStyle = project.accentColor;
  ctx.lineWidth = 6;
  roundRect(ctx, 14, 14, 996, 612, 26);
  ctx.stroke();

  // Top browser bar
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  roundRect(ctx, 36, 34, 952, 54, 14);
  ctx.fill();

  const dots = ['#fb7185', '#fbbf24', '#34d399'];
  dots.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(68 + i * 24, 61, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // Domain pill
  ctx.fillStyle = 'rgba(15,23,42,0.85)';
  roundRect(ctx, 360, 44, 304, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`ramez.pro/${project.id}`, 512, 67);

  // Category tag
  ctx.textAlign = 'left';
  ctx.fillStyle = `${project.accentColor}26`;
  roundRect(ctx, 48, 118, 250, 38, 19);
  ctx.fill();
  ctx.strokeStyle = `${project.accentColor}88`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = project.accentColor;
  ctx.font = '700 18px "Space Grotesk", sans-serif';
  ctx.fillText(project.category.toUpperCase(), 68, 143);

  // Year badge
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundRect(ctx, 314, 118, 90, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(project.year, 336, 143);

  // Project Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 54px "Space Grotesk", sans-serif';
  ctx.fillText(project.title, 48, 224);

  // Subtitle
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 24px "Space Grotesk", sans-serif';
  ctx.fillText(project.subtitle, 48, 266);

  // Simulated UI visual card on the right
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  roundRect(ctx, 560, 124, 412, 340, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawProjectMiniMockup(ctx, project, 580, 148, 372, 290);

  // Metrics boxes on the left
  project.metrics.slice(0, 3).forEach((m, i) => {
    const mx = 48 + i * 164;
    const my = 310;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    roundRect(ctx, mx, my, 150, 96, 16);
    ctx.fill();
    ctx.strokeStyle = `${project.accentColor}44`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = project.accentColor;
    ctx.font = '700 30px "JetBrains Mono", monospace';
    ctx.fillText(m.value, mx + 16, my + 46);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 15px "Space Grotesk", sans-serif';
    ctx.fillText(m.label, mx + 16, my + 76);
  });

  // Tech stack pills
  let sx = 48;
  const sy = 442;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  project.techStack.slice(0, 4).forEach((tech) => {
    const tw = ctx.measureText(tech).width + 32;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    roundRect(ctx, sx, sy, tw, 40, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(tech, sx + 16, sy + 26);
    sx += tw + 12;
  });

  // Bottom Call-To-Action bar
  const ctaGrad = ctx.createLinearGradient(48, 524, 976, 524);
  ctaGrad.addColorStop(0, `${project.accentColor}33`);
  ctaGrad.addColorStop(1, `${project.secondaryColor}33`);
  ctx.fillStyle = ctaGrad;
  roundRect(ctx, 48, 520, 924, 68, 16);
  ctx.fill();
  ctx.strokeStyle = project.accentColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px "Space Grotesk", sans-serif';
  ctx.fillText('PARK ON GLOWING PAD  OR  CLICK SCREEN TO OPEN CASE STUDY →', 76, 562);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function drawProjectMiniMockup(
  ctx: CanvasRenderingContext2D,
  project: ProjectItem,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  // Draw unique mini-UI based on project index/id
  if (project.id.includes('nebula')) {
    // Bar + line analytics chart
    const bars = [0.42, 0.72, 0.55, 0.88, 0.68, 0.95, 0.78, 0.91];
    bars.forEach((b, i) => {
      const bx = x + 16 + i * 43;
      const bh = b * (h - 70);
      const by = y + h - 24 - bh;
      const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
      grad.addColorStop(0, project.accentColor);
      grad.addColorStop(1, `${project.secondaryColor}55`);
      ctx.fillStyle = grad;
      roundRect(ctx, bx, by, 28, bh, 6);
      ctx.fill();
    });
    // Trend line
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    bars.forEach((b, i) => {
      const px = x + 30 + i * 43;
      const py = y + h - 44 - b * (h - 90);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  } else if (project.id.includes('pulse')) {
    // 3D Product pedestal UI
    const cx = x + w / 2;
    const cy = y + h / 2 - 10;
    const rad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 110);
    rad.addColorStop(0, `${project.accentColor}99`);
    rad.addColorStop(1, 'transparent');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(cx, cy, 110, 0, Math.PI * 2);
    ctx.fill();

    // Wireframe cube silhouette
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 55, cy - 55, 110, 110);
    ctx.strokeStyle = project.accentColor;
    ctx.strokeRect(cx - 35, cy - 75, 110, 110);

    // Swatch dots
    ['#f97316', '#22d3ee', '#ec4899', '#facc15'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(cx - 54 + i * 36, y + h - 26, 11, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (project.id.includes('vortex')) {
    // Code editor lines
    const widths = [0.6, 0.82, 0.45, 0.72, 0.9, 0.52, 0.76, 0.4];
    widths.forEach((ratio, i) => {
      const ly = y + 20 + i * 32;
      ctx.fillStyle = i % 3 === 0 ? project.accentColor : i % 2 === 0 ? '#a78bfa' : '#475569';
      roundRect(ctx, x + 22, ly, 46, 14, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(226,232,240,0.22)';
      roundRect(ctx, x + 80, ly, (w - 110) * ratio, 14, 5);
      ctx.fill();
    });
  } else if (project.id.includes('aether')) {
    // Virtual card + balance graph
    const cardGrad = ctx.createLinearGradient(x + 20, y + 18, x + w - 20, y + 158);
    cardGrad.addColorStop(0, project.accentColor);
    cardGrad.addColorStop(1, '#0f766e');
    ctx.fillStyle = cardGrad;
    roundRect(ctx, x + 20, y + 16, w - 40, 145, 18);
    ctx.fill();
    ctx.fillStyle = '#042f2e';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('$ 1,482,940.00', x + 42, y + 86);
    ctx.font = '600 16px "Space Grotesk", sans-serif';
    ctx.fillText('AETHER TREASURY · MULTI-FX', x + 42, y + 128);

    // Mini rows
    [0, 1].forEach((r) => {
      const ry = y + 182 + r * 48;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      roundRect(ctx, x + 20, ry, w - 40, 38, 10);
      ctx.fill();
    });
  } else {
    // AI Node graph
    const nodes = [
      { nx: x + 70, ny: y + 70, c: '#f43f5e' },
      { nx: x + 190, ny: y + 145, c: '#a855f7' },
      { nx: x + 305, ny: y + 75, c: '#22d3ee' },
      { nx: x + 295, ny: y + 225, c: '#fbbf24' },
    ];
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(nodes[0].nx, nodes[0].ny);
    ctx.lineTo(nodes[1].nx, nodes[1].ny);
    ctx.lineTo(nodes[2].nx, nodes[2].ny);
    ctx.moveTo(nodes[1].nx, nodes[1].ny);
    ctx.lineTo(nodes[3].nx, nodes[3].ny);
    ctx.stroke();

    nodes.forEach((n) => {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(n.nx, n.ny, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = n.c;
      ctx.lineWidth = 4;
      ctx.stroke();
    });
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
