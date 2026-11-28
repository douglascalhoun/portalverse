/// <reference lib="webworker" />
/**
 * The slow part of the hall's geometry, off the main thread: weft's separation of overlapping coplanar faces (~100 ms
 * over the hall's 59k indices), on the 40-byte vertices hallMesh.ts packed. `@ericrius1/weft/coplanar` is weft's
 * worker-safe entry: no shaders, so the worker needs no Vite plugin.
 */
import { separateCoplanar } from '@ericrius1/weft/coplanar';

self.onmessage = (event: MessageEvent<{ vertices: ArrayBuffer; indices: ArrayBuffer }>) => {
  const { vertices, indices } = event.data;
  const fv = new Float32Array(vertices);
  const idx = new Uint32Array(indices);
  separateCoplanar(fv, idx, { stride: 10, offset: 0, vertexCount: fv.length / 10 });
  (self as unknown as Worker).postMessage({ vertices, indices }, [vertices, indices]);
};
