import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import type { PhysicsWorld } from './PhysicsWorld';
import type { SoundEngine } from '../audio/SoundEngine';

const LETTER_GRIDS: Record<string, string[]> = {
  R: [
    '11110',
    '10001',
    '10001',
    '11110',
    '10100',
    '10010',
    '10001',
  ],
  A: [
    '01110',
    '10001',
    '10001',
    '11111',
    '10001',
    '10001',
    '10001',
  ],
  M: [
    '10001',
    '11011',
    '10101',
    '10001',
    '10001',
    '10001',
    '10001',
  ],
  E: [
    '11111',
    '10000',
    '10000',
    '11110',
    '10000',
    '10000',
    '11111',
  ],
  Z: [
    '11111',
    '00001',
    '00010',
    '00100',
    '01000',
    '10000',
    '11111',
  ],
};

export interface ResettableProp {
  body: CANNON.Body;
  initialPos: THREE.Vector3;
  initialQuat: THREE.Quaternion;
}

/**
 * Builds giant pushable 3D voxel-style letters "R A M E Z" with physics
 * in the central spawn plaza, just like Bruno Simon's iconic name blocks!
 */
export function createPushableNameLetters(
  scene: THREE.Scene,
  physics: PhysicsWorld,
  sound: SoundEngine,
  startPos = new THREE.Vector3(-8.4, 0, -4.5),
): ResettableProp[] {
  const letters = ['R', 'A', 'M', 'E', 'Z'];
  const colors = ['#22d3ee', '#38bdf8', '#818cf8', '#a855f7', '#f97316'];
  const voxelSize = 0.42;
  const letterSpacing = 4.2;
  const resettables: ResettableProp[] = [];

  const voxelGeo = new THREE.BoxGeometry(voxelSize * 0.96, voxelSize * 0.96, voxelSize * 1.6);

  letters.forEach((char, idx) => {
    const grid = LETTER_GRIDS[char];
    if (!grid) return;

    const rows = grid.length;
    const cols = grid[0].length;
    const group = new THREE.Group();

    const mat = new THREE.MeshStandardMaterial({
      color: colors[idx],
      emissive: colors[idx],
      emissiveIntensity: 0.22,
      roughness: 0.28,
      metalness: 0.35,
    });

    const halfW = (cols * voxelSize) / 2;
    const halfH = (rows * voxelSize) / 2;

    const body = new CANNON.Body({
      mass: 4.5,
      material: physics.propMaterial,
      allowSleep: true,
      sleepSpeedLimit: 0.25,
      sleepTimeLimit: 0.6,
      linearDamping: 0.2,
      angularDamping: 0.25,
    });

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] !== '1') continue;
        const lx = (c + 0.5) * voxelSize - halfW;
        const ly = (rows - 1 - r + 0.5) * voxelSize - halfH;

        const mesh = new THREE.Mesh(voxelGeo, mat);
        mesh.position.set(lx, ly, 0);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);

        body.addShape(
          new CANNON.Box(new CANNON.Vec3(voxelSize * 0.48, voxelSize * 0.48, voxelSize * 0.8)),
          new CANNON.Vec3(lx, ly, 0),
        );
      }
    }

    const px = startPos.x + idx * letterSpacing;
    const py = halfH + 0.02;
    const pz = startPos.z;

    body.position.set(px, py, pz);
    group.position.set(px, py, pz);

    body.addEventListener('collide', (e: { contact: CANNON.ContactEquation }) => {
      const impact = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (impact > 2.0) {
        sound.playCollision(Math.min(1, impact / 14));
      }
    });

    scene.add(group);
    physics.addSyncedBody({ mesh: group, body, tag: 'letter' });

    resettables.push({
      body,
      initialPos: new THREE.Vector3(px, py, pz),
      initialQuat: new THREE.Quaternion(),
    });
  });

  return resettables;
}

/**
 * Creates a crisp ground-painted decal mesh using a transparent high-DPI HTML5 Canvas.
 */
export function createGroundDecal(
  width: number,
  height: number,
  drawFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = Math.round((1024 * height) / width);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawFn(ctx, canvas.width, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  return mesh;
}
