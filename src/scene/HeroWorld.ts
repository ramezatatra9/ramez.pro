import * as THREE from 'three';
import { isLowPowerDevice, isMobileOrTouch, prefersReducedMotion } from '../utils/performance';
import type { LangCode, ThemeMode } from '../data/studioStore';
import type { GemFormationMode, NameFormMode, ScrollPalette } from '../data/themeStages';

interface GemItem {
  mesh: THREE.Mesh;
  index: number;
  frac: number;
}

/**
 * Ramez Pro — 7-Theme Morphing 3D World with Alternating R <-> RAMEZ Centerpiece
 * and Dynamic Crystal Gem Formations.
 */
export class HeroWorld {
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;

  private readonly centerpieceGroup = new THREE.Group();
  private readonly rGroup = new THREE.Group();
  private readonly ramezGroup = new THREE.Group();
  private readonly helixGroup = new THREE.Group();
  private readonly gems: GemItem[] = [];

  private readonly rCardMat: THREE.MeshPhysicalMaterial;
  private readonly rFaceMat: THREE.MeshBasicMaterial;
  private readonly rRimMat: THREE.LineBasicMaterial;

  private readonly ramezCardMat: THREE.MeshPhysicalMaterial;
  private readonly ramezFaceMat: THREE.MeshBasicMaterial;
  private readonly ramezRimMat: THREE.LineBasicMaterial;

  private readonly gemMat: THREE.MeshPhysicalMaterial;
  private readonly gemWireMat: THREE.MeshBasicMaterial;
  private readonly neuralLineMat: THREE.LineBasicMaterial;
  private readonly textures: THREE.CanvasTexture[] = [];

  private readonly horizonUniforms: {
    uTime: { value: number };
    uScroll: { value: number };
    uMouse: { value: THREE.Vector2 };
    uColorA: { value: THREE.Color };
    uColorB: { value: THREE.Color };
    uOpacity: { value: number };
  };
  private readonly horizonMat: THREE.ShaderMaterial;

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

  private readonly keyLight: THREE.PointLight;
  private readonly fillLight: THREE.PointLight;
  private readonly rimLight: THREE.PointLight;
  private readonly ambientLight: THREE.AmbientLight;

  private targetFogColor = new THREE.Color('#04091a');
  private targetPrimary = new THREE.Color('#22d3ee');
  private targetSecondary = new THREE.Color('#3b82f6');
  private targetTertiary = new THREE.Color('#818cf8');
  private currentPrimary = new THREE.Color('#22d3ee');
  private currentSecondary = new THREE.Color('#3b82f6');
  private currentTertiary = new THREE.Color('#818cf8');

  private targetNameForm: NameFormMode = 'R';
  private morphBlend = 0; // 0 = R, 1 = RAMEZ
  private gemMode: GemFormationMode = 'crown';

  private mouseTarget = new THREE.Vector2(0, 0);
  private mouseCurrent = new THREE.Vector2(0, 0);

  private scrollProgress = 0;
  private smoothScroll = 0;
  private scrollVelocity = 0;
  private pulseEnergy = 0;
  private theme: ThemeMode = 'dark';
  private lang: LangCode = 'en';
  private paused = false;
  private disposed = false;

  private readonly reducedMotion = prefersReducedMotion();
  private readonly mobile = isMobileOrTouch();
  private readonly lowPower = isLowPowerDevice();
  private clock = new THREE.Clock();
  private rafId = 0;

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#04091a', 0.035);

    const width = container.clientWidth || window.innerWidth;
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 110);
    this.camera.position.set(0, 0.35, 11.6);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.lowPower && !this.mobile,
      alpha: true,
      powerPreference: this.mobile || this.lowPower ? 'low-power' : 'high-performance',
    });

    const dprCap = this.mobile ? 1.0 : this.lowPower ? 1.3 : 1.75;
    const pr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(pr);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    container.appendChild(this.renderer.domElement);

    // 1. Dynamic Studio Lighting
    this.ambientLight = new THREE.AmbientLight('#c7d2fe', 1.25);
    this.scene.add(this.ambientLight);

    const topLight = new THREE.DirectionalLight('#f8fafc', 2.0);
    topLight.position.set(5, 8, 8);
    this.scene.add(topLight);

    this.keyLight = new THREE.PointLight('#22d3ee', 34, 34, 1.4);
    this.keyLight.position.set(-4.5, 3.2, 5.5);
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.PointLight('#3b82f6', 30, 32, 1.4);
    this.fillLight.position.set(5.2, -2.2, 4.5);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.PointLight('#818cf8', 26, 28, 1.4);
    this.rimLight.position.set(0, 3.8, -3.5);
    this.scene.add(this.rimLight);

    // 2A. Monogram "R" Crystal Centerpiece
    const rTex = this.createBrandTexture('R');
    this.textures.push(rTex);

    this.rCardMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0f172a'),
      metalness: 0.22,
      roughness: 0.1,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      clearcoat: 1.0,
      iridescence: 0.85,
    });
    this.rGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.9, 0.16), this.rCardMat));

    this.rFaceMat = new THREE.MeshBasicMaterial({
      map: rTex,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const rFront = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6), this.rFaceMat);
    rFront.position.z = 0.095;
    const rBack = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.6), this.rFaceMat);
    rBack.position.z = -0.095;
    rBack.rotation.y = Math.PI;
    this.rGroup.add(rFront, rBack);

    this.rRimMat = new THREE.LineBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.78 });
    const rRimGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.32, -1.52, 0.1),
      new THREE.Vector3(1.32, -1.52, 0.1),
      new THREE.Vector3(1.32, 1.52, 0.1),
      new THREE.Vector3(-1.32, 1.52, 0.1),
    ]);
    this.rGroup.add(new THREE.LineLoop(rRimGeo, this.rRimMat));
    this.centerpieceGroup.add(this.rGroup);

    // 2B. Full Wordmark "RAMEZ" Crystal Crest (alternates cleanly with "R")
    const ramezTex = this.createBrandTexture('RAMEZ');
    this.textures.push(ramezTex);

    this.ramezCardMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0f172a'),
      metalness: 0.22,
      roughness: 0.1,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      clearcoat: 1.0,
      iridescence: 0.85,
    });
    this.ramezGroup.add(new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.85, 0.16), this.ramezCardMat));

    this.ramezFaceMat = new THREE.MeshBasicMaterial({
      map: ramezTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ramezFront = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.5), this.ramezFaceMat);
    ramezFront.position.z = 0.095;
    const ramezBack = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.5), this.ramezFaceMat);
    ramezBack.position.z = -0.095;
    ramezBack.rotation.y = Math.PI;
    this.ramezGroup.add(ramezFront, ramezBack);

    this.ramezRimMat = new THREE.LineBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0 });
    const ramezRimGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-2.62, -0.98, 0.1),
      new THREE.Vector3(2.62, -0.98, 0.1),
      new THREE.Vector3(2.62, 0.98, 0.1),
      new THREE.Vector3(-2.62, 0.98, 0.1),
    ]);
    this.ramezGroup.add(new THREE.LineLoop(ramezRimGeo, this.ramezRimMat));
    this.centerpieceGroup.add(this.ramezGroup);

    // 3. Sculptural Crystal Gems Surrounding the Name (User's Favorite Effect!)
    this.gemMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3b82f6'),
      metalness: 0.22,
      roughness: 0.06,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      clearcoat: 1.0,
      iridescence: 0.95,
    });
    this.gemWireMat = new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      wireframe: true,
      transparent: true,
      opacity: 0.48,
    });

    const gemCount = this.mobile ? 14 : 22;
    const gemGeo = new THREE.OctahedronGeometry(0.24, 0);
    const wireGeo = new THREE.OctahedronGeometry(0.26, 0);
    const spiralPoints: THREE.Vector3[] = [];

    for (let i = 0; i < gemCount; i++) {
      const frac = i / gemCount;
      const mesh = new THREE.Mesh(gemGeo, this.gemMat);
      mesh.scale.set(0.7, 1.85, 0.45);
      mesh.add(new THREE.Mesh(wireGeo, this.gemWireMat));

      const angle = frac * Math.PI * 3.2;
      const radius = 3.0 + Math.sin(frac * Math.PI) * 0.95;
      mesh.position.set(
        Math.cos(angle) * radius,
        (frac - 0.5) * 4.2,
        Math.sin(angle) * radius * 0.55 - 0.3,
      );
      this.helixGroup.add(mesh);
      this.gems.push({ mesh, index: i, frac });
      spiralPoints.push(mesh.position.clone());
    }

    this.neuralLineMat = new THREE.LineBasicMaterial({
      color: '#818cf8',
      transparent: true,
      opacity: 0.36,
    });
    const curve = new THREE.CatmullRomCurve3(spiralPoints);
    this.helixGroup.add(
      new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(84)), this.neuralLineMat),
    );
    this.centerpieceGroup.add(this.helixGroup);
    this.scene.add(this.centerpieceGroup);

    // 4. Custom GLSL Undulating Horizon Wave Field
    this.horizonUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color('#3b82f6') },
      uColorB: { value: new THREE.Color('#818cf8') },
      uOpacity: { value: 0.34 },
    };

    const segW = this.mobile ? 26 : 52;
    const horizonGeo = new THREE.PlaneGeometry(38, 24, segW, segW);
    horizonGeo.rotateX(-Math.PI / 2);

    this.horizonMat = new THREE.ShaderMaterial({
      uniforms: this.horizonUniforms,
      vertexShader: HORIZON_VERTEX_SHADER,
      fragmentShader: HORIZON_FRAGMENT_SHADER,
      transparent: true,
      wireframe: true,
      depthWrite: false,
    });
    const horizonMesh = new THREE.Mesh(horizonGeo, this.horizonMat);
    horizonMesh.position.set(0, -4.15, -4.5);
    this.scene.add(horizonMesh);

    // 5. Adaptive GPU Particles
    const particleCount = this.mobile ? 240 : this.lowPower ? 800 : 1750;
    const positions = new Float32Array(particleCount * 3);
    const randoms = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const radius = 4.2 + Math.random() * 19;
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
      uColorB: { value: new THREE.Color('#818cf8') },
      uPixelRatio: { value: pr },
      uOpacityScale: { value: 0.78 },
    };

    this.particleMat = new THREE.ShaderMaterial({
      uniforms: this.particleUniforms,
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.scene.add(new THREE.Points(pGeo, this.particleMat));

    window.addEventListener('resize', this.handleResize, { passive: true });
    if (!this.mobile) {
      window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    }
    document.addEventListener('visibilitychange', this.handleVisibility);

    this.clock.start();
    this.renderOnce();
    if (!this.reducedMotion) {
      this.animate();
    }
  }

  private createBrandTexture(text: 'R' | 'RAMEZ'): THREE.CanvasTexture {
    const isSingle = text === 'R';
    const canvas = document.createElement('canvas');
    canvas.width = isSingle ? 512 : 1280;
    canvas.height = isSingle ? 600 : 400;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.76)';
    ctx.fillText(isSingle ? 'RAMEZ.PRO' : 'AI · DIGITAL · STUDIO', canvas.width / 2, isSingle ? 86 : 74);

    ctx.font = isSingle
      ? '800 320px "Sora", "Space Grotesk", system-ui, sans-serif'
      : '800 205px "Sora", "Space Grotesk", system-ui, sans-serif';

    const grad = ctx.createLinearGradient(0, 80, canvas.width, canvas.height - 60);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#e0f2fe');
    grad.addColorStop(1, '#ede9fe');

    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = grad;
    ctx.fillText(text, canvas.width / 2, isSingle ? 330 : 230);

    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.strokeText(text, canvas.width / 2, isSingle ? 330 : 230);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  public setScrollState(progress: number, velocity: number): void {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    this.scrollVelocity = velocity;
    if (this.reducedMotion) {
      this.smoothScroll = this.scrollProgress;
      this.renderOnce();
    }
  }

  public setThemeMode(theme: ThemeMode): void {
    this.theme = theme;
    if (theme === 'dark') {
      this.ambientLight.intensity = 1.25;
      this.keyLight.intensity = 34;
      this.fillLight.intensity = 30;
      this.horizonUniforms.uOpacity.value = 0.34;
      this.particleMat.blending = THREE.AdditiveBlending;
      this.particleUniforms.uOpacityScale.value = 0.78;
    } else {
      this.ambientLight.intensity = 1.65;
      this.keyLight.intensity = 20;
      this.fillLight.intensity = 18;
      this.horizonUniforms.uOpacity.value = 0.24;
      this.particleMat.blending = THREE.NormalBlending;
      this.particleUniforms.uOpacityScale.value = 0.44;
    }
    this.particleMat.needsUpdate = true;
    if (this.reducedMotion) this.renderOnce();
  }

  public setPalette(palette: ScrollPalette): void {
    this.targetFogColor.set(palette.bg);
    this.targetPrimary.set(palette.primary);
    this.targetSecondary.set(palette.secondary);
    this.targetTertiary.set(palette.tertiary);
    this.targetNameForm = palette.nameForm;
    this.gemMode = palette.gemMode;
    this.pulseEnergy = Math.max(this.pulseEnergy, 0.75);
    if (this.reducedMotion) {
      this.morphBlend = this.targetNameForm === 'RAMEZ' ? 1 : 0;
      this.renderOnce();
    }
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
    const dprCap = isMobileOrTouch() ? 1.0 : isLowPowerDevice() ? 1.3 : 1.75;
    const pr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.renderer.setPixelRatio(pr);
    this.particleUniforms.uPixelRatio.value = pr;
    if (this.reducedMotion) this.renderOnce();
  };

  private computeGemTarget(g: GemItem, t: number): [number, number, number] {
    const f = g.frac;
    const angle = f * Math.PI * 2;
    switch (this.gemMode) {
      case 'crown': {
        const r = 2.95 + Math.sin(f * Math.PI * 4 + t * 0.8) * 0.28;
        return [Math.cos(angle) * r, Math.sin(f * Math.PI * 4 + t) * 0.85, Math.sin(angle) * r * 0.52];
      }
      case 'helix': {
        const sp = f * Math.PI * 3.4 + t * 0.35;
        const r = 3.15 + Math.sin(f * Math.PI) * 0.85;
        return [Math.cos(sp) * r, (f - 0.5) * 4.4, Math.sin(sp) * r * 0.55];
      }
      case 'cascade': {
        const x = (f - 0.5) * 6.8;
        const y = Math.sin(f * Math.PI * 2 + t * 0.9) * 1.45;
        const z = Math.cos(f * Math.PI * 2) * 1.2 - 0.4;
        return [x, y, z];
      }
      case 'steps': {
        const tier = (g.index % 6) - 2.5;
        const a = f * Math.PI * 2 + t * 0.4;
        return [Math.cos(a) * 3.3, tier * 0.72, Math.sin(a) * 1.6];
      }
      case 'vortex': {
        const sp = f * Math.PI * 4 + t * 1.1;
        const r = 2.2 + f * 1.8;
        return [Math.cos(sp) * r, Math.sin(sp) * r * 0.75, (f - 0.5) * 2.6];
      }
      case 'constellation': {
        const r = 3.6 + (g.index % 3) * 0.55;
        return [Math.cos(angle) * r, Math.sin(angle) * r * 0.68, Math.sin(f * Math.PI * 3) * 1.1];
      }
      case 'bloom': {
        const r = 2.6 + Math.sin(t * 1.4 + f * Math.PI * 2) * 0.95;
        return [Math.cos(angle) * r, Math.sin(angle) * r * 0.8, Math.cos(f * Math.PI * 2) * 1.2];
      }
    }
  }

  private updateFrame(dt: number, t: number): void {
    const ease = this.reducedMotion ? 1 : 1 - Math.exp(-6.5 * dt);
    const colorEase = this.reducedMotion ? 1 : 1 - Math.exp(-5.0 * dt);

    this.mouseCurrent.lerp(this.mouseTarget, ease);
    this.smoothScroll +=
      (this.scrollProgress - this.smoothScroll) * (this.reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt));

    // Smoothly morph between R (0) and RAMEZ (1)
    const targetMorph = this.targetNameForm === 'RAMEZ' ? 1 : 0;
    this.morphBlend += (targetMorph - this.morphBlend) * (this.reducedMotion ? 1 : 1 - Math.exp(-5.2 * dt));

    // Smoothly interpolate 3D colors across the 7 themes
    this.currentPrimary.lerp(this.targetPrimary, colorEase);
    this.currentSecondary.lerp(this.targetSecondary, colorEase);
    this.currentTertiary.lerp(this.targetTertiary, colorEase);

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(this.targetFogColor, colorEase);
    }

    this.keyLight.color.copy(this.currentPrimary);
    this.fillLight.color.copy(this.currentSecondary);
    this.rimLight.color.copy(this.currentTertiary);
    this.gemMat.color.copy(this.currentSecondary);
    this.gemWireMat.color.copy(this.currentPrimary);
    this.neuralLineMat.color.copy(this.currentTertiary);

    this.horizonUniforms.uColorA.value.copy(this.currentSecondary);
    this.horizonUniforms.uColorB.value.copy(this.currentTertiary);
    this.particleUniforms.uColorA.value.copy(this.currentPrimary);
    this.particleUniforms.uColorB.value.copy(this.currentTertiary);

    this.pulseEnergy = Math.max(0, this.pulseEnergy - dt * 2.2);
    const totalEnergy = this.scrollVelocity + this.pulseEnergy * 6.0;

    this.horizonUniforms.uTime.value = t;
    this.horizonUniforms.uScroll.value = this.smoothScroll;
    this.horizonUniforms.uMouse.value.copy(this.mouseCurrent);

    this.particleUniforms.uTime.value = t;
    this.particleUniforms.uScroll.value = this.smoothScroll;
    this.particleUniforms.uVelocity.value +=
      (totalEnergy - this.particleUniforms.uVelocity.value) * (1 - Math.exp(-9 * dt));
    this.particleUniforms.uMouse.value.copy(this.mouseCurrent);

    const s = this.smoothScroll;
    const isMobileViewport = window.innerWidth < 768;
    const heroSideSign = this.lang === 'ar' ? -1 : 1;
    const heroFocus = Math.max(0, 1 - s * 4.5);

    const targetX = isMobileViewport
      ? Math.sin(s * Math.PI * 2) * 0.2
      : heroFocus * 2.7 * heroSideSign + (1 - heroFocus) * Math.sin(s * Math.PI * 2.6) * -2.6;
    const targetY = isMobileViewport
      ? heroFocus * 1.6 + Math.cos(s * Math.PI * 2) * 0.2
      : Math.cos(s * Math.PI * 2.5) * 0.35 + (this.reducedMotion ? 0 : Math.sin(t * 0.9) * 0.14);
    const targetZ = isMobileViewport ? -1.9 - s * 1.2 : -s * 1.4;
    const targetScale = isMobileViewport ? 0.62 : 0.96;

    this.centerpieceGroup.position.x += (targetX - this.centerpieceGroup.position.x) * ease;
    this.centerpieceGroup.position.y += (targetY - this.centerpieceGroup.position.y) * ease;
    this.centerpieceGroup.position.z += (targetZ - this.centerpieceGroup.position.z) * ease;
    this.centerpieceGroup.scale.setScalar(
      this.centerpieceGroup.scale.x + (targetScale - this.centerpieceGroup.scale.x) * ease,
    );

    // Alternating R <-> RAMEZ morph with 3D spin & opacity crossfade
    const rVis = Math.max(0, 1 - this.morphBlend * 1.25);
    const ramezVis = Math.max(0, (this.morphBlend - 0.15) / 0.85);
    const baseTurnY = (this.lang === 'ar' ? 0.16 : -0.16) * heroFocus;
    const velTwist = Math.max(-0.5, Math.min(0.5, this.scrollVelocity * 0.025));

    this.rGroup.visible = rVis > 0.02;
    this.rGroup.scale.setScalar(0.65 + rVis * 0.38);
    this.rGroup.rotation.y =
      baseTurnY + this.mouseCurrent.x * 0.36 + (1 - rVis) * Math.PI * 0.65 + Math.sin(t * 0.5) * 0.08;
    this.rGroup.rotation.x = -this.mouseCurrent.y * 0.24 + velTwist * 0.4;
    this.rFaceMat.opacity = rVis;
    this.rCardMat.opacity = (this.theme === 'dark' ? 0.42 : 0.52) * rVis;
    this.rCardMat.color.copy(this.currentSecondary).multiplyScalar(0.32);
    this.rRimMat.color.copy(this.currentPrimary);
    this.rRimMat.opacity = 0.78 * rVis;

    this.ramezGroup.visible = ramezVis > 0.02;
    this.ramezGroup.scale.setScalar(0.65 + ramezVis * 0.35);
    this.ramezGroup.rotation.y =
      baseTurnY + this.mouseCurrent.x * 0.32 - (1 - ramezVis) * Math.PI * 0.65 + Math.sin(t * 0.45) * 0.06;
    this.ramezGroup.rotation.x = -this.mouseCurrent.y * 0.22 + velTwist * 0.35;
    this.ramezFaceMat.opacity = ramezVis;
    this.ramezCardMat.opacity = (this.theme === 'dark' ? 0.4 : 0.5) * ramezVis;
    this.ramezCardMat.color.copy(this.currentSecondary).multiplyScalar(0.32);
    this.ramezRimMat.color.copy(this.currentPrimary);
    this.ramezRimMat.opacity = 0.78 * ramezVis;

    // Surrounding Crystal Gems smoothly morph into each section's formation
    this.helixGroup.rotation.y = t * 0.2 + this.mouseCurrent.x * 0.28 + s * Math.PI * 1.6;
    this.helixGroup.rotation.z = Math.sin(t * 0.25) * 0.12 + velTwist * 0.3;
    const gemLerp = this.reducedMotion ? 1 : 1 - Math.exp(-4.5 * dt);
    this.gems.forEach((g) => {
      const [tx, ty, tz] = this.computeGemTarget(g, t);
      g.mesh.position.x += (tx - g.mesh.position.x) * gemLerp;
      g.mesh.position.y += (ty - g.mesh.position.y) * gemLerp;
      g.mesh.position.z += (tz - g.mesh.position.z) * gemLerp;
      if (!this.reducedMotion) {
        g.mesh.rotation.x += dt * (0.4 + (g.index % 4) * 0.12);
        g.mesh.rotation.y += dt * 0.55;
      }
    });

    const camTargetX = this.mouseCurrent.x * 0.65;
    const camTargetY = 0.35 + this.mouseCurrent.y * 0.45 - s * 0.75;
    const camTargetZ = 11.6 - Math.sin(s * Math.PI) * 1.1;
    this.camera.position.x += (camTargetX - this.camera.position.x) * ease;
    this.camera.position.y += (camTargetY - this.camera.position.y) * ease;
    this.camera.position.z += (camTargetZ - this.camera.position.z) * ease;
    this.camera.lookAt(0, -s * 0.3, -1.2);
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

    this.textures.forEach((tex) => tex.dispose());
    this.scene.traverse((obj) => {
      if (
        obj instanceof THREE.Mesh ||
        obj instanceof THREE.Points ||
        obj instanceof THREE.Line ||
        obj instanceof THREE.LineLoop
      ) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

const HORIZON_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;

  varying float vElevation;

  void main() {
    vec3 pos = position;
    float wave1 = sin(pos.x * 0.32 + uTime * 0.75 + uMouse.x * 1.4) * 0.45;
    float wave2 = cos(pos.z * 0.38 - uTime * 0.65 + uScroll * 4.5) * 0.42;
    pos.y += wave1 + wave2;
    vElevation = wave1 + wave2;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const HORIZON_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;

  varying float vElevation;

  void main() {
    float mixVal = smoothstep(-0.75, 0.75, vElevation);
    vec3 col = mix(uColorA, uColorB, mixVal);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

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
