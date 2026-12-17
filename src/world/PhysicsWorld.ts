import * as CANNON from 'cannon-es';
import * as THREE from 'three';

export interface SyncedBody {
  mesh: THREE.Object3D;
  body: CANNON.Body;
  tag?: 'letter' | 'pin' | 'ball' | 'crate' | 'totem';
  countedDown?: boolean;
}

export class PhysicsWorld {
  public readonly world: CANNON.World;
  public readonly groundMaterial: CANNON.Material;
  public readonly chassisMaterial: CANNON.Material;
  public readonly wheelMaterial: CANNON.Material;
  public readonly propMaterial: CANNON.Material;
  public readonly syncedBodies: SyncedBody[] = [];

  constructor() {
    this.world = new CANNON.World();
    this.world.gravity.set(0, -18, 0);
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.allowSleep = true;
    this.world.defaultContactMaterial.friction = 0.25;
    this.world.defaultContactMaterial.restitution = 0.15;

    this.groundMaterial = new CANNON.Material('ground');
    this.chassisMaterial = new CANNON.Material('chassis');
    this.wheelMaterial = new CANNON.Material('wheel');
    this.propMaterial = new CANNON.Material('prop');

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.wheelMaterial, this.groundMaterial, {
        friction: 0.35,
        restitution: 0.0,
        contactEquationStiffness: 1e7,
        contactEquationRelaxation: 3,
      }),
    );

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.chassisMaterial, this.groundMaterial, {
        friction: 0.05,
        restitution: 0.05,
      }),
    );

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.propMaterial, this.groundMaterial, {
        friction: 0.45,
        restitution: 0.22,
      }),
    );

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.propMaterial, this.chassisMaterial, {
        friction: 0.2,
        restitution: 0.42,
      }),
    );

    // Island top solid collider box (X: -68..68, Z: -82..54 => 136x136 centered at (0, -1, -14))
    const islandBody = new CANNON.Body({
      mass: 0,
      material: this.groundMaterial,
      shape: new CANNON.Box(new CANNON.Vec3(68, 1, 68)),
    });
    islandBody.position.set(0, -1, -14);
    this.world.addBody(islandBody);
  }

  public addSyncedBody(entry: SyncedBody): void {
    this.world.addBody(entry.body);
    this.syncedBodies.push(entry);
  }

  public step(dt: number): void {
    const fixedDt = 1 / 60;
    this.world.step(fixedDt, Math.min(dt, 0.05), 3);

    for (const item of this.syncedBodies) {
      item.mesh.position.set(
        item.body.position.x,
        item.body.position.y,
        item.body.position.z,
      );
      item.mesh.quaternion.set(
        item.body.quaternion.x,
        item.body.quaternion.y,
        item.body.quaternion.z,
        item.body.quaternion.w,
      );
    }
  }
}
