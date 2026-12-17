import * as THREE from 'three';

/**
 * Scroll-driven 3D WebGL Engine for ramez.pro
 * Features:
 * 1. Custom GLSL Liquid Iridescent Core that morphs with scroll & ripples on mouse hover
 * 2. 4,200 interactive GPU particles that swirl, react to cursor, and streak during fast scroll
 * 3. Choreographed gyroscope rings & floating geometric beacons along the scroll path
 * 4. Smooth accent color interpolation synced to active section / hovered project
 */
export class ScrollWorld {
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly coreUniforms: {
    uTime: { value: number };
    uScroll: { value: number };
    uVelocity: { value: number };
    uMouse: { value: THREE.Vector2 };
    uColorA: { value: THREE.Color };
    uColorB: { value: THREE.Color };
  };
  private readonly particleUniforms: {
    uTime: { value: number };
    uScroll: { value: number };
    uVelocity: { value: number };
    uMouse: { value: THREE.Vector2 };
    uColor: { value: THREE.Color };
    uPixelRatio: { value: number };
  };

  private readonly coreGroup = new THREE.Group();
  private readonly coreMesh: THREE.Mesh;
  private readonly innerWireMesh: THREE.Mesh;
  private readonly ringsGroup = new THREE.Group();
  private readonly beaconsGroup = new THREE.Group();
  private readonly beacons: { mesh: THREE.Mesh; basePos: THREE.Vector3; speed: number }[] = [];

  private targetColorA = new THREE.Color('#22d3ee');
  private targetColorB = new THREE.Color('#818cf8');
  private targetFogColor = new THREE.Color('#060916');
  private mouseTarget = new THREE.Vector2(0, 0);
  private mouseCurrent = new THREE.Vector2(0, 0);

  private scrollProgress = 0; // 0..1
  private smoothScroll = 0;
  private scrollVelocity = 0;
  private pulseEnergy = 0;

  private clock = new THREE.Clock();
  private rafId = 0;

  constructor(container: HTMLElement) {
    // 1. Scene & Atmospheric Depth
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#050814', 0.042);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      120,
    );
    this.camera.position.set(0, 0, 10.5);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    // 4. Custom GLSL Liquid Morphing Core
    this.coreUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color('#22d3ee') },
      uColorB: { value: new THREE.Color('#818cf8') },
    };

    const coreGeo = new THREE.IcosahedronGeometry(2.15, 64);
    const coreMat = new THREE.ShaderMaterial({
      uniforms: this.coreUniforms,
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      transparent: true,
    });
    this.coreMesh = new THREE.Mesh(coreGeo, coreMat);
    this.coreGroup.add(this.coreMesh);

    // Subtle inner structural wireframe shell
    const wireGeo = new THREE.IcosahedronGeometry(2.42, 3);
    const wireMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    this.innerWireMesh = new THREE.Mesh(wireGeo, wireMat);
    this.coreGroup.add(this.innerWireMesh);

    // Gyroscopic Orbit Rings around Core
    const ringConfigs = [
      { r: 3.1, tube: 0.014, rx: 1.1, ry: 0.3, color: '#22d3ee', op: 0.45 },
      { r: 3.65, tube: 0.012, rx: -0.65, ry: 0.85, color: '#818cf8', op: 0.35 },
      { r: 4.25, tube: 0.01, rx: 0.35, ry: -0.5, color: '#f97316', op: 0.28 },
    ];
    ringConfigs.forEach((rc) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(rc.r, rc.tube, 12, 120),
        new THREE.MeshBasicMaterial({
          color: rc.color,
          transparent: true,
          opacity: rc.op,
        }),
      );
      ring.rotation.set(rc.rx, rc.ry, 0);
      this.ringsGroup.add(ring);
    });
    this.coreGroup.add(this.ringsGroup);
    this.scene.add(this.coreGroup);

    // 5. Interactive GPU Particle Field (4,200 stars/energy motes)
    this.particleUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColor: { value: new THREE.Color('#38bdf8') },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    };

    const count = 4200;
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Distribute across a deep 3D corridor + orbital shell
      const radius = 3.2 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.85;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 34;

      randoms[i * 3] = Math.random();
      randoms[i * 3 + 1] = Math.random();
      randoms[i * 3 + 2] = 0.5 + Math.random() * 1.6;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));

    const pMat = new THREE.ShaderMaterial({
      uniforms: this.particleUniforms,
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    this.scene.add(particles);

    // 6. Floating Sculptural Polyhedra Beacons along the depth path
    const beaconGeo = new THREE.OctahedronGeometry(0.32, 0);
    const beaconCoords: [number, number, number][] = [
      [-5.8, 2.4, -3],
      [6.2, -1.8, -5],
      [-6.5, -3.2, -10],
      [5.5, 3.0, -14],
      [-4.8, 1.8, -18],
      [6.0, -2.5, -22],
    ];
    beaconCoords.forEach(([bx, by, bz], i) => {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#22d3ee' : '#818cf8',
        wireframe: true,
        transparent: true,
        opacity: 0.42,
      });
      const mesh = new THREE.Mesh(beaconGeo, mat);
      mesh.position.set(bx, by, bz);
      this.beaconsGroup.add(mesh);
      this.beacons.push({
        mesh,
        basePos: new THREE.Vector3(bx, by, bz),
        speed: 0.6 + (i % 3) * 0.35,
      });
    });
    this.scene.add(this.beaconsGroup);

    // 7. Listeners
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove);

    this.clock.start();
    this.animate();
  }

  public setScrollState(progress: number, velocity: number): void {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
    this.scrollVelocity = velocity;
  }

  public setAccentColors(primaryHex: string, secondaryHex: string): void {
    this.targetColorA.set(primaryHex);
    this.targetColorB.set(secondaryHex);
  }

  public setFogColor(hex: string): void {
    this.targetFogColor.set(hex);
  }

  public triggerPulse(): void {
    this.pulseEnergy = 1.0;
  }

  private handlePointerMove = (e: PointerEvent): void => {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    this.mouseTarget.set(nx, ny);
  };

  private handleResize = (): void => {
    const parent = this.renderer.domElement.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = Math.max(1, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    const pr = Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(pr);
    this.particleUniforms.uPixelRatio.value = pr;
  };

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // Smooth mouse & scroll interpolation
    const ease = 1 - Math.exp(-6.5 * dt);
    this.mouseCurrent.lerp(this.mouseTarget, ease);
    this.smoothScroll += (this.scrollProgress - this.smoothScroll) * (1 - Math.exp(-8 * dt));

    // Smoothly shift core & particle palette toward active section / hovered project
    this.coreUniforms.uColorA.value.lerp(this.targetColorA, 1 - Math.exp(-4 * dt));
    this.coreUniforms.uColorB.value.lerp(this.targetColorB, 1 - Math.exp(-4 * dt));
    this.particleUniforms.uColor.value.lerp(this.targetColorA, 1 - Math.exp(-4 * dt));
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.lerp(this.targetFogColor, 1 - Math.exp(-4 * dt));
    }
    (this.innerWireMesh.material as THREE.MeshBasicMaterial).color.copy(
      this.coreUniforms.uColorA.value,
    );

    // Update shader uniforms
    this.pulseEnergy = Math.max(0, this.pulseEnergy - dt * 2.2);
    const totalEnergy = this.scrollVelocity + this.pulseEnergy * 6.5;

    this.coreUniforms.uTime.value = t;
    this.coreUniforms.uScroll.value = this.smoothScroll;
    this.coreUniforms.uVelocity.value +=
      (totalEnergy - this.coreUniforms.uVelocity.value) * (1 - Math.exp(-10 * dt));
    this.coreUniforms.uMouse.value.copy(this.mouseCurrent);

    this.particleUniforms.uTime.value = t;
    this.particleUniforms.uScroll.value = this.smoothScroll;
    this.particleUniforms.uVelocity.value = this.coreUniforms.uVelocity.value;
    this.particleUniforms.uMouse.value.copy(this.mouseCurrent);

    // Choreographed Core Position along Scroll:
    // Hero (0.0): Center-right hero sculpture
    // About (0.25): Drifts left & shrinks slightly
    // Projects (0.55): Pulls deeper & centers as energetic backdrop
    // Timeline (0.78): Shifts right cleanly
    // Contact (1.0): Returns center-stage & blooms closer
    const s = this.smoothScroll;
    const isMobile = window.innerWidth < 768;
    const targetCoreX = isMobile
      ? Math.sin(s * Math.PI * 2) * 0.4
      : Math.sin(s * Math.PI * 2.4) * -2.6 + (1 - Math.min(1, s * 4)) * 2.3;
    const targetCoreY = Math.cos(s * Math.PI * 2) * 0.55;
    const targetCoreZ = -s * 1.8 + Math.sin(s * Math.PI) * -2.5;
    const targetScale = isMobile ? 0.72 : 1.0 - Math.sin(s * Math.PI) * 0.16;

    this.coreGroup.position.x += (targetCoreX - this.coreGroup.position.x) * ease;
    this.coreGroup.position.y += (targetCoreY - this.coreGroup.position.y) * ease;
    this.coreGroup.position.z += (targetCoreZ - this.coreGroup.position.z) * ease;
    this.coreGroup.scale.setScalar(
      this.coreGroup.scale.x + (targetScale - this.coreGroup.scale.x) * ease,
    );

    // Mouse-driven tilt + scroll spin
    this.coreMesh.rotation.y = t * 0.18 + this.mouseCurrent.x * 0.55 + s * Math.PI * 2.2;
    this.coreMesh.rotation.x = t * 0.11 - this.mouseCurrent.y * 0.4;

    this.innerWireMesh.rotation.y = -t * 0.12 - s * Math.PI * 1.5;
    this.innerWireMesh.rotation.z = t * 0.08;

    this.ringsGroup.rotation.y = t * 0.2 + this.mouseCurrent.x * 0.35;
    this.ringsGroup.rotation.x = Math.sin(t * 0.3) * 0.25 - this.mouseCurrent.y * 0.35;
    this.ringsGroup.children.forEach((ring, idx) => {
      ring.rotation.z += dt * (0.18 + idx * 0.09) * (idx % 2 === 0 ? 1 : -1);
    });

    // Camera gentle parallax & scroll depth sweep
    const camTargetX = this.mouseCurrent.x * 0.85;
    const camTargetY = this.mouseCurrent.y * 0.65 - s * 1.2;
    const camTargetZ = 10.5 - Math.sin(s * Math.PI) * 1.2;
    this.camera.position.x += (camTargetX - this.camera.position.x) * ease;
    this.camera.position.y += (camTargetY - this.camera.position.y) * ease;
    this.camera.position.z += (camTargetZ - this.camera.position.z) * ease;
    this.camera.lookAt(0, -s * 0.6, -2);

    // Floating beacons fly smoothly past camera as user scrolls
    this.beacons.forEach((b) => {
      b.mesh.rotation.x += dt * b.speed;
      b.mesh.rotation.y += dt * b.speed * 1.2;
      b.mesh.position.y = b.basePos.y + Math.sin(t * b.speed + b.basePos.x) * 0.45;
      // Parallax Z shift with scroll
      const zTravel = b.basePos.z + s * 22;
      b.mesh.position.z = ((zTravel + 24) % 30) - 22;
    });

    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform vec2 uMouse;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisplacement;

  // Compact 3D Simplex-like trigonometric turbulence for smooth 60fps organic morphing
  float organicNoise(vec3 p) {
    float n = sin(p.x * 1.7 + uTime * 0.9) * cos(p.y * 1.9 - uTime * 0.7) * sin(p.z * 1.6 + uTime * 0.8);
    n += 0.5 * sin(p.x * 3.4 - uTime * 1.3 + p.z * 2.1) * cos(p.y * 3.1 + uTime * 1.1);
    n += 0.25 * cos(p.x * 6.2 + p.y * 5.8 - uTime * 1.8);
    return n;
  }

  void main() {
    vec3 pos = position;

    // Morph frequency evolves as user scrolls down the page
    float morphFreq = 1.0 + uScroll * 1.45;
    float velBoost = clamp(abs(uVelocity) * 0.04, 0.0, 0.45);

    float n = organicNoise(normal * morphFreq);
    float mouseInfluence = dot(normalize(normal.xy + 0.0001), uMouse) * 0.22;

    float disp = n * (0.28 + velBoost) + mouseInfluence * 0.35;
    pos += normal * disp;

    vDisplacement = disp;
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisplacement;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormal)), 0.0), 2.6);

    float mixFactor = smoothstep(-0.35, 0.45, vDisplacement + sin(uTime * 0.5 + vWorldPos.y) * 0.25);
    vec3 baseColor = mix(uColorB * 0.22, uColorA * 0.85, mixFactor);

    // Iridescent specular rim highlight
    vec3 rimColor = mix(uColorA, vec3(1.0), 0.35);
    vec3 finalColor = baseColor + rimColor * fresnel * 1.55;

    // Subtle energy contour lines
    float bands = sin(vDisplacement * 26.0 - uTime * 2.4) * 0.5 + 0.5;
    finalColor += uColorA * pow(bands, 8.0) * 0.22;

    float alpha = 0.78 + fresnel * 0.22;
    gl_FragColor = vec4(finalColor, alpha);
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

  void main() {
    vec3 pos = position;

    // Scroll carries stars smoothly forward in Z (infinite wrap corridor)
    float zLoop = mod(pos.z + uScroll * 28.0 + uTime * 0.45 * aRandom.z + 17.0, 34.0) - 17.0;
    pos.z = zLoop;

    // Gentle orbital float
    pos.x += sin(uTime * 0.4 * aRandom.x + pos.y) * 0.45;
    pos.y += cos(uTime * 0.35 * aRandom.y + pos.x) * 0.45;

    // Subtle mouse magnetic swirl
    vec2 mouseWorld = uMouse * 7.5;
    float dMouse = length(pos.xy - mouseWorld);
    float pull = smoothstep(5.5, 0.0, dMouse);
    pos.xy += normalize(pos.xy - mouseWorld + 0.001) * pull * 1.15;

    // Warp stretch on fast scroll
    pos.z += clamp(uVelocity * 0.12, -1.8, 1.8) * aRandom.z;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = (16.0 + aRandom.z * 26.0 + abs(uVelocity) * 0.6) * uPixelRatio;
    gl_PointSize = size / max(1.0, -mvPosition.z);

    vTwinkle = 0.45 + 0.55 * sin(uTime * (1.5 + aRandom.x * 3.0) + aRandom.y * 6.28);
    vAlpha = smoothstep(22.0, 4.0, -mvPosition.z);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  varying float vTwinkle;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.2);
    vec3 col = mix(uColor, vec3(1.0), glow * 0.5);
    gl_FragColor = vec4(col, glow * vAlpha * vTwinkle * 0.85);
  }
`;
