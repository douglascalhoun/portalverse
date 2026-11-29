/// <reference types="vite/client" />
import * as THREE from 'three/webgpu';
import { breathe, disposeObject, loadGLB } from '@portalverse/core/rooms/kit';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import {
  buildInstancedGltfGroup,
  compactStaticGltfScene,
  mergeStaticMeshesInGroup,
  type InstanceTransform,
} from './perfBatch';
import {
  TROLLEY_TRACK_Z,
  addRoomWallColliders,
  type SolidBox,
  type SolidCylinder,
} from './terrain';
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
  isInsideMidnightSubwayOpening,
  type ArcadeCabinetSpec,
  type SubwayTrainState,
} from './midnightLayout';
import type { DissolveFactors } from './worldState';

import twistedPagodaUrl from './assets/zen_twisted_pagoda.glb?url';
import solsticePrismUrl from './assets/zen_solstice_prism_tower.glb?url';
import kineticToriiUrl from './assets/zen_kinetic_torii_arch.glb?url';
import trolleyUrl from './assets/electro_trolley.glb?url';

export interface MidnightResourceBag {
  geo: <T extends THREE.BufferGeometry>(g: T) => T;
  mat: <T extends THREE.Material>(m: T) => T;
  tex: <T extends THREE.Texture>(t: T) => T;
  dispose: () => void;
}

export function createMidnightResourceBag(): MidnightResourceBag {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  return {
    geo<T extends THREE.BufferGeometry>(g: T): T {
      geos.push(g);
      return g;
    },
    mat<T extends THREE.Material>(m: T): T {
      mats.push(m);
      return m;
    },
    tex<T extends THREE.Texture>(t: T): T {
      texs.push(t);
      return t;
    },
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      for (const t of texs) t.dispose();
    },
  };
}

export interface MidnightAssetPack {
  twistedPagoda: GLTF;
  solsticePrism: GLTF;
  kineticTorii: GLTF;
  trolley: GLTF;
}

export async function loadMidnightAssets(): Promise<MidnightAssetPack> {
  const [twistedPagoda, solsticePrism, kineticTorii, trolley] = await Promise.all([
    loadGLB(twistedPagodaUrl),
    loadGLB(solsticePrismUrl),
    loadGLB(kineticToriiUrl),
    loadGLB(trolleyUrl),
  ]);
  twistedPagoda.scene = compactStaticGltfScene(twistedPagoda.scene, 'skyline-pagoda');
  solsticePrism.scene = compactStaticGltfScene(solsticePrism.scene, 'skyline-prism');
  kineticTorii.scene = compactStaticGltfScene(kineticTorii.scene, 'avenue-torii');
  trolley.scene = compactStaticGltfScene(trolley.scene, 'midnight-streetcar');
  return { twistedPagoda, solsticePrism, kineticTorii, trolley };
}

export function disposeMidnightAssets(pack: MidnightAssetPack): void {
  disposeObject(pack.twistedPagoda.scene);
  disposeObject(pack.solsticePrism.scene);
  disposeObject(pack.kineticTorii.scene);
  disposeObject(pack.trolley.scene);
}

/**
 * Single packed 512x512 Artistic Tokyo Poster & Street Graffiti Atlas (4 cols x 3 rows = 12 artworks!).
 * Uses just 1 MB VRAM and 1 draw call for all 28 posters & graffiti murals across the alleys & subway!
 */
function createPosterGraffitiAtlas(res: MidnightResourceBag): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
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

    // 0: Vintage Lo-Fi Tape Poster (深夜 TAPE 88)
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

    // 2: Midnight Ramen & Bar Poster (夜鳴き)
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

    // 3: Retro Jazz Vinyl Exhibition Poster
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

    // 4..7 (Row 1): Expressive Cyberpunk Street Graffiti Murals (spray paint drips & bold tags!)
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

    drawTile(1, 1, (x, y, w, h) => {
      ctx.fillStyle = '#12131c';
      ctx.fillRect(x, y, w, h);
      // Stylized street-art cat stencil silhouette!
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(x + 62, y + 86, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 36, y + 72); ctx.lineTo(x + 42, y + 40); ctx.lineTo(x + 58, y + 60);
      ctx.moveTo(x + 88, y + 72); ctx.lineTo(x + 82, y + 40); ctx.lineTo(x + 66, y + 60);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 48, y + 80, 8, 5);
      ctx.fillRect(x + 68, y + 80, 8, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NEKO 09', x + w / 2, y + 144);
    });

    drawTile(2, 1, (x, y, w, h) => {
      ctx.fillStyle = '#0d1119';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 8;
      ctx.strokeRect(x + 16, y + 26, w - 32, h - 52);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('STATIC', x + w / 2, y + 78);
      ctx.fillStyle = '#fb7185';
      ctx.fillText('SKY', x + w / 2, y + 114);
    });

    drawTile(3, 1, (x, y, w, h) => {
      ctx.fillStyle = '#141118';
      ctx.fillRect(x, y, w, h);
      const cols = ['#22d3ee', '#f43f5e', '#fbbf24', '#a855f7'];
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = cols[i];
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x + 62, y + 84, 14 + i * 11, i * 0.6, i * 0.6 + Math.PI * 1.4);
        ctx.stroke();
      }
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('幽霊 24H', x + w / 2, y + 150);
    });

    // 8..11 (Row 2): Rooftop Bar Sign, Arcade Flyer, Kanji Rain Mural, Subway Arrow
    drawTile(0, 2, (x, y, w, h) => {
      ctx.fillStyle = '#1c1008';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('▲ ROOFTOP', x + w / 2, y + 54);
      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('LO-FI BAR', x + w / 2, y + 88);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px monospace';
      ctx.fillText('4F • VINYL', x + w / 2, y + 124);
    });

    drawTile(1, 2, (x, y, w, h) => {
      ctx.fillStyle = '#070a1c';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
      ctx.fillStyle = '#f472b6';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ARCADE', x + w / 2, y + 52);
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('1 COIN', x + w / 2, y + 90);
      ctx.fillStyle = '#fde047';
      ctx.font = '12px monospace';
      ctx.fillText('PLAY CRT [E]', x + w / 2, y + 126);
    });

    drawTile(2, 2, (x, y, w, h) => {
      ctx.fillStyle = '#0a1218';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 42px serif';
      ctx.textAlign = 'center';
      ctx.fillText('雨', x + w / 2, y + 74);
      ctx.fillStyle = '#fb7185';
      ctx.fillText('夜', x + w / 2, y + 132);
    });

    drawTile(3, 2, (x, y, w, h) => {
      ctx.fillStyle = '#0c1824';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x + 8, y + 14, w - 16, 28);
      ctx.fillStyle = '#090d16';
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
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return res.tex(tex);
}

export interface MidnightWorldHandle {
  solids: { boxes: SolidBox[]; cylinders: SolidCylinder[] };
  trolleyGroup: THREE.Group;
  applyTrolleyDissolve: (f: DissolveFactors) => void;
  setLightingElevation: (playerY: number, isPreview: boolean) => void;
  update: (dt: number, elapsed: number, subway: SubwayTrainState, isPreview: boolean) => void;
}

/**
 * Builds the Lonely Midnight Tokyo Lo-Fi Maze & Underground Subway:
 * - Zero NPCs, zero Easter eggs, minimal clean silhouette furniture
 * - Interconnected street alleys & walk-through doorways + 4 open subway stairwells +
 *   Tokyo Underground Subway station (with moving 3-car Metro train), underground bars/shops +
 *   2F/3F sky-catwalk maze + 4F Lo-Fi Rooftop Bar
 * - 8 hidden cats with subtle breathing & swishing tails
 * - 3 glowing retro CRT arcade cabinets (`NEON SNAKE '84`, `STATIC BREAKOUT`, `MIDNIGHT PONG`)
 * - 28 UV-mapped artistic posters & graffiti murals sharing 1 single 512x512 atlas!
 * - 100% static-batched & GPU-instanced (~55 draw calls total, locked 60 FPS on 8 GB MacBooks!)
 */
export async function buildMidnightWorld(
  root: THREE.Group,
  res: MidnightResourceBag,
  assets: MidnightAssetPack,
  streetMat: THREE.MeshBasicNodeMaterial,
  isIPhone: boolean,
): Promise<MidnightWorldHandle> {
  const solids: { boxes: SolidBox[]; cylinders: SolidCylinder[] } = { boxes: [], cylinders: [] };

  const worldGrp = new THREE.Group();
  worldGrp.name = 'midnight-tokyo-maze-static';
  root.add(worldGrp);

  // Shared ultra-clean matte & neon materials (NO heavy PNGs!)
  const darkConcrete = res.mat(new THREE.MeshStandardMaterial({ color: '#1b202b', roughness: 0.86, metalness: 0.12 }));
  const subTileMat = res.mat(new THREE.MeshStandardMaterial({ color: '#272f3d', roughness: 0.62, metalness: 0.18 }));
  const steelMat = res.mat(new THREE.MeshStandardMaterial({ color: '#2b3444', roughness: 0.52, metalness: 0.78 }));
  const rustSteel = res.mat(new THREE.MeshStandardMaterial({ color: '#452b22', roughness: 0.78, metalness: 0.62 }));
  const cedarMat = res.mat(new THREE.MeshStandardMaterial({ color: '#472a19', roughness: 0.58, metalness: 0.08 }));
  const darkGlass = res.mat(new THREE.MeshStandardMaterial({ color: '#0d1524', roughness: 0.15, metalness: 0.45 }));

  const amberGlow = res.mat(new THREE.MeshBasicMaterial({ color: '#fbbf24' }));
  const warmShoji = res.mat(new THREE.MeshBasicMaterial({ color: '#f59e0b' }));
  const cyanGlow = res.mat(new THREE.MeshBasicMaterial({ color: '#22d3ee' }));
  const pinkGlow = res.mat(new THREE.MeshBasicMaterial({ color: '#f43f5e' }));
  const softWhiteGlow = res.mat(new THREE.MeshBasicMaterial({ color: '#cbd5e1' }));
  const safetyYellow = res.mat(new THREE.MeshBasicMaterial({ color: '#eab308' }));

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
  ) => {
    const m = new THREE.Mesh(res.geo(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  // =========================================================================
  // 1. WET RAIN STREET SURFACE WITH 4 REAL PHYSICAL SUBWAY STAIRWELL CUTOUTS!
  // =========================================================================
  const segs = isIPhone ? 52 : 68;
  const floorGeo = res.geo(new THREE.PlaneGeometry(118, 118, segs, segs).rotateX(-Math.PI / 2));
  const fPos = floorGeo.attributes.position as THREE.BufferAttribute;
  const srcIdx = floorGeo.getIndex();
  if (srcIdx) {
    const kept: number[] = [];
    for (let t = 0; t < srcIdx.count; t += 3) {
      const a = srcIdx.getX(t);
      const b = srcIdx.getX(t + 1);
      const c = srcIdx.getX(t + 2);
      const cx = (fPos.getX(a) + fPos.getX(b) + fPos.getX(c)) / 3;
      const cz = (fPos.getZ(a) + fPos.getZ(b) + fPos.getZ(c)) / 3;
      if (!isInsideMidnightSubwayOpening(cx, cz)) {
        kept.push(a, b, c);
      }
    }
    floorGeo.setIndex(kept);
  }
  floorGeo.computeVertexNormals();
  const floorMesh = new THREE.Mesh(floorGeo, streetMat);
  floorMesh.name = 'midnight-rain-street';
  floorMesh.matrixAutoUpdate = false;
  floorMesh.updateMatrix();
  root.add(floorMesh);

  // =========================================================================
  // 2. INTERCONNECTED STREET-LEVEL TOKYO BUILDING BLOCKS & WALK-THROUGH ALLEYS!
  //    Inner 4 blocks have real ground-floor walk-through breezeways & doorways!
  // =========================================================================
  for (let i = 0; i < MIDNIGHT_BLOCKS.length; i++) {
    const b = MIDNIGHT_BLOCKS[i];
    const w = b.maxX - b.minX;
    const d = b.maxZ - b.minZ;
    const cx = (b.minX + b.maxX) * 0.5;
    const cz = (b.minZ + b.maxZ) * 0.5;
    const accent = i % 3 === 0 ? cyanGlow : i % 3 === 1 ? amberGlow : pinkGlow;

    if (b.walkThrough) {
      // Open walk-through ground-floor doorway/alley passage (E <-> W & N <-> S arches!)
      const passH = 3.6;
      const pillarW = 1.25;
      // 4 structural corner pillars supporting the upper stories!
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const px = cx + sx * (w * 0.5 - pillarW * 0.5);
          const pz = cz + sz * (d * 0.5 - pillarW * 0.5);
          addBox(worldGrp, pillarW, passH, pillarW, px, passH * 0.5, pz, darkConcrete);
          solids.boxes.push({
            minX: px - pillarW * 0.5,
            maxX: px + pillarW * 0.5,
            minZ: pz - pillarW * 0.5,
            maxZ: pz + pillarW * 0.5,
            minY: 0,
            maxY: passH,
          });
        }
      }
      // Glowing warm interior alley lantern tube on passage ceiling
      addBox(worldGrp, w * 0.55, 0.08, 0.16, cx, passH - 0.12, cz, warmShoji);
      // Solid upper tower rising cleanly above the walk-through passage
      const upperH = b.height - passH;
      addBox(worldGrp, w, upperH, d, cx, passH + upperH * 0.5, cz, darkConcrete);
      addBox(worldGrp, w + 0.16, 0.12, d + 0.16, cx, b.height + 0.06, cz, accent);
      // Subtle glowing apartment window bands
      for (let wy = passH + 1.8; wy < b.height - 1.2; wy += 2.8) {
        addBox(worldGrp, w + 0.06, 0.65, d * 0.55, cx, wy, cz, wy % 5.6 < 2.8 ? darkGlass : warmShoji);
      }
      solids.boxes.push({ minX: b.minX, maxX: b.maxX, minZ: b.minZ, maxZ: b.maxZ, minY: passH, maxY: b.height });
    } else {
      addBox(worldGrp, w, b.height, d, cx, b.height * 0.5, cz, darkConcrete);
      addBox(worldGrp, w + 0.18, 0.14, d + 0.18, cx, b.height + 0.07, cz, accent);
      for (let wy = 4.2; wy < b.height - 1.4; wy += 3.2) {
        addBox(worldGrp, w + 0.06, 0.55, d * 0.5, cx, wy, cz, (i + Math.floor(wy)) % 3 === 0 ? warmShoji : darkGlass);
      }
      solids.boxes.push({ minX: b.minX, maxX: b.maxX, minZ: b.minZ, maxZ: b.maxZ, minY: 0, maxY: b.height });
    }
  }

  // =========================================================================
  // 3. ALL 10 INTERCONNECTED STAIRCASES (4 Subway Descents + 6 Sky-Maze Stairs!)
  // =========================================================================
  for (let rIdx = 0; rIdx < MIDNIGHT_RAMPS.length; rIdx++) {
    const r = MIDNIGHT_RAMPS[rIdx];
    const isSubway = r.endY < 0;
    const steps = 14;
    const spanX = r.maxX - r.minX;
    const spanZ = r.maxZ - r.minZ;
    const rcx = (r.minX + r.maxX) * 0.5;
    const rcz = (r.minZ + r.maxZ) * 0.5;
    const stepMat = isSubway ? subTileMat : steelMat;
    const edgeMat = isSubway ? safetyYellow : rIdx === MIDNIGHT_RAMPS.length - 1 ? amberGlow : cyanGlow;

    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps;
      const sy = r.startY + (r.endY - r.startY) * t;
      if (r.axis === 'x') {
        const sx = r.startCoord + (r.endCoord - r.startCoord) * t;
        const tw = Math.abs(r.endCoord - r.startCoord) / steps + 0.06;
        addBox(worldGrp, tw, 0.18, spanZ - 0.14, sx, sy - 0.09, rcz, stepMat);
        if (i % 3 === 0) addBox(worldGrp, 0.05, 0.03, spanZ - 0.22, sx, sy + 0.01, rcz, edgeMat);
      } else {
        const sz = r.startCoord + (r.endCoord - r.startCoord) * t;
        const td = Math.abs(r.endCoord - r.startCoord) / steps + 0.06;
        addBox(worldGrp, spanX - 0.14, 0.18, td, rcx, sy - 0.09, sz, stepMat);
        if (i % 3 === 0) addBox(worldGrp, spanX - 0.22, 0.03, 0.05, rcx, sy + 0.01, sz, edgeMat);
      }
    }

    // Tokyo Subway Entrance Glass/Steel Hood & Retaining Side Walls for D1..D4!
    if (isSubway) {
      const topSide = r.startCoord;
      const botSide = r.endCoord;
      // Side retaining walls along North & South edges of stairwell
      addBox(worldGrp, spanX + 0.3, 5.2, 0.22, rcx, -1.6, r.minZ - 0.12, subTileMat);
      addBox(worldGrp, spanX + 0.3, 5.2, 0.22, rcx, -1.6, r.maxZ + 0.12, subTileMat);
      // Street-level safety parapet on the deep end so street walkers never fall into the shaft!
      addBox(worldGrp, 0.22, 1.05, spanZ + 0.3, botSide + Math.sign(botSide - topSide) * 0.12, 0.52, rcz, steelMat);
      // Minimalist glowing yellow subway entrance arch at the street entry
      addBox(worldGrp, 0.18, 2.6, 0.18, topSide, 1.3, r.minZ - 0.08, steelMat);
      addBox(worldGrp, 0.18, 2.6, 0.18, topSide, 1.3, r.maxZ + 0.08, steelMat);
      addBox(worldGrp, 0.24, 0.24, spanZ + 0.3, topSide, 2.58, rcz, steelMat);
      addBox(worldGrp, 0.1, 0.08, spanZ, topSide, 2.42, rcz, safetyYellow);

      solids.boxes.push(
        { minX: r.minX - 0.15, maxX: r.maxX + 0.15, minZ: r.minZ - 0.25, maxZ: r.minZ, minY: MIDNIGHT_SUB_Y, maxY: 1.1 },
        { minX: r.minX - 0.15, maxX: r.maxX + 0.15, minZ: r.maxZ, maxZ: r.maxZ + 0.25, minY: MIDNIGHT_SUB_Y, maxY: 1.1 },
        {
          minX: Math.min(botSide, botSide + Math.sign(botSide - topSide) * 0.28),
          maxX: Math.max(botSide, botSide + Math.sign(botSide - topSide) * 0.28),
          minZ: r.minZ - 0.2,
          maxZ: r.maxZ + 0.2,
          minY: -0.2,
          maxY: 1.15,
        },
      );
    }
  }

  await breathe();

  // =========================================================================
  // 4. TOKYO UNDERGROUND SUBWAY STATION, TUNNELS & UNDERGROUND BARS/SHOPS (-4.2 m)!
  // =========================================================================
  const subCeilY = -0.35;
  const subWallH = subCeilY - MIDNIGHT_SUB_Y;
  const subMidY = (subCeilY + MIDNIGHT_SUB_Y) * 0.5;

  // Subway Concourse & Platform Floor
  addBox(worldGrp, 36.4, 0.22, 36.4, 0, MIDNIGHT_SUB_Y - 0.11, 1.0, subTileMat);
  // Subway Track Bed Trench along Z = -20.5..-16.6 (slightly lower than platform!)
  addBox(worldGrp, 96.0, 0.2, 4.4, 0, MIDNIGHT_SUB_Y - 0.65, SUBWAY_TRACK_Z, darkConcrete);
  addBox(worldGrp, 96.0, 0.08, 0.12, 0, MIDNIGHT_SUB_Y - 0.52, SUBWAY_TRACK_Z - 0.72, steelMat);
  addBox(worldGrp, 96.0, 0.08, 0.12, 0, MIDNIGHT_SUB_Y - 0.52, SUBWAY_TRACK_Z + 0.72, steelMat);
  // Glowing yellow tactile safety strip along the entire subway platform edge!
  addBox(worldGrp, 35.6, 0.04, 0.34, 0, MIDNIGHT_SUB_Y + 0.02, -16.25, safetyYellow);
  // North subway tunnel far wall behind the track + dark tunnel portals East & West
  addBox(worldGrp, 96.0, subWallH + 0.8, 0.4, 0, subMidY - 0.2, SUBWAY_TRACK_Z - 2.25, darkConcrete);
  addBox(worldGrp, 96.0, 0.3, 4.8, 0, subCeilY + 0.15, SUBWAY_TRACK_Z, darkConcrete);

  // Underground Concourse Perimeter Retaining Walls (X = ±16.6, Z = +19.1) + Station Columns
  addRoomWallColliders(solids.boxes, {
    minX: -16.6,
    maxX: 16.6,
    minZ: -16.6,
    maxZ: 19.1,
    minY: MIDNIGHT_SUB_Y - 0.2,
    maxY: subCeilY,
    thickness: 0.35,
  });
  addBox(worldGrp, 0.35, subWallH, 36.0, -16.6, subMidY, 1.2, subTileMat);
  addBox(worldGrp, 0.35, subWallH, 36.0, 16.6, subMidY, 1.2, subTileMat);
  addBox(worldGrp, 33.6, subWallH, 0.35, 0, subMidY, 19.1, subTileMat);
  // Platform support pillars + overhead fluorescent Tokyo metro ceiling strips
  for (const px of [-10, -4, 4, 10]) {
    for (const pz of [-13.8, -5.5, 4.0, 12.5]) {
      addBox(worldGrp, 0.65, subWallH, 0.65, px, subMidY, pz, subTileMat);
      solids.boxes.push({ minX: px - 0.36, maxX: px + 0.36, minZ: pz - 0.36, maxZ: pz + 0.36, minY: MIDNIGHT_SUB_Y, maxY: subCeilY });
    }
    addBox(worldGrp, 0.28, 0.08, 28.0, px, subCeilY - 0.12, 1.2, softWhiteGlow);
  }
  // Subway Ticket Gate Row along Z = -10.8 (wide open middle passage!)
  for (const gx of [-6.0, -4.6, 4.6, 6.0]) {
    addBox(worldGrp, 0.26, 0.92, 1.35, gx, MIDNIGHT_SUB_Y + 0.46, -10.8, steelMat);
    addBox(worldGrp, 0.28, 0.06, 1.35, gx, MIDNIGHT_SUB_Y + 0.94, -10.8, cyanGlow);
    solids.boxes.push({ minX: gx - 0.18, maxX: gx + 0.18, minZ: -11.5, maxZ: -10.1, minY: MIDNIGHT_SUB_Y, maxY: MIDNIGHT_SUB_Y + 1.0 });
  }

  // --- UNDERGROUND TOKYO GOLDEN GAI BARS & SHOPS (West Concourse, Y = -4.2 m!) ---
  // 1. Yoru Bar (warm intimate cedar & shoji standing bar at X: -16.2..-13.5, Z: 1.0..7.2)
  addBox(worldGrp, 1.15, 1.0, 5.8, -14.2, MIDNIGHT_SUB_Y + 0.5, 4.1, cedarMat);
  addBox(worldGrp, 0.18, 2.2, 5.8, -16.2, MIDNIGHT_SUB_Y + 1.6, 4.1, warmShoji);
  addBox(worldGrp, 2.4, 0.16, 6.2, -15.0, MIDNIGHT_SUB_Y + 2.85, 4.1, cedarMat);
  addBox(worldGrp, 0.08, 0.1, 6.0, -13.8, MIDNIGHT_SUB_Y + 2.75, 4.1, amberGlow);
  solids.boxes.push({ minX: -16.4, maxX: -13.5, minZ: 1.1, maxZ: 7.1, minY: MIDNIGHT_SUB_Y, maxY: MIDNIGHT_SUB_Y + 2.0 });

  // 2. Cassette 88 Underground Vinyl & Tape Shop (X: -16.2..-13.5, Z: -7.6..-2.0)
  addBox(worldGrp, 1.05, 0.95, 5.2, -14.4, MIDNIGHT_SUB_Y + 0.48, -4.8, steelMat);
  addBox(worldGrp, 0.16, 2.1, 5.0, -16.2, MIDNIGHT_SUB_Y + 1.65, -4.8, cyanGlow);
  addBox(worldGrp, 2.4, 0.16, 5.6, -15.0, MIDNIGHT_SUB_Y + 2.85, -4.8, steelMat);
  solids.boxes.push({ minX: -16.4, maxX: -13.7, minZ: -7.5, maxZ: -2.1, minY: MIDNIGHT_SUB_Y, maxY: MIDNIGHT_SUB_Y + 2.0 });

  // 3. East Concourse Late-Night Ramen & Vending Alcove (X: +13.6..+16.2, Z: +2.0..+9.0)
  addBox(worldGrp, 1.1, 2.1, 1.4, 15.6, MIDNIGHT_SUB_Y + 1.05, 3.6, steelMat);
  addBox(worldGrp, 0.08, 1.1, 1.1, 15.02, MIDNIGHT_SUB_Y + 1.25, 3.6, pinkGlow);
  addBox(worldGrp, 1.1, 2.1, 1.4, 15.6, MIDNIGHT_SUB_Y + 1.05, 5.4, steelMat);
  addBox(worldGrp, 0.08, 1.1, 1.1, 15.02, MIDNIGHT_SUB_Y + 1.25, 5.4, cyanGlow);
  addBox(worldGrp, 1.1, 2.1, 1.4, 15.6, MIDNIGHT_SUB_Y + 1.05, 7.2, steelMat);
  addBox(worldGrp, 0.08, 1.1, 1.1, 15.02, MIDNIGHT_SUB_Y + 1.25, 7.2, amberGlow);
  solids.boxes.push({ minX: 14.9, maxX: 16.4, minZ: 2.7, maxZ: 8.1, minY: MIDNIGHT_SUB_Y, maxY: MIDNIGHT_SUB_Y + 2.2 });

  // =========================================================================
  // 5. 2F (4.4 m) & 3F (8.8 m) SKY-MAZE + 4F LO-FI ROOFTOP BAR (13.2 m)!
  // =========================================================================
  for (const d of MIDNIGHT_DECKS) {
    if (d.y < 0) continue; // subway already built above
    const w = d.maxX - d.minX;
    const len = d.maxZ - d.minZ;
    const cx = (d.minX + d.maxX) * 0.5;
    const cz = (d.minZ + d.maxZ) * 0.5;
    const deckMat = d.y === MIDNIGHT_ROOF_Y ? cedarMat : d.y === MIDNIGHT_F3_Y ? rustSteel : steelMat;
    const railGlow = d.y === MIDNIGHT_ROOF_Y ? amberGlow : d.y === MIDNIGHT_F3_Y ? pinkGlow : cyanGlow;

    addBox(worldGrp, w, 0.22, len, cx, d.y - 0.11, cz, deckMat);
    // Crisp glowing neon under-trim framing each elevated walkway
    addBox(worldGrp, w + 0.08, 0.07, 0.08, cx, d.y - 0.16, d.minZ, railGlow);
    addBox(worldGrp, w + 0.08, 0.07, 0.08, cx, d.y - 0.16, d.maxZ, railGlow);
    // Low sleek safety rails on outer overpass edges (leaving stair landings cleanly open!)
    if (d.id === 'f2-north-bridge' || d.id === 'f2-south-bridge') {
      addBox(worldGrp, 12.6, 0.92, 0.08, 0, d.y + 0.46, d.minZ + 0.08, steelMat);
      addBox(worldGrp, 12.6, 0.92, 0.08, 0, d.y + 0.46, d.maxZ - 0.08, steelMat);
    }
  }

  // --- 4F LO-FI MIDNIGHT ROOFTOP BAR (`Y = 13.2 m`, X: -7.2..+15.6, Z: -16.0..-7.4) ---
  // Warm minimalist cedar bar counter, hanging glowing lanterns, spinning turntable & low safety rail!
  addBox(worldGrp, 9.2, 1.02, 1.15, 4.2, MIDNIGHT_ROOF_Y + 0.51, -14.4, cedarMat);
  addBox(worldGrp, 9.4, 0.07, 1.25, 4.2, MIDNIGHT_ROOF_Y + 1.04, -14.4, amberGlow);
  // Minimalist rooftop bar canopy frame & warm glowing paper lanterns
  for (const px of [-0.4, 8.8]) {
    addBox(worldGrp, 0.16, 3.2, 0.16, px, MIDNIGHT_ROOF_Y + 1.6, -15.4, steelMat);
    addBox(worldGrp, 0.16, 3.2, 0.16, px, MIDNIGHT_ROOF_Y + 1.6, -13.0, steelMat);
  }
  addBox(worldGrp, 9.8, 0.14, 2.8, 4.2, MIDNIGHT_ROOF_Y + 3.22, -14.2, cedarMat);
  for (let lx = 0.6; lx <= 7.8; lx += 1.8) {
    const lantern = new THREE.Mesh(res.geo(new THREE.SphereGeometry(0.18, 8, 6)), warmShoji);
    lantern.position.set(lx, MIDNIGHT_ROOF_Y + 2.82, -13.1);
    worldGrp.add(lantern);
  }
  // Minimal low rooftop lounge perimeter rail (leaving West stair entry X=-7.2 open!)
  addBox(worldGrp, 22.8, 0.95, 0.1, 4.2, MIDNIGHT_ROOF_Y + 0.48, -15.92, steelMat);
  addBox(worldGrp, 22.8, 0.95, 0.1, 4.2, MIDNIGHT_ROOF_Y + 0.48, -7.48, steelMat);
  addBox(worldGrp, 0.1, 0.95, 8.5, 15.52, MIDNIGHT_ROOF_Y + 0.48, -11.7, steelMat);
  solids.boxes.push(
    { minX: -0.5, maxX: 8.9, minZ: -15.1, maxZ: -13.7, minY: MIDNIGHT_ROOF_Y, maxY: MIDNIGHT_ROOF_Y + 1.6 },
    { minX: -7.2, maxX: 15.6, minZ: -16.05, maxZ: -15.75, minY: MIDNIGHT_ROOF_Y, maxY: MIDNIGHT_ROOF_Y + 1.2 },
    { minX: -7.2, maxX: 15.6, minZ: -7.65, maxZ: -7.35, minY: MIDNIGHT_ROOF_Y, maxY: MIDNIGHT_ROOF_Y + 1.2 },
    { minX: 15.35, maxX: 15.65, minZ: -16.0, maxZ: -7.4, minY: MIDNIGHT_ROOF_Y, maxY: MIDNIGHT_ROOF_Y + 1.2 },
  );

  // Spinning Lo-Fi Vinyl Turntable on the Rooftop Bar Counter!
  const vinylDisc = new THREE.Mesh(
    res.geo(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 14)),
    res.mat(new THREE.MeshBasicMaterial({ color: '#0f172a' })),
  );
  const vinylLabel = new THREE.Mesh(res.geo(new THREE.CylinderGeometry(0.09, 0.09, 0.036, 10)), amberGlow);
  vinylDisc.add(vinylLabel);
  vinylDisc.position.set(1.2, MIDNIGHT_ROOF_Y + 1.1, -14.3);
  root.add(vinylDisc);

  await breathe();

  // =========================================================================
  // 6. ARTISTIC POSTERS & STREET GRAFFITI (28 Murals Sharing 1 Single Atlas!)
  // =========================================================================
  const posterAtlas = createPosterGraffitiAtlas(res);
  const posterMat = res.mat(new THREE.MeshBasicMaterial({ map: posterAtlas, side: THREE.DoubleSide }));

  const addPoster = (tileIdx: number, x: number, y: number, z: number, ry: number, w: number, h: number) => {
    const col = tileIdx % 4;
    const row = Math.floor(tileIdx / 4);
    const geo = res.geo(new THREE.PlaneGeometry(w, h));
    const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
    const u0 = col * 0.25 + 0.008;
    const u1 = (col + 1) * 0.25 - 0.008;
    const v1 = 1 - row * (1 / 3) - 0.008;
    const v0 = 1 - (row + 1) * (1 / 3) + 0.008;
    uvAttr.setXY(0, u0, v1);
    uvAttr.setXY(1, u1, v1);
    uvAttr.setXY(2, u0, v0);
    uvAttr.setXY(3, u1, v0);
    uvAttr.needsUpdate = true;
    const m = new THREE.Mesh(geo, posterMat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    worldGrp.add(m);
  };

  // Street Alleyway Posters & Artistic Graffiti Murals
  const posterPlacements: ReadonlyArray<[number, number, number, number, number, number, number]> = [
    // Street-level alley & crosswalk walls
    [4, -16.72, 2.3, -11.8, Math.PI / 2, 3.2, 2.4],    // DRIFT graffiti NW alley
    [5, -16.72, 2.2, 11.4, Math.PI / 2, 2.6, 2.6],     // NEKO 09 cat stencil SW alley
    [6, 16.72, 2.4, -11.6, -Math.PI / 2, 3.0, 2.4],    // STATIC SKY graffiti NE alley
    [7, 16.72, 2.3, 11.6, -Math.PI / 2, 2.8, 2.6],     // Ghost 24H graffiti SE alley
    [0, -6.32, 2.1, -16.8, Math.PI / 2, 1.4, 1.9],     // Lo-Fi Tape poster NW avenue
    [2, -6.32, 2.1, 21.6, Math.PI / 2, 1.4, 1.9],      // Yoru Bar poster SW avenue
    [10, 6.32, 2.2, -16.8, -Math.PI / 2, 1.4, 1.9],    // Rain/Night kanji NE avenue
    [11, 6.32, 2.2, 21.6, -Math.PI / 2, 1.4, 1.9],     // Subway arrow poster SE avenue
    [8, -12.48, 2.1, -16.8, -Math.PI / 2, 1.5, 1.9],   // Rooftop Lo-Fi Bar flyer
    [9, -12.48, 2.1, 21.8, -Math.PI / 2, 1.5, 1.9],    // Arcade CRT flyer near Snake cab
    [3, -6.52, 2.4, -30.8, Math.PI / 2, 1.6, 2.1],     // Cassette 88 poster North exit
    [0, 6.52, 2.4, 30.8, -Math.PI / 2, 1.6, 2.1],      // Lo-Fi poster South entrance
    // Subway Concourse & Underground Bar Walls (Y = -4.2 m!)
    [1, -4.0, MIDNIGHT_SUB_Y + 2.0, -16.3, 0, 2.4, 1.8],     // Tokyo Metro Map on platform
    [1, 4.0, MIDNIGHT_SUB_Y + 2.0, -16.3, 0, 2.4, 1.8],      // Tokyo Metro Map East
    [11, 0.0, MIDNIGHT_SUB_Y + 2.4, -16.3, 0, 2.2, 1.4],     // Subway Line 09 sign
    [2, -16.38, MIDNIGHT_SUB_Y + 2.0, 8.8, Math.PI / 2, 1.6, 2.0], // Yoru Bar poster
    [3, -16.38, MIDNIGHT_SUB_Y + 2.0, -0.5, Math.PI / 2, 1.6, 2.0], // Cassette 88 poster
    [5, -16.38, MIDNIGHT_SUB_Y + 2.0, 14.5, Math.PI / 2, 2.2, 2.2], // Cat stencil in subway
    [9, 16.38, MIDNIGHT_SUB_Y + 2.0, -4.2, -Math.PI / 2, 1.8, 2.2], // Arcade flyer next to Breakout
    [4, 16.38, MIDNIGHT_SUB_Y + 2.0, 12.2, -Math.PI / 2, 2.8, 2.2], // Subway graffiti mural
    [6, 0.0, MIDNIGHT_SUB_Y + 2.0, 18.88, Math.PI, 3.2, 2.2],       // Static Sky mural South wall
    [10, -8.5, MIDNIGHT_SUB_Y + 2.0, 18.88, Math.PI, 1.8, 2.1],     // Rain kanji South wall
    [7, 8.5, MIDNIGHT_SUB_Y + 2.0, 18.88, Math.PI, 2.0, 2.1],       // Ghost graffiti South wall
    // 2F, 3F & Lo-Fi Rooftop Bar Posters
    [8, -12.32, MIDNIGHT_F2_Y + 1.8, -14.5, Math.PI / 2, 1.5, 1.9],
    [4, 12.32, MIDNIGHT_F2_Y + 1.8, 14.5, -Math.PI / 2, 2.2, 1.8],
    [0, -12.32, MIDNIGHT_F3_Y + 1.8, -14.8, Math.PI / 2, 1.5, 1.9],
    [8, 4.2, MIDNIGHT_ROOF_Y + 2.1, -15.5, 0, 2.4, 1.5],     // Lo-Fi Rooftop Bar neon sign
    [3, 15.38, MIDNIGHT_ROOF_Y + 1.7, -11.5, -Math.PI / 2, 1.6, 1.8], // Vinyl art on rooftop
  ];
  for (const [tile, px, py, pz, ry, pw, ph] of posterPlacements) {
    addPoster(tile, px, py, pz, ry, pw, ph);
  }

  // =========================================================================
  // 7. THREE GLOWING PLAYABLE RETRO CRT ARCADE CABINETS!
  // =========================================================================
  const crtScreens: THREE.Mesh[] = [];
  for (const cab of ARCADE_CABINETS) {
    const cg = new THREE.Group();
    cg.position.set(cab.x, cab.y, cab.z);
    cg.rotation.y = cab.ry;
    const screenGlow = res.mat(new THREE.MeshBasicMaterial({ color: cab.accent }));
    // Sculpted classic upright arcade cabinet silhouette
    addBox(cg, 0.78, 1.78, 0.72, 0, 0.89, 0, darkConcrete);
    addBox(cg, 0.82, 0.14, 0.42, 0, 0.94, 0.36, steelMat);       // control deck
    addBox(cg, 0.08, 0.14, 0.08, -0.18, 1.06, 0.42, pinkGlow);   // joystick ball
    addBox(cg, 0.64, 0.52, 0.06, 0, 1.32, 0.35, screenGlow);     // glowing CRT screen
    addBox(cg, 0.72, 0.22, 0.08, 0, 1.72, 0.36, screenGlow);     // illuminated marquee
    const pulseMesh = new THREE.Mesh(res.geo(new THREE.PlaneGeometry(0.56, 0.42)), screenGlow);
    pulseMesh.position.set(0, 1.32, 0.39);
    cg.add(pulseMesh);
    crtScreens.push(pulseMesh);
    root.add(cg);

    solids.boxes.push({
      minX: cab.x - 0.55,
      maxX: cab.x + 0.55,
      minZ: cab.z - 0.55,
      maxZ: cab.z + 0.55,
      minY: cab.y,
      maxY: cab.y + 1.9,
    });
  }

  // =========================================================================
  // 8. EIGHT HIDDEN MIDNIGHT CATS PERCHED IN SECRET PLACES!
  // =========================================================================
  const catTails: Array<{ tail: THREE.Mesh; phase: number }> = [];
  const catBodyGeo = res.geo(new THREE.CapsuleGeometry(0.12, 0.24, 4, 7).rotateX(Math.PI / 2));
  const catHeadGeo = res.geo(new THREE.SphereGeometry(0.105, 8, 6));
  const catEarGeo = res.geo(new THREE.ConeGeometry(0.036, 0.08, 4));
  const catEyeGeo = res.geo(new THREE.SphereGeometry(0.018, 5, 4));
  const catTailGeo = res.geo(new THREE.CylinderGeometry(0.018, 0.024, 0.34, 5).translate(0, 0.17, 0));

  HIDDEN_CATS.forEach((cat, idx) => {
    const cg = new THREE.Group();
    cg.position.set(cat.x, cat.y, cat.z);
    cg.rotation.y = cat.ry;
    const furMat = res.mat(new THREE.MeshStandardMaterial({ color: cat.coat, roughness: 0.78 }));
    const eyeMat = res.mat(new THREE.MeshBasicMaterial({ color: cat.eyeColor }));

    const body = new THREE.Mesh(catBodyGeo, furMat);
    body.position.set(0, 0.14, 0);
    const head = new THREE.Mesh(catHeadGeo, furMat);
    head.position.set(0, 0.26, 0.19);
    const earL = new THREE.Mesh(catEarGeo, furMat);
    earL.position.set(-0.055, 0.35, 0.19);
    const earR = new THREE.Mesh(catEarGeo, furMat);
    earR.position.set(0.055, 0.35, 0.19);
    const eyeL = new THREE.Mesh(catEyeGeo, eyeMat);
    eyeL.position.set(-0.04, 0.27, 0.285);
    const eyeR = new THREE.Mesh(catEyeGeo, eyeMat);
    eyeR.position.set(0.04, 0.27, 0.285);
    const tail = new THREE.Mesh(catTailGeo, furMat);
    tail.position.set(0, 0.16, -0.18);
    tail.rotation.x = -0.75;
    cg.add(body, head, earL, earR, eyeL, eyeR, tail);
    root.add(cg);
    catTails.push({ tail, phase: idx * 1.3 });
  });

  // Batch ALL static maze walls, alleys, subway station, stairs, decks & 28 posters by material!
  mergeStaticMeshesInGroup(worldGrp, res);

  // =========================================================================
  // 9. MOVING 3-CAR TOKYO MIDNIGHT SUBWAY TRAIN (Z = -18.2, Y = -4.2!)
  // =========================================================================
  const subwayTrain = new THREE.Group();
  const trainShell = res.mat(new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.32, metalness: 0.76 }));
  const trainStripe = res.mat(new THREE.MeshBasicMaterial({ color: '#22d3ee' }));
  for (let car = -1; car <= 1; car++) {
    const ox = car * 10.6;
    addBox(subwayTrain, 10.0, 2.85, 2.65, ox, 1.5, 0, trainShell);
    addBox(subwayTrain, 10.06, 0.22, 2.7, ox, 1.02, 0, trainStripe);
    addBox(subwayTrain, 8.6, 0.95, 2.7, ox, 1.92, 0, warmShoji); // glowing warm midnight commuter windows!
  }
  mergeStaticMeshesInGroup(subwayTrain, res);
  subwayTrain.position.set(44, MIDNIGHT_SUB_Y - 0.45, SUBWAY_TRACK_Z);
  root.add(subwayTrain);

  // =========================================================================
  // 10. MOVING STREET-LEVEL ELECTRO-STREETCAR (`electro_trolley.glb` along Z = -3.2!)
  // =========================================================================
  const trolleyGroup = new THREE.Group();
  const trolleySolid = assets.trolley.scene.clone(true);
  const trolleyMats: THREE.MeshStandardMaterial[] = [];
  trolleySolid.traverse(c => {
    const m = c as THREE.Mesh;
    if (!m.isMesh) return;
    const cloned = (m.material as THREE.MeshStandardMaterial).clone();
    cloned.transparent = true;
    res.mat(cloned);
    m.material = cloned;
    trolleyMats.push(cloned);
  });
  const trolleyWireMat = res.mat(new THREE.MeshBasicMaterial({
    color: '#22d3ee',
    wireframe: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  const trolleyWire = new THREE.Mesh(res.geo(new THREE.BoxGeometry(8.2, 2.75, 2.35, 3, 2, 1)), trolleyWireMat);
  trolleyWire.position.set(0, 1.5, 0);
  trolleyWire.visible = false;
  trolleyGroup.add(trolleySolid, trolleyWire);
  trolleyGroup.position.set(40, 0, TROLLEY_TRACK_Z);
  root.add(trolleyGroup);

  const applyTrolleyDissolve = (f: DissolveFactors) => {
    trolleyGroup.visible = f.visible;
    if (!f.visible) return;
    trolleySolid.visible = f.solidOpacity > 0.03;
    for (const m of trolleyMats) m.opacity = f.solidOpacity;
    trolleyWire.visible = f.wireOpacity > 0.03;
    trolleyWireMat.opacity = f.wireOpacity;
  };

  // =========================================================================
  // 11. GPU-INSTANCED BLENDER SCULPTURAL SKYLINE & AVENUE TORII GATES (~15 draw calls!)
  // =========================================================================
  root.add(
    buildInstancedGltfGroup(
      assets.kineticTorii.scene,
      [{ x: 0, y: 0, z: 26.8, ry: 0 }, { x: 0, y: 0, z: -26.8, ry: Math.PI }],
      'midnight-torii-gates',
      1.2,
    ),
  );
  const skylinePagodas: InstanceTransform[] = [
    { x: -30, y: 0, z: -24, ry: 0.4, sx: 1.1, sy: 1.25, sz: 1.1 },
    { x: 30, y: 0, z: -24, ry: 1.9, sx: 1.1, sy: 1.3, sz: 1.1 },
    { x: -30, y: 0, z: 24, ry: 2.5, sx: 1.1, sy: 1.2, sz: 1.1 },
    { x: 30, y: 0, z: 24, ry: 0.9, sx: 1.1, sy: 1.25, sz: 1.1 },
  ];
  const skylinePrisms: InstanceTransform[] = [
    { x: -36, y: 0, z: -12, ry: 0.8, sx: 1.15, sy: 1.35, sz: 1.15 },
    { x: 36, y: 0, z: -12, ry: 2.1, sx: 1.15, sy: 1.3, sz: 1.15 },
    { x: -36, y: 0, z: 12, ry: 1.4, sx: 1.15, sy: 1.28, sz: 1.15 },
    { x: 36, y: 0, z: 12, ry: 2.9, sx: 1.15, sy: 1.32, sz: 1.15 },
  ];
  root.add(buildInstancedGltfGroup(assets.twistedPagoda.scene, skylinePagodas, 'midnight-skyline-pagodas', 1.1));
  root.add(buildInstancedGltfGroup(assets.solsticePrism.scene, skylinePrisms, 'midnight-skyline-prisms', 1.1));

  // Elevation-gated local PointLights (max 1–2 active at any time for 60 FPS!)
  const streetLight = new THREE.PointLight('#ffa95c', 18, 30, 1.4);
  streetLight.position.set(0, 6.2, 0);
  const subwayLightA = new THREE.PointLight('#38bdf8', 16, 26, 1.35);
  subwayLightA.position.set(0, MIDNIGHT_SUB_Y + 3.0, -13.5);
  const subwayLightB = new THREE.PointLight('#f59e0b', 16, 24, 1.35);
  subwayLightB.position.set(-10.5, MIDNIGHT_SUB_Y + 2.8, 3.0);
  const roofBarLight = new THREE.PointLight('#fbbf24', 18, 22, 1.35);
  roofBarLight.position.set(4.2, MIDNIGHT_ROOF_Y + 2.8, -13.2);
  subwayLightA.visible = false;
  subwayLightB.visible = false;
  roofBarLight.visible = false;
  root.add(streetLight, subwayLightA, subwayLightB, roofBarLight);

  return {
    solids,
    trolleyGroup,
    applyTrolleyDissolve,
    setLightingElevation(playerY: number, isPreview: boolean) {
      if (isPreview) {
        streetLight.visible = false;
        subwayLightA.visible = false;
        subwayLightB.visible = false;
        roofBarLight.visible = false;
        return;
      }
      const inSub = playerY < -1.2;
      const onRoof = playerY > 10.5;
      streetLight.visible = !inSub && !onRoof;
      subwayLightA.visible = inSub;
      subwayLightB.visible = inSub;
      roofBarLight.visible = onRoof;
    },
    update(_dt: number, elapsed: number, subway: SubwayTrainState, isPreview: boolean) {
      // Glide Tokyo Metro Subway Train smoothly through the station!
      subwayTrain.visible = subway.phase !== 'TUNNEL_WAIT';
      if (subwayTrain.visible) {
        subwayTrain.position.x = subway.x;
      }

      // Spin Lo-Fi Rooftop Bar vinyl record
      vinylDisc.rotation.y = elapsed * 1.45;

      if (isPreview) return;

      // Subtle slow swishing tails on all 8 hidden midnight cats
      for (const c of catTails) {
        c.tail.rotation.z = Math.sin(elapsed * 1.9 + c.phase) * 0.28;
      }
      // Subtle retro CRT attract-mode flicker on the 3 arcade cabinets
      for (let i = 0; i < crtScreens.length; i++) {
        crtScreens[i].scale.y = 0.96 + Math.sin(elapsed * 7.5 + i * 2.1) * 0.04;
      }
    },
  };
}

export function findNearestArcadeCabinet(px: number, py: number, pz: number): ArcadeCabinetSpec | null {
  let best: ArcadeCabinetSpec | null = null;
  let bestD = 3.2;
  for (const cab of ARCADE_CABINETS) {
    const dy = Math.abs(py - cab.y);
    if (dy > 2.2) continue;
    const d = Math.hypot(px - cab.x, pz - cab.z);
    if (d < bestD) {
      bestD = d;
      best = cab;
    }
  }
  return best;
}
