import * as THREE from 'three';
import { PORTFOLIO } from '../data/portfolio';
import { createGroundDecal } from './TextGeometryHelper';

/**
 * Builds the Twilight Neo-Diorama island terrain, road network painted onto a
 * crisp 2048x2048 surface texture, cyber-ocean, street lamps, stylized trees,
 * and ambient floating bioluminescent particles.
 */
export function createEnvironment(scene: THREE.Scene): {
  update: (time: number) => void;
} {
  // 1. Main Island Top Surface (136 x 136 centered at X:0, Z:-14)
  const groundTex = createIslandGroundTexture();
  const islandTopMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: 0.85,
    metalness: 0.08,
  });
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(136, 2, 136), [
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 }), // right
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 }), // left
    islandTopMat, // top
    new THREE.MeshStandardMaterial({ color: '#0f172a' }), // bottom
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 }), // front
    new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.8 }), // back
  ]);
  islandTop.position.set(0, -1, -14);
  islandTop.receiveShadow = true;
  scene.add(islandTop);

  // Glowing neon rim around the island edge
  const rimGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(136.3, 0.25, 136.3));
  const rimMat = new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45 });
  const rim = new THREE.LineSegments(rimGeo, rimMat);
  rim.position.set(0, 0.02, -14);
  scene.add(rim);

  // 2. Surrounding Cyber Ocean with subtle grid
  const oceanGeo = new THREE.PlaneGeometry(520, 520, 32, 32);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: '#070d20',
    emissive: '#0a1638',
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.75,
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.position.set(0, -2.15, -14);
  scene.add(ocean);

  const gridHelper = new THREE.GridHelper(480, 60, '#1e3a8a', '#0f1e47');
  gridHelper.position.set(0, -2.08, -14);
  scene.add(gridHelper);

  // 3. Ground Directional Decals in Spawn Plaza
  const welcomeDecal = createGroundDecal(18, 4.5, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.68)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(12, 12, w - 24, h - 24, 34);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 58px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RAMEZ.PRO', w / 2, h * 0.48);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 32px "Space Grotesk", sans-serif';
    ctx.fillText('WASD / ARROWS TO DRIVE  ·  SHIFT TO BOOST', w / 2, h * 0.78);
  });
  welcomeDecal.position.set(0, 0.03, 14.5);
  scene.add(welcomeDecal);

  // Zone sign decals on road intersections
  const signDefs = [
    { text: '↑  PROJECTS BOULEVARD', x: 0, z: -12, color: '#22d3ee' },
    { text: '←  ABOUT & SKILLS', x: -16, z: 4, color: '#a855f7' },
    { text: 'STUNT & GAMES  →', x: 16, z: 4, color: '#facc15' },
    { text: '↓  CONTACT & SOCIALS', x: 0, z: 21, color: '#f97316' },
  ];

  signDefs.forEach((s) => {
    const decal = createGroundDecal(12, 2.2, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.beginPath();
      ctx.roundRect(8, 8, w - 16, h - 16, 22);
      ctx.fill();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = s.color;
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.text, w / 2, h / 2 + 2);
    });
    decal.position.set(s.x, 0.03, s.z);
    scene.add(decal);
  });

  // 4. Stylized Low-Poly Twilight Trees & Neon Street Lamps
  const treePositions: [number, number, number][] = [
    [-54, -70, 1.2], [-44, -72, 0.95], [46, -72, 1.15], [56, -66, 1.0],
    [-56, -34, 1.1], [-58, -12, 0.9], [-55, 22, 1.25], [-48, 38, 1.0],
    [56, -36, 1.15], [58, -15, 0.95], [56, 26, 1.1], [49, 40, 1.2],
    [-34, 40, 0.9], [34, 40, 1.05], [-16, -74, 1.1], [16, -74, 1.1],
    [-42, -55, 0.85], [42, -55, 0.85],
  ];

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.9 });
  const leafColors = ['#0f766e', '#115e59', '#1e3a8a', '#312e81'];
  const leafMats = leafColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65, flatShading: true }),
  );

  treePositions.forEach(([tx, tz, scale], idx) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.8, 6), trunkMat);
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    tree.add(trunk);

    const mat = leafMats[idx % leafMats.length];
    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(1.65, 2.6, 6), mat);
    cone1.position.y = 2.6;
    cone1.castShadow = true;
    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.2, 6), mat);
    cone2.position.y = 3.9;
    cone2.castShadow = true;
    tree.add(cone1, cone2);

    tree.position.set(tx, 0, tz);
    tree.scale.setScalar(scale);
    scene.add(tree);
  });

  // Glowing Street Lamps along North Boulevard & Plaza
  const lampPositions: [number, number][] = [
    [-9.5, -10], [9.5, -10],
    [-9.5, -34], [9.5, -34],
    [-9.5, -54], [9.5, -54],
    [-22, 10], [22, 10],
  ];
  const poleMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.7, roughness: 0.3 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#e0f2fe',
    emissive: '#38bdf8',
    emissiveIntensity: 2.0,
  });

  lampPositions.forEach(([lx, lz]) => {
    const lamp = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.6, 8), poleMat);
    pole.position.y = 2.3;
    pole.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.12), poleMat);
    arm.position.set(lx < 0 ? 0.5 : -0.5, 4.55, 0);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.28), bulbMat);
    bulb.position.set(lx < 0 ? 0.9 : -0.9, 4.46, 0);
    lamp.add(pole, arm, bulb);
    lamp.position.set(lx, 0, lz);
    scene.add(lamp);
  });

  // 5. Floating Ambient Twilight Fireflies
  const particleCount = 120;
  const pGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const phases = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 124;
    positions[i * 3 + 1] = 1.2 + Math.random() * 10;
    positions[i * 3 + 2] = -14 + (Math.random() - 0.5) * 124;
    phases[i] = Math.random() * Math.PI * 2;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: '#7dd3fc',
    size: 0.28,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const fireflies = new THREE.Points(pGeo, pMat);
  scene.add(fireflies);

  return {
    update: (time: number) => {
      const attr = pGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const y = attr.getY(i);
        attr.setY(i, y + Math.sin(time * 1.4 + phases[i]) * 0.008);
      }
      attr.needsUpdate = true;
      ocean.position.y = -2.15 + Math.sin(time * 0.9) * 0.06;
    },
  };
}

/**
 * Generates a 2048x2048 high-res surface texture for the entire island:
 * twilight slate ground, subtle circuit grid, main avenues, roundabouts,
 * and glowing zone rings matching world coordinates.
 */
function createIslandGroundTexture(): THREE.CanvasTexture {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Helper: map world (x in -68..68, z in -82..54) to canvas px
  const toPx = (wx: number, wz: number): [number, number] => {
    const u = (wx + 68) / 136;
    const v = (wz + 82) / 136;
    return [u * size, v * size];
  };
  const scale = size / 136;

  // Base twilight ground
  const bg = ctx.createRadialGradient(size / 2, size / 2, 80, size / 2, size / 2, size * 0.72);
  bg.addColorStop(0, '#182341');
  bg.addColorStop(1, '#0f172d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 2;
  const step = 4 * scale;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Roads
  const drawRoad = (x1: number, z1: number, x2: number, z2: number, widthUnits: number) => {
    const [p1x, p1y] = toPx(x1, z1);
    const [p2x, p2y] = toPx(x2, z2);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = widthUnits * scale;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.stroke();

    // Glowing cyan road shoulder lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = (widthUnits + 0.35) * scale;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.stroke();

    ctx.strokeStyle = '#162038';
    ctx.lineWidth = (widthUnits - 0.3) * scale;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.stroke();

    // Center dashed lane line
    ctx.save();
    ctx.setLineDash([1.6 * scale, 1.4 * scale]);
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
    ctx.lineWidth = 0.22 * scale;
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.stroke();
    ctx.restore();
  };

  // Main N-S Avenue
  drawRoad(0, 32, 0, -60, 8.5);
  // Central E-W Avenue
  drawRoad(-36, 4, 36, 4, 8.0);
  // Project spurs
  PORTFOLIO.projects.forEach((p) => {
    drawRoad(0, p.position.z, p.position.x, p.position.z, 5.5);
  });

  // Central Spawn Plaza circle
  const [cx, cy] = toPx(0, 4);
  ctx.fillStyle = '#1b2848';
  ctx.beginPath();
  ctx.arc(cx, cy, 14 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 0.35 * scale;
  ctx.stroke();

  // Zone rings around About & Playground & Contact
  const rings = [
    { x: PORTFOLIO.zones.about.x, z: PORTFOLIO.zones.about.z, r: 9.5, c: 'rgba(168, 85, 247, 0.35)' },
    { x: PORTFOLIO.zones.playground.x, z: PORTFOLIO.zones.playground.z, r: 14, c: 'rgba(250, 204, 21, 0.28)' },
    { x: PORTFOLIO.zones.contact.x, z: PORTFOLIO.zones.contact.z, r: 9, c: 'rgba(249, 115, 22, 0.35)' },
  ];
  rings.forEach((rg) => {
    const [rx, ry] = toPx(rg.x, rg.z);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.beginPath();
    ctx.arc(rx, ry, rg.r * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rg.c;
    ctx.lineWidth = 0.35 * scale;
    ctx.stroke();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
