import * as THREE from 'three';
import { PhysicsWorld } from './PhysicsWorld';
import { Vehicle, type VehicleInput } from './Vehicle';
import { createEnvironment } from './Environment';
import { InteractiveZones, type ActiveZoneInfo } from './InteractiveZones';
import type { SoundEngine } from '../audio/SoundEngine';

export type CameraMode = 'chase' | 'isometric';

export interface WorldCallbacks {
  onSpeedChange?: (kmh: number) => void;
  onCarPoseChange?: (x: number, z: number, yaw: number) => void;
  onActiveZoneChange?: (zone: ActiveZoneInfo | null) => void;
  onTriggerZoneOpen?: (zone: ActiveZoneInfo) => void;
  onClickAction?: (data: { action: string; projectId?: string; url?: string }) => void;
  onPinScore?: (knocked: number, total: number) => void;
  onGoalScore?: () => void;
}

export class WorldEngine {
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly physics: PhysicsWorld;
  private readonly vehicle: Vehicle;
  private readonly env: { update: (time: number) => void };
  private readonly zones: InteractiveZones;
  private readonly sound: SoundEngine;
  private readonly callbacks: WorldCallbacks;

  private readonly keys = new Set<string>();
  private touchInput: VehicleInput = { forward: 0, steer: 0, brake: false, boost: false };
  private cameraMode: CameraMode = 'isometric';
  private paused = false;
  private rafId = 0;
  private clock = new THREE.Clock();

  private cameraCurrentPos = new THREE.Vector3(16, 14, 24);
  private cameraCurrentLook = new THREE.Vector3(0, 1, 6);
  private currentZone: ActiveZoneInfo | null = null;
  private parkedZoneTime = 0;
  private lastAutoOpenedZoneId: string | null = null;
  private pointerDownPos = new THREE.Vector2();
  private raycaster = new THREE.Raycaster();

  constructor(container: HTMLElement, sound: SoundEngine, callbacks: WorldCallbacks) {
    this.sound = sound;
    this.callbacks = callbacks;

    // 1. Scene & Twilight Atmosphere
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#090f24');
    this.scene.fog = new THREE.FogExp2('#090f24', 0.0085);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      260,
    );
    this.camera.position.copy(this.cameraCurrentPos);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    // 4. Twilight Lighting (Warm Coral-Gold Key + Cool Indigo Hemisphere)
    const hemi = new THREE.HemisphereLight('#7dd3fc', '#1e1b4b', 0.95);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight('#ffbe88', 2.25);
    sun.position.set(42, 58, 36);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 180;
    const d = 75;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    // Rim fill light from North-West
    const rimLight = new THREE.DirectionalLight('#818cf8', 0.65);
    rimLight.position.set(-45, 28, -50);
    this.scene.add(rimLight);

    // 5. Subsystems
    this.physics = new PhysicsWorld();
    this.env = createEnvironment(this.scene);
    this.vehicle = new Vehicle(this.scene, this.physics, this.sound);
    this.zones = new InteractiveZones(this.scene, this.physics, this.sound, {
      onPinScore: callbacks.onPinScore,
      onGoalScore: callbacks.onGoalScore,
    });

    // 6. Event Listeners
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);

    // Start loop
    this.clock.start();
    this.animate();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.keys.clear();
      this.touchInput = { forward: 0, steer: 0, brake: false, boost: false };
    }
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
  }

  public setTouchInput(input: Partial<VehicleInput>): void {
    this.touchInput = { ...this.touchInput, ...input };
  }

  public teleportTo(x: number, z: number, yaw = 0): void {
    this.sound.init();
    this.vehicle.teleport(x, z, yaw);
    this.lastAutoOpenedZoneId = null;
    this.parkedZoneTime = 0;
  }

  public resetCar(): void {
    this.sound.init();
    this.vehicle.teleport(0, 8, 0);
    this.lastAutoOpenedZoneId = null;
  }

  public flipCar(): void {
    this.vehicle.flipUpright();
  }

  public resetPlaygroundProps(): void {
    this.zones.resetProps();
  }

  private getCombinedInput(): VehicleInput {
    if (this.paused) {
      return { forward: 0, steer: 0, brake: true, boost: false };
    }

    let forward = this.touchInput.forward;
    let steer = this.touchInput.steer;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) steer += 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) steer -= 1;

    const brake = this.touchInput.brake || this.keys.has('Space');
    const boost = this.touchInput.boost || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    return {
      forward: Math.max(-1, Math.min(1, forward)),
      steer: Math.max(-1, Math.min(1, steer)),
      brake,
      boost,
    };
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    const input = this.getCombinedInput();
    if (!this.paused) {
      this.vehicle.update(dt, input);
      this.physics.step(dt);
    } else {
      this.sound.updateEngine(0, false);
    }

    this.env.update(elapsed);

    const carPos = this.vehicle.chassisMesh.position;
    const speedKmh = this.vehicle.getSpeedKmh();
    this.callbacks.onSpeedChange?.(speedKmh);

    const euler = new THREE.Euler().setFromQuaternion(this.vehicle.chassisMesh.quaternion, 'YXZ');
    this.callbacks.onCarPoseChange?.(carPos.x, carPos.z, euler.y);

    // Update interactive zones & trigger detection
    const zone = this.zones.update(elapsed, dt, carPos, () => {
      this.vehicle.triggerExternalBoost(1.25);
    });

    if (zone?.id !== this.currentZone?.id) {
      this.currentZone = zone;
      this.parkedZoneTime = 0;
      if (!zone) {
        this.lastAutoOpenedZoneId = null;
      } else {
        this.sound.playZoneChime();
      }
      this.callbacks.onActiveZoneChange?.(zone);
    }

    // Auto-open zone when parked peacefully inside a pad for 0.65s
    if (zone && !this.paused && speedKmh < 4) {
      this.parkedZoneTime += dt;
      if (this.parkedZoneTime > 0.65 && this.lastAutoOpenedZoneId !== zone.id) {
        this.lastAutoOpenedZoneId = zone.id;
        this.callbacks.onTriggerZoneOpen?.(zone);
      }
    } else {
      this.parkedZoneTime = 0;
    }

    this.updateCamera(dt, carPos, speedKmh);
    this.renderer.render(this.scene, this.camera);
  };

  private updateCamera(dt: number, carPos: THREE.Vector3, speedKmh: number): void {
    const speedZoom = Math.min(6, speedKmh * 0.08);
    let desiredPos: THREE.Vector3;
    let desiredLook: THREE.Vector3;

    if (this.cameraMode === 'isometric') {
      // Classic Bruno-style elevated diagonal diorama view
      desiredPos = new THREE.Vector3(
        carPos.x + 15 + speedZoom * 0.5,
        carPos.y + 15.5 + speedZoom * 0.4,
        carPos.z + 18 + speedZoom * 0.6,
      );
      desiredLook = new THREE.Vector3(carPos.x, carPos.y + 0.8, carPos.z - 1.5);
    } else {
      // Dynamic behind-the-car chase camera
      const backOffset = new THREE.Vector3(0, 5.8 + speedZoom * 0.18, 12.5 + speedZoom * 0.35);
      backOffset.applyQuaternion(this.vehicle.chassisMesh.quaternion);
      desiredPos = carPos.clone().add(backOffset);
      desiredPos.y = Math.max(3.8, desiredPos.y);

      const lookAhead = new THREE.Vector3(0, 1.4, -4);
      lookAhead.applyQuaternion(this.vehicle.chassisMesh.quaternion);
      desiredLook = carPos.clone().add(lookAhead);
    }

    const lerpFactor = 1 - Math.exp(-5.5 * dt);
    this.cameraCurrentPos.lerp(desiredPos, lerpFactor);
    this.cameraCurrentLook.lerp(desiredLook, lerpFactor);

    this.camera.position.copy(this.cameraCurrentPos);
    this.camera.lookAt(this.cameraCurrentLook);
  }

  private handleResize = (): void => {
    const parent = this.renderer.domElement.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = Math.max(1, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.paused) return;
    this.sound.init();

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    this.keys.add(e.code);

    if (e.code === 'KeyR') {
      this.flipCar();
    } else if (e.code === 'Enter' || e.code === 'KeyE') {
      if (this.currentZone) {
        this.lastAutoOpenedZoneId = this.currentZone.id;
        this.callbacks.onTriggerZoneOpen?.(this.currentZone);
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.sound.init();
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (this.paused) return;
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 8) return; // Was a drag, not a click

    const rect = this.renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );

    this.raycaster.setFromCamera(mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.zones.clickables, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData as { action?: string; projectId?: string; url?: string };
      if (data.action) {
        this.sound.playZoneChime();
        this.callbacks.onClickAction?.({
          action: data.action,
          projectId: data.projectId,
          url: data.url,
        });
      }
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.paused) {
      this.renderer.domElement.style.cursor = 'default';
      return;
    }
    const rect = this.renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.zones.clickables, false);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
