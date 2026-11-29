/// <reference lib="webworker" />
/**
 * Off the main thread: the boardwalk and the spiral built and their coplanar faces separated (mesh.ts: a quarter of a
 * second on a desktop, over a second of a phone's main thread), handed back without a copy.
 */
import { buildPathMesh } from './mesh';

self.onmessage = () => {
  try {
    const mesh = buildPathMesh();
    (self as unknown as Worker).postMessage({ mesh }, [mesh.verts, mesh.indices.buffer as ArrayBuffer]);
  } catch (error) {
    (self as unknown as Worker).postMessage({ error: String(error) });
  }
};
