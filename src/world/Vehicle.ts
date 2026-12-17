import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import type { PhysicsWorld } from './PhysicsWorld';
import type { SoundEngine } from '../audio/SoundEngine';

export interface VehicleInput {
  forward: number; // -1..1
  steer: number;   // -1..1 (+1 = left, -1 = right)
  brake: boolean;
  boost: boolean;
}

interface TrailParticle {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  vel: THREE.Vector3;
}

export class Vehicle {
  public readonly chassisBody: CANNON.Body;
  public readonly raycastVehicle: CANNON.RaycastVehicle;
  public readonly chassisMesh: THREE.Group;
  public readonly wheelMeshes: THREE.Group[] = [];

  private readonly brakeLightMat: THREE.MeshStandardMaterial;
  private readonly boostFlameLeft: THREE.Mesh;
  private readonly boostFlameRight: THREE.Mesh;
  private readonly trailParticles: TrailParticle[] = [];
  private readonly trailGeo = new THREE.SphereGeometry(0.18, 6, 6);
  private trailSpawnAccum = 0;

  private currentSteer = 0;
  private currentSpeedKmh = 0;
  private externalBoostTimer = 0;
  private sound: SoundEngine;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene, physics: PhysicsWorld, sound: SoundEngine) {
    this.scene = scene;
    this.sound = sound;

    // 1. Physics chassis (front is local -Z)
    const chassisShape = new CANNON.Box(new CANNON.Vec3(0.95, 0.38, 1.95));
    this.chassisBody = new CANNON.Body({
      mass: 240,
      material: physics.chassisMaterial,
      linearDamping: 0.08,
      angularDamping: 0.35,
      allowSleep: false,
    });
    this.chassisBody.addShape(chassisShape, new CANNON.Vec3(0, 0.25, 0));
    this.chassisBody.position.set(0, 1.4, 8);

    this.chassisBody.addEventListener('collide', (e: { contact: CANNON.ContactEquation }) => {
      const impact = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (impact > 3.2) {
        this.sound.playCollision(Math.min(1, impact / 18));
      }
    });

    this.raycastVehicle = new CANNON.RaycastVehicle({
      chassisBody: this.chassisBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2,
    });

    const wheelOptions = {
      radius: 0.44,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: 34,
      suspensionRestLength: 0.36,
      frictionSlip: 2.8,
      dampingRelaxation: 2.6,
      dampingCompression: 4.5,
      maxSuspensionForce: 100000,
      rollInfluence: 0.08,
      axleLocal: new CANNON.Vec3(-1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3(),
      maxSuspensionTravel: 0.28,
      customSlidingRotationalSpeed: -30,
      useCustomSlidingRotationalSpeed: true,
    };

    // Front wheels at -Z, Rear wheels at +Z
    const wheelPositions: [number, number, number][] = [
      [-0.95, 0.12, -1.25], // 0: Front Left
      [0.95, 0.12, -1.25],  // 1: Front Right
      [-0.98, 0.12, 1.25],  // 2: Rear Left
      [0.98, 0.12, 1.25],   // 3: Rear Right
    ];

    wheelPositions.forEach(([wx, wy, wz]) => {
      this.raycastVehicle.addWheel({
        ...wheelOptions,
        chassisConnectionPointLocal: new CANNON.Vec3(wx, wy, wz),
      });
    });

    this.raycastVehicle.addToWorld(physics.world);

    // 2. Build sleek 3D Cyber-Rally Car mesh (front faces -Z)
    this.chassisMesh = new THREE.Group();
    const bodyPaint = new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      roughness: 0.22,
      metalness: 0.45,
    });
    const darkTrim = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      roughness: 0.45,
      metalness: 0.6,
    });
    const cabinGlass = new THREE.MeshStandardMaterial({
      color: '#0ea5e9',
      emissive: '#0284c7',
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.85,
    });
    const cyanNeon = new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#22d3ee',
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#7dd3fc',
      emissiveIntensity: 2.2,
    });
    this.brakeLightMat = new THREE.MeshStandardMaterial({
      color: '#fb7185',
      emissive: '#f43f5e',
      emissiveIntensity: 1.1,
    });

    // Main lower hull
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.5, 3.85), bodyPaint);
    lowerBody.position.set(0, 0.24, 0);
    lowerBody.castShadow = true;
    lowerBody.receiveShadow = true;
    this.chassisMesh.add(lowerBody);

    // Front sloped hood nose (-Z)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.26, 1.35), bodyPaint);
    hood.position.set(0, 0.45, -1.12);
    hood.rotation.x = 0.1;
    hood.castShadow = true;
    this.chassisMesh.add(hood);

    // Front splitter
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.1, 0.42), darkTrim);
    splitter.position.set(0, 0.02, -1.86);
    this.chassisMesh.add(splitter);

    // Side neon skirts
    const skirtGeo = new THREE.BoxGeometry(0.08, 0.08, 2.75);
    const leftSkirt = new THREE.Mesh(skirtGeo, cyanNeon);
    leftSkirt.position.set(-0.95, 0.04, 0);
    const rightSkirt = new THREE.Mesh(skirtGeo, cyanNeon);
    rightSkirt.position.set(0.95, 0.04, 0);
    this.chassisMesh.add(leftSkirt, rightSkirt);

    // Cabin / cockpit
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.54, 1.78), cabinGlass);
    cabin.position.set(0, 0.72, 0.18);
    cabin.castShadow = true;
    this.chassisMesh.add(cabin);

    // Roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 1.35), darkTrim);
    roof.position.set(0, 1.0, 0.22);
    roof.castShadow = true;
    this.chassisMesh.add(roof);

    // Roof cyan visor bar
    const roofBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.16), cyanNeon);
    roofBar.position.set(0, 1.07, -0.35);
    this.chassisMesh.add(roofBar);

    // Rear racing wing
    const wingSupportGeo = new THREE.BoxGeometry(0.1, 0.34, 0.26);
    const wingL = new THREE.Mesh(wingSupportGeo, darkTrim);
    wingL.position.set(-0.62, 0.64, 1.72);
    const wingR = new THREE.Mesh(wingSupportGeo, darkTrim);
    wingR.position.set(0.62, 0.64, 1.72);
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.08, 0.42), darkTrim);
    wingBlade.position.set(0, 0.84, 1.78);
    wingBlade.rotation.x = -0.14;
    wingBlade.castShadow = true;
    const wingTipL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.44), cyanNeon);
    wingTipL.position.set(-0.93, 0.84, 1.78);
    const wingTipR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.44), cyanNeon);
    wingTipR.position.set(0.93, 0.84, 1.78);
    this.chassisMesh.add(wingL, wingR, wingBlade, wingTipL, wingTipR);

    // Headlights (-Z)
    const hlGeo = new THREE.BoxGeometry(0.42, 0.12, 0.1);
    const hlL = new THREE.Mesh(hlGeo, headlightMat);
    hlL.position.set(-0.62, 0.34, -1.94);
    const hlR = new THREE.Mesh(hlGeo, headlightMat);
    hlR.position.set(0.62, 0.34, -1.94);
    this.chassisMesh.add(hlL, hlR);

    // Subtle headlight glow pool on the ground ahead
    const headSpot = new THREE.SpotLight('#7dd3fc', 8, 22, Math.PI / 4, 0.6, 1.4);
    headSpot.position.set(0, 0.6, -1.8);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, -0.4, -11);
    this.chassisMesh.add(spotTarget);
    headSpot.target = spotTarget;
    this.chassisMesh.add(headSpot);

    // Brake light strip (+Z)
    const brakeBar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.11, 0.1), this.brakeLightMat);
    brakeBar.position.set(0, 0.36, 1.94);
    this.chassisMesh.add(brakeBar);

    // Exhaust boost flames
    const flameGeo = new THREE.ConeGeometry(0.14, 0.7, 8);
    flameGeo.rotateX(Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      transparent: true,
      opacity: 0.9,
    });
    this.boostFlameLeft = new THREE.Mesh(flameGeo, flameMat);
    this.boostFlameLeft.position.set(-0.42, 0.16, 2.26);
    this.boostFlameLeft.visible = false;
    this.boostFlameRight = new THREE.Mesh(flameGeo, flameMat);
    this.boostFlameRight.position.set(0.42, 0.16, 2.26);
    this.boostFlameRight.visible = false;
    this.chassisMesh.add(this.boostFlameLeft, this.boostFlameRight);

    scene.add(this.chassisMesh);

    // 3. Build 4 detailed wheels
    const tireGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.34, 20);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.36, 12);
    rimGeo.rotateZ(Math.PI / 2);
    const hubRingGeo = new THREE.TorusGeometry(0.24, 0.03, 8, 18);
    hubRingGeo.rotateY(Math.PI / 2);

    const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.75, metalness: 0.15 });
    const rimMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.25, metalness: 0.85 });

    for (let i = 0; i < 4; i++) {
      const wheelGroup = new THREE.Group();
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      const hub = new THREE.Mesh(hubRingGeo, cyanNeon);
      hub.position.x = i % 2 === 0 ? -0.18 : 0.18;
      wheelGroup.add(tire, rim, hub);
      scene.add(wheelGroup);
      this.wheelMeshes.push(wheelGroup);
    }
  }

  public triggerExternalBoost(duration = 1.1): void {
    this.externalBoostTimer = Math.max(this.externalBoostTimer, duration);
    this.sound.playBoost();
  }

  public getSpeedKmh(): number {
    return this.currentSpeedKmh;
  }

  public update(dt: number, input: VehicleInput): void {
    const speedMs = this.chassisBody.velocity.length();
    this.currentSpeedKmh = Math.round(speedMs * 3.6);

    if (this.externalBoostTimer > 0) {
      this.externalBoostTimer = Math.max(0, this.externalBoostTimer - dt);
    }

    const isBoosting = (input.boost && Math.abs(input.forward) > 0.1) || this.externalBoostTimer > 0;

    // Smooth steering
    const maxSteer = 0.52;
    const targetSteer = input.steer * maxSteer;
    this.currentSteer += (targetSteer - this.currentSteer) * Math.min(1, dt * 11);
    this.raycastVehicle.setSteeringValue(this.currentSteer, 0);
    this.raycastVehicle.setSteeringValue(this.currentSteer, 1);

    // Engine force & top speed cap
    const maxSpeedMs = isBoosting ? 36 : 25;
    const baseForce = isBoosting ? 1850 : 1200;
    let engineForce = 0;

    if (Math.abs(input.forward) > 0.05) {
      if (speedMs < maxSpeedMs || input.forward < 0) {
        engineForce = input.forward * baseForce;
      }
    }

    // Apply external boost impulse forward if on pad
    if (this.externalBoostTimer > 0) {
      const forwardDir = new CANNON.Vec3(0, 0, -1);
      const worldForward = this.chassisBody.quaternion.vmult(forwardDir);
      this.chassisBody.applyForce(worldForward.scale(4200), this.chassisBody.position);
    }

    // AWD drive (more fun & climbable on ramps)
    this.raycastVehicle.applyEngineForce(engineForce * 0.45, 0);
    this.raycastVehicle.applyEngineForce(engineForce * 0.45, 1);
    this.raycastVehicle.applyEngineForce(engineForce, 2);
    this.raycastVehicle.applyEngineForce(engineForce, 3);

    // Braking
    const brakeForce = input.brake ? 46 : Math.abs(input.forward) < 0.05 ? 4 : 0;
    for (let i = 0; i < 4; i++) {
      this.raycastVehicle.setBrake(brakeForce, i);
    }

    // Visual brake lights & boost flame
    this.brakeLightMat.emissiveIntensity = input.brake || input.forward < -0.1 ? 3.2 : 1.0;
    this.boostFlameLeft.visible = isBoosting;
    this.boostFlameRight.visible = isBoosting;
    if (isBoosting) {
      const flicker = 0.8 + Math.random() * 0.55;
      this.boostFlameLeft.scale.set(1, 1, flicker);
      this.boostFlameRight.scale.set(1, 1, flicker);
    }

    // Sync chassis mesh
    this.chassisMesh.position.set(
      this.chassisBody.position.x,
      this.chassisBody.position.y,
      this.chassisBody.position.z,
    );
    this.chassisMesh.quaternion.set(
      this.chassisBody.quaternion.x,
      this.chassisBody.quaternion.y,
      this.chassisBody.quaternion.z,
      this.chassisBody.quaternion.w,
    );

    // Sync wheel meshes
    for (let i = 0; i < this.raycastVehicle.wheelInfos.length; i++) {
      this.raycastVehicle.updateWheelTransform(i);
      const t = this.raycastVehicle.wheelInfos[i].worldTransform;
      const wMesh = this.wheelMeshes[i];
      wMesh.position.set(t.position.x, t.position.y, t.position.z);
      wMesh.quaternion.set(t.quaternion.x, t.quaternion.y, t.quaternion.z, t.quaternion.w);
    }

    // Auto-rescue if fallen off island edge
    if (this.chassisBody.position.y < -6) {
      this.teleport(0, 8, 0);
    }

    // Update sound engine
    this.sound.updateEngine(this.currentSpeedKmh, isBoosting);

    // Spawn dust/neon exhaust particles when moving fast or boosting
    this.updateTrailParticles(dt, speedMs, isBoosting);
  }

  private updateTrailParticles(dt: number, speedMs: number, isBoosting: boolean): void {
    if (speedMs > 5) {
      this.trailSpawnAccum += dt * (isBoosting ? 42 : 18);
      while (this.trailSpawnAccum >= 1) {
        this.trailSpawnAccum -= 1;
        this.spawnParticle(isBoosting);
      }
    }

    for (let i = this.trailParticles.length - 1; i >= 0; i--) {
      const p = this.trailParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.trailParticles.splice(i, 1);
      } else {
        p.mesh.position.addScaledVector(p.vel, dt);
        const ratio = p.life / p.maxLife;
        p.mesh.scale.setScalar(0.5 + (1 - ratio) * 1.4);
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = ratio * 0.55;
      }
    }
  }

  private spawnParticle(isBoosting: boolean): void {
    if (this.trailParticles.length > 45) return;
    const mat = new THREE.MeshBasicMaterial({
      color: isBoosting ? '#22d3ee' : '#64748b',
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.trailGeo, mat);
    const side = Math.random() > 0.5 ? 0.72 : -0.72;
    const localPos = new THREE.Vector3(side, 0.12, 1.85);
    localPos.applyQuaternion(this.chassisMesh.quaternion);
    localPos.add(this.chassisMesh.position);
    mesh.position.copy(localPos);

    this.scene.add(mesh);
    this.trailParticles.push({
      mesh,
      life: isBoosting ? 0.36 : 0.45,
      maxLife: isBoosting ? 0.36 : 0.45,
      vel: new THREE.Vector3((Math.random() - 0.5) * 1.2, 0.6 + Math.random() * 0.6, (Math.random() - 0.5) * 1.2),
    });
  }

  public teleport(x: number, z: number, yaw = 0): void {
    this.chassisBody.velocity.set(0, 0, 0);
    this.chassisBody.angularVelocity.set(0, 0, 0);
    this.chassisBody.position.set(x, 1.35, z);
    this.chassisBody.quaternion.setFromEuler(0, yaw, 0);
    this.externalBoostTimer = 0;
  }

  public flipUpright(): void {
    const euler = new THREE.Euler().setFromQuaternion(this.chassisMesh.quaternion, 'YXZ');
    this.chassisBody.velocity.set(0, 2.5, 0);
    this.chassisBody.angularVelocity.set(0, 0, 0);
    this.chassisBody.position.y = Math.max(1.5, this.chassisBody.position.y + 1.1);
    this.chassisBody.quaternion.setFromEuler(0, euler.y, 0);
  }
}
