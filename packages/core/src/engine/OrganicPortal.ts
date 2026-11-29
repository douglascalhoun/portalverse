import * as THREE from 'three/webgpu';
import type { PortalDefinition, PortalVisualHandle } from '../types';
import { PORTAL_CENTER_Y, PORTAL_RADIUS } from '../portal/roomLayout';
import { observeOrganicPortalSettings, organicPortalDefaults } from './organicPortalTuning';

const SEGMENTS = 160;
const RADIUS = PORTAL_RADIUS - .08;
const BOUND = PORTAL_RADIUS + 1.6;

/** A gently breathing, star-shaped opening. The bottom stays level with the floor. */
export function organicPortalRadius(angle: number, elapsed: number, phase = 0, wobble = 1): number {
  const t = elapsed * .22;
  const bulge = .11 * Math.sin(2 * angle + t + phase)
    + .075 * Math.sin(3 * angle - t * .73 + phase * 1.7)
    + .035 * Math.sin(5 * angle + t * .47 - phase);
  const floorAnchor = Math.max(0, -Math.sin(angle)) ** 10;
  const base = RADIUS + .08 * (1 - Math.min(wobble, 1));
  const radius = (base + bulge * wobble) * (1 - floorAnchor) + PORTAL_CENTER_Y * floorAnchor;
  return Math.sin(angle) < 0 ? Math.min(radius, PORTAL_CENTER_Y / -Math.sin(angle)) : radius;
}

/** CPU geometry keeps live windows, snapshots and ray hits on the same moving edge. */
export function createOrganicPortal(portal: PortalDefinition, options: { passage?: boolean; routeGate?: boolean } = {}): PortalVisualHandle {
  const group = new THREE.Group();
  group.name = 'Organic portal';
  group.position.fromArray(portal.position);
  group.rotation.y = portal.yaw ?? 0;
  let hash = 0;
  for (const char of portal.id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const phase = hash % 1000 / 1000 * Math.PI * 2;
  let elapsed = 0, previousElapsed: number | undefined;
  let settings = { ...organicPortalDefaults };
  // All islands are part of ONE aperture mesh, so they sample the same correctly
  // aligned destination image without extra portal cameras or material ownership.
  const geometry = new THREE.BufferGeometry();
  const rimGeometry = new THREE.BufferGeometry();
  const patches: Array<{ kind: 'main' | 'strip' | 'blob'; number: number; segments: number; start: number; rimStart: number; count: number; outline: THREE.Vector2[]; rimFade: Float32Array }> = [];
  const indices: number[] = [], rimIndices: number[] = [];
  let vertexCount = 0, rimCount = 0;
  const patch = (kind: 'main' | 'strip' | 'blob', number: number, segments: number) => {
    const start = vertexCount, rimStart = rimCount;
    const count = kind === 'strip' ? (segments + 1) * 2 : segments + 2;
    if (kind === 'strip') {
      for (let i = 0; i < segments; i++) {
        const a = start + i * 2;
        indices.push(a, a + 1, a + 3, a, a + 3, a + 2);
      }
    } else for (let i = 0; i < segments; i++) indices.push(start, start + i + 1, start + i + 2);
    const perimeter = kind === 'strip' ? segments * 2 + 2 : segments;
    for (let i = 0; i < perimeter; i++) {
      const a = rimStart + i * 2;
      rimIndices.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
    patches.push({ kind, number, segments, start, rimStart, count, outline: Array.from({ length: perimeter }, () => new THREE.Vector2()), rimFade: new Float32Array(perimeter).fill(1) });
    vertexCount += count; rimCount += (perimeter + 1) * 2;
  };
  patch('main', 0, SEGMENTS);
  for (let i = 0; i < 3; i++) patch('strip', i, 40);
  for (let i = 0; i < 4; i++) patch('blob', i, 40);
  const positions = new Float32Array(vertexCount * 3), uvs = new Float32Array(vertexCount * 2);
  const rimPositions = new Float32Array(rimCount * 3);
  geometry.setIndex(indices); rimGeometry.setIndex(rimIndices);
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2).setUsage(THREE.DynamicDrawUsage));
  rimGeometry.setAttribute('position', new THREE.BufferAttribute(rimPositions, 3).setUsage(THREE.DynamicDrawUsage));
  const oneWay = options.routeGate === true || portal.oneWay === true;
  const side = oneWay ? THREE.FrontSide : THREE.DoubleSide;
  // Quiet loading surface; the engine replaces it with the live destination material.
  const material = new THREE.MeshBasicMaterial({ color: '#101b2c', side });
  const aperture = new THREE.Mesh(geometry, material);
  aperture.name = 'Organic portal opening';
  aperture.position.y = PORTAL_CENTER_Y;
  aperture.userData.portalId = portal.id;
  aperture.userData.oneWay = oneWay;
  if (options.routeGate) aperture.userData.routeGate = true;
  const rimMaterial = new THREE.MeshBasicMaterial({ color: '#b5c8dc', transparent: true, opacity: .52, depthWrite: false, side });
  const rim = new THREE.Mesh(rimGeometry, rimMaterial);
  rim.name = 'Organic portal fine rim';
  rim.position.y = PORTAL_CENTER_Y;
  // Not a selectable surface or a physical obstacle.
  rim.raycast = () => {};
  group.add(aperture, rim);
  const writeVertex = (index: number, x: number, y: number) => {
    positions[index * 3] = x; positions[index * 3 + 1] = y;
    uvs[index * 2] = .5 + x / (BOUND * 2); uvs[index * 2 + 1] = .5 + y / (BOUND * 2);
  };
  const reshape = () => {
    for (const p of patches) {
      const enabled = p.kind === 'main' || settings.portalVariation === 'both'
        || (p.kind === 'strip' ? settings.portalVariation === 'strips' : settings.portalVariation === 'blobs');
      const outline = p.outline;
      if (!enabled) {
        positions.fill(0, p.start * 3, (p.start + p.count) * 3);
        const perimeter = p.kind === 'strip' ? p.segments * 2 + 2 : p.segments;
        rimPositions.fill(0, p.rimStart * 3, (p.rimStart + (perimeter + 1) * 2) * 3);
        continue;
      }
      if (p.kind === 'strip') {
        const sweep = .62 + p.number * .13;
        const orbit = phase + p.number * 2.09 + elapsed * (.12 + p.number * .018);
        for (let i = 0; i <= p.segments; i++) {
          const u = i / p.segments, angle = orbit + (u - .5) * sweep;
          const radius = organicPortalRadius(angle, elapsed, phase, settings.portalWobble) + .40 + p.number * .11;
          // Tapered crescents stay separated from the main opening. Fade out near
          // the floor so orbiting pieces never poke below the walkable surface.
          const fade = THREE.MathUtils.smoothstep(Math.sin(angle) * radius + PORTAL_CENTER_Y, .08, .6);
          const width = Math.pow(Math.sin(Math.PI * u), .7) * (.075 + p.number * .018) * fade;
          const x = Math.cos(angle), y = Math.sin(angle);
          const a = outline[p.segments * 2 + 1 - i].set(x * (radius - width), Math.max(-PORTAL_CENTER_Y + .03, y * (radius - width)));
          const b = outline[i].set(x * (radius + width), Math.max(-PORTAL_CENTER_Y + .03, y * (radius + width)));
          p.rimFade[i] = p.rimFade[p.segments * 2 + 1 - i] = fade;
          writeVertex(p.start + i * 2, a.x, a.y); writeVertex(p.start + i * 2 + 1, b.x, b.y);
        }
      } else {
        const blob = p.kind === 'blob';
        const orbit = phase + p.number * 1.57 - elapsed * (.085 + p.number * .014);
        const orbitRadius = organicPortalRadius(orbit, elapsed, phase, settings.portalWobble) + .65 + .12 * Math.sin(elapsed * .15 + p.number);
        const cx = blob ? Math.cos(orbit) * orbitRadius : 0;
        const cy = blob ? Math.max(-PORTAL_CENTER_Y + .03, Math.sin(orbit) * orbitRadius) : 0;
        const fade = blob ? THREE.MathUtils.smoothstep(cy + PORTAL_CENTER_Y, .08, .65) : 1;
        writeVertex(p.start, cx, cy);
        for (let i = 0; i <= p.segments; i++) {
          const angle = i / p.segments * Math.PI * 2;
          const radius = blob
            ? (.14 + .035 * (p.number % 3)) * (1 + .12 * settings.portalWobble * Math.sin(angle * 3 + elapsed * .3 + p.number)) * fade
            : organicPortalRadius(angle, elapsed, phase, settings.portalWobble);
          const x = cx + Math.cos(angle) * radius, y = cy + Math.sin(angle) * radius;
          writeVertex(p.start + i + 1, x, y);
          if (i < p.segments) { outline[i].set(x, y); p.rimFade[i] = fade; }
        }
      }
      // Fine rims use the exact contour of every island, including tapered strips.
      for (let i = 0; i <= outline.length; i++) {
        const a = outline[(i + outline.length - 1) % outline.length], b = outline[i % outline.length], c = outline[(i + 1) % outline.length];
        const dx = c.x - a.x, dy = c.y - a.y, length = Math.max(Math.hypot(dx, dy), 1e-8);
        for (let edge = 0; edge < 2; edge++) {
          const width = (edge ? .014 : -.008) * p.rimFade[i % outline.length], k = (p.rimStart + i * 2 + edge) * 3;
          rimPositions[k] = b.x + dy / length * width;
          rimPositions[k + 1] = b.y - dx / length * width;
          rimPositions[k + 2] = .002;
        }
      }
    }
    geometry.attributes.position.needsUpdate = geometry.attributes.uv.needsUpdate = true;
    rimGeometry.attributes.position.needsUpdate = true;
    geometry.computeBoundingBox(); geometry.computeBoundingSphere(); rimGeometry.computeBoundingSphere();
  };
  const unsubscribe = observeOrganicPortalSettings(value => { settings = { ...value }; reshape(); });
  // Crossing uses the same angular boundary as the rendered fan, with a small inset.
  const containsOpeningPoint = (x: number, y: number, inset = .1) =>
    Math.hypot(x, y) < organicPortalRadius(Math.atan2(y, x), elapsed, phase, settings.portalWobble) - inset;
  let disposed = false;
  return {
    portal, group, aperture, passage: options.passage ?? true,
    triggerCenter: new THREE.Vector3(portal.position[0], portal.position[1] + PORTAL_CENTER_Y, portal.position[2]),
    triggerRadius: portal.triggerRadius ?? PORTAL_RADIUS,
    containsOpeningPoint,
    update: (_dt, seconds) => {
      if (disposed) return;
      if (!Number.isFinite(seconds) || (previousElapsed !== undefined && seconds < previousElapsed)) { reshape(); return; }
      // Engine clocks can repeat for secondary views: never advance twice for them.
      const delta = previousElapsed === undefined ? Math.max(0, seconds)
        : Math.max(0, seconds - previousElapsed);
      previousElapsed = seconds;
      if (Number.isFinite(delta)) elapsed += delta * settings.portalSpeed;
      reshape();
    },
    setProximity: proximity => { rimMaterial.opacity = .52 + THREE.MathUtils.clamp(proximity, 0, 1) * .13; },
    dispose() {
      if (disposed) return;
      disposed = true;
      unsubscribe();
      geometry.dispose(); material.dispose(); rimGeometry.dispose(); rimMaterial.dispose();
    },
  };
}
