import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from '../data/studioStore';
import {
  isLowPowerDevice,
  isMobileOrTouch,
  isWebGLAvailable,
  prefersReducedMotion,
} from '../utils/performance';

interface AIChipSceneProps {
  theme: ThemeMode;
}

export default function AIChipScene({ theme }: AIChipSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  // On mobile/low-power devices, use the crisp zero-lag 3D-styled CSS/SVG AI Chip
  // instead of opening a second WebGL context alongside HeroWorld.
  const [useLightweightFallback, setUseLightweightFallback] = useState(
    () => isMobileOrTouch() || isLowPowerDevice() || !isWebGLAvailable(),
  );

  useEffect(() => {
    if (useLightweightFallback) return;

    const host = hostRef.current;
    if (!host) return;

    const reducedMotion = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseLightweightFallback(true);
      return;
    }

    const w = host.clientWidth || 380;
    const h = host.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 40);
    camera.position.set(0, 1.8, 5.2);
    camera.lookAt(0, 0, 0);

    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight('#c7d2fe', theme === 'dark' ? 0.95 : 1.5);
    scene.add(ambient);

    const blueLight = new THREE.PointLight('#3b82f6', 18, 18);
    blueLight.position.set(-3, 3, 3);
    scene.add(blueLight);

    const violetLight = new THREE.PointLight('#a855f7', 16, 18);
    violetLight.position.set(3, -2, 3);
    scene.add(violetLight);

    const cyanLight = new THREE.PointLight('#22d3ee', 12, 16);
    cyanLight.position.set(0, 3, -2);
    scene.add(cyanLight);

    const chipGroup = new THREE.Group();

    const substrate = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.18, 2.5),
      new THREE.MeshPhysicalMaterial({
        color: theme === 'dark' ? '#0b1530' : '#dbeafe',
        metalness: 0.72,
        roughness: 0.25,
        clearcoat: 0.8,
      }),
    );
    chipGroup.add(substrate);

    // Translucent glass die cover (single fast pass, no extra transmission FBO pass)
    const glassDie = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.24, 1.55),
      new THREE.MeshPhysicalMaterial({
        color: '#93c5fd',
        metalness: 0.15,
        roughness: 0.08,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        clearcoat: 1,
      }),
    );
    glassDie.position.y = 0.14;
    chipGroup.add(glassDie);

    const coreMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 1),
      new THREE.MeshBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.92,
      }),
    );
    coreMesh.position.y = 0.34;
    chipGroup.add(coreMesh);

    const coreWire = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.58, 0),
      new THREE.MeshBasicMaterial({
        color: '#8b5cf6',
        wireframe: true,
        transparent: true,
        opacity: 0.65,
      }),
    );
    coreWire.position.y = 0.34;
    chipGroup.add(coreWire);

    const pinGeo = new THREE.BoxGeometry(0.08, 0.07, 0.34);
    const pinMatCyan = new THREE.MeshBasicMaterial({ color: '#22d3ee' });
    const pinMatViolet = new THREE.MeshBasicMaterial({ color: '#a855f7' });

    for (let i = -3; i <= 3; i++) {
      const offset = i * 0.28;
      const mat = i % 2 === 0 ? pinMatCyan : pinMatViolet;

      const pinN = new THREE.Mesh(pinGeo, mat);
      pinN.position.set(offset, 0, -1.36);
      chipGroup.add(pinN);

      const pinS = new THREE.Mesh(pinGeo, mat);
      pinS.position.set(offset, 0, 1.36);
      chipGroup.add(pinS);

      const pinE = new THREE.Mesh(pinGeo, mat);
      pinE.rotation.y = Math.PI / 2;
      pinE.position.set(1.36, 0, offset);
      chipGroup.add(pinE);

      const pinW = new THREE.Mesh(pinGeo, mat);
      pinW.rotation.y = Math.PI / 2;
      pinW.position.set(-1.36, 0, offset);
      chipGroup.add(pinW);
    }

    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.02, 10, 72),
      new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.55,
      }),
    );
    haloRing.rotation.x = Math.PI / 2;
    chipGroup.add(haloRing);

    const haloRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.98, 0.014, 10, 72),
      new THREE.MeshBasicMaterial({
        color: '#a855f7',
        transparent: true,
        opacity: 0.45,
      }),
    );
    haloRing2.rotation.x = Math.PI / 2.25;
    haloRing2.rotation.y = 0.35;
    chipGroup.add(haloRing2);

    scene.add(chipGroup);

    let pointerX = 0;
    let pointerY = 0;
    let isVisible = true;
    let rafId = 0;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    host.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const nw = host.clientWidth || 380;
      const nh = host.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !rafId && !reducedMotion) {
          clock.getDelta();
          tick();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(host);

    const renderFrame = () => {
      const t = clock.elapsedTime;
      chipGroup.rotation.y = (reducedMotion ? 0.45 : t * 0.32) + pointerX * 0.35;
      chipGroup.rotation.x = 0.18 + pointerY * 0.22;
      chipGroup.position.y = reducedMotion ? 0 : Math.sin(t * 1.4) * 0.12;
      coreMesh.rotation.y = -t * 0.8;
      coreMesh.rotation.x = t * 0.5;
      coreWire.rotation.y = t * 0.6;
      haloRing.rotation.z = t * 0.4;
      haloRing2.rotation.z = -t * 0.35;
      renderer.render(scene, camera);
    };

    const tick = () => {
      if (!isVisible || document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
      clock.getDelta();
      renderFrame();
    };

    clock.start();
    renderFrame();
    if (!reducedMotion) {
      tick();
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [theme, useLightweightFallback]);

  if (useLightweightFallback) {
    return (
      <div className="relative flex h-72 w-full items-center justify-center sm:h-96">
        <div className="relative flex h-44 w-44 items-center justify-center rounded-3xl border border-cyan-400/45 bg-gradient-to-br from-blue-500/20 via-violet-500/20 to-cyan-400/20 shadow-[0_0_50px_rgba(34,211,238,0.28)] animate-float-slow">
          <div className="absolute -inset-6 rounded-full border border-cyan-400/25 animate-orbit-slow" />
          <div className="absolute -inset-12 rounded-full border border-violet-400/20 animate-orbit-reverse" />
          <div className="text-center">
            <div className="font-mono-tech text-[11px] tracking-widest text-cyan-300">AI CORE</div>
            <div className="font-display text-4xl font-extrabold bg-gradient-to-r from-cyan-300 via-blue-300 to-violet-300 bg-clip-text text-transparent">
              ~85%
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-label="Interactive 3D AI Chip visualization"
      className="relative h-80 w-full cursor-grab active:cursor-grabbing sm:h-96"
    />
  );
}
