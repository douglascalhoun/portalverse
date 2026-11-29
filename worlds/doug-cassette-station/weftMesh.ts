import {
  ARCADE_CABINETS,
  HIDDEN_CATS,
  MIDNIGHT_BLOCKS,
  MIDNIGHT_DECKS,
  MIDNIGHT_F2_Y,
  MIDNIGHT_F3_Y,
  MIDNIGHT_RAMPS,
  MIDNIGHT_ROOF_Y,
  MIDNIGHT_SUB_Y,
  SUBWAY_TRACK_Z,
} from './midnightLayout';
import {
  TROLLEY_TRACK_Z,
  addRoomWallColliders,
  type SolidBox,
  type SolidCylinder,
} from './terrain';

/** Material IDs interpreted by `shaders/city.wgsl` for procedural midnight rain PBR & HDR neon glow. */
export const MAT_CONCRETE = 0;
export const MAT_SUBWAY_TILE = 1;
export const MAT_STEEL = 2;
export const MAT_RUST = 3;
export const MAT_CEDAR = 4;
export const MAT_GLASS = 5;
export const MAT_NEON = 6;

/** Dynamic animation group IDs interpreted by `shaders/city.wgsl` (`vsDynamic`). */
export const DYN_SUBWAY = 1;
export const DYN_TROLLEY = 2;
export const DYN_VINYL = 3;
export const DYN_CAT_BODY_BASE = 10; // 10..17
export const DYN_CAT_TAIL_BASE = 20; // 20..27
export const DYN_CRT_BASE = 30;      // 30..32
export const DYN_GLITCH_SHELL = 40;

export interface FlatMesh {
  vertices: Float32Array;
  indices: Uint32Array;
  count: number;
  strideFloats: number;
}

export interface MidnightWeftSceneData {
  city: FlatMesh;
  posters: FlatMesh;
  dynamic: FlatMesh;
  solids: { boxes: SolidBox[]; cylinders: SolidCylinder[] };
}

type RGB = readonly [number, number, number];

// Linear-ish HDR-ready color palette for Midnight Tokyo
const C_CONCRETE: RGB = [0.06, 0.075, 0.105];
const C_CONCRETE_DARK: RGB = [0.04, 0.05, 0.075];
const C_SUB_TILE: RGB = [0.11, 0.135, 0.175];
const C_SUB_FLOOR: RGB = [0.07, 0.085, 0.115];
const C_STEEL: RGB = [0.095, 0.12, 0.165];
const C_RUST: RGB = [0.18, 0.095, 0.07];
const C_CEDAR: RGB = [0.21, 0.105, 0.055];
const C_GLASS: RGB = [0.03, 0.055, 0.1];
const C_TRAIN_BODY: RGB = [0.42, 0.48, 0.56];
const C_TROLLEY_BODY: RGB = [0.11, 0.24, 0.28];
const C_TROLLEY_ROOF: RGB = [0.07, 0.1, 0.14];

// Emissive HDR neon accents (MAT_NEON boosts these cleanly in linear HDR!)
const N_AMBER: RGB = [1.45, 0.92, 0.22];
const N_SHOJI: RGB = [1.35, 0.72, 0.18];
const N_CYAN: RGB = [0.16, 1.35, 1.55];
const N_PINK: RGB = [1.55, 0.22, 0.52];
const N_WHITE: RGB = [1.1, 1.2, 1.35];
const N_SAFETY: RGB = [1.25, 0.92, 0.08];

function hexToLinearRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  const r = Math.pow(((n >> 16) & 255) / 255, 2.2);
  const g = Math.pow(((n >> 8) & 255) / 255, 2.2);
  const b = Math.pow((n & 255) / 255, 2.2);
  return [r, g, b];
}

class CityMeshBuilder {
  private readonly verts: number[] = [];
  private readonly idx: number[] = [];
  private vCount = 0;

  constructor(private readonly withGroup: boolean) {}

  private pushVert(
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    col: RGB,
    matId: number,
    groupId = 0,
  ): number {
    this.verts.push(x, y, z, nx, ny, nz, col[0], col[1], col[2], matId);
    if (this.withGroup) this.verts.push(groupId);
    return this.vCount++;
  }

  addQuad(
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    n: [number, number, number],
    col: RGB,
    matId: number,
    groupId = 0,
  ): void {
    const a = this.pushVert(p0[0], p0[1], p0[2], n[0], n[1], n[2], col, matId, groupId);
    const b = this.pushVert(p1[0], p1[1], p1[2], n[0], n[1], n[2], col, matId, groupId);
    const c = this.pushVert(p2[0], p2[1], p2[2], n[0], n[1], n[2], col, matId, groupId);
    const d = this.pushVert(p3[0], p3[1], p3[2], n[0], n[1], n[2], col, matId, groupId);
    this.idx.push(a, b, c, a, c, d);
  }

  /** Axis-aligned or Y-rotated solid box centered at (cx, cy, cz) with size (w, h, d). */
  addBox(
    w: number, h: number, d: number,
    cx: number, cy: number, cz: number,
    col: RGB,
    matId: number,
    ry = 0,
    groupId = 0,
  ): void {
    const hx = w * 0.5;
    const hy = h * 0.5;
    const hz = d * 0.5;
    const cs = Math.cos(ry);
    const sn = Math.sin(ry);
    const xf = (lx: number, ly: number, lz: number): [number, number, number] => [
      cx + lx * cs + lz * sn,
      cy + ly,
      cz - lx * sn + lz * cs,
    ];
    const nf = (nx: number, ny: number, nz: number): [number, number, number] => [
      nx * cs + nz * sn,
      ny,
      -nx * sn + nz * cs,
    ];

    // +Z front (CCW looking from +Z)
    this.addQuad(xf(-hx, -hy, hz), xf(hx, -hy, hz), xf(hx, hy, hz), xf(-hx, hy, hz), nf(0, 0, 1), col, matId, groupId);
    // -Z back
    this.addQuad(xf(hx, -hy, -hz), xf(-hx, -hy, -hz), xf(-hx, hy, -hz), xf(hx, hy, -hz), nf(0, 0, -1), col, matId, groupId);
    // +X right
    this.addQuad(xf(hx, -hy, hz), xf(hx, -hy, -hz), xf(hx, hy, -hz), xf(hx, hy, hz), nf(1, 0, 0), col, matId, groupId);
    // -X left
    this.addQuad(xf(-hx, -hy, -hz), xf(-hx, -hy, hz), xf(-hx, hy, hz), xf(-hx, hy, -hz), nf(-1, 0, 0), col, matId, groupId);
    // +Y top
    this.addQuad(xf(-hx, hy, hz), xf(hx, hy, hz), xf(hx, hy, -hz), xf(-hx, hy, -hz), nf(0, 1, 0), col, matId, groupId);
    // -Y bottom
    this.addQuad(xf(-hx, -hy, -hz), xf(hx, -hy, -hz), xf(hx, -hy, hz), xf(-hx, -hy, hz), nf(0, -1, 0), col, matId, groupId);
  }

  /** Upright prism / cylinder / tapered spire along Y centered at (cx, cy, cz). */
  addPrism(
    rBot: number, rTop: number, h: number, segs: number,
    cx: number, cy: number, cz: number,
    col: RGB,
    matId: number,
    ry = 0,
    groupId = 0,
  ): void {
    const hy = h * 0.5;
    for (let i = 0; i < segs; i++) {
      const a0 = ry + (i / segs) * Math.PI * 2;
      const a1 = ry + ((i + 1) / segs) * Math.PI * 2;
      const am = (a0 + a1) * 0.5;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const p0: [number, number, number] = [cx + c0 * rBot, cy - hy, cz + s0 * rBot];
      const p1: [number, number, number] = [cx + c1 * rBot, cy - hy, cz + s1 * rBot];
      const p2: [number, number, number] = [cx + c1 * rTop, cy + hy, cz + s1 * rTop];
      const p3: [number, number, number] = [cx + c0 * rTop, cy + hy, cz + s0 * rTop];
      const slope = (rBot - rTop) / Math.max(h, 0.01);
      const nl = Math.hypot(1, slope);
      const n: [number, number, number] = [Math.cos(am) / nl, slope / nl, Math.sin(am) / nl];
      // Outward winding for (c, s) clockwise in XZ => swap p1/p0
      this.addQuad(p1, p0, p3, p2, n, col, matId, groupId);
    }
    // Top cap
    if (rTop > 0.001) {
      const center = this.pushVert(cx, cy + hy, cz, 0, 1, 0, col, matId, groupId);
      const ring: number[] = [];
      for (let i = 0; i < segs; i++) {
        const a = ry + (i / segs) * Math.PI * 2;
        ring.push(this.pushVert(cx + Math.cos(a) * rTop, cy + hy, cz + Math.sin(a) * rTop, 0, 1, 0, col, matId, groupId));
      }
      for (let i = 0; i < segs; i++) {
        this.idx.push(center, ring[(i + 1) % segs], ring[i]);
      }
    }
  }

  /** Sculpted low-poly faceted sphere / lantern / cat head. */
  addSphere(
    r: number, segs: number, rings: number,
    cx: number, cy: number, cz: number,
    col: RGB, matId: number, groupId = 0,
  ): void {
    const start = this.vCount;
    for (let j = 0; j <= rings; j++) {
      const phi = (j / rings) * Math.PI;
      const sp = Math.sin(phi);
      const cp = Math.cos(phi);
      for (let i = 0; i <= segs; i++) {
        const th = (i / segs) * Math.PI * 2;
        const nx = sp * Math.cos(th);
        const ny = cp;
        const nz = sp * Math.sin(th);
        this.pushVert(cx + nx * r, cy + ny * r, cz + nz * r, nx, ny, nz, col, matId, groupId);
      }
    }
    const stride = segs + 1;
    for (let j = 0; j < rings; j++) {
      for (let i = 0; i < segs; i++) {
        const a = start + j * stride + i;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        this.idx.push(a, b, d, a, d, c);
      }
    }
  }

  /** Double-sided wireframe-style cage edges (thin bars) for Block 32 glitch shell! */
  addOctaCage(r: number, thick: number, col: RGB, groupId: number): void {
    const pts: Array<[number, number, number]> = [
      [r, 0, 0], [-r, 0, 0],
      [0, r, 0], [0, -r, 0],
      [0, 0, r], [0, 0, -r],
    ];
    const edges: Array<[number, number]> = [
      [2, 0], [2, 1], [2, 4], [2, 5],
      [3, 0], [3, 1], [3, 4], [3, 5],
      [0, 4], [4, 1], [1, 5], [5, 0],
    ];
    for (const [ai, bi] of edges) {
      const a = pts[ai], b = pts[bi];
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      const ux = dx / len, uy = dy / len, uz = dz / len;
      // Arbitrary perpendicular vector
      const px = Math.abs(uy) < 0.9 ? -uz : 0;
      const py = Math.abs(uy) < 0.9 ? 0 : -uz;
      const pz = Math.abs(uy) < 0.9 ? ux : uy;
      const pl = Math.hypot(px, py, pz) || 1;
      const vx = (px / pl) * thick, vy = (py / pl) * thick, vz = (pz / pl) * thick;
      const wx = (uy * vz - uz * vy), wy = (uz * vx - ux * vz), wz = (ux * vy - uy * vx);
      this.addQuad(
        [a[0] - vx, a[1] - vy, a[2] - vz],
        [a[0] + vx, a[1] + vy, a[2] + vz],
        [b[0] + vx, b[1] + vy, b[2] + vz],
        [b[0] - vx, b[1] - vy, b[2] - vz],
        [0, 1, 0], col, MAT_NEON, groupId,
      );
      this.addQuad(
        [a[0] - wx, a[1] - wy, a[2] - wz],
        [a[0] + wx, a[1] + wy, a[2] + wz],
        [b[0] + wx, b[1] + wy, b[2] + wz],
        [b[0] - wx, b[1] - wy, b[2] - wz],
        [1, 0, 0], col, MAT_NEON, groupId,
      );
    }
  }

  finish(): FlatMesh {
    return {
      vertices: new Float32Array(this.verts),
      indices: new Uint32Array(this.idx),
      count: this.idx.length,
      strideFloats: this.withGroup ? 11 : 10,
    };
  }
}

class PosterMeshBuilder {
  private readonly verts: number[] = [];
  private readonly idx: number[] = [];
  private vCount = 0;

  addPoster(tileIdx: number, cx: number, cy: number, cz: number, ry: number, w: number, h: number): void {
    const col = tileIdx % 4;
    const row = Math.floor(tileIdx / 4);
    const u0 = col * 0.25 + 0.008;
    const u1 = (col + 1) * 0.25 - 0.008;
    // WebGPU image UV: v=0 is TOP of canvas, v=1 is BOTTOM!
    const vTop = row * (1 / 3) + 0.008;
    const vBot = (row + 1) * (1 / 3) - 0.008;

    const hw = w * 0.5;
    const hh = h * 0.5;
    const cs = Math.cos(ry);
    const sn = Math.sin(ry);
    const nx = sn;
    const nz = cs;
    const p = (lx: number, ly: number): [number, number, number] => [
      cx + lx * cs,
      cy + ly,
      cz - lx * sn,
    ];
    const pBL = p(-hw, -hh);
    const pBR = p(hw, -hh);
    const pTR = p(hw, hh);
    const pTL = p(-hw, hh);

    const a = this.push(pBL, nx, 0, nz, u0, vBot);
    const b = this.push(pBR, nx, 0, nz, u1, vBot);
    const c = this.push(pTR, nx, 0, nz, u1, vTop);
    const d = this.push(pTL, nx, 0, nz, u0, vTop);
    this.idx.push(a, b, c, a, c, d);
  }

  private push(p: [number, number, number], nx: number, ny: number, nz: number, u: number, v: number): number {
    this.verts.push(p[0], p[1], p[2], nx, ny, nz, u, v);
    return this.vCount++;
  }

  finish(): FlatMesh {
    return {
      vertices: new Float32Array(this.verts),
      indices: new Uint32Array(this.idx),
      count: this.idx.length,
      strideFloats: 8,
    };
  }
}

/**
 * Builds ALL geometry & colliders for the Lonely Midnight Tokyo Weft room in ~2 ms with ZERO GLBs:
 * - Static city architecture, walk-through alleys, 10 stairs, Tokyo Underground Subway (platform,
 *   ticket gates, Yoru Bar, Cassette 88 Vinyl Shop, vending alcove), 2F/3F sky-mazes, 4F Lo-Fi
 *   Rooftop Bar, 3 arcade cabinet bodies, and sculpted Neo-Tokyo outer skyline!
 * - 28 UV-mapped artistic posters & street graffiti murals!
 * - Dynamic animated GPU buffer: moving 3-car Subway Train, moving Electro-Streetcar, spinning
 *   rooftop vinyl record, 8 hidden midnight cats with swishing tails, 3 live CRT arcade screens,
 *   and Block 32 player polygon-glitch shell!
 */
export function buildMidnightWeftMeshes(): MidnightWeftSceneData {
  const solids: { boxes: SolidBox[]; cylinders: SolidCylinder[] } = { boxes: [], cylinders: [] };
  const city = new CityMeshBuilder(false);
  const posters = new PosterMeshBuilder();
  const dyn = new CityMeshBuilder(true);

  // =========================================================================
  // 1. STREET-LEVEL WALK-THROUGH ALLEY BLOCKS & WARRENS
  // =========================================================================
  for (let i = 0; i < MIDNIGHT_BLOCKS.length; i++) {
    const b = MIDNIGHT_BLOCKS[i];
    const w = b.maxX - b.minX;
    const d = b.maxZ - b.minZ;
    const cx = (b.minX + b.maxX) * 0.5;
    const cz = (b.minZ + b.maxZ) * 0.5;
    const accent = i % 3 === 0 ? N_AMBER : i % 3 === 1 ? N_CYAN : N_PINK;

    if (b.walkThrough) {
      // Inner blocks have a real open 3.8 m tall ground-floor walk-through doorway & alley arcade!
      const passH = 3.8;
      const upperH = b.height - passH;
      city.addBox(w, upperH, d, cx, passH + upperH * 0.5, cz, C_CONCRETE, MAT_CONCRETE);
      // 4 crisp corner structural columns framing the open passage
      const pSize = 0.85;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const px = cx + sx * (w * 0.5 - pSize * 0.5);
          const pz = cz + sz * (d * 0.5 - pSize * 0.5);
          city.addBox(pSize, passH, pSize, px, passH * 0.5, pz, C_STEEL, MAT_STEEL);
          solids.boxes.push({
            minX: px - pSize * 0.5,
            maxX: px + pSize * 0.5,
            minZ: pz - pSize * 0.5,
            maxZ: pz + pSize * 0.5,
            minY: 0,
            maxY: passH,
          });
        }
      }
      // Subtle recessed neon lintel strip over each alley archway
      city.addBox(w + 0.08, 0.14, 0.14, cx, passH + 0.12, b.maxZ, accent, MAT_NEON);
      city.addBox(w + 0.08, 0.14, 0.14, cx, passH + 0.12, b.minZ, accent, MAT_NEON);
    } else {
      city.addBox(w, b.height, d, cx, b.height * 0.5, cz, C_CONCRETE_DARK, MAT_CONCRETE);
      solids.boxes.push({ minX: b.minX, maxX: b.maxX, minZ: b.minZ, maxZ: b.maxZ, minY: 0, maxY: b.height });
    }
    // Glowing upper-story window strip & rooftop beacon trim
    city.addBox(w + 0.06, 0.22, d + 0.06, cx, b.height - 0.5, cz, accent, MAT_NEON);
    city.addBox(w * 0.72, 1.35, d * 0.72, cx, b.height + 0.68, cz, C_STEEL, MAT_STEEL);
  }

  // =========================================================================
  // 2. ALL 10 INTERCONNECTED STAIRCASES (4 Subway Descents + 6 Sky-Maze Stairs)
  // =========================================================================
  for (const r of MIDNIGHT_RAMPS) {
    const isSubway = r.endY < 0;
    const steps = isSubway ? 14 : 15;
    const widthX = r.maxX - r.minX;
    const widthZ = r.maxZ - r.minZ;
    const cx = (r.minX + r.maxX) * 0.5;
    const cz = (r.minZ + r.maxZ) * 0.5;
    const mat = isSubway ? MAT_SUBWAY_TILE : MAT_RUST;
    const col = isSubway ? C_SUB_TILE : C_RUST;
    const glow = isSubway ? N_CYAN : r.endY >= MIDNIGHT_ROOF_Y ? N_AMBER : N_PINK;

    for (let s = 0; s < steps; s++) {
      const t0 = s / steps;
      const t1 = (s + 1) / steps;
      const tm = (t0 + t1) * 0.5;
      const sy = r.startY + (r.endY - r.startY) * tm;
      if (r.axis === 'x') {
        const sx = r.startCoord + (r.endCoord - r.startCoord) * tm;
        const stepLen = Math.abs(r.endCoord - r.startCoord) / steps + 0.08;
        city.addBox(stepLen, 0.28, widthZ, sx, sy - 0.14, cz, col, mat);
      } else {
        const sz = r.startCoord + (r.endCoord - r.startCoord) * tm;
        const stepLen = Math.abs(r.endCoord - r.startCoord) / steps + 0.08;
        city.addBox(widthX, 0.28, stepLen, cx, sy - 0.14, sz, col, mat);
      }
    }

    // Crisp Tokyo subway street headhouses framing the 4 underground stairwells
    if (isSubway) {
      const hoodCx = (r.minX + r.maxX) * 0.5;
      const hoodCz = (r.minZ + r.maxZ) * 0.5;
      city.addBox(widthX + 0.4, 0.22, widthZ + 0.5, hoodCx, 2.75, hoodCz, C_STEEL, MAT_STEEL);
      city.addBox(widthX + 0.44, 0.1, 0.12, hoodCx, 2.66, r.maxZ + 0.24, N_CYAN, MAT_NEON);
      city.addBox(widthX + 0.44, 0.1, 0.12, hoodCx, 2.66, r.minZ - 0.24, N_CYAN, MAT_NEON);
      // Side protective curbs around the open stairwell (leaving the entry side open!)
      city.addBox(widthX + 0.3, 1.0, 0.16, hoodCx, 0.5, r.minZ - 0.08, C_STEEL, MAT_STEEL);
      city.addBox(widthX + 0.3, 1.0, 0.16, hoodCx, 0.5, r.maxZ + 0.08, C_STEEL, MAT_STEEL);
      solids.boxes.push(
        { minX: r.minX - 0.15, maxX: r.maxX + 0.15, minZ: r.minZ - 0.22, maxZ: r.minZ + 0.04, minY: 0, maxY: 1.4 },
        { minX: r.minX - 0.15, maxX: r.maxX + 0.15, minZ: r.maxZ - 0.04, maxZ: r.maxZ + 0.22, minY: 0, maxY: 1.4 },
      );
      // Glowing vertical neon handrail accents inside the stairwell
      city.addBox(0.08, 0.08, widthZ - 0.2, r.startCoord, 0.9, hoodCz, glow, MAT_NEON);
    }
  }

  // =========================================================================
  // 3. TOKYO UNDERGROUND SUBWAY STATION, BARS & SHOPS (Y = -4.2 m!)
  // =========================================================================
  const subCeilY = -0.35;
  const subWallH = subCeilY - MIDNIGHT_SUB_Y;
  const subMidY = (MIDNIGHT_SUB_Y + subCeilY) * 0.5;

  // Main tiled subway concourse & platform floor slab (X: -18..+18, Z: -16.6..+19.2)
  city.addBox(36.0, 0.3, 35.8, 0, MIDNIGHT_SUB_Y - 0.15, 1.3, C_SUB_FLOOR, MAT_SUBWAY_TILE);
  // Yellow Tokyo tactile subway platform safety strip along Z = -16.1
  city.addBox(35.0, 0.04, 0.55, 0, MIDNIGHT_SUB_Y + 0.02, -16.1, N_SAFETY, MAT_NEON);
  // Recessed subway track pit & dual steel rails along Z = -18.2
  city.addBox(96.0, 0.3, 5.2, 0, MIDNIGHT_SUB_Y - 0.95, SUBWAY_TRACK_Z, C_CONCRETE_DARK, MAT_CONCRETE);
  city.addBox(96.0, 0.14, 0.12, 0, MIDNIGHT_SUB_Y - 0.72, SUBWAY_TRACK_Z - 0.75, C_STEEL, MAT_STEEL);
  city.addBox(96.0, 0.14, 0.12, 0, MIDNIGHT_SUB_Y - 0.72, SUBWAY_TRACK_Z + 0.75, C_STEEL, MAT_STEEL);
  // Far tunnel wall across tracks (Z = -20.8) & subterranean perimeter walls
  city.addBox(96.0, subWallH + 1.0, 0.4, 0, subMidY - 0.3, -20.8, C_CONCRETE_DARK, MAT_CONCRETE);
  city.addBox(36.0, 0.22, 26.0, 0, subCeilY, 4.0, C_CONCRETE_DARK, MAT_CONCRETE);
  // Perimeter walls around subway concourse with wide open trackside platform edge
  addRoomWallColliders(solids.boxes, {
    minX: -16.6,
    maxX: 16.6,
    minZ: -16.4,
    maxZ: 19.0,
    minY: MIDNIGHT_SUB_Y,
    maxY: subCeilY,
    thickness: 0.35,
  });
  city.addBox(0.35, subWallH, 36.0, -16.6, subMidY, 1.2, C_SUB_TILE, MAT_SUBWAY_TILE);
  city.addBox(0.35, subWallH, 36.0, 16.6, subMidY, 1.2, C_SUB_TILE, MAT_SUBWAY_TILE);
  city.addBox(33.6, subWallH, 0.35, 0, subMidY, 19.1, C_SUB_TILE, MAT_SUBWAY_TILE);

  // Platform structural columns + crisp overhead Tokyo Metro fluorescent light strips
  for (const px of [-10, -4, 4, 10]) {
    for (const pz of [-13.8, -5.5, 4.0, 12.5]) {
      city.addBox(0.65, subWallH, 0.65, px, subMidY, pz, C_SUB_TILE, MAT_SUBWAY_TILE);
      solids.boxes.push({ minX: px - 0.36, maxX: px + 0.36, minZ: pz - 0.36, maxZ: pz + 0.36, minY: MIDNIGHT_SUB_Y, maxY: subCeilY });
    }
    city.addBox(0.28, 0.08, 28.0, px, subCeilY - 0.14, 1.2, N_WHITE, MAT_NEON);
  }

  // Tokyo Metro Ticket Gate Row along Z = -10.8 (wide open center passage!)
  for (const gx of [-6.0, -4.6, 4.6, 6.0]) {
    city.addBox(0.26, 0.92, 1.35, gx, MIDNIGHT_SUB_Y + 0.46, -10.8, C_STEEL, MAT_STEEL);
    city.addBox(0.28, 0.07, 1.35, gx, MIDNIGHT_SUB_Y + 0.95, -10.8, N_CYAN, MAT_NEON);
    solids.boxes.push({ minX: gx - 0.18, maxX: gx + 0.18, minZ: -11.5, maxZ: -10.1, minY: MIDNIGHT_SUB_Y, maxY: MIDNIGHT_SUB_Y + 1.0 });
  }

  // UNDERGROUND BARS & SHOPS (Tokyo Golden Gai vibe under the street!)
  // 1. Yoru Bar (warm cedar counter + glowing shoji wall + amber canopy, West Concourse)
  city.addBox(1.15, 1.0, 5.8, -14.2, MIDNIGHT_SUB_Y + 0.5, 4.1, C_CEDAR, MAT_CEDAR);
  city.addBox(0.18, 2.2, 5.8, -16.2, MIDNIGHT_SUB_Y + 1.6, 4.1, N_SHOJI, MAT_NEON);
  city.addBox(2.4, 0.16, 6.2, -15.0, MIDNIGHT_SUB_Y + 2.85, 4.1, C_CEDAR, MAT_CEDAR);
  city.addBox(0.08, 0.1, 6.0, -13.8, MIDNIGHT_SUB_Y + 2.75, 4.1, N_AMBER, MAT_NEON);
  solids.boxes.push({ minX: -16.4, maxX: -13.5, minZ: 1.1, maxZ: 7.1, minY: MIDNIGHT_SUB_Y, maxY: MIDNIGHT_SUB_Y + 2.0 });

  // 2. Cassette 88 Underground Vinyl & Tape Shop
  city.addBox(1.05, 0.95, 5.2, -14.4, MIDNIGHT_SUB_Y + 0.48, -4.8, C_STEEL, MAT_STEEL);
  city.addBox(0.16, 2.1, 5.0, -16.2, MIDNIGHT_SUB_Y + 1.65, -4.8, N_CYAN, MAT_NEON);
  city.addBox(2.4, 0.16, 5.6, -15.0, MIDNIGHT_SUB_Y + 2.85, -4.8, C_STEEL, MAT_STEEL);
  solids.boxes.push({ minX: -16.4, maxX: -13.7, minZ: -7.5, maxZ: -2.1, minY: MIDNIGHT_SUB_Y, maxY: MIDNIGHT_SUB_Y + 2.0 });

  // 3. East Concourse Late-Night Vending Machine Alcove
  const vendGlows: RGB[] = [N_PINK, N_CYAN, N_AMBER];
  [3.6, 5.4, 7.2].forEach((vz, vi) => {
    city.addBox(1.1, 2.1, 1.4, 15.6, MIDNIGHT_SUB_Y + 1.05, vz, C_STEEL, MAT_STEEL);
    city.addBox(0.08, 1.1, 1.1, 15.02, MIDNIGHT_SUB_Y + 1.25, vz, vendGlows[vi], MAT_NEON);
  });
  solids.boxes.push({ minX: 14.9, maxX: 16.4, minZ: 2.7, maxZ: 8.1, minY: MIDNIGHT_SUB_Y, maxY: MIDNIGHT_SUB_Y + 2.2 });

  // =========================================================================
  // 4. 2F SKY-OVERPASS, 3F CATWALK MAZE & 4F LO-FI ROOFTOP BAR!
  // =========================================================================
  for (const d of MIDNIGHT_DECKS) {
    if (d.y < 0) continue;
    const w = d.maxX - d.minX;
    const len = d.maxZ - d.minZ;
    const cx = (d.minX + d.maxX) * 0.5;
    const cz = (d.minZ + d.maxZ) * 0.5;
    const mat = d.y === MIDNIGHT_ROOF_Y ? MAT_CEDAR : d.y === MIDNIGHT_F3_Y ? MAT_RUST : MAT_STEEL;
    const col = d.y === MIDNIGHT_ROOF_Y ? C_CEDAR : d.y === MIDNIGHT_F3_Y ? C_RUST : C_STEEL;
    const glow = d.y === MIDNIGHT_ROOF_Y ? N_AMBER : d.y === MIDNIGHT_F3_Y ? N_PINK : N_CYAN;

    city.addBox(w, 0.22, len, cx, d.y - 0.11, cz, col, mat);
    city.addBox(w + 0.08, 0.07, 0.08, cx, d.y - 0.16, d.minZ, glow, MAT_NEON);
    city.addBox(w + 0.08, 0.07, 0.08, cx, d.y - 0.16, d.maxZ, glow, MAT_NEON);

    if (d.id === 'f2-north-bridge' || d.id === 'f2-south-bridge') {
      city.addBox(12.6, 0.92, 0.08, 0, d.y + 0.46, d.minZ + 0.08, C_STEEL, MAT_STEEL);
      city.addBox(12.6, 0.92, 0.08, 0, d.y + 0.46, d.maxZ - 0.08, C_STEEL, MAT_STEEL);
    }
  }

  // 4F LO-FI MIDNIGHT ROOFTOP BAR (Y = +13.2 m!)
  city.addBox(9.2, 1.02, 1.15, 4.2, MIDNIGHT_ROOF_Y + 0.51, -14.4, C_CEDAR, MAT_CEDAR);
  city.addBox(9.4, 0.08, 1.25, 4.2, MIDNIGHT_ROOF_Y + 1.05, -14.4, N_AMBER, MAT_NEON);
  for (const px of [-0.4, 8.8]) {
    city.addBox(0.16, 3.2, 0.16, px, MIDNIGHT_ROOF_Y + 1.6, -15.4, C_STEEL, MAT_STEEL);
    city.addBox(0.16, 3.2, 0.16, px, MIDNIGHT_ROOF_Y + 1.6, -13.0, C_STEEL, MAT_STEEL);
  }
  city.addBox(9.8, 0.14, 2.8, 4.2, MIDNIGHT_ROOF_Y + 3.22, -14.2, C_CEDAR, MAT_CEDAR);
  for (let lx = 0.6; lx <= 7.8; lx += 1.8) {
    city.addSphere(0.19, 8, 6, lx, MIDNIGHT_ROOF_Y + 2.82, -13.1, N_SHOJI, MAT_NEON);
  }
  city.addBox(22.8, 0.95, 0.1, 4.2, MIDNIGHT_ROOF_Y + 0.48, -15.92, C_STEEL, MAT_STEEL);
  city.addBox(22.8, 0.95, 0.1, 4.2, MIDNIGHT_ROOF_Y + 0.48, -7.48, C_STEEL, MAT_STEEL);
  city.addBox(0.1, 0.95, 8.5, 15.52, MIDNIGHT_ROOF_Y + 0.48, -11.7, C_STEEL, MAT_STEEL);
  solids.boxes.push(
    { minX: -0.5, maxX: 8.9, minZ: -15.1, maxZ: -13.7, minY: MIDNIGHT_ROOF_Y, maxY: MIDNIGHT_ROOF_Y + 1.6 },
    { minX: -7.2, maxX: 15.6, minZ: -16.05, maxZ: -15.75, minY: MIDNIGHT_ROOF_Y, maxY: MIDNIGHT_ROOF_Y + 1.2 },
    { minX: -7.2, maxX: 15.6, minZ: -7.65, maxZ: -7.35, minY: MIDNIGHT_ROOF_Y, maxY: MIDNIGHT_ROOF_Y + 1.2 },
    { minX: 15.35, maxX: 15.65, minZ: -16.0, maxZ: -7.4, minY: MIDNIGHT_ROOF_Y, maxY: MIDNIGHT_ROOF_Y + 1.2 },
  );

  // =========================================================================
  // 5. SCULPTED NEO-TOKYO OUTER SKYLINE (Torii Arches, Pagodas & Prism Spires — ZERO GLBs!)
  // =========================================================================
  // Two grand luminous Avenue Torii Arches framing the Entrance & Exit portals
  for (const tz of [-26.8, 26.8]) {
    for (const sx of [-5.2, 5.2]) {
      city.addPrism(0.42, 0.34, 8.2, 8, sx, 4.1, tz, C_RUST, MAT_RUST);
    }
    city.addBox(12.6, 0.55, 0.72, 0, 8.35, tz, C_RUST, MAT_RUST);
    city.addBox(11.4, 0.28, 0.45, 0, 7.1, tz, C_STEEL, MAT_STEEL);
    city.addBox(12.8, 0.14, 0.16, 0, 8.0, tz, N_PINK, MAT_NEON);
  }
  // 4 Sculpted Twisted Neo-Tokyo Pagoda Landmarks on the 4 skyline corners
  const pagodas: Array<[number, number, RGB]> = [
    [-30, -24, N_AMBER],
    [30, -24, N_CYAN],
    [-30, 24, N_PINK],
    [30, 24, N_AMBER],
  ];
  for (const [px, pz, glow] of pagodas) {
    for (let tier = 0; tier < 5; tier++) {
      const y = tier * 5.2 + 2.6;
      const w = 6.2 - tier * 0.85;
      const rot = tier * 0.22;
      city.addBox(w, 4.4, w, px, y, pz, C_CONCRETE_DARK, MAT_CONCRETE, rot);
      city.addBox(w + 1.5, 0.26, w + 1.5, px, y + 2.25, pz, C_STEEL, MAT_STEEL, rot);
      city.addBox(w + 1.56, 0.12, w + 1.56, px, y + 2.1, pz, glow, MAT_NEON, rot);
    }
    city.addPrism(0.55, 0.08, 6.0, 6, px, 29.0, pz, glow, MAT_NEON);
  }
  // 4 Faceted Solstice Prism Spires along the outer East/West skyline
  const prisms: Array<[number, number, RGB]> = [
    [-36, -12, N_CYAN],
    [36, -12, N_PINK],
    [-36, 12, N_AMBER],
    [36, 12, N_CYAN],
  ];
  for (const [px, pz, glow] of prisms) {
    city.addPrism(3.4, 1.5, 24.0, 6, px, 12.0, pz, C_GLASS, MAT_GLASS, 0.35);
    city.addPrism(1.6, 0.2, 8.0, 6, px, 28.0, pz, glow, MAT_NEON, 0.35);
    city.addBox(0.18, 22.0, 0.18, px, 12.0, pz + 2.8, glow, MAT_NEON);
  }

  // =========================================================================
  // 6. THREE RETRO CRT ARCADE CABINETS (Static bodies + Dynamic animated screens!)
  // =========================================================================
  ARCADE_CABINETS.forEach((cab, idx) => {
    const accent = hexToLinearRgb(cab.accent);
    const hdrAccent: RGB = [accent[0] * 1.45, accent[1] * 1.45, accent[2] * 1.45];
    const cs = Math.cos(cab.ry), sn = Math.sin(cab.ry);
    const loc = (lx: number, ly: number, lz: number): [number, number, number] => [
      cab.x + lx * cs + lz * sn,
      cab.y + ly,
      cab.z - lx * sn + lz * cs,
    ];
    city.addBox(0.78, 1.78, 0.72, ...loc(0, 0.89, 0), C_CONCRETE_DARK, MAT_CONCRETE, cab.ry);
    city.addBox(0.82, 0.14, 0.42, ...loc(0, 0.94, 0.36), C_STEEL, MAT_STEEL, cab.ry);
    city.addBox(0.08, 0.14, 0.08, ...loc(-0.18, 1.06, 0.42), N_PINK, MAT_NEON, cab.ry);
    city.addBox(0.72, 0.22, 0.08, ...loc(0, 1.72, 0.36), hdrAccent, MAT_NEON, cab.ry);
    // Live glowing CRT screen in the dynamic buffer (animated scanlines in WGSL!)
    dyn.addBox(0.62, 0.48, 0.08, ...loc(0, 1.32, 0.36), hdrAccent, MAT_NEON, cab.ry, DYN_CRT_BASE + idx);

    solids.boxes.push({
      minX: cab.x - 0.55,
      maxX: cab.x + 0.55,
      minZ: cab.z - 0.55,
      maxZ: cab.z + 0.55,
      minY: cab.y,
      maxY: cab.y + 1.9,
    });
  });

  // =========================================================================
  // 7. 28 ARTISTIC TOKYO POSTERS & SPRAY-PAINT GRAFFITI MURALS (1 Atlas!)
  // =========================================================================
  const posterPlacements: ReadonlyArray<[number, number, number, number, number, number, number]> = [
    // Street-level alleys & crosswalk
    [4, -16.72, 2.3, -11.8, Math.PI / 2, 3.2, 2.4],
    [5, -16.72, 2.2, 11.4, Math.PI / 2, 2.6, 2.6],
    [6, 16.72, 2.4, -11.6, -Math.PI / 2, 3.0, 2.4],
    [7, 16.72, 2.3, 11.6, -Math.PI / 2, 2.8, 2.6],
    [0, -6.32, 2.1, -16.8, Math.PI / 2, 1.4, 1.9],
    [2, -6.32, 2.1, 21.6, Math.PI / 2, 1.4, 1.9],
    [10, 6.32, 2.2, -16.8, -Math.PI / 2, 1.4, 1.9],
    [11, 6.32, 2.2, 21.6, -Math.PI / 2, 1.4, 1.9],
    [8, -12.48, 2.1, -16.8, -Math.PI / 2, 1.5, 1.9],
    [9, -12.48, 2.1, 21.8, -Math.PI / 2, 1.5, 1.9],
    [3, -6.52, 2.4, -30.8, Math.PI / 2, 1.6, 2.1],
    [0, 6.52, 2.4, 30.8, -Math.PI / 2, 1.6, 2.1],
    // Subway Concourse & Underground Bars (Y = -4.2 m!)
    [1, -4.0, MIDNIGHT_SUB_Y + 2.0, -16.3, 0, 2.4, 1.8],
    [1, 4.0, MIDNIGHT_SUB_Y + 2.0, -16.3, 0, 2.4, 1.8],
    [11, 0.0, MIDNIGHT_SUB_Y + 2.4, -16.3, 0, 2.2, 1.4],
    [2, -16.38, MIDNIGHT_SUB_Y + 2.0, 8.8, Math.PI / 2, 1.6, 2.0],
    [3, -16.38, MIDNIGHT_SUB_Y + 2.0, -0.5, Math.PI / 2, 1.6, 2.0],
    [5, -16.38, MIDNIGHT_SUB_Y + 2.0, 14.5, Math.PI / 2, 2.2, 2.2],
    [9, 16.38, MIDNIGHT_SUB_Y + 2.0, -4.2, -Math.PI / 2, 1.8, 2.2],
    [4, 16.38, MIDNIGHT_SUB_Y + 2.0, 12.2, -Math.PI / 2, 2.8, 2.2],
    [6, 0.0, MIDNIGHT_SUB_Y + 2.0, 18.88, Math.PI, 3.2, 2.2],
    [10, -8.5, MIDNIGHT_SUB_Y + 2.0, 18.88, Math.PI, 1.8, 2.1],
    [7, 8.5, MIDNIGHT_SUB_Y + 2.0, 18.88, Math.PI, 2.0, 2.1],
    // 2F, 3F & Lo-Fi Rooftop Bar Posters
    [8, -12.32, MIDNIGHT_F2_Y + 1.8, -14.5, Math.PI / 2, 1.5, 1.9],
    [4, 12.32, MIDNIGHT_F2_Y + 1.8, 14.5, -Math.PI / 2, 2.2, 1.8],
    [0, -12.32, MIDNIGHT_F3_Y + 1.8, -14.8, Math.PI / 2, 1.5, 1.9],
    [8, 4.2, MIDNIGHT_ROOF_Y + 2.1, -15.5, 0, 2.4, 1.5],
    [3, 15.38, MIDNIGHT_ROOF_Y + 1.7, -11.5, -Math.PI / 2, 1.6, 1.8],
  ];
  for (const [tile, px, py, pz, ry, pw, ph] of posterPlacements) {
    posters.addPoster(tile, px, py, pz, ry, pw, ph);
  }

  // =========================================================================
  // 8. DYNAMIC GPU-ANIMATED ENTITIES (1 Single Draw Call!)
  // =========================================================================
  // 8a. 3-Car Tokyo Underground Subway Train (local origin X = 0, translated by G.subway.x in VS!)
  for (let car = -1; car <= 1; car++) {
    const ox = car * 10.6;
    dyn.addBox(10.0, 2.85, 2.65, ox, MIDNIGHT_SUB_Y + 1.05, SUBWAY_TRACK_Z, C_TRAIN_BODY, MAT_STEEL, 0, DYN_SUBWAY);
    dyn.addBox(10.08, 0.22, 2.72, ox, MIDNIGHT_SUB_Y + 0.56, SUBWAY_TRACK_Z, N_CYAN, MAT_NEON, 0, DYN_SUBWAY);
    dyn.addBox(8.6, 0.95, 2.72, ox, MIDNIGHT_SUB_Y + 1.48, SUBWAY_TRACK_Z, N_SHOJI, MAT_NEON, 0, DYN_SUBWAY);
  }

  // 8b. Street-Level Electro-Streetcar (local origin X = 0, translated by G.trolley.x + dissolved at Block 32!)
  dyn.addBox(7.8, 2.35, 2.25, 0, 1.52, TROLLEY_TRACK_Z, C_TROLLEY_BODY, MAT_STEEL, 0, DYN_TROLLEY);
  dyn.addBox(7.2, 0.32, 2.05, 0, 2.86, TROLLEY_TRACK_Z, C_TROLLEY_ROOF, MAT_STEEL, 0, DYN_TROLLEY);
  dyn.addBox(6.8, 0.92, 2.32, 0, 1.78, TROLLEY_TRACK_Z, N_SHOJI, MAT_NEON, 0, DYN_TROLLEY); // warm cabin windows
  dyn.addBox(7.92, 0.16, 2.3, 0, 0.82, TROLLEY_TRACK_Z, N_CYAN, MAT_NEON, 0, DYN_TROLLEY);   // cyan side rail glow
  dyn.addBox(0.18, 0.34, 1.4, -3.95, 0.95, TROLLEY_TRACK_Z, N_AMBER, MAT_NEON, 0, DYN_TROLLEY); // West headlights
  dyn.addBox(0.18, 0.28, 1.4, 3.95, 0.95, TROLLEY_TRACK_Z, N_PINK, MAT_NEON, 0, DYN_TROLLEY);   // East taillights
  // Roof pantograph diamond
  dyn.addBox(1.4, 0.12, 1.2, 0, 3.65, TROLLEY_TRACK_Z, C_STEEL, MAT_STEEL, 0, DYN_TROLLEY);
  dyn.addBox(0.1, 0.72, 0.1, -0.4, 3.3, TROLLEY_TRACK_Z, C_STEEL, MAT_STEEL, 0, DYN_TROLLEY);
  dyn.addBox(0.1, 0.72, 0.1, 0.4, 3.3, TROLLEY_TRACK_Z, C_STEEL, MAT_STEEL, 0, DYN_TROLLEY);

  // 8c. Spinning Lo-Fi Rooftop Bar Vinyl Record (local coords centered around 0, placed at (1.2, 14.3, -14.3) in VS!)
  dyn.addPrism(0.27, 0.27, 0.03, 14, 0, 0, 0, C_CONCRETE_DARK, MAT_STEEL, 0, DYN_VINYL);
  dyn.addPrism(0.09, 0.09, 0.04, 10, 0, 0.005, 0, N_AMBER, MAT_NEON, 0, DYN_VINYL);
  dyn.addBox(0.18, 0.018, 0.03, 0.11, 0.025, 0, N_WHITE, MAT_NEON, 0, DYN_VINYL);

  // 8d. Eight Hidden Midnight Cats perched across all 4 elevations (tails sway in VS!)
  HIDDEN_CATS.forEach((cat, idx) => {
    const fur = hexToLinearRgb(cat.coat);
    const eyeRaw = hexToLinearRgb(cat.eyeColor);
    const eye: RGB = [eyeRaw[0] * 1.6, eyeRaw[1] * 1.6, eyeRaw[2] * 1.6];
    const cs = Math.cos(cat.ry), sn = Math.sin(cat.ry);
    const loc = (lx: number, ly: number, lz: number): [number, number, number] => [
      cat.x + lx * cs + lz * sn,
      cat.y + ly,
      cat.z - lx * sn + lz * cs,
    ];
    const bodyGroup = DYN_CAT_BODY_BASE + idx;
    const tailGroup = DYN_CAT_TAIL_BASE + idx;
    // Curled body, head, pointed ears & glowing nocturnal eyes
    dyn.addBox(0.22, 0.2, 0.36, ...loc(0, 0.12, 0), fur, MAT_CONCRETE, cat.ry, bodyGroup);
    dyn.addSphere(0.11, 8, 6, ...loc(0, 0.25, 0.18), fur, MAT_CONCRETE, bodyGroup);
    dyn.addPrism(0.04, 0.005, 0.09, 4, ...loc(-0.055, 0.36, 0.18), fur, MAT_CONCRETE, cat.ry, bodyGroup);
    dyn.addPrism(0.04, 0.005, 0.09, 4, ...loc(0.055, 0.36, 0.18), fur, MAT_CONCRETE, cat.ry, bodyGroup);
    dyn.addSphere(0.022, 5, 4, ...loc(-0.042, 0.265, 0.275), eye, MAT_NEON, bodyGroup);
    dyn.addSphere(0.022, 5, 4, ...loc(0.042, 0.265, 0.275), eye, MAT_NEON, bodyGroup);
    // Tail stored in world position; vertex shader swishes top vertices gently around cat's base!
    dyn.addBox(0.042, 0.34, 0.042, ...loc(0, 0.3, -0.2), fur, MAT_CONCRETE, cat.ry, tailGroup);
  });

  // 8e. Block 32 Player Polygon-Glitch Wireframe Cage (local coords around origin, centered on G.playerPos in VS!)
  dyn.addOctaCage(1.75, 0.028, N_CYAN, DYN_GLITCH_SHELL);
  dyn.addOctaCage(2.35, 0.024, N_PINK, DYN_GLITCH_SHELL);

  return {
    city: city.finish(),
    posters: posters.finish(),
    dynamic: dyn.finish(),
    solids,
  };
}

let cachedSceneData: MidnightWeftSceneData | null = null;
export function getMidnightWeftSceneData(): MidnightWeftSceneData {
  if (!cachedSceneData) {
    cachedSceneData = buildMidnightWeftMeshes();
  }
  return cachedSceneData;
}

/**
 * Generates the single 512x512 Artistic Tokyo Poster & Street Graffiti Atlas (4 cols x 3 rows = 12 artworks)
 * ready for direct `tex.writeImage(canvas)` upload into WebGPU `rgba8unorm-srgb`.
 */
export function createPosterGraffitiCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#090c14';
  ctx.fillRect(0, 0, 512, 512);
  const cw = 128;
  const ch = Math.floor(512 / 3); // 170

  const drawTile = (col: number, row: number, fn: (x: number, y: number, w: number, h: number) => void) => {
    const x = col * cw;
    const y = row * ch;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 2, y + 2, cw - 4, ch - 4);
    ctx.clip();
    fn(x + 2, y + 2, cw - 4, ch - 4);
    ctx.restore();
  };

  // 0: Vintage Lo-Fi Tape Poster (深夜 LO-FI)
  drawTile(0, 0, (x, y, w, h) => {
    ctx.fillStyle = '#140c1f';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.42, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#140c1f';
    ctx.fillRect(x + 12, y + h * 0.44, w - 24, 6);
    ctx.fillRect(x + 12, y + h * 0.52, w - 24, 4);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('深夜 LO-FI', x + w / 2, y + h * 0.78);
    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('SIDE A • 02:14', x + w / 2, y + h * 0.9);
  });

  // 1: Tokyo Metro Subway Route Map Poster
  drawTile(1, 0, (x, y, w, h) => {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, w, 26);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TOKYO METRO 09', x + w / 2, y + 17);
    const lines: Array<[string, number, number, number, number]> = [
      ['#e11d48', 16, 48, 108, 128],
      ['#0284c7', 16, 120, 108, 52],
      ['#d97706', 20, 88, 106, 88],
      ['#10b981', 64, 34, 64, 152],
    ];
    for (const [col, x1, y1, x2, y2] of lines) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + x1, y + y1);
      ctx.lineTo(x + x2, y + y2);
      ctx.stroke();
    }
    for (const [sx, sy] of [[64, 88], [38, 68], [88, 110], [64, 134]]) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + sx, y + sy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  });

  // 2: Yoru Bar B1F Poster
  drawTile(2, 0, (x, y, w, h) => {
    ctx.fillStyle = '#1f090d';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 58, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 28px serif';
    ctx.textAlign = 'center';
    ctx.fillText('夜酒', x + w / 2, y + 68);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('YORU BAR B1F', x + w / 2, y + 124);
    ctx.fillStyle = '#fda4af';
    ctx.font = '11px monospace';
    ctx.fillText('OPEN TIL DAWN', x + w / 2, y + 144);
  });

  // 3: Cassette 88 Vinyl Poster
  drawTile(3, 0, (x, y, w, h) => {
    ctx.fillStyle = '#07171f';
    ctx.fillRect(x, y, w, h);
    for (let r = 40; r >= 12; r -= 7) {
      ctx.strokeStyle = r === 12 ? '#f59e0b' : '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 66, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CASSETTE 88', x + w / 2, y + 132);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    ctx.fillText('ANALOG • RAIN', x + w / 2, y + 150);
  });

  // 4: DRIFT Graffiti Mural
  drawTile(0, 1, (x, y, w, h) => {
    ctx.fillStyle = '#11151f';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 120);
    ctx.quadraticCurveTo(x + 60, y + 20, x + 112, y + 115);
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.font = 'italic bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DRIFT', x + w / 2, y + 92);
    ctx.fillStyle = '#fde047';
    for (let d = 0; d < 6; d++) {
      ctx.fillRect(x + 22 + d * 16, y + 102, 3, 18 + (d % 3) * 14);
    }
  });

  // 5: Street-Art Cat Stencil Mural (NEKO 09)
  drawTile(1, 1, (x, y, w, h) => {
    ctx.fillStyle = '#12131c';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x + 62, y + 86, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 36, y + 66);
    ctx.lineTo(x + 32, y + 32);
    ctx.lineTo(x + 56, y + 58);
    ctx.moveTo(x + 88, y + 66);
    ctx.lineTo(x + 92, y + 32);
    ctx.lineTo(x + 68, y + 58);
    ctx.fill();
    ctx.fillStyle = '#090c14';
    ctx.fillRect(x + 48, y + 78, 8, 5);
    ctx.fillRect(x + 68, y + 78, 8, 5);
    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEKO • 09', x + w / 2, y + 144);
  });

  // 6: STATIC SKY Spray Graffiti
  drawTile(2, 1, (x, y, w, h) => {
    ctx.fillStyle = '#10141f';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(x + 10, y + 30, w - 20, 44);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 18, y + 82, w - 36, 36);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'italic bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STATIC', x + w / 2, y + 60);
    ctx.fillStyle = '#0f172a';
    ctx.fillText('SKY', x + w / 2, y + 108);
  });

  // 7: GHOST 24H Spray Mural
  drawTile(3, 1, (x, y, w, h) => {
    ctx.fillStyle = '#141118';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 70, 34, Math.PI, 0);
    ctx.lineTo(x + w / 2 + 34, y + 124);
    ctx.lineTo(x + w / 2 - 34, y + 124);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('24H RAIN', x + w / 2, y + 148);
  });

  // 8: Rooftop Lo-Fi Bar Neon Sign
  drawTile(0, 2, (x, y, w, h) => {
    ctx.fillStyle = '#1a1019';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 8, y + 14, w - 16, h - 28);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ROOFTOP', x + w / 2, y + 58);
    ctx.fillStyle = '#f472b6';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('LO-FI', x + w / 2, y + 92);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '13px monospace';
    ctx.fillText('4F BAR ▲', x + w / 2, y + 128);
  });

  // 9: Retro Arcade Cabinet Flyer
  drawTile(1, 2, (x, y, w, h) => {
    ctx.fillStyle = '#0b1024';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    for (let gy = 20; gy < h - 20; gy += 16) {
      ctx.beginPath();
      ctx.moveTo(x + 8, y + gy);
      ctx.lineTo(x + w - 8, y + gy);
      ctx.stroke();
    }
    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ARCADE', x + w / 2, y + 72);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('100 YEN', x + w / 2, y + 104);
    ctx.fillStyle = '#67e8f9';
    ctx.font = '11px monospace';
    ctx.fillText('INSERT COIN', x + w / 2, y + 136);
  });

  // 10: Rain & Night Kanji Art Poster
  drawTile(2, 2, (x, y, w, h) => {
    ctx.fillStyle = '#0d1624';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 42px serif';
    ctx.textAlign = 'center';
    ctx.fillText('雨', x + w / 2, y + 66);
    ctx.fillStyle = '#f472b6';
    ctx.fillText('夜', x + w / 2, y + 122);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px monospace';
    ctx.fillText('SECTOR 09', x + w / 2, y + 150);
  });

  // 11: Subway Entrance Arrow Sign
  drawTile(3, 2, (x, y, w, h) => {
    ctx.fillStyle = '#091521';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(x + 6, y + 12, w - 12, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('▼ SUBWAY', x + w / 2, y + 33);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('地下鉄', x + w / 2, y + 84);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '12px monospace';
    ctx.fillText('LINE 09 • B1F', x + w / 2, y + 124);
  });

  return canvas;
}
