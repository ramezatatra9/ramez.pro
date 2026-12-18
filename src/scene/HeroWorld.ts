import * as THREE from 'three';
import { isLowPowerDevice, isMobileOrTouch, prefersReducedMotion } from '../utils/performance';
import type { LangCode, ThemeMode } from '../data/studioStore';
import type { ScrollPalette } from '../data/themeStages';

interface KineticGlyph {
  group: THREE.Group;
  cardMat: THREE.MeshPhysicalMaterial;
  faceMat: THREE.MeshBasicMaterial;
  rimMat: THREE.LineBasicMaterial;
  index: number;
}

/**
 * Ramez Pro — Kinetic Scroll-Driven 3D Name Choreography & 5-Theme Morphing World
 * - Never renders "RAMEZ" as a static word block; instead choreographs individual 3D glass-crystal
 *   glyphs (R -> A -> M -> E -> Z) sweeping forward and spiraling through depth as the user scrolls.
 * - Morphs fog, lights, GLSL horizon, prism helix, and GPU particles smoothly across 5 theme worlds.
 */
export class HeroWorld {
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;

  private readonly constellationGroup = new THREE.Group();
  private readonly glyphs: KineticGlyph[] = [];
  private readonly helixGroup = new THREE.Group();
  private readonly prismMeshes: { mesh: THREE.Mesh; baseAngle: number; radius: number; yOff: number }[] = [];

  private readonly prismMat: THREE.MeshPhysicalMaterial;
  private readonly prismWireMat: THREE.MeshBasicMaterial;
  private readonly neuralLineMat: THREE.LineBasicMaterial;
  private readonly glyphTextures: THREE.CanvasTexture[] = [];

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

  private targetFogColor = new THREE.Color('#040814');
  private targetPrimary = new THREE.Color('#22d3ee');
  private targetSecondary = new THREE.Color('#3b82f6');
  private targetTertiary = new THREE.Color('#8b5cf6');
  private currentPrimary = new THREE.Color('#22d3ee');
  private currentSecondary = new THREE.Color('#3b82f6');
  private currentTertiary = new THREE.Color('#8b5cf6');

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
    this.scene.fog = new THREE.FogExp2('#040814', 0.036);

    const width = container.clientWidth || window.innerWidth;
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 110);
    this.camera.position.set(0, 0.35, 11.5);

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

    this.rimLight = new THREE.PointLight('#8b5cf6', 26, 28, 1.4);
    this.rimLight.position.set(0, 3.8, -3.5);
    this.scene.add(this.rimLight);

    // 2. Five Kinetic 3D Glass-Crystal Letter Glyphs: R, A, M, E, Z
    // Each letter lives on its own orbital holographic prism card and cycles forward as you scroll.
    const letters = ['R', 'A', 'M', 'E', 'Z'];
    const cardGeo = new THREE.BoxGeometry(2.35, 2.85, 0.14);
    const faceGeo = new THREE.PlaneGeometry(2.1, 2.55);
    const rimPoints = [
      new THREE.Vector3(-1.24, -1.49, 0.09),
      new THREE.Vector3(1.24, -1.49, 0.09),
      new THREE.Vector3(1.24, 1.49, 0.09),
      new THREE.Vector3(-1.24, 1.49, 0.09),
    ];
    const rimGeo = new THREE.BufferGeometry().setFromPoints(rimPoints);

    letters.forEach((char, idx) => {
      const tex = this.createGlyphTexture(char, idx);
      this.glyphTextures.push(tex);

      const group = new THREE.Group();

      const cardMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#0f172a'),
        metalness: 0.2,
        roughness: 0.1,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        clearcoat: 1.0,
        iridescence: 0.85,
      });
      const cardMesh = new THREE.Mesh(cardGeo, cardMat);
      group.add(cardMesh);

      const faceMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const frontFace = new THREE.Mesh(faceGeo, faceMat);
      frontFace.position.z = 0.085;
      group.add(frontFace);

      const backFace = new THREE.Mesh(faceGeo, faceMat);
      backFace.position.z = -0.085;
      backFace.rotation.y = Math.PI;
      group.add(backFace);

      const rimMat = new THREE.LineBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.72,
      });
      group.add(new THREE.LineLoop(rimGeo, rimMat));

      this.constellationGroup.add(group);
      this.glyphs.push({ group, cardMat, faceMat, rimMat, index: idx });
    });

    // 3. Sculptural Kinetic Glass Prism Helix sweeping around the active glyph
    this.prismMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#3b82f6'),
      metalness: 0.2,
      roughness: 0.08,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      clearcoat: 1.0,
      iridescence: 0.9,
    });
    this.prismWireMat = new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });

    const prismCount = this.mobile ? 12 : 20;
    const prismGeo = new THREE.OctahedronGeometry(0.22, 0);
    const wireGeo = new THREE.OctahedronGeometry(0.24, 0);
    const spiralPoints: THREE.Vector3[] = [];

    for (let i = 0; i < prismCount; i++) {
      const frac = i / prismCount;
      const angle = frac * Math.PI * 3.2;
      const radius = 3.0 + Math.sin(frac * Math.PI) * 0.95;
      const yOff = (frac - 0.5) * 4.4;

      const mesh = new THREE.Mesh(prismGeo, this.prismMat);
      mesh.scale.set(0.68, 1.8, 0.42);
      mesh.position.set(Math.cos(angle) * radius, yOff, Math.sin(angle) * radius * 0.55 - 0.4);
      mesh.rotation.set(frac * 2.1, angle, frac * 1.4);
      mesh.add(new THREE.Mesh(wireGeo, this.prismWireMat));

      this.helixGroup.add(mesh);
      this.prismMeshes.push({ mesh, baseAngle: angle, radius, yOff });
      spiralPoints.push(mesh.position.clone());
    }

    this.neuralLineMat = new THREE.LineBasicMaterial({
      color: '#8b5cf6',
      transparent: true,
      opacity: 0.36,
    });
    const spiralCurve = new THREE.CatmullRomCurve3(spiralPoints);
    this.helixGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(spiralCurve.getPoints(84)),
        this.neuralLineMat,
      ),
    );

    this.constellationGroup.add(this.helixGroup);
    this.scene.add(this.constellationGroup);

    // 4. Custom GLSL Undulating Horizon Wave Field
    this.horizonUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color('#3b82f6') },
      uColorB: { value: new THREE.Color('#8b5cf6') },
      uOpacity: { value: 0.32 },
    };

    const segW = this.mobile ? 28 : 54;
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
      uColorB: { value: new THREE.Color('#8b5cf6') },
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

  private createGlyphTexture(letter: string, index: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 620;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle step tag at top of the glyph crystal
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.fillText(`0${index + 1} // GLYPH`, canvas.width / 2, 82);

    // Crisp Metallic/Neon Glyph Letter
    ctx.font = '800 320px "Sora", "Space Grotesk", system-ui, sans-serif';
    const grad = ctx.createLinearGradient(120, 140, 390, 480);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#bae6fd');
    grad.addColorStop(1, '#ddd6fe');

    ctx.shadowColor = 'rgba(56, 189, 248, 0.65)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = grad;
    ctx.fillText(letter, canvas.width / 2, 330);

    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.strokeText(letter, canvas.width / 2, 330);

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
      this.horizonUniforms.uOpacity.value = 0.32;
      this.particleMat.blending = THREE.AdditiveBlending;
      this.particleUniforms.uOpacityScale.value = 0.78;
    } else {
      this.ambientLight.intensity = 1.65;
      this.keyLight.intensity = 20;
      this.fillLight.intensity = 18;
      this.horizonUniforms.uOpacity.value = 0.22;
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
    const dprCap = isMobileOrTouch() ? 1.0 : isLowPowerDevice() ? 1.3 : 1.75;
    const pr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.renderer.setPixelRatio(pr);
    this.particleUniforms.uPixelRatio.value = pr;
    if (this.reducedMotion) this.renderOnce();
  };

  private updateFrame(dt: number, t: number): void {
    const ease = this.reducedMotion ? 1 : 1 - Math.exp(-6.5 * dt);
    const colorEase = this.reducedMotion ? 1 : 1 - Math.exp(-4.2 * dt);

    this.mouseCurrent.lerp(this.mouseTarget, ease);
    this.smoothScroll +=
      (this.scrollProgress - this.smoothScroll) * (this.reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt));

    // Smoothly interpolate all 3D lights, shaders, fog, and crystals to the active scroll theme!
    this.currentPrimary.lerp(this.targetPrimary, colorEase);
    this.currentSecondary.lerp(this.targetSecondary, colorEase);
    this.currentTertiary.lerp(this.targetTertiary, colorEase);

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(this.targetFogColor, colorEase);
    }

    this.keyLight.color.copy(this.currentPrimary);
    this.fillLight.color.copy(this.currentSecondary);
    this.rimLight.color.copy(this.currentTertiary);
    this.prismMat.color.copy(this.currentSecondary);
    this.prismWireMat.color.copy(this.currentPrimary);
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

    // Move the focal constellation gracefully across scroll stages
    const targetX = isMobileViewport
      ? Math.sin(s * Math.PI * 2) * 0.25
      : heroFocus * 2.65 * heroSideSign + (1 - heroFocus) * Math.sin(s * Math.PI * 2.2) * -2.6;
    const targetY = isMobileViewport
      ? heroFocus * 1.6 + Math.cos(s * Math.PI * 2) * 0.2
      : Math.cos(s * Math.PI * 2) * 0.35;
    const targetZ = isMobileViewport ? -1.8 - s * 1.2 : -s * 1.5;
    const targetScale = isMobileViewport ? 0.68 : 1.0;

    this.constellationGroup.position.x += (targetX - this.constellationGroup.position.x) * ease;
    this.constellationGroup.position.y += (targetY - this.constellationGroup.position.y) * ease;
    this.constellationGroup.position.z += (targetZ - this.constellationGroup.position.z) * ease;
    this.constellationGroup.scale.setScalar(
      this.constellationGroup.scale.x + (targetScale - this.constellationGroup.scale.x) * ease,
    );

    // Kinetic Carousel Choreography for R -> A -> M -> E -> Z during scroll:
    // Scroll 0.0 -> R in spotlight; 0.25 -> A; 0.50 -> M; 0.75 -> E; 1.0 -> Z!
    const activeStage = s * 4.0; // continuous 0..4
    const velTwist = Math.max(-0.55, Math.min(0.55, this.scrollVelocity * 0.025));

    this.glyphs.forEach((g) => {
      const delta = g.index - activeStage; // 0 when this letter is the active stage
      const absD = Math.abs(delta);
      const focusWeight = Math.max(0, 1 - absD * 0.85);

      // Orbit in a sweeping 3D arc: active glyph steps forward, others spiral cleanly into deep bokeh
      const orbitAngle = delta * 1.05 + t * 0.14;
      const gx = Math.sin(orbitAngle) * (absD < 0.2 ? 0.45 * absD : 2.35);
      const gy = -delta * 0.72 + (this.reducedMotion ? 0 : Math.sin(t * 1.3 + g.index) * 0.14);
      const gz = focusWeight * 1.45 - absD * 2.2;

      g.group.position.set(gx, gy, gz);

      const scaleVal = 0.42 + focusWeight * 0.72;
      g.group.scale.setScalar(scaleVal);

      // Smooth 3D rotation + scroll-velocity banking
      g.group.rotation.y =
        Math.sin(orbitAngle) * 0.48 +
        this.mouseCurrent.x * (0.28 + focusWeight * 0.25) +
        delta * 0.35;
      g.group.rotation.x = -this.mouseCurrent.y * 0.25 + velTwist * 0.55;
      g.group.rotation.z = delta * -0.09 + velTwist * 0.22;

      // Active glyph glows brightly; distant glyphs fade softly into atmospheric depth
      g.faceMat.opacity = 0.14 + focusWeight * 0.86;
      g.cardMat.opacity = this.theme === 'dark' ? 0.12 + focusWeight * 0.38 : 0.18 + focusWeight * 0.45;
      g.cardMat.color.copy(this.theme === 'dark' ? this.currentSecondary : this.currentPrimary).multiplyScalar(0.35);
      g.rimMat.color.copy(this.currentPrimary);
      g.rimMat.opacity = 0.18 + focusWeight * 0.72;
    });

    // Kinetic Glass Prism Helix rotates with time & scroll
    this.helixGroup.rotation.y = t * 0.2 + this.mouseCurrent.x * 0.28 + s * Math.PI * 1.25;
    this.helixGroup.rotation.z = Math.sin(t * 0.25) * 0.14 + velTwist * 0.3;
    if (!this.reducedMotion) {
      this.prismMeshes.forEach((p, idx) => {
        p.mesh.rotation.x += dt * (0.35 + (idx % 4) * 0.1);
        p.mesh.rotation.y += dt * 0.45;
        p.mesh.position.y = p.yOff + Math.sin(t * 1.2 + idx * 0.5) * 0.16;
      });
    }

    const camTargetX = this.mouseCurrent.x * 0.65;
    const camTargetY = 0.35 + this.mouseCurrent.y * 0.45 - s * 0.75;
    const camTargetZ = 11.5 - Math.sin(s * Math.PI) * 1.1;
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

    this.glyphTextures.forEach((tex) => tex.dispose());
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
