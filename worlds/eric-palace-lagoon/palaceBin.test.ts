import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodePalaceBin, encodePalaceBin } from './palaceBin';

describe("the Palace's baked mesh", () => {
  it('lays a mesh out and back exactly', () => {
    const verts = new Uint8Array(28 * 5).map((_, i) => (i * 37 + 11) & 255);
    const indices = new Uint32Array([0, 1, 2, 4, 3, 2, 0, 4, 1]);
    const back = decodePalaceBin(encodePalaceBin({ verts: verts.buffer, indices: indices.buffer, count: 9 }).slice().buffer);
    expect(new Uint8Array(back.verts)).toEqual(verts);
    expect(new Uint32Array(back.indices)).toEqual(indices);
    expect(back.count).toBe(9);
  });

  it('is the committed asset, whole: every index names one of its vertices', () => {
    const raw = inflateSync(readFileSync(new URL('./assets/palace-mesh.bin', import.meta.url)));
    const mesh = decodePalaceBin(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
    const nv = mesh.verts.byteLength / 28;
    expect(nv).toBe(298955);
    expect(mesh.count).toBe(340184 * 3);
    const idx = new Uint32Array(mesh.indices);
    let max = 0;
    for (const i of idx) if (i > max) max = i;
    expect(max).toBe(nv - 1);
  });
});
