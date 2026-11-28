import * as THREE from 'three/webgpu';
import type { WorldContext } from '../types';
import { seededRandom } from './kit';

export const WARP_FLOOR_RADIUS = 43;
export const WARP_WALK_RADIUS = 39;

/** Three variants share a clear north–south promenade and east–west warp axis. */
export async function mountWarpRoom(ctx: WorldContext, accent: string, number: number): Promise<void> {
  const root = new THREE.Group();
  root.name = `Warp rotunda ${number}`;
  ctx.scene.add(root);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const own = <T extends THREE.Material>(material: T): T => { materials.add(material); return material; };
  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number]) => {
    geometries.add(geometry);
    const object = new THREE.Mesh(geometry, material);
    object.position.set(...position);
    root.add(object);
    return object;
  };
  ctx.onDispose(() => {
    root.traverse(object => { if (object instanceof THREE.InstancedMesh) object.dispose(); });
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    root.removeFromParent();
  });
  ctx.scene.background = new THREE.Color('#080f1b');
  ctx.scene.fog = new THREE.Fog('#080f1b', 65, 180);
  ctx.setTerrainHeight(() => 0);
  ctx.setCollider({
    move(_from, to, radius) {
      const length = Math.hypot(to[0], to[2]);
      const factor = Math.min(1, Math.max(0, WARP_WALK_RADIUS - radius) / Math.max(length, 1e-9));
      return [to[0] * factor, to[2] * factor];
    },
  });
  const stone = own(new THREE.MeshStandardMaterial({ color: '#a4a59b', roughness: 0.84, metalness: 0.08 }));
  const dark = own(new THREE.MeshStandardMaterial({ color: '#263239', roughness: 0.65, metalness: 0.28 }));
  const bronze = own(new THREE.MeshStandardMaterial({ color: '#b4a07d', roughness: 0.42, metalness: 0.65 }));
  const glow = own(new THREE.MeshBasicMaterial({ color: accent, toneMapped: false }));
  const softGlow = own(new THREE.MeshBasicMaterial({ color: new THREE.Color(accent).multiplyScalar(0.25) }));
  root.add(new THREE.HemisphereLight('#c4d9f0', '#18202a', 2.0));
  const moon = new THREE.DirectionalLight('#e6edff', 2.4);
  moon.position.set(-20, 35, 15);
  root.add(moon);
  const warm = new THREE.DirectionalLight(accent, 0.8);
  warm.position.set(20, 12, -15);
  root.add(warm);

  // Single flush floor, including every threshold. No central obstacle or step.
  const floor = mesh(new THREE.CylinderGeometry(WARP_FLOOR_RADIUS, WARP_FLOOR_RADIUS + 0.6, 0.9, 128), stone, [0, -0.45, 0]);
  floor.name = 'Level circular floor';
  const flatRing = (radius: number, width: number, material: THREE.Material, y = 0.012) => {
    const ring = mesh(new THREE.RingGeometry(radius - width / 2, radius + width / 2, 128), material, [0, y, 0]);
    ring.rotation.x = -Math.PI / 2;
    return ring;
  };
  for (const r of [8, 19, 30, 38.8, 42]) flatRing(r, r === 8 ? 0.22 : 0.08, bronze);
  flatRing(8.4, 0.055, glow);
  flatRing(30.3, 0.035, softGlow);
  const disc = mesh(new THREE.CircleGeometry(7.8, 96), dark, [0, 0.008, 0]);
  disc.rotation.x = -Math.PI / 2;
  // The continuous, brighter axis always means "keep walking through".
  for (const x of [-1.4, 1.4]) {
    const strip = mesh(new THREE.PlaneGeometry(0.065, 72.5), glow, [x, 0.025, 0]);
    strip.rotation.x = -Math.PI / 2;
  }
  for (const side of [-1, 1]) {
    for (let step = 0; step < 12; step++) {
      const strip = mesh(new THREE.PlaneGeometry(1.25, 0.07), softGlow, [side * (9 + step * 2.3), 0.026, 0]);
      strip.rotation.x = -Math.PI / 2;
    }
  }
  // Radial joints describe the circular room without adding floor collision.
  const seamGeo = new THREE.PlaneGeometry(0.025, 34);
  for (let i = 0; i < 32; i++) {
    const a = i * Math.PI / 16;
    const joint = mesh(seamGeo, dark, [Math.sin(a) * 25, 0.016, Math.cos(a) * 25]);
    joint.rotation.set(-Math.PI / 2, 0, -a);
  }
  await ctx.breathe();

  // Columns live outside the walking boundary and leave all four gates clear.
  const instances = (geometry: THREE.BufferGeometry, material: THREE.Material, count: number) => {
    geometries.add(geometry);
    const object = new THREE.InstancedMesh(geometry, material, count);
    root.add(object);
    return object;
  };
  const shafts = instances(new THREE.CylinderGeometry(0.55, 0.72, 11, 12), stone, 24);
  const bases = instances(new THREE.CylinderGeometry(1.1, 1.2, 0.5, 12), dark, 48);
  const collars = instances(new THREE.CylinderGeometry(0.82, 0.82, 0.16, 16), bronze, 48);
  const lamps = instances(new THREE.SphereGeometry(0.15, 12, 8), glow, 24);
  const placement = new THREE.Matrix4();
  for (let i = 0; i < 24; i++) {
    const angle = (i + 0.5) * Math.PI / 12;
    const x = Math.sin(angle) * 41;
    const z = Math.cos(angle) * 41;
    shafts.setMatrixAt(i, placement.makeTranslation(x, 5.75, z));
    bases.setMatrixAt(i * 2, placement.makeTranslation(x, 0.25, z));
    bases.setMatrixAt(i * 2 + 1, placement.makeTranslation(x, 11.5, z));
    collars.setMatrixAt(i * 2, placement.makeTranslation(x, 0.65, z));
    collars.setMatrixAt(i * 2 + 1, placement.makeTranslation(x, 10.8, z));
    lamps.setMatrixAt(i, placement.makeTranslation(x * 0.965, 3.1, z * 0.965));
    await ctx.breathe();
  }
  for (const object of [shafts, bases, collars, lamps]) object.computeBoundingSphere();
  for (const y of [11.9, 12.35]) {
    const cornice = mesh(new THREE.TorusGeometry(41, 0.42, 8, 128), stone, [0, y, 0]);
    cornice.rotation.x = Math.PI / 2;
  }
  const rim = mesh(new THREE.TorusGeometry(40.65, 0.045, 8, 128), glow, [0, 12.1, 0]);
  rim.rotation.x = Math.PI / 2;
  await ctx.breathe();

  // High, open orbital crown: a landmark, never something in the route.
  const crown = new THREE.Group();
  crown.name = 'Orbital crown';
  crown.position.y = 15;
  root.add(crown);
  for (let i = 0; i < 3; i++) {
    const geometry = new THREE.TorusGeometry(5.2 + i * 1.1, 0.055, 8, 96);
    geometries.add(geometry);
    const orbit = new THREE.Mesh(geometry, i === number - 1 ? glow : bronze);
    orbit.rotation.set(Math.PI / 2 + (i - 1) * 0.22, i * Math.PI / 3, 0);
    crown.add(orbit);
  }
  const random = seededRandom(5820);
  const starGeo = new THREE.IcosahedronGeometry(0.12, 0);
  geometries.add(starGeo);
  const stars = new THREE.InstancedMesh(starGeo, softGlow, 180);
  stars.name = 'Distant constellations';
  const temp = new THREE.Object3D();
  for (let i = 0; i < stars.count; i++) {
    const a = random() * Math.PI * 2;
    const radius = 60 + random() * 65;
    temp.position.set(Math.sin(a) * radius, 22 + random() * 65, Math.cos(a) * radius);
    temp.scale.setScalar(0.6 + random() * 1.7);
    temp.updateMatrix();
    stars.setMatrixAt(i, temp.matrix);
    if (i % 24 === 0) await ctx.breathe();
  }
  stars.computeBoundingSphere();
  root.add(stars);
  ctx.onUpdate((_dt, elapsed) => { crown.rotation.y = elapsed * 0.035; });
}
