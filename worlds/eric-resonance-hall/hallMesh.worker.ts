/// <reference lib="webworker" />
/**
 * The hall's geometry built off the main thread (hallMesh.ts: ~20 ms to build and ~100 ms to separate its coplanar
 * faces, far past a frame's budget), sent back as weft's 40-byte vertices and their indices.
 */
import { buildHall } from './hallMesh';

const m = buildHall();
const { vertices, indices } = m.data();
(self as unknown as Worker).postMessage({ vertices, indices: indices.buffer, count: indices.length }, [vertices, indices.buffer]);
