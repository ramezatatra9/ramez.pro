import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { PORTFOLIO, type ProjectItem, type SocialLink } from '../data/portfolio';
import type { PhysicsWorld } from './PhysicsWorld';
import type { SoundEngine } from '../audio/SoundEngine';
import { createProjectBillboardTexture } from './ProjectTexture';
import { createGroundDecal, createPushableNameLetters, type ResettableProp } from './TextGeometryHelper';

export interface ActiveZoneInfo {
  id: string;
  kind: 'project' | 'about' | 'contact' | 'playground';
  label: string;
  accent: string;
  project?: ProjectItem;
}

interface TriggerPad {
  id: string;
  kind: 'project' | 'about' | 'contact';
  label: string;
  accent: string;
  worldPos: THREE.Vector3;
  radius: number;
  ringMesh: THREE.Mesh;
  project?: ProjectItem;
}

interface PinEntry {
  body: CANNON.Body;
  initialPos: THREE.Vector3;
  knocked: boolean;
}

export class InteractiveZones {
  public readonly clickables: THREE.Object3D[] = [];
  private readonly pads: TriggerPad[] = [];
  private readonly animatedMeshes: { mesh: THREE.Object3D; speed: number; floatAmp?: number; baseY: number }[] = [];
  private readonly resettables: ResettableProp[] = [];
  private readonly pins: PinEntry[] = [];
  private readonly boostPadPos = new THREE.Vector3(24, 0, 18);
  private boostCooldown = 0;
  private knockedPinCount = 0;
  private goalScoredCooldown = 0;
  private soccerBallBody: CANNON.Body | null = null;

  private physics: PhysicsWorld;
  private sound: SoundEngine;
  private onPinScore?: (knocked: number, total: number) => void;
  private onGoalScore?: () => void;

  constructor(
    scene: THREE.Scene,
    physics: PhysicsWorld,
    sound: SoundEngine,
    callbacks?: {
      onPinScore?: (knocked: number, total: number) => void;
      onGoalScore?: () => void;
    },
  ) {
    this.physics = physics;
    this.sound = sound;
    this.onPinScore = callbacks?.onPinScore;
    this.onGoalScore = callbacks?.onGoalScore;

    // 1. Giant pushable R A M E Z letters in central plaza
    const letterProps = createPushableNameLetters(scene, physics, sound);
    this.resettables.push(...letterProps);

    // 2. 5 Flagship Project Showcases
    PORTFOLIO.projects.forEach((project) => {
      this.buildProjectShowcase(scene, project);
    });

    // 3. About & Skills Zone (West)
    this.buildAboutZone(scene);

    // 4. Contact & Socials Zone (South)
    this.buildContactZone(scene);

    // 5. Stunt Ramp, Boost Pad, Bowling Alley & Soccer Zone (East)
    this.buildPlaygroundZone(scene);
  }

  private buildProjectShowcase(scene: THREE.Scene, project: ProjectItem): void {
    const group = new THREE.Group();
    group.position.set(project.position.x, 0, project.position.z);
    group.rotation.y = project.position.rotationY;

    const accentMat = new THREE.MeshStandardMaterial({
      color: project.accentColor,
      emissive: project.accentColor,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.4,
      metalness: 0.7,
    });

    // Billboard Frame & Pillars
    const postGeo = new THREE.BoxGeometry(0.32, 3.2, 0.32);
    const postL = new THREE.Mesh(postGeo, frameMat);
    postL.position.set(-3.3, 1.6, 0);
    postL.castShadow = true;
    const postR = new THREE.Mesh(postGeo, frameMat);
    postR.position.set(3.3, 1.6, 0);
    postR.castShadow = true;
    group.add(postL, postR);

    const backing = new THREE.Mesh(new THREE.BoxGeometry(8.2, 5.1, 0.26), frameMat);
    backing.position.set(0, 3.6, -0.15);
    backing.castShadow = true;
    group.add(backing);

    // Glowing top accent bar
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.16, 0.32), accentMat);
    topBar.position.set(0, 6.2, -0.15);
    group.add(topBar);

    // Interactive Billboard Screen
    const tex = createProjectBillboardTexture(project);
    const screenMat = new THREE.MeshBasicMaterial({ map: tex });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 4.85), screenMat);
    screen.position.set(0, 3.6, 0.02);
    screen.userData = { action: 'project', projectId: project.id };
    group.add(screen);
    this.clickables.push(screen);

    // Static physics collider for the billboard frame
    const collider = new CANNON.Body({ mass: 0, material: this.physics.groundMaterial });
    collider.addShape(new CANNON.Box(new CANNON.Vec3(4.1, 3.0, 0.35)));
    collider.position.set(project.position.x, 3.0, project.position.z);
    collider.quaternion.setFromEuler(0, project.position.rotationY, 0);
    this.physics.world.addBody(collider);

    // Floating sculptural emblem next to billboard
    const emblem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshStandardMaterial({
        color: project.accentColor,
        emissive: project.accentColor,
        emissiveIntensity: 0.75,
        roughness: 0.2,
        metalness: 0.6,
        wireframe: false,
      }),
    );
    emblem.position.set(5.2, 2.2, 0.6);
    emblem.castShadow = true;
    group.add(emblem);
    this.animatedMeshes.push({ mesh: emblem, speed: 1.3, floatAmp: 0.3, baseY: 2.2 });

    // Glowing Drive-On Trigger Pad in front of billboard (local Z = +4.4)
    const padLocal = new THREE.Vector3(0, 0.05, 4.4);
    const padRing = this.createPadMesh(3.2, project.accentColor);
    padRing.position.copy(padLocal);
    group.add(padRing);

    // Ground label inside pad
    const decal = createGroundDecal(4.4, 2.0, (ctx, w, h) => {
      ctx.fillStyle = project.accentColor;
      ctx.font = '700 48px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('INSPECT', w / 2, h * 0.45);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 30px "JetBrains Mono", monospace';
      ctx.fillText('PARK HERE', w / 2, h * 0.8);
    });
    decal.position.set(0, 0.03, 4.4);
    group.add(decal);

    scene.add(group);

    // Compute world position of trigger pad
    const padWorld = padLocal.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), project.position.rotationY);
    padWorld.add(new THREE.Vector3(project.position.x, 0, project.position.z));

    this.pads.push({
      id: project.id,
      kind: 'project',
      label: project.title,
      accent: project.accentColor,
      worldPos: padWorld,
      radius: 3.4,
      ringMesh: padRing,
      project,
    });
  }

  private buildAboutZone(scene: THREE.Scene): void {
    const { x, z } = PORTFOLIO.zones.about;
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Pedestal & Hologram Crystal
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.6, 0.7, 8),
      new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.3 }),
    );
    base.position.set(-4.5, 0.35, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const crystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.35, 0),
      new THREE.MeshStandardMaterial({
        color: '#a855f7',
        emissive: '#9333ea',
        emissiveIntensity: 0.9,
        roughness: 0.15,
        metalness: 0.6,
      }),
    );
    crystal.position.set(-4.5, 3.0, 0);
    crystal.castShadow = true;
    crystal.userData = { action: 'about' };
    group.add(crystal);
    this.clickables.push(crystal);
    this.animatedMeshes.push({ mesh: crystal, speed: 0.9, floatAmp: 0.35, baseY: 3.0 });

    // Static collider for pedestal
    const pedBody = new CANNON.Body({ mass: 0, material: this.physics.groundMaterial });
    pedBody.addShape(new CANNON.Cylinder(2.5, 2.5, 1.5, 8));
    pedBody.position.set(x - 4.5, 0.75, z);
    this.physics.world.addBody(pedBody);

    // About Billboard
    const aboutTex = this.createZoneBillboardTexture(
      'ABOUT RAMEZ',
      'Full-Stack & 3D Creative Engineer',
      ['TypeScript · React · Next.js', 'Three.js · WebGL · Physics', 'Node.js · Go · AI Agents'],
      '#a855f7',
      'PARK OR CLICK TO READ BIO & CV',
    );
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(6.8, 4.0),
      new THREE.MeshBasicMaterial({ map: aboutTex }),
    );
    board.position.set(-5.5, 3.8, -5.2);
    board.rotation.y = Math.PI * 0.25;
    board.userData = { action: 'about' };
    group.add(board);
    this.clickables.push(board);

    // Trigger Pad
    const padLocal = new THREE.Vector3(2.2, 0.05, 0);
    const padRing = this.createPadMesh(3.2, '#a855f7');
    padRing.position.copy(padLocal);
    group.add(padRing);

    const decal = createGroundDecal(4.6, 2.0, (ctx, w, h) => {
      ctx.fillStyle = '#c084fc';
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ABOUT & CV', w / 2, h * 0.45);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 28px "JetBrains Mono", monospace';
      ctx.fillText('PARK HERE', w / 2, h * 0.8);
    });
    decal.position.set(2.2, 0.03, 0);
    group.add(decal);

    scene.add(group);

    this.pads.push({
      id: 'about',
      kind: 'about',
      label: 'About Ramez & Skills',
      accent: '#a855f7',
      worldPos: new THREE.Vector3(x + 2.2, 0, z),
      radius: 3.4,
      ringMesh: padRing,
    });

    // Stack of 6 knockable Skill Cubes beside About Zone!
    const skillLabels = ['TS', 'REACT', '3D', 'GO', 'AI', 'CLOUD'];
    const skillColors = ['#38bdf8', '#22d3ee', '#a855f7', '#34d399', '#f43f5e', '#f97316'];
    const positions: [number, number, number][] = [
      [-1.5, 0.75, 5.5], [0, 0.75, 5.5], [1.5, 0.75, 5.5],
      [-0.75, 2.15, 5.5], [0.75, 2.15, 5.5],
      [0, 3.55, 5.5],
    ];
    positions.forEach(([ox, oy, oz], i) => {
      this.createSkillCube(scene, x + ox, oy, z + oz, skillLabels[i], skillColors[i]);
    });
  }

  private createSkillCube(
    scene: THREE.Scene,
    wx: number,
    wy: number,
    wz: number,
    label: string,
    color: string,
  ): void {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = color;
    ctx.lineWidth = 14;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = color;
    ctx.font = '700 54px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 128);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.3, 1.3),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3, metalness: 0.2 }),
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.set(wx, wy, wz);
    scene.add(mesh);

    const body = new CANNON.Body({
      mass: 2.2,
      material: this.physics.propMaterial,
      allowSleep: true,
      sleepSpeedLimit: 0.2,
      sleepTimeLimit: 0.6,
    });
    body.addShape(new CANNON.Box(new CANNON.Vec3(0.65, 0.65, 0.65)));
    body.position.set(wx, wy, wz);
    this.physics.addSyncedBody({ mesh, body, tag: 'crate' });

    this.resettables.push({
      body,
      initialPos: new THREE.Vector3(wx, wy, wz),
      initialQuat: new THREE.Quaternion(),
    });
  }

  private buildContactZone(scene: THREE.Scene): void {
    const { x, z } = PORTFOLIO.zones.contact;
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Glowing Archway Portal
    const archMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      metalness: 0.75,
      roughness: 0.25,
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: '#f97316',
      emissive: '#f97316',
      emissiveIntensity: 1.8,
    });

    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.2, 0.6), archMat);
    pL.position.set(-4.5, 2.6, 3.2);
    pL.castShadow = true;
    const pR = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.2, 0.6), archMat);
    pR.position.set(4.5, 2.6, 3.2);
    pR.castShadow = true;
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.7, 0.8), archMat);
    topBeam.position.set(0, 5.4, 3.2);
    topBeam.castShadow = true;
    const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.16, 0.86), glowMat);
    neonStrip.position.set(0, 5.0, 3.2);
    group.add(pL, pR, topBeam, neonStrip);

    // Social Monoliths
    PORTFOLIO.socials.forEach((soc, idx) => {
      const offset = (idx - 1.5) * 3.8;
      this.createSocialMonolith(group, soc, offset, 5.8);
    });

    // Contact Pad
    const padRing = this.createPadMesh(3.4, '#f97316');
    padRing.position.set(0, 0.05, 0);
    group.add(padRing);

    const decal = createGroundDecal(5.4, 2.2, (ctx, w, h) => {
      ctx.fillStyle = '#fb923c';
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CONTACT RAMEZ', w / 2, h * 0.44);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 28px "JetBrains Mono", monospace';
      ctx.fillText('HELLO@RAMEZ.PRO', w / 2, h * 0.8);
    });
    decal.position.set(0, 0.03, 0);
    group.add(decal);

    scene.add(group);

    this.pads.push({
      id: 'contact',
      kind: 'contact',
      label: 'Contact & Socials',
      accent: '#f97316',
      worldPos: new THREE.Vector3(x, 0, z),
      radius: 3.6,
      ringMesh: padRing,
    });
  }

  private createSocialMonolith(parent: THREE.Group, social: SocialLink, lx: number, lz: number): void {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = social.color;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 240);
    ctx.fillStyle = social.color;
    ctx.font = '700 54px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(social.label.toUpperCase(), 256, 112);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 30px "JetBrains Mono", monospace';
    ctx.fillText(social.handle, 256, 178);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 1.6, 0.25),
      [
        new THREE.MeshStandardMaterial({ color: '#1e293b' }),
        new THREE.MeshStandardMaterial({ color: '#1e293b' }),
        new THREE.MeshStandardMaterial({ color: '#1e293b' }),
        new THREE.MeshStandardMaterial({ color: '#1e293b' }),
        new THREE.MeshBasicMaterial({ map: tex }),
        new THREE.MeshBasicMaterial({ map: tex }),
      ],
    );
    card.position.set(lx, 1.4, lz);
    card.castShadow = true;
    card.userData = { action: 'social', url: social.url };
    parent.add(card);
    this.clickables.push(card);
  }

  private buildPlaygroundZone(scene: THREE.Scene): void {
    // A. Turbo Boost Pad + Stunt Ramp at (24, 0, 18) -> launching towards -Z
    const boostDecal = createGroundDecal(4.2, 5.2, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, 'rgba(34, 211, 238, 0.2)');
      grad.addColorStop(1, 'rgba(250, 204, 21, 0.85)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(16, 16, w - 32, h - 32, 24);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 68px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('▲▲▲', w / 2, h * 0.42);
      ctx.font = '800 44px "JetBrains Mono", monospace';
      ctx.fillText('TURBO', w / 2, h * 0.76);
    });
    boostDecal.position.set(this.boostPadPos.x, 0.04, this.boostPadPos.z);
    scene.add(boostDecal);

    // Ramp Mesh & Physics Box rotated upward toward -Z
    const rampAngle = 0.28; // ~16 deg
    const rampGeo = new THREE.BoxGeometry(5.6, 0.4, 8.2);
    const rampMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.45,
      metalness: 0.5,
    });
    const rampMesh = new THREE.Mesh(rampGeo, rampMat);
    rampMesh.position.set(24, 0.88, 10);
    rampMesh.rotation.x = rampAngle;
    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    scene.add(rampMesh);

    // Neon ramp strips
    const stripGeo = new THREE.BoxGeometry(0.18, 0.44, 8.2);
    const stripMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#facc15',
      emissiveIntensity: 1.4,
    });
    const sL = new THREE.Mesh(stripGeo, stripMat);
    sL.position.set(-2.7, 0.04, 0);
    const sR = new THREE.Mesh(stripGeo, stripMat);
    sR.position.set(2.7, 0.04, 0);
    rampMesh.add(sL, sR);

    const rampBody = new CANNON.Body({ mass: 0, material: this.physics.groundMaterial });
    rampBody.addShape(new CANNON.Box(new CANNON.Vec3(2.8, 0.2, 4.1)));
    rampBody.position.set(24, 0.88, 10);
    rampBody.quaternion.setFromEuler(rampAngle, 0, 0);
    this.physics.world.addBody(rampBody);

    // Floating Sky Stunt Ring above the ramp!
    const skyRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.22, 12, 32),
      new THREE.MeshStandardMaterial({
        color: '#facc15',
        emissive: '#f59e0b',
        emissiveIntensity: 1.6,
      }),
    );
    skyRing.position.set(24, 5.2, 2.5);
    scene.add(skyRing);
    this.animatedMeshes.push({ mesh: skyRing, speed: 0.7, floatAmp: 0.25, baseY: 5.2 });

    // B. 3D Bowling Alley at (42, 0, -4)
    const bowlingLane = createGroundDecal(7, 16, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('STRIKE ZONE', w / 2, h - 42);
    });
    bowlingLane.position.set(42, 0.03, -2);
    scene.add(bowlingLane);

    // 10 Bowling Pins in triangle formation
    const pinGeo = new THREE.CylinderGeometry(0.22, 0.34, 1.5, 12);
    const pinMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 });
    const collarGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.22, 12);
    const collarMat = new THREE.MeshStandardMaterial({
      color: '#f43f5e',
      emissive: '#f43f5e',
      emissiveIntensity: 0.6,
    });

    const rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c <= r; c++) {
        const px = 42 + (c - r / 2) * 1.15;
        const pz = -5.5 - r * 1.05;
        const py = 0.78;

        const pinGroup = new THREE.Group();
        const bodyMesh = new THREE.Mesh(pinGeo, pinMat);
        bodyMesh.castShadow = true;
        const collar = new THREE.Mesh(collarGeo, collarMat);
        collar.position.y = 0.35;
        pinGroup.add(bodyMesh, collar);
        pinGroup.position.set(px, py, pz);
        scene.add(pinGroup);

        const pinBody = new CANNON.Body({
          mass: 1.4,
          material: this.physics.propMaterial,
          allowSleep: true,
          sleepSpeedLimit: 0.2,
          sleepTimeLimit: 0.6,
        });
        pinBody.addShape(new CANNON.Cylinder(0.22, 0.34, 1.5, 8));
        pinBody.position.set(px, py, pz);
        pinBody.addEventListener('collide', (e: { contact: CANNON.ContactEquation }) => {
          if (Math.abs(e.contact.getImpactVelocityAlongNormal()) > 2.2) {
            this.sound.playPinHit();
          }
        });

        this.physics.addSyncedBody({ mesh: pinGroup, body: pinBody, tag: 'pin' });
        this.pins.push({ body: pinBody, initialPos: new THREE.Vector3(px, py, pz), knocked: false });
        this.resettables.push({
          body: pinBody,
          initialPos: new THREE.Vector3(px, py, pz),
          initialQuat: new THREE.Quaternion(),
        });
      }
    }

    // C. Giant Soccer Ball + Goal Frame at (38, 22) -> Goal at (49, 22)
    const ballGeo = new THREE.IcosahedronGeometry(1.15, 1);
    const ballMat = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      emissive: '#22d3ee',
      emissiveIntensity: 0.35,
      roughness: 0.3,
      flatShading: true,
    });
    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    ballMesh.castShadow = true;
    ballMesh.position.set(36, 1.3, 24);
    scene.add(ballMesh);

    const ballBody = new CANNON.Body({
      mass: 2.5,
      material: this.physics.propMaterial,
      linearDamping: 0.22,
      angularDamping: 0.22,
      allowSleep: true,
    });
    ballBody.addShape(new CANNON.Sphere(1.15));
    ballBody.position.set(36, 1.3, 24);
    this.physics.addSyncedBody({ mesh: ballMesh, body: ballBody, tag: 'ball' });
    this.soccerBallBody = ballBody;
    this.resettables.push({
      body: ballBody,
      initialPos: new THREE.Vector3(36, 1.3, 24),
      initialQuat: new THREE.Quaternion(),
    });

    // Goal Post Frame
    const goalGroup = new THREE.Group();
    goalGroup.position.set(49, 0, 24);
    const goalMat = new THREE.MeshStandardMaterial({
      color: '#10b981',
      emissive: '#10b981',
      emissiveIntensity: 1.1,
    });
    const gL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.6, 8), goalMat);
    gL.position.set(0, 1.8, -3.2);
    const gR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.6, 8), goalMat);
    gR.position.set(0, 1.8, 3.2);
    const gTop = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 6.6, 8), goalMat);
    gTop.rotation.x = Math.PI / 2;
    gTop.position.set(0, 3.6, 0);
    goalGroup.add(gL, gR, gTop);
    scene.add(goalGroup);
  }

  private createPadMesh(radius: number, color: string): THREE.Mesh {
    const geo = new THREE.RingGeometry(radius - 0.28, radius, 40);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    });
    return new THREE.Mesh(geo, mat);
  }

  private createZoneBillboardTexture(
    title: string,
    subtitle: string,
    lines: string[],
    accent: string,
    cta: string,
  ): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 600;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#090f24';
    ctx.fillRect(0, 0, 1024, 600);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 1000, 576);

    ctx.fillStyle = accent;
    ctx.font = '700 58px "Space Grotesk", sans-serif';
    ctx.fillText(title, 56, 120);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 30px "Space Grotesk", sans-serif';
    ctx.fillText(subtitle, 56, 175);

    lines.forEach((line, idx) => {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(56, 224 + idx * 74, 912, 56);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 26px "JetBrains Mono", monospace';
      ctx.fillText(`▸  ${line}`, 80, 260 + idx * 74);
    });

    ctx.fillStyle = accent;
    ctx.font = '700 26px "Space Grotesk", sans-serif';
    ctx.fillText(cta, 56, 535);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  public update(
    time: number,
    dt: number,
    carPos: THREE.Vector3,
    onBoostTrigger: () => void,
  ): ActiveZoneInfo | null {
    // Animate floating emblems & crystals
    for (const item of this.animatedMeshes) {
      item.mesh.rotation.y += dt * item.speed;
      if (item.floatAmp) {
        item.mesh.position.y = item.baseY + Math.sin(time * 2.2) * item.floatAmp;
      }
    }

    // Pulse trigger rings
    let activeZone: ActiveZoneInfo | null = null;
    for (const pad of this.pads) {
      const dist = Math.hypot(carPos.x - pad.worldPos.x, carPos.z - pad.worldPos.z);
      const isInside = dist < pad.radius;
      const pulse = isInside ? 1.08 + Math.sin(time * 6) * 0.05 : 1 + Math.sin(time * 2.5) * 0.03;
      pad.ringMesh.scale.setScalar(pulse);
      (pad.ringMesh.material as THREE.MeshBasicMaterial).opacity = isInside ? 1.0 : 0.65;

      if (isInside) {
        activeZone = {
          id: pad.id,
          kind: pad.kind,
          label: pad.label,
          accent: pad.accent,
          project: pad.project,
        };
      }
    }

    // Boost Pad Check
    if (this.boostCooldown > 0) {
      this.boostCooldown -= dt;
    } else {
      const dBoost = Math.hypot(carPos.x - this.boostPadPos.x, carPos.z - this.boostPadPos.z);
      if (dBoost < 3.0) {
        this.boostCooldown = 1.4;
        onBoostTrigger();
      }
    }

    // Check knocked bowling pins
    let knockedNow = 0;
    for (const pin of this.pins) {
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(
        new THREE.Quaternion(
          pin.body.quaternion.x,
          pin.body.quaternion.y,
          pin.body.quaternion.z,
          pin.body.quaternion.w,
        ),
      );
      if (up.y < 0.72 || pin.body.position.y < 0.45) {
        pin.knocked = true;
      }
      if (pin.knocked) knockedNow++;
    }
    if (knockedNow !== this.knockedPinCount) {
      this.knockedPinCount = knockedNow;
      this.onPinScore?.(knockedNow, this.pins.length);
    }

    // Check soccer goal
    if (this.goalScoredCooldown > 0) {
      this.goalScoredCooldown -= dt;
    } else if (this.soccerBallBody) {
      const bx = this.soccerBallBody.position.x;
      const bz = this.soccerBallBody.position.z;
      if (bx > 48.2 && bx < 52 && Math.abs(bz - 24) < 3.1) {
        this.goalScoredCooldown = 3.0;
        this.sound.playZoneChime();
        this.onGoalScore?.();
        // Reset ball gently
        this.soccerBallBody.velocity.set(0, 0, 0);
        this.soccerBallBody.angularVelocity.set(0, 0, 0);
        this.soccerBallBody.position.set(36, 2.2, 24);
      }
    }

    return activeZone;
  }

  public resetProps(): void {
    this.knockedPinCount = 0;
    for (const pin of this.pins) pin.knocked = false;
    this.onPinScore?.(0, this.pins.length);

    for (const item of this.resettables) {
      item.body.wakeUp();
      item.body.velocity.set(0, 0, 0);
      item.body.angularVelocity.set(0, 0, 0);
      item.body.position.set(item.initialPos.x, item.initialPos.y, item.initialPos.z);
      item.body.quaternion.set(
        item.initialQuat.x,
        item.initialQuat.y,
        item.initialQuat.z,
        item.initialQuat.w,
      );
    }
  }
}
