/**
 * The Palace's baked mesh (`assets/palace-mesh.bin`, made by `tools/bake-palace-mesh.ts`): what the room used to make
 * on every visit (Earth's mesh moved into the room's frame, packed to 7 words a vertex, its coplanar faces separated:
 * about a second of work on a desktop and several on a phone), made once, offline.
 *
 * The file is deflated. Inside: 'PLB1', the vertex and index counts (u32), then the vertices' bytes split into 28
 * planes (byte k of every vertex together), then the indices as deltas from the one before, split into 4 planes. The
 * same numbers, laid out so deflate finds runs of alike bytes: 1.4 MB to download instead of Earth's 5.
 *
 * A vertex, as palace.wgsl reads it: position (3 f32), uv (2 f32), the normal octahedron-encoded in two snorm16s, the tag.
 */
export interface PalaceMeshData { verts: ArrayBuffer; indices: ArrayBuffer; count: number }

const MAGIC = 0x31424c50; // 'PLB1'
const STRIDE = 28;
const HEADER = 12;

/** The mesh laid out for deflate (tools/bake-palace-mesh.ts deflates it). */
export function encodePalaceBin(mesh: PalaceMeshData): Uint8Array {
  const vb = new Uint8Array(mesh.verts);
  const idx = new Uint32Array(mesh.indices);
  const nv = vb.length / STRIDE;
  const out = new Uint8Array(HEADER + vb.length + idx.length * 4);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, MAGIC, true);
  dv.setUint32(4, nv, true);
  dv.setUint32(8, idx.length, true);
  planes(vb, out.subarray(HEADER, HEADER + vb.length), STRIDE, nv);
  const delta = new Uint32Array(idx.length);
  for (let i = 0, prev = 0; i < idx.length; i++) {
    delta[i] = (idx[i] - prev) >>> 0;
    prev = idx[i];
  }
  planes(new Uint8Array(delta.buffer), out.subarray(HEADER + vb.length), 4, idx.length);
  return out;
}

/** The mesh back from the inflated file: the vertices and indices as the GPU takes them. */
export function decodePalaceBin(raw: ArrayBuffer): PalaceMeshData {
  const dv = new DataView(raw);
  if (raw.byteLength < HEADER || dv.getUint32(0, true) !== MAGIC) throw new Error('palace mesh: not a PLB1 mesh');
  const nv = dv.getUint32(4, true), ni = dv.getUint32(8, true);
  if (raw.byteLength !== HEADER + nv * STRIDE + ni * 4) throw new Error('palace mesh: truncated');
  const all = new Uint8Array(raw);
  const verts = new ArrayBuffer(nv * STRIDE);
  unplanes(all.subarray(HEADER, HEADER + nv * STRIDE), new Uint8Array(verts), STRIDE, nv);
  const indices = new ArrayBuffer(ni * 4);
  const idx = new Uint32Array(indices);
  unplanes(all.subarray(HEADER + nv * STRIDE), new Uint8Array(indices), 4, ni);
  for (let i = 0, prev = 0; i < ni; i++) {
    prev = (prev + idx[i]) >>> 0;
    idx[i] = prev;
  }
  return { verts, indices, count: ni };
}

/** `n` records of `stride` bytes to `stride` planes of `n` bytes */
function planes(src: Uint8Array, dst: Uint8Array, stride: number, n: number): void {
  for (let k = 0; k < stride; k++) {
    const plane = k * n;
    for (let i = 0, at = k; i < n; i++, at += stride) dst[plane + i] = src[at];
  }
}

function unplanes(src: Uint8Array, dst: Uint8Array, stride: number, n: number): void {
  for (let k = 0; k < stride; k++) {
    const plane = k * n;
    for (let i = 0, at = k; i < n; i++, at += stride) dst[at] = src[plane + i];
  }
}
