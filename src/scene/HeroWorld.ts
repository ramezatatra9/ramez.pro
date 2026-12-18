import * as THREE from 'three';
import { isLowPowerDevice, isMobileOrTouch, prefersReducedMotion } from '../utils/performance';
import type { LangCode, ThemeMode } from '../data/studioStore';

/**
 * Ramez Pro — Futuristic 3D "RAMEZ" Quantum Portal & Orbital Astrolabe
 * Features:
 * 1. Sculpted 3D Chrome & Luminous Glass "R A M E Z" extruded wordmark (zero external font fetch)
 * 2. Translucent Architectural Glass Portal Frame & glowing holographic rim
 * 3. Segmented Sci-Fi Orbital Arcs, Geodesic Neural Lattice, & Floating Data Prisms
 * 4. Adaptive GPU particle field + mouse parallax + scroll choreography
 * 5. Single-pass rendering (zero expensive transmission FBO passes) for crisp 60fps desktop & smooth mobile
 */
export class HeroWorld {
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly envRT: THREE.WebGLRenderTarget | null = null;

  private readonly sculptureGroup = new THREE.Group();
  private readonly wordmarkGroup = new THREE.Group();
  private readonly letterWrappers: THREE.Group[] = [];
  private readonly portalFrameGroup = new THREE.Group();
  private readonly arcsGroup = new THREE.Group();
  private readonly latticeMesh: THREE.Mesh;
  private readonly shardsGroup = new THREE.Group();

  private readonly chromeMat: THREE.MeshPhysicalMaterial;
  private readonly glassMat: THREE.MeshPhysicalMaterial;
  private readonly neonEdgeMat: THREE.MeshBasicMaterial;
  private readonly portalPlateMat: THREE.MeshPhysicalMaterial;
  private readonly arcMats: THREE.MeshBasicMaterial[] = [];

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
  private readonly mobile = isMobileOrTouch();
  private readonly lowPower = isLowPowerDevice();
  private clock = new THREE.Clock();
  private rafId = 0;

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#040814', 0.036);

    const width = container.clientWidth || window.innerWidth;
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 12);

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
    this.renderer.toneMappingExposure = 1.2;
    container.appendChild(this.renderer.domElement);

    if (!this.mobile && !this.lowPower) {
      this.envRT = this.buildStudioEnvMap();
      this.scene.environment = this.envRT.texture;
    }

    // 1. Studio Lighting
    this.ambientLight = new THREE.AmbientLight('#c7d2fe', this.mobile ? 1.45 : 0.85);
    this.scene.add(this.ambientLight);

    const keyLight = new THREE.DirectionalLight('#f8fafc', 2.3);
    keyLight.position.set(6, 7, 9);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#38bdf8', 1.4);
    rimLight.position.set(-6, -4, -6);
    this.scene.add(rimLight);

    this.blueLight = new THREE.PointLight('#3b82f6', 28, 30, 1.5);
    this.blueLight.position.set(-5.5, 3.2, 5.0);
    this.scene.add(this.blueLight);

    this.violetLight = new THREE.PointLight('#8b5cf6', 26, 30, 1.5);
    this.violetLight.position.set(5.5, -2.8, 4.5);
    this.scene.add(this.violetLight);

    this.cyanLight = new THREE.PointLight('#22d3ee', 20, 24, 1.5);
    this.cyanLight.position.set(0, 4.0, -3.5);
    this.scene.add(this.cyanLight);

    // 2. Sculpted 3D "R A M E Z" Wordmark Materials
    this.chromeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f1f5f9'),
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.7,
    });

    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#60a5fa'),
      metalness: 0.15,
      roughness: 0.08,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      iridescence: 0.9,
      iridescenceIOR: 1.35,
      clearcoat: 1.0,
      envMapIntensity: 1.8,
    });

    this.neonEdgeMat = new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      transparent: true,
      opacity: 0.65,
    });

    // Build all 5 3D extruded letters: R, A, M, E, Z
    const letterDefs = this.createWordmarkShapes();
    const bevelSegs = this.mobile ? 1 : 3;
    const curveSegs = this.mobile ? 8 : 20;
    const spacing = 1.08;
    const totalWidth = (letterDefs.length - 1) * spacing;

    letterDefs.forEach((shape, idx) => {
      const wrapper = new THREE.Group();
      const xPos = idx * spacing - totalWidth / 2;
      wrapper.position.set(xPos, 0, 0);

      // Core Metallic Chrome Letter
      const coreGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.055,
        bevelSize: 0.04,
        bevelSegments: bevelSegs,
        curveSegments: curveSegs,
      });
      coreGeo.center();
      const coreMesh = new THREE.Mesh(coreGeo, this.chromeMat);
      wrapper.add(coreMesh);

      // Outer Translucent Iridescent Glass Sheath
      const glassGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.38,
        bevelEnabled: true,
        bevelThickness: 0.065,
        bevelSize: 0.075,
        bevelSegments: bevelSegs,
        curveSegments: curveSegs,
      });
      glassGeo.center();
      const glassMesh = new THREE.Mesh(glassGeo, this.glassMat);
      wrapper.add(glassMesh);

      // Subtle glowing neon backplate silhouette
      const backGeo = new THREE.ShapeGeometry(shape, curveSegs);
      backGeo.center();
      const backMesh = new THREE.Mesh(backGeo, this.neonEdgeMat);
      backMesh.position.z = -0.22;
      backMesh.scale.setScalar(1.06);
      wrapper.add(backMesh);

      this.wordmarkGroup.add(wrapper);
      this.letterWrappers.push(wrapper);
    });

    this.wordmarkGroup.position.z = 0.45;
    this.sculptureGroup.add(this.wordmarkGroup);

    // 3. Translucent Architectural Glass Portal Backing behind "RAMEZ"
    const portalShape = this.createRoundedRectShape(6.2, 2.55, 0.55);
    const portalPlateGeo = new THREE.ExtrudeGeometry(portalShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
      curveSegments: 12,
    });
    portalPlateGeo.center();

    this.portalPlateMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1e3a8a'),
      metalness: 0.15,
      roughness: 0.12,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      clearcoat: 1.0,
      iridescence: 0.7,
    });
    const portalPlate = new THREE.Mesh(portalPlateGeo, this.portalPlateMat);
    portalPlate.position.z = -0.35;
    this.portalFrameGroup.add(portalPlate);

    // Glowing Futuristic Rim around the Glass Portal
    const rimPoints = portalShape.getPoints(48);
    const rimGeo = new THREE.BufferGeometry().setFromPoints(
      rimPoints.map((p) => new THREE.Vector3(p.x, p.y, -0.3)),
    );
    const rimLine = new THREE.LineLoop(
      rimGeo,
      new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.72 }),
    );
    this.portalFrameGroup.add(rimLine);

    // Second outer Violet Energy Frame
    const outerRimLine = new THREE.LineLoop(
      rimGeo,
      new THREE.LineBasicMaterial({ color: '#8b5cf6', transparent: true, opacity: 0.45 }),
    );
    outerRimLine.scale.set(1.06, 1.12, 1);
    outerRimLine.position.z = -0.22;
    this.portalFrameGroup.add(outerRimLine);

    this.sculptureGroup.add(this.portalFrameGroup);

    // 4. Geodesic Neural Lattice Sphere behind the portal
    this.latticeMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.65, 1),
      new THREE.MeshBasicMaterial({
        color: '#3b82f6',
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      }),
    );
    this.latticeMesh.position.z = -1.2;
    this.sculptureGroup.add(this.latticeMesh);

    // 5. Segmented Sci-Fi Orbital Arcs (Astrolabe Energy Rings)
    const arcSpecs = [
      { r: 3.35, tube: 0.032, arc: Math.PI * 1.15, rx: 1.05, ry: 0.35, color: '#22d3ee', op: 0.65 },
      { r: 3.75, tube: 0.025, arc: Math.PI * 0.85, rx: -0.78, ry: 0.65, color: '#8b5cf6', op: 0.55 },
      { r: 4.15, tube: 0.02, arc: Math.PI * 1.35, rx: 0.32, ry: -0.58, color: '#3b82f6', op: 0.45 },
    ];
    const arcSegs = this.mobile ? 42 : 84;
    arcSpecs.forEach((spec) => {
      const holder = new THREE.Group();
      holder.rotation.set(spec.rx, spec.ry, 0);

      const mat = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.op,
      });
      this.arcMats.push(mat);

      const arcMesh = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r, spec.tube, 10, arcSegs, spec.arc),
        mat,
      );
      holder.add(arcMesh);

      // Opposite symmetric sub-arc
      const subArc = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r, spec.tube * 0.7, 8, Math.floor(arcSegs / 2), spec.arc * 0.35),
        mat,
      );
      subArc.rotation.z = Math.PI * 1.25;
      holder.add(subArc);

      this.arcsGroup.add(holder);
    });
    this.sculptureGroup.add(this.arcsGroup);

    // 6. Floating Crystal Data Shards around the wordmark
    const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
    const shardCoords: [number, number, number, string][] = [
      [-3.4, 1.35, 0.4, '#22d3ee'],
      [3.5, -1.2, 0.6, '#8b5cf6'],
      [-2.9, -1.5, -0.5, '#3b82f6'],
      [3.2, 1.5, -0.4, '#22d3ee'],
      [0.4, 2.25, 0.2, '#a855f7'],
    ];
    shardCoords.forEach(([sx, sy, sz, col]) => {
      const shard = new THREE.Mesh(
        shardGeo,
        new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: 0.75 }),
      );
      shard.position.set(sx, sy, sz);
      this.shardsGroup.add(shard);
    });
    this.sculptureGroup.add(this.shardsGroup);

    this.scene.add(this.sculptureGroup);

    // 7. Adaptive GPU Particle Field
    const particleCount = this.mobile ? 260 : this.lowPower ? 850 : 1900;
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

    this.scene.add(new THREE.Points(pGeo, this.particleMat));

    // 8. Listeners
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

  private buildStudioEnvMap(): THREE.WebGLRenderTarget {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#060c1f');

    const panels: {
      pos: [number, number, number];
      rot: [number, number, number];
      color: string;
      size: [number, number];
    }[] = [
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

  private createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
    const hw = w / 2;
    const hh = h / 2;
    const s = new THREE.Shape();
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  }

  /**
   * Builds crisp geometric vector outlines for the full name: R A M E Z
   */
  private createWordmarkShapes(): THREE.Shape[] {
    // Letter R
    const R = new THREE.Shape();
    R.moveTo(-0.44, -0.7);
    R.lineTo(-0.44, 0.7);
    R.lineTo(0.12, 0.7);
    R.bezierCurveTo(0.44, 0.7, 0.48, 0.48, 0.48, 0.28);
    R.bezierCurveTo(0.48, 0.08, 0.36, -0.05, 0.18, -0.1);
    R.lineTo(0.48, -0.7);
    R.lineTo(0.22, -0.7);
    R.lineTo(-0.05, -0.14);
    R.lineTo(-0.22, -0.14);
    R.lineTo(-0.22, -0.7);
    R.closePath();

    const rHole = new THREE.Path();
    rHole.moveTo(-0.22, 0.49);
    rHole.lineTo(0.08, 0.49);
    rHole.bezierCurveTo(0.24, 0.49, 0.26, 0.38, 0.26, 0.28);
    rHole.bezierCurveTo(0.26, 0.17, 0.22, 0.07, 0.08, 0.07);
    rHole.lineTo(-0.22, 0.07);
    rHole.closePath();
    R.holes.push(rHole);

    // Letter A
    const A = new THREE.Shape();
    A.moveTo(-0.48, -0.7);
    A.lineTo(-0.12, 0.7);
    A.lineTo(0.12, 0.7);
    A.lineTo(0.48, -0.7);
    A.lineTo(0.24, -0.7);
    A.lineTo(0.16, -0.32);
    A.lineTo(-0.16, -0.32);
    A.lineTo(-0.24, -0.7);
    A.closePath();

    const aHole = new THREE.Path();
    aHole.moveTo(-0.11, -0.1);
    aHole.lineTo(0.0, 0.42);
    aHole.lineTo(0.11, -0.1);
    aHole.closePath();
    A.holes.push(aHole);

    // Letter M
    const M = new THREE.Shape();
    M.moveTo(-0.5, -0.7);
    M.lineTo(-0.5, 0.7);
    M.lineTo(-0.26, 0.7);
    M.lineTo(0.0, 0.08);
    M.lineTo(0.26, 0.7);
    M.lineTo(0.5, 0.7);
    M.lineTo(0.5, -0.7);
    M.lineTo(0.28, -0.7);
    M.lineTo(0.28, 0.24);
    M.lineTo(0.08, -0.22);
    M.lineTo(-0.08, -0.22);
    M.lineTo(-0.28, 0.24);
    M.lineTo(-0.28, -0.7);
    M.closePath();

    // Letter E
    const E = new THREE.Shape();
    E.moveTo(-0.42, -0.7);
    E.lineTo(-0.42, 0.7);
    E.lineTo(0.42, 0.7);
    E.lineTo(0.42, 0.48);
    E.lineTo(-0.19, 0.48);
    E.lineTo(-0.19, 0.11);
    E.lineTo(0.32, 0.11);
    E.lineTo(0.32, -0.11);
    E.lineTo(-0.19, -0.11);
    E.lineTo(-0.19, -0.48);
    E.lineTo(0.42, -0.48);
    E.lineTo(0.42, -0.7);
    E.closePath();

    // Letter Z
    const Z = new THREE.Shape();
    Z.moveTo(-0.44, 0.7);
    Z.lineTo(0.44, 0.7);
    Z.lineTo(0.44, 0.48);
    Z.lineTo(-0.15, -0.48);
    Z.lineTo(0.44, -0.48);
    Z.lineTo(0.44, -0.7);
    Z.lineTo(-0.44, -0.7);
    Z.lineTo(-0.44, -0.48);
    Z.lineTo(0.15, 0.48);
    Z.lineTo(-0.44, 0.48);
    Z.closePath();

    return [R, A, M, E, Z];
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
      this.ambientLight.intensity = this.mobile ? 1.45 : 0.85;
      this.blueLight.intensity = 28;
      this.violetLight.intensity = 26;
      this.chromeMat.color.set('#f1f5f9');
      this.glassMat.color.set('#60a5fa');
      this.portalPlateMat.color.set('#1e3a8a');
      this.portalPlateMat.opacity = 0.22;
      this.neonEdgeMat.opacity = 0.65;
      this.particleMat.blending = THREE.AdditiveBlending;
      this.particleUniforms.uOpacityScale.value = 0.82;
      this.arcMats.forEach((m) => (m.opacity = 0.62));
    } else {
      this.targetFogColor.set('#f3f6fc');
      this.ambientLight.intensity = 1.7;
      this.blueLight.intensity = 16;
      this.violetLight.intensity = 14;
      this.chromeMat.color.set('#94a3b8');
      this.glassMat.color.set('#3b82f6');
      this.portalPlateMat.color.set('#bfdbfe');
      this.portalPlateMat.opacity = 0.34;
      this.neonEdgeMat.opacity = 0.48;
      this.particleMat.blending = THREE.NormalBlending;
      this.particleUniforms.uOpacityScale.value = 0.46;
      this.arcMats.forEach((m) => (m.opacity = 0.48));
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
      ? Math.sin(s * Math.PI * 2) * 0.25
      : heroFocus * 2.65 * heroSideSign + (1 - heroFocus) * Math.sin(s * Math.PI * 2.0) * -2.6;
    const targetY = isMobileViewport
      ? heroFocus * 1.9 + Math.cos(s * Math.PI * 2) * 0.2
      : Math.cos(s * Math.PI * 2) * 0.35 + (this.reducedMotion ? 0 : Math.sin(t * 1.0) * 0.12);
    const targetZ = isMobileViewport ? -2.4 - s * 1.5 : -s * 2.2 - Math.sin(s * Math.PI) * 1.8;
    const targetScale = isMobileViewport ? 0.44 : 0.78 - Math.sin(s * Math.PI) * 0.14;

    this.sculptureGroup.position.x += (targetX - this.sculptureGroup.position.x) * ease;
    this.sculptureGroup.position.y += (targetY - this.sculptureGroup.position.y) * ease;
    this.sculptureGroup.position.z += (targetZ - this.sculptureGroup.position.z) * ease;
    this.sculptureGroup.scale.setScalar(
      this.sculptureGroup.scale.x + (targetScale - this.sculptureGroup.scale.x) * ease,
    );

    // Subtle harmonic wave across each letter of R A M E Z
    if (!this.reducedMotion) {
      this.letterWrappers.forEach((lw, idx) => {
        lw.position.y = Math.sin(t * 1.45 + idx * 0.65) * 0.07;
        lw.rotation.y = Math.sin(t * 0.7 + idx * 0.5) * 0.08;
      });
    }

    // Gentle facing angle toward user + pointer parallax + scroll banking
    const baseTurnY = this.lang === 'ar' ? 0.22 : -0.22;
    this.wordmarkGroup.rotation.y =
      baseTurnY * heroFocus + this.mouseCurrent.x * 0.32 + Math.sin(s * Math.PI * 2) * 0.25;
    this.wordmarkGroup.rotation.x = -this.mouseCurrent.y * 0.22;

    this.portalFrameGroup.rotation.y = this.wordmarkGroup.rotation.y * 0.85;
    this.portalFrameGroup.rotation.x = this.wordmarkGroup.rotation.x * 0.85;

    this.latticeMesh.rotation.y = t * 0.12 + s * Math.PI;
    this.latticeMesh.rotation.x = t * 0.07;

    this.arcsGroup.rotation.y = t * 0.16 + this.mouseCurrent.x * 0.25;
    this.arcsGroup.rotation.x = -this.mouseCurrent.y * 0.2 + Math.sin(t * 0.25) * 0.14;
    this.arcsGroup.children.forEach((arcHolder, idx) => {
      arcHolder.rotation.z += dt * (0.2 + idx * 0.09) * (idx % 2 === 0 ? 1 : -1);
    });

    this.shardsGroup.rotation.y = -t * 0.22;
    this.shardsGroup.children.forEach((shard, idx) => {
      shard.rotation.x += dt * (0.6 + idx * 0.15);
      shard.rotation.y += dt * (0.8 + idx * 0.1);
    });

    const camTargetX = this.mouseCurrent.x * 0.6;
    const camTargetY = this.mouseCurrent.y * 0.42 - s * 0.85;
    const camTargetZ = 12.0 - Math.sin(s * Math.PI) * 1.1;
    this.camera.position.x += (camTargetX - this.camera.position.x) * ease;
    this.camera.position.y += (camTargetY - this.camera.position.y) * ease;
    this.camera.position.z += (camTargetZ - this.camera.position.z) * ease;
    this.camera.lookAt(0, -s * 0.4, -1.2);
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
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.LineLoop) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    this.envRT?.dispose();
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
