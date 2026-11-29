import * as THREE from 'three/webgpu';
import { PortalMetaballs } from './portalMetaballs';
import type { SpiralSettings } from './portalShapeVariants/spiral/settings';

const CAPACITY = 3 * 8192 * 2;

/** A single engine-owned window mesh containing up to three entire galaxies.
 * Separate Z planes give real silhouette parallax while screen-projected live
 * destination sampling remains aligned across every overlapping piece. */
export class LayeredSpiralPortal {
  readonly geometry = new THREE.BufferGeometry();
  readonly rimGeometry = new THREE.BufferGeometry();
  private readonly layers: PortalMetaballs[] = [];

  constructor() {
    for (const geometry of [this.geometry, this.rimGeometry]) {
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(CAPACITY * 3), 3).setUsage(THREE.DynamicDrawUsage));
      geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(CAPACITY * 2), 2).setUsage(THREE.DynamicDrawUsage));
      geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(CAPACITY * 3), 1).setUsage(THREE.DynamicDrawUsage));
    }
  }

  update(seconds: number, phase: number, wobble: number, settings: SpiralSettings,
    radiusAt: (angle: number, seconds: number, phase: number) => number): void {
    const count = Math.max(1, Math.min(3, Math.round(settings.portalSpiralLevels)));
    while (this.layers.length < count) this.layers.push(new PortalMetaballs());
    for (let i = 0; i < count; i++) {
      const speed = [1, .67, .41][i];
      const localTime = seconds * speed;
      const localPhase = phase + i * (Math.PI * 2 / settings.portalSpiralArms) * .38;
      this.layers[i].update(localTime, localPhase, wobble, 'galaxy-spiral',
        angle => radiusAt(angle, localTime, localPhase), settings);
    }
    this.combine(this.geometry, count, settings.portalSpiralSpacing, false);
    this.combine(this.rimGeometry, count, settings.portalSpiralSpacing, true);
    this.geometry.userData.galaxyLayers = count;
    this.geometry.userData.layerSpacing = settings.portalSpiralSpacing;
  }

  private combine(target: THREE.BufferGeometry, count: number, spacing: number, rim: boolean): void {
    const position = target.getAttribute('position') as THREE.BufferAttribute;
    const uv = target.getAttribute('uv') as THREE.BufferAttribute;
    const index = target.index!;
    let vertexCount = 0, indexCount = 0;
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let layer = 0; layer < count; layer++) {
      const source = rim ? this.layers[layer].rimGeometry : this.layers[layer].geometry;
      const p = source.getAttribute('position'), sourceUv = source.getAttribute('uv'), idx = source.index!;
      const n = source.drawRange.count;
      let vertices = 0;
      for (let i = 0; i < n; i++) vertices = Math.max(vertices, idx.getX(i) + 1);
      if (vertexCount + vertices > CAPACITY || indexCount + n > index.count) throw new Error('Layered galaxy capacity exceeded');
      // Rear galaxies are slightly larger, so their entire perimeter can emerge
      // through the foreground's gaps rather than becoming hidden smaller copies.
      const scale = 1 + layer * .09;
      for (let i = 0; i < vertices; i++) {
        const x = p.getX(i) * scale, y = p.getY(i) * scale, z = p.getZ(i) - layer * spacing;
        position.setXYZ(vertexCount + i, x, y, z);
        minX = Math.min(minX, x); minY = Math.min(minY, y); minZ = Math.min(minZ, z);
        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); maxZ = Math.max(maxZ, z);
        uv.setXY(vertexCount + i, sourceUv?.getX(i) ?? 0, sourceUv?.getY(i) ?? 0);
      }
      for (let i = 0; i < n; i++) index.setX(indexCount++, idx.getX(i) + vertexCount);
      vertexCount += vertices;
    }
    (position.array as Float32Array).fill(0, vertexCount * 3);
    target.setDrawRange(0, indexCount);
    position.needsUpdate = uv.needsUpdate = index.needsUpdate = true;
    // Bounds must consider the drawn vertices only, not 49k spare buffer slots.
    target.boundingBox ??= new THREE.Box3(); target.boundingSphere ??= new THREE.Sphere();
    target.boundingBox.min.set(minX, minY, minZ); target.boundingBox.max.set(maxX, maxY, maxZ);
    target.boundingBox.getBoundingSphere(target.boundingSphere);
  }

  dispose(): void {
    for (const layer of this.layers) layer.dispose();
    this.layers.length = 0;
    this.geometry.dispose(); this.rimGeometry.dispose();
  }
}
