/// <reference lib="webworker" />
/**
 * Off the main thread: fetch the Palace's baked mesh (palaceBin.ts; tools/bake-palace-mesh.ts made it from Earth's),
 * inflate it and lay its bytes back out, then hand the buffers back without a copy. Nothing else is left to do here:
 * the packing and the coplanar separation that used to take seconds on a phone were done when it was baked.
 */
import { decodePalaceBin } from './palaceBin';

self.onmessage = async (event: MessageEvent<{ url: string }>) => {
  try {
    const response = await fetch(event.data.url);
    if (!response.ok || !response.body) throw new Error(`palace mesh: ${response.status}`);
    const raw = await new Response(response.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
    const mesh = decodePalaceBin(raw);
    (self as unknown as Worker).postMessage({ mesh }, [mesh.verts, mesh.indices]);
  } catch (error) {
    (self as unknown as Worker).postMessage({ error: String(error) });
  }
};
