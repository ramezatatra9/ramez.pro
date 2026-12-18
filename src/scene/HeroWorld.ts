import * as THREE from 'three';
import { isLowPowerDevice, isMobileOrTouch, prefersReducedMotion } from '../utils/performance';
import type { LangCode, ThemeMode } from '../data/studioStore';

/**
 * Ramez Pro — 3D "RAMEZ" Kinetic Prism Helix & Neural Horizon
 * A completely original 3D architectural world replacing circular rings:
 * 1. Multi-layer 3D depth-stacked "RAMEZ" holographic glass & chrome monolith
 * 2. Sculptural spiral constellation of 22 translucent glass prism blades + neural filaments
 * 3. Custom GLSL undulating horizon wave field below the scene
 * 4. Smooth mouse parallax, scroll choreography, and mobile-optimized single-pass WebGL
 */
export class HeroWorld {
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;

  private readonly centerpieceGroup = new THREE.Group();
  private readonly wordmarkGroup = new THREE.Group();
  private readonly helixGroup = new THREE.Group();
  private readonly prismMeshes: { mesh: THREE.Mesh; baseAngle: number; radius: number; yOff: number }[] = [];
  private readonly horizonUniforms: {
    uTime: { value: number };
    uScroll: { value: number };
    uMouse: { value: THREE.Vector2 };
    uColorA: { value: THREE.Color };
    uColorB: { value: THREE.Color };
    uOpacity: { value: number };
  };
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

  private readonly monolithGlassMat: THREE.MeshPhysicalMaterial;
  private readonly prismMat: THREE.MeshPhysicalMaterial;
  private readonly neuralLineMat: THREE.LineBasicMaterial;
  private readonly horizonMat: THREE.ShaderMaterial;
  private readonly particleMat: THREE.ShaderMaterial;
  private readonly wordmarkTextures: THREE.CanvasTexture[] = [];

  private readonly blueLight: THREE.PointLight;
  private readonly violetLight: THREE.PointLight;
  private readonly cyanLight: THREE.PointLight;
  private readonly ambientLight: THREE.AmbientLight;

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
  private readonly mobile = isMobileOrTouch();
  private readonly lowPower = isLowPowerDevice();
  private clock = new THREE.Clock();
  private rafId = 0;

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#040814', 0.034);

    const width = container.clientWidth || window.innerWidth;
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 110);
    this.camera.position.set(0, 0.35, 11.8);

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

    // 1. Studio Lighting (Electric Blue, Neon Violet, Cyan)
    this.ambientLight = new THREE.AmbientLight('#c7d2fe', 1.25);
    this.scene.add(this.ambientLight);

    const keyLight = new THREE.DirectionalLight('#f8fafc', 2.2);
    keyLight.position.set(6, 8, 8);
    this.scene.add(keyLight);

    this.blueLight = new THREE.PointLight('#3b82f6', 32, 32, 1.5);
    this.blueLight.position.set(-5.5, 3.2, 5.0);
    this.scene.add(this.blueLight);

    this.violetLight = new THREE.PointLight('#8b5cf6', 28, 32, 1.5);
    this.violetLight.position.set(5.5, -2.5, 4.5);
    this.scene.add(this.violetLight);

    this.cyanLight = new THREE.PointLight('#22d3ee', 22, 26, 1.5);
    this.cyanLight.position.set(0, 3.8, -3.0);
    this.scene.add(this.cyanLight);

    // 2. Depth-Stacked 3D "RAMEZ" Holographic Glass Monolith
    this.monolithGlassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0f172a'),
      metalness: 0.25,
      roughness: 0.12,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      clearcoat: 1.0,
      iridescence: 0.75,
    });

    const monolithSlab = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.15, 0.26),
      this.monolithGlassMat,
    );
    monolithSlab.position.z = -0.18;
    this.wordmarkGroup.add(monolithSlab);

    // Subtle chamfered corner brackets around the glass monolith
    const bracketMat = new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      transparent: true,
      opacity: 0.65,
    });
    const bracketCorners: [number, number][] = [
      [-2.82, 1.09],
      [2.82, 1.09],
      [-2.82, -1.09],
      [2.82, -1.09],
    ];
    bracketCorners.forEach(([cx, cy]) => {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.04), bracketMat);
      hBar.position.set(cx - Math.sign(cx) * 0.21, cy, 0.02);
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.36, 0.04), bracketMat);
      vBar.position.set(cx, cy - Math.sign(cy) * 0.18, 0.02);
      this.wordmarkGroup.add(hBar, vBar);
    });

    // Multi-slice 3D Extruded Depth Typography for "RAMEZ"
    const frontTex = this.createWordmarkTexture('front');
    const glowTex = this.createWordmarkTexture('glow');
    this.wordmarkTextures.push(frontTex, glowTex);

    const sliceCount = this.mobile ? 4 : 7;
    const planeGeo = new THREE.PlaneGeometry(5.2, 1.55);

    for (let i = 0; i < sliceCount; i++) {
      const isFront = i === sliceCount - 1;
      const isBackGlow = i === 0;
      const tLayer = i / Math.max(1, sliceCount - 1);

      const mat = new THREE.MeshBasicMaterial({
        map: isFront ? frontTex : glowTex,
        transparent: true,
        opacity: isFront ? 1.0 : isBackGlow ? 0.52 : 0.24 + tLayer * 0.18,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const layerMesh = new THREE.Mesh(planeGeo, mat);
      layerMesh.position.z = -0.02 + tLayer * 0.26;
      this.wordmarkGroup.add(layerMesh);
    }

    this.centerpieceGroup.add(this.wordmarkGroup);

    // 3. Sculptural Kinetic Prism Helix Constellation (replaces circular rings completely)
    this.prismMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#60a5fa'),
      metalness: 0.2,
      roughness: 0.08,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      clearcoat: 1.0,
      iridescence: 0.9,
    });

    const prismCount = this.mobile ? 12 : 22;
    const prismGeo = new THREE.OctahedronGeometry(0.24, 0);
    const wireGeo = new THREE.OctahedronGeometry(0.26, 0);
    const wireMat = new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });

    const spiralPoints: THREE.Vector3[] = [];
    for (let i = 0; i < prismCount; i++) {
      const frac = i / prismCount;
      const angle = frac * Math.PI * 3.2;
      const radius = 3.25 + Math.sin(frac * Math.PI) * 0.95;
      const yOff = (frac - 0.5) * 4.4;

      const mesh = new THREE.Mesh(prismGeo, this.prismMat);
      mesh.scale.set(0.7, 1.85, 0.45);
      mesh.position.set(Math.cos(angle) * radius, yOff, Math.sin(angle) * radius * 0.55 - 0.4);
      mesh.rotation.set(frac * 2.1, angle, frac * 1.4);

      const wire = new THREE.Mesh(wireGeo, wireMat);
      mesh.add(wire);

      this.helixGroup.add(mesh);
      this.prismMeshes.push({ mesh, baseAngle: angle, radius, yOff });
      spiralPoints.push(mesh.position.clone());
    }

    // Neural filament connecting the prism constellation
    this.neuralLineMat = new THREE.LineBasicMaterial({
      color: '#8b5cf6',
      transparent: true,
      opacity: 0.38,
    });
    const spiralCurve = new THREE.CatmullRomCurve3(spiralPoints);
    const curveGeo = new THREE.BufferGeometry().setFromPoints(spiralCurve.getPoints(90));
    this.helixGroup.add(new THREE.Line(curveGeo, this.neuralLineMat));

    this.centerpieceGroup.add(this.helixGroup);
    this.scene.add(this.centerpieceGroup);

    // 4. Custom GLSL Cybernetic Horizon Wave Field underneath
    this.horizonUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color('#2563eb') },
      uColorB: { value: new THREE.Color('#8b5cf6') },
      uOpacity: { value: 0.32 },
    };

    const segW = this.mobile ? 28 : 56;
    const horizonGeo = new THREE.PlaneGeometry(36, 24, segW, segW);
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
    horizonMesh.position.set(0, -4.1, -4.5);
    this.scene.add(horizonMesh);

    // 5. Adaptive GPU Starfield / Energy Particles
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

    // 6. Listeners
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

  private createWordmarkTexture(variant: 'front' | 'glow'): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 480;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle futuristic micro-label above RAMEZ
    if (variant === 'front') {
      ctx.font = '600 28px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(103, 232, 249, 0.85)';
      ctx.fillText('AI · DIGITAL · SOFTWARE · STUDIO', canvas.width / 2, 108);
    }

    // Crisp main "RAMEZ" luxury studio wordmark
    ctx.font = '800 205px "Sora", "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const grad = ctx.createLinearGradient(220, 150, 1380, 340);
    if (variant === 'front') {
      grad.addColorStop(0, '#f8fafc');
      grad.addColorStop(0.35, '#bae6fd');
      grad.addColorStop(0.7, '#93c5fd');
      grad.addColorStop(1, '#ddd6fe');
      ctx.shadowColor = 'rgba(34, 211, 238, 0.55)';
      ctx.shadowBlur = 24;
    } else {
      grad.addColorStop(0, 'rgba(34, 211, 238, 0.9)');
      grad.addColorStop(0.5, 'rgba(59, 130, 246, 0.9)');
      grad.addColorStop(1, 'rgba(139, 92, 246, 0.9)');
      ctx.shadowColor = 'rgba(139, 92, 246, 0.7)';
      ctx.shadowBlur = 32;
    }

    ctx.fillStyle = grad;
    ctx.fillText('RAMEZ', canvas.width / 2, 270);

    if (variant === 'front') {
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.strokeText('RAMEZ', canvas.width / 2, 270);
    }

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

  public setTheme(theme: ThemeMode): void {
    if (theme === 'dark') {
      this.targetFogColor.set('#040814');
      this.ambientLight.intensity = 1.25;
      this.blueLight.intensity = 32;
      this.violetLight.intensity = 28;
      this.monolithGlassMat.color.set('#0f172a');
      this.monolithGlassMat.opacity = 0.36;
      this.horizonUniforms.uOpacity.value = 0.32;
      this.neuralLineMat.opacity = 0.38;
      this.particleMat.blending = THREE.AdditiveBlending;
      this.particleUniforms.uOpacityScale.value = 0.78;
    } else {
      this.targetFogColor.set('#f3f6fc');
      this.ambientLight.intensity = 1.65;
      this.blueLight.intensity = 18;
      this.violetLight.intensity = 16;
      this.monolithGlassMat.color.set('#1e3a8a');
      this.monolithGlassMat.opacity = 0.52;
      this.horizonUniforms.uOpacity.value = 0.22;
      this.neuralLineMat.opacity = 0.3;
      this.particleMat.blending = THREE.NormalBlending;
      this.particleUniforms.uOpacityScale.value = 0.44;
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
    const dprCap = isMobileOrTouch() ? 1.0 : isLowPowerDevice() ? 1.3 : 1.75;
    const pr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.renderer.setPixelRatio(pr);
    this.particleUniforms.uPixelRatio.value = pr;
    if (this.reducedMotion) this.renderOnce();
  };

  private updateFrame(dt: number, t: number): void {
    const ease = this.reducedMotion ? 1 : 1 - Math.exp(-6.5 * dt);
    this.mouseCurrent.lerp(this.mouseTarget, ease);
    this.smoothScroll +=
      (this.scrollProgress - this.smoothScroll) * (this.reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt));

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(this.targetFogColor, this.reducedMotion ? 1 : 1 - Math.exp(-5 * dt));
    }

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
      : heroFocus * 2.75 * heroSideSign + (1 - heroFocus) * Math.sin(s * Math.PI * 2.0) * -2.5;
    const targetY = isMobileViewport
      ? heroFocus * 2.05 + Math.cos(s * Math.PI * 2) * 0.2
      : Math.cos(s * Math.PI * 2) * 0.35 + (this.reducedMotion ? 0 : Math.sin(t * 0.9) * 0.14);
    const targetZ = isMobileViewport ? -2.2 - s * 1.4 : -s * 2.2 - Math.sin(s * Math.PI) * 1.6;
    const targetScale = isMobileViewport ? 0.5 : 0.88 - Math.sin(s * Math.PI) * 0.14;

    this.centerpieceGroup.position.x += (targetX - this.centerpieceGroup.position.x) * ease;
    this.centerpieceGroup.position.y += (targetY - this.centerpieceGroup.position.y) * ease;
    this.centerpieceGroup.position.z += (targetZ - this.centerpieceGroup.position.z) * ease;
    this.centerpieceGroup.scale.setScalar(
      this.centerpieceGroup.scale.x + (targetScale - this.centerpieceGroup.scale.x) * ease,
    );

    // 3D Monolith tilt responding to pointer & gentle levitation
    const baseTurnY = this.lang === 'ar' ? 0.16 : -0.16;
    this.wordmarkGroup.rotation.y =
      baseTurnY * heroFocus + this.mouseCurrent.x * 0.32 + Math.sin(t * 0.45) * 0.08;
    this.wordmarkGroup.rotation.x = -this.mouseCurrent.y * 0.22 + Math.cos(t * 0.4) * 0.04;

    // Kinetic Glass Prism Helix sweeps smoothly around RAMEZ
    this.helixGroup.rotation.y = t * 0.18 + this.mouseCurrent.x * 0.28 + s * Math.PI * 0.85;
    this.helixGroup.rotation.z = Math.sin(t * 0.22) * 0.12;
    if (!this.reducedMotion) {
      this.prismMeshes.forEach((p, idx) => {
        p.mesh.rotation.x += dt * (0.35 + (idx % 4) * 0.1);
        p.mesh.rotation.y += dt * 0.45;
        p.mesh.position.y = p.yOff + Math.sin(t * 1.2 + idx * 0.5) * 0.16;
      });
    }

    const camTargetX = this.mouseCurrent.x * 0.65;
    const camTargetY = 0.35 + this.mouseCurrent.y * 0.45 - s * 0.85;
    const camTargetZ = 11.8 - Math.sin(s * Math.PI) * 1.1;
    this.camera.position.x += (camTargetX - this.camera.position.x) * ease;
    this.camera.position.y += (camTargetY - this.camera.position.y) * ease;
    this.camera.position.z += (camTargetZ - this.camera.position.z) * ease;
    this.camera.lookAt(0, -s * 0.35, -1.2);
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

    this.wordmarkTextures.forEach((tex) => tex.dispose());
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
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
    float wave2 = cos(pos.z * 0.38 - uTime * 0.65 + uScroll * 4.0) * 0.4;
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
