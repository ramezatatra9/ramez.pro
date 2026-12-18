import * as THREE from 'three';
import { isLowPowerDevice, prefersReducedMotion } from '../utils/performance';
import type { LangCode, ThemeMode } from '../data/studioStore';

/**
 * Ramez Pro — Immersive 3D Spatial Engine
 * Features:
 * 1. Sculpted 3D Chrome & Glass "R" emblem with procedural studio reflections (PMREM)
 * 2. Glowing glass orbital rings & luminous satellites
 * 3. Adaptive GPU particle field (low-power & mobile friendly)
 * 4. Mouse-driven parallax, scroll-driven camera & sculpture choreography
 * 5. Full Dark/Light mode + RTL/LTR composition alignment + Reduced Motion & auto-pause
 */
export class HeroWorld {
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly envRT: THREE.WebGLRenderTarget;

  private readonly sculptureGroup = new THREE.Group();
  private readonly logoGroup = new THREE.Group();
  private readonly ringsGroup = new THREE.Group();
  private readonly satellitesGroup = new THREE.Group();
  private readonly chromeMat: THREE.MeshPhysicalMaterial;
  private readonly glassMat: THREE.MeshPhysicalMaterial;
  private readonly ringGlassMats: THREE.MeshPhysicalMaterial[] = [];
  private readonly ringGlowMats: THREE.MeshBasicMaterial[] = [];

  private readonly blueLight: THREE.PointLight;
  private readonly violetLight: THREE.PointLight;
  private readonly cyanLight: THREE.PointLight;
  private readonly ambientLight: THREE.AmbientLight;

  private readonly particleUniforms: {
    uTime: { value: number };
    uScroll: { value: number };
    uVelocity: { value: number };
    uMouse: { value: THREE.Vector2 };
    uColorA: { value: THREE.Color };
    uColorB: { value: THREE.Color };
    uPixelRatio: { value: number };
    uOpacityScale: { value: number };
  };
  private readonly particleMat: THREE.ShaderMaterial;

  private targetFogColor = new THREE.Color('#040814');
  private mouseTarget = new THREE.Vector2(0, 0);
  private mouseCurrent = new THREE.Vector2(0, 0);

  private scrollProgress = 0;
  private smoothScroll = 0;
  private scrollVelocity = 0;
  private pulseEnergy = 0;
  private lang: LangCode = 'en';
  private paused = false;
  private disposed = false;

  private readonly reducedMotion = prefersReducedMotion();
  private readonly lowPower = isLowPowerDevice();
  private clock = new THREE.Clock();
  private rafId = 0;

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#040814', 0.038);

    const width = container.clientWidth || window.innerWidth;
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 11.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.lowPower,
      alpha: true,
      powerPreference: this.lowPower ? 'low-power' : 'high-performance',
    });
    const dprCap = this.lowPower ? 1.35 : 1.85;
    const pr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(pr);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;
    container.appendChild(this.renderer.domElement);

    // Procedural Studio Environment Map so Chrome & Glass catch real futuristic highlights
    this.envRT = this.buildStudioEnvMap();
    this.scene.environment = this.envRT.texture;

    // 1. Atmospheric Studio Lighting (Electric Blue, Neon Violet, Cyan)
    this.ambientLight = new THREE.AmbientLight('#c7d2fe', 0.7);
    this.scene.add(this.ambientLight);

    const keyLight = new THREE.DirectionalLight('#f8fafc', 2.2);
    keyLight.position.set(6, 7, 8);
    this.scene.add(keyLight);

    this.blueLight = new THREE.PointLight('#3b82f6', 28, 28, 1.5);
    this.blueLight.position.set(-5.5, 3.2, 4.5);
    this.scene.add(this.blueLight);

    this.violetLight = new THREE.PointLight('#8b5cf6', 26, 28, 1.5);
    this.violetLight.position.set(5.5, -2.8, 4.0);
    this.scene.add(this.violetLight);

    this.cyanLight = new THREE.PointLight('#22d3ee', 20, 22, 1.5);
    this.cyanLight.position.set(0, 4.2, -3.5);
    this.scene.add(this.cyanLight);

    // 2. Sculpted 3D Glass & Chrome "R" Logo
    const rShape = this.createRShape();

    const chromeGeo = new THREE.ExtrudeGeometry(rShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.075,
      bevelSegments: this.lowPower ? 2 : 4,
      curveSegments: this.lowPower ? 16 : 28,
    });
    chromeGeo.center();

    this.chromeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e2e8f0'),
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.7,
    });
    const chromeMesh = new THREE.Mesh(chromeGeo, this.chromeMat);
    this.logoGroup.add(chromeMesh);

    // Outer translucent refractive glass sheath around the chrome "R"
    const glassGeo = new THREE.ExtrudeGeometry(rShape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.11,
      bevelSize: 0.12,
      bevelSegments: this.lowPower ? 2 : 4,
      curveSegments: this.lowPower ? 16 : 28,
    });
    glassGeo.center();

    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#7dd3fc'),
      metalness: 0.05,
      roughness: 0.08,
      transmission: this.lowPower ? 0.4 : 0.82,
      transparent: true,
      opacity: this.lowPower ? 0.42 : 0.92,
      ior: 1.48,
      thickness: 1.1,
      iridescence: 0.85,
      iridescenceIOR: 1.35,
      clearcoat: 1.0,
      envMapIntensity: 1.9,
    });
    const glassMesh = new THREE.Mesh(glassGeo, this.glassMat);
    this.logoGroup.add(glassMesh);

    // Subtle glowing wireframe halo behind the R
    const coreAura = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.55, 1),
      new THREE.MeshBasicMaterial({
        color: '#3b82f6',
        wireframe: true,
        transparent: true,
        opacity: 0.1,
      }),
    );
    coreAura.position.z = -0.35;
    this.logoGroup.add(coreAura);

    this.sculptureGroup.add(this.logoGroup);

    // 3. Glowing Glass Orbiting Rings
    const ringSpecs = [
      { r: 2.75, tube: 0.072, rx: 1.05, ry: 0.35, glowColor: '#22d3ee', glassTint: '#bae6fd' },
      { r: 3.35, tube: 0.055, rx: -0.72, ry: 0.78, glowColor: '#8b5cf6', glassTint: '#ddd6fe' },
      { r: 3.95, tube: 0.038, rx: 0.38, ry: -0.52, glowColor: '#3b82f6', glassTint: '#bfdbfe' },
    ];

    const segs = this.lowPower ? 72 : 120;
    ringSpecs.forEach((spec) => {
      const ringHolder = new THREE.Group();
      ringHolder.rotation.set(spec.rx, spec.ry, 0);

      const gMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(spec.glassTint),
        metalness: 0.12,
        roughness: 0.08,
        transmission: this.lowPower ? 0.25 : 0.72,
        transparent: true,
        opacity: 0.65,
        ior: 1.45,
        clearcoat: 1.0,
        envMapIntensity: 1.8,
      });
      this.ringGlassMats.push(gMat);

      const glassRing = new THREE.Mesh(new THREE.TorusGeometry(spec.r, spec.tube, 18, segs), gMat);
      ringHolder.add(glassRing);

      // Glowing neon core trim filament
      const glowMat = new THREE.MeshBasicMaterial({
        color: spec.glowColor,
        transparent: true,
        opacity: 0.75,
      });
      this.ringGlowMats.push(glowMat);

      const glowTrim = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r, spec.tube * 0.22, 10, segs),
        glowMat,
      );
      ringHolder.add(glowTrim);

      this.ringsGroup.add(ringHolder);
    });

    // Small glowing orbital nodes
    const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
    [
      { x: 2.75, y: 0.4, z: 0.5, color: '#22d3ee' },
      { x: -2.4, y: -1.8, z: 0.7, color: '#8b5cf6' },
      { x: 1.2, y: 2.9, z: -0.6, color: '#3b82f6' },
    ].forEach((n) => {
      const mat = new THREE.MeshBasicMaterial({ color: n.color });
      const node = new THREE.Mesh(nodeGeo, mat);
      node.position.set(n.x, n.y, n.z);
      this.satellitesGroup.add(node);
    });

    this.sculptureGroup.add(this.ringsGroup);
    this.sculptureGroup.add(this.satellitesGroup);
    this.scene.add(this.sculptureGroup);

    // 4. Subtle Futuristic GPU Particle Field
    const particleCount = this.lowPower ? 1200 : 2800;
    const positions = new Float32Array(particleCount * 3);
    const randoms = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const radius = 3.8 + Math.random() * 19;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.82;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 32;

      randoms[i * 3] = Math.random();
      randoms[i * 3 + 1] = Math.random();
      randoms[i * 3 + 2] = 0.5 + Math.random() * 1.4;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));

    this.particleUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color('#22d3ee') },
      uColorB: { value: new THREE.Color('#8b5cf6') },
      uPixelRatio: { value: pr },
      uOpacityScale: { value: 0.82 },
    };

    this.particleMat = new THREE.ShaderMaterial({
      uniforms: this.particleUniforms,
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(pGeo, this.particleMat);
    this.scene.add(particles);

    // 5. Event Listeners
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove);
    document.addEventListener('visibilitychange', this.handleVisibility);

    this.clock.start();
    this.renderOnce();
    if (!this.reducedMotion) {
      this.animate();
    }
  }

  private buildStudioEnvMap(): THREE.WebGLRenderTarget {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#060c1f');

    const panels: { pos: [number, number, number]; rot: [number, number, number]; color: string; size: [number, number] }[] = [
      { pos: [0, 8, 0], rot: [Math.PI / 2, 0, 0], color: '#e0f2fe', size: [16, 16] },
      { pos: [-8, 2, 4], rot: [0, Math.PI / 2, 0], color: '#3b82f6', size: [14, 12] },
      { pos: [8, -1, 4], rot: [0, -Math.PI / 2, 0], color: '#8b5cf6', size: [14, 12] },
      { pos: [0, 0, -8], rot: [0, 0, 0], color: '#22d3ee', size: [16, 12] },
      { pos: [0, -8, 2], rot: [-Math.PI / 2, 0, 0], color: '#1e1b4b', size: [16, 16] },
    ];

    const mats: THREE.Material[] = [];
    const geos: THREE.BufferGeometry[] = [];
    panels.forEach((p) => {
      const geo = new THREE.PlaneGeometry(p.size[0], p.size[1]);
      const mat = new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...p.pos);
      mesh.rotation.set(...p.rot);
      envScene.add(mesh);
      geos.push(geo);
      mats.push(mat);
    });

    const rt = pmrem.fromScene(envScene, 0.04);
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    pmrem.dispose();
    return rt;
  }

  private createRShape(): THREE.Shape {
    const s = new THREE.Shape();
    s.moveTo(-1.05, -1.65);
    s.lineTo(-1.05, 1.65);
    s.lineTo(0.25, 1.65);
    s.bezierCurveTo(1.05, 1.65, 1.26, 1.16, 1.26, 0.68);
    s.bezierCurveTo(1.26, 0.22, 0.96, -0.1, 0.44, -0.2);
    s.lineTo(1.32, -1.65);
    s.lineTo(0.55, -1.65);
    s.lineTo(-0.22, -0.32);
    s.lineTo(-0.38, -0.32);
    s.lineTo(-0.38, -1.65);
    s.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.38, 1.08);
    hole.lineTo(0.15, 1.08);
    hole.bezierCurveTo(0.52, 1.08, 0.62, 0.88, 0.62, 0.65);
    hole.bezierCurveTo(0.62, 0.42, 0.5, 0.24, 0.15, 0.24);
    hole.lineTo(-0.38, 0.24);
    hole.closePath();

    s.holes.push(hole);
    return s;
  }

  public setScrollState(progress: number, velocity: number): void {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    this.scrollVelocity = velocity;
    if (this.reducedMotion) {
      this.smoothScroll = this.scrollProgress;
      this.renderOnce();
    }
  }

  public setTheme(theme: ThemeMode): void {
    if (theme === 'dark') {
      this.targetFogColor.set('#040814');
      this.ambientLight.intensity = 0.7;
      this.blueLight.intensity = 28;
      this.violetLight.intensity = 26;
      this.chromeMat.color.set('#e2e8f0');
      this.glassMat.color.set('#7dd3fc');
      this.particleMat.blending = THREE.AdditiveBlending;
      this.particleUniforms.uOpacityScale.value = 0.82;
      this.ringGlowMats.forEach((m) => (m.opacity = 0.78));
    } else {
      this.targetFogColor.set('#f3f6fc');
      this.ambientLight.intensity = 1.35;
      this.blueLight.intensity = 18;
      this.violetLight.intensity = 16;
      this.chromeMat.color.set('#cbd5e1');
      this.glassMat.color.set('#60a5fa');
      this.particleMat.blending = THREE.NormalBlending;
      this.particleUniforms.uOpacityScale.value = 0.48;
      this.ringGlowMats.forEach((m) => (m.opacity = 0.55));
    }
    this.particleMat.needsUpdate = true;
    if (this.reducedMotion) this.renderOnce();
  }

  public setLang(lang: LangCode): void {
    this.lang = lang;
    if (this.reducedMotion) this.renderOnce();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (!paused && !this.reducedMotion && !this.rafId && !this.disposed) {
      this.clock.getDelta();
      this.animate();
    }
  }

  public triggerPulse(): void {
    this.pulseEnergy = 1.0;
  }

  private handleVisibility = (): void => {
    if (document.hidden) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    } else if (!this.paused && !this.reducedMotion && !this.disposed) {
      this.clock.getDelta();
      this.animate();
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    this.mouseTarget.set(nx, ny);
  };

  private handleResize = (): void => {
    const parent = this.renderer.domElement.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || window.innerWidth;
    const h = Math.max(1, parent.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    const dprCap = isLowPowerDevice() ? 1.35 : 1.85;
    const pr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.renderer.setPixelRatio(pr);
    this.particleUniforms.uPixelRatio.value = pr;
    if (this.reducedMotion) this.renderOnce();
  };

  private updateFrame(dt: number, t: number): void {
    const ease = this.reducedMotion ? 1 : 1 - Math.exp(-6.5 * dt);
    this.mouseCurrent.lerp(this.mouseTarget, ease);
    this.smoothScroll += (this.scrollProgress - this.smoothScroll) * (this.reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt));

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(this.targetFogColor, this.reducedMotion ? 1 : 1 - Math.exp(-5 * dt));
    }

    this.pulseEnergy = Math.max(0, this.pulseEnergy - dt * 2.2);
    const totalEnergy = this.scrollVelocity + this.pulseEnergy * 6.0;

    this.particleUniforms.uTime.value = t;
    this.particleUniforms.uScroll.value = this.smoothScroll;
    this.particleUniforms.uVelocity.value +=
      (totalEnergy - this.particleUniforms.uVelocity.value) * (1 - Math.exp(-9 * dt));
    this.particleUniforms.uMouse.value.copy(this.mouseCurrent);

    // Choreographed Sculpture Position:
    // Hero (0.0): Positioned cleanly on the open side opposite the text (right in LTR, left in RTL)
    const s = this.smoothScroll;
    const isMobile = window.innerWidth < 768;
    const heroSideSign = this.lang === 'ar' ? -1 : 1;
    const heroFocus = Math.max(0, 1 - s * 4.5);

    const targetX = isMobile
      ? Math.sin(s * Math.PI * 2) * 0.35
      : heroFocus * 2.65 * heroSideSign + (1 - heroFocus) * Math.sin(s * Math.PI * 2.2) * -2.8;
    const targetY = isMobile
      ? heroFocus * 1.45 + Math.cos(s * Math.PI * 2) * 0.3
      : Math.cos(s * Math.PI * 2) * 0.45 + (this.reducedMotion ? 0 : Math.sin(t * 1.1) * 0.14);
    const targetZ = isMobile ? -1.4 - s * 1.8 : -s * 2.1 - Math.sin(s * Math.PI) * 1.8;
    const targetScale = isMobile ? 0.62 : 0.96 - Math.sin(s * Math.PI) * 0.18;

    this.sculptureGroup.position.x += (targetX - this.sculptureGroup.position.x) * ease;
    this.sculptureGroup.position.y += (targetY - this.sculptureGroup.position.y) * ease;
    this.sculptureGroup.position.z += (targetZ - this.sculptureGroup.position.z) * ease;
    this.sculptureGroup.scale.setScalar(
      this.sculptureGroup.scale.x + (targetScale - this.sculptureGroup.scale.x) * ease,
    );

    // Interactive rotation of the 3D "R" emblem
    const idleFloatY = this.reducedMotion ? 0 : Math.sin(t * 0.65) * 0.22;
    this.logoGroup.rotation.y = idleFloatY + this.mouseCurrent.x * 0.45 + s * Math.PI * 1.25;
    this.logoGroup.rotation.x = -this.mouseCurrent.y * 0.3 + Math.sin(t * 0.4) * 0.08;

    // Orbiting Glowing Glass Rings
    this.ringsGroup.rotation.y = t * 0.16 + this.mouseCurrent.x * 0.28;
    this.ringsGroup.rotation.x = -this.mouseCurrent.y * 0.25 + Math.sin(t * 0.25) * 0.15;
    this.ringsGroup.children.forEach((ring, idx) => {
      ring.rotation.z += dt * (0.16 + idx * 0.08) * (idx % 2 === 0 ? 1 : -1);
    });

    this.satellitesGroup.rotation.y = -t * 0.28;
    this.satellitesGroup.rotation.z = t * 0.14;

    // Smooth camera choreography
    const camTargetX = this.mouseCurrent.x * 0.65;
    const camTargetY = this.mouseCurrent.y * 0.48 - s * 0.9;
    const camTargetZ = 11.5 - Math.sin(s * Math.PI) * 1.1;
    this.camera.position.x += (camTargetX - this.camera.position.x) * ease;
    this.camera.position.y += (camTargetY - this.camera.position.y) * ease;
    this.camera.position.z += (camTargetZ - this.camera.position.z) * ease;
    this.camera.lookAt(0, -s * 0.45, -1.5);
  }

  private renderOnce(): void {
    this.updateFrame(0.016, this.clock.elapsedTime);
    this.renderer.render(this.scene, this.camera);
  }

  private animate = (): void => {
    if (this.disposed || this.paused || document.hidden) {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    this.updateFrame(dt, t);
    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    document.removeEventListener('visibilitychange', this.handleVisibility);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    this.envRT.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aRandom;

  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform vec2 uMouse;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vTwinkle;
  varying float vColorMix;

  void main() {
    vec3 pos = position;

    float zLoop = mod(pos.z + uScroll * 24.0 + uTime * 0.35 * aRandom.z + 16.0, 32.0) - 16.0;
    pos.z = zLoop;

    pos.x += sin(uTime * 0.35 * aRandom.x + pos.y) * 0.38;
    pos.y += cos(uTime * 0.3 * aRandom.y + pos.x) * 0.38;

    vec2 mouseWorld = uMouse * 7.0;
    float dMouse = length(pos.xy - mouseWorld);
    float pull = smoothstep(5.0, 0.0, dMouse);
    pos.xy += normalize(pos.xy - mouseWorld + 0.001) * pull * 0.9;

    pos.z += clamp(uVelocity * 0.1, -1.5, 1.5) * aRandom.z;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = (14.0 + aRandom.z * 22.0 + abs(uVelocity) * 0.5) * uPixelRatio;
    gl_PointSize = size / max(1.0, -mvPosition.z);

    vTwinkle = 0.45 + 0.55 * sin(uTime * (1.2 + aRandom.x * 2.5) + aRandom.y * 6.28);
    vAlpha = smoothstep(22.0, 4.0, -mvPosition.z);
    vColorMix = aRandom.x;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacityScale;
  varying float vAlpha;
  varying float vTwinkle;
  varying float vColorMix;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.2);
    vec3 baseCol = mix(uColorA, uColorB, vColorMix);
    vec3 col = mix(baseCol, vec3(1.0), glow * 0.45);
    gl_FragColor = vec4(col, glow * vAlpha * vTwinkle * uOpacityScale);
  }
`;
