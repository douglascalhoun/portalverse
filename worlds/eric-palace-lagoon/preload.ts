import palaceMeshUrl from './assets/palace-mesh.bin?url';
import type { PalaceMeshData } from './palaceBin';
import type { PathMeshData } from './path/mesh';

/**
 * The room's two slow inputs, started at the top of `mount` (index.ts) so they arrive while weft, the shaders and the
 * renderer load and compile, rather than after: the Palace's mesh (a 1.6 MB download, inflated in a worker) and the
 * boardwalk's (built in a worker: about a second of a phone's main thread otherwise). The renderer, made once a
 * device, takes each one once and keeps it on the GPU; taken, the module forgets it, so its megabytes don't stay.
 */
export const palaceMesh = handoff(async (): Promise<PalaceMeshData | null> => {
  // (retried: a dropped connection on the way in shouldn't leave the Palace missing for the session)
  for (let attempt = 0; attempt < 3; attempt++) {
    const mesh = await fromWorker<PalaceMeshData>(
      new Worker(new URL('./palaceMesh.worker.ts', import.meta.url), { type: 'module' }),
      { url: new URL(palaceMeshUrl, location.href).href },
      'mesh',
    );
    if (mesh) return mesh;
    if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)));
  }
  return null;
});

export const pathMesh = handoff((): Promise<PathMeshData | null> =>
  fromWorker<PathMeshData>(new Worker(new URL('./path/mesh.worker.ts', import.meta.url), { type: 'module' }), {}, 'mesh'));

/** Start both (index.ts, first thing in mount). */
export function preloadMeshes(): void {
  palaceMesh.preload();
  pathMesh.preload();
}

interface Handoff<T> {
  /** start it now, unless it's started or the renderer has had it */
  preload(): void;
  /** the preload's result (or a fresh start), handed over once */
  take(): Promise<T | null>;
}

function handoff<T>(start: () => Promise<T | null>): Handoff<T> {
  let pending: Promise<T | null> | null = null;
  let taken = false;
  return {
    preload() {
      if (!taken && !pending) pending = start();
    },
    take() {
      const p = pending ?? start();
      pending = null;
      taken = true;
      // (a failure can be tried again by the next mount)
      void p.then(value => { if (value == null) taken = false; });
      return p;
    },
  };
}

function fromWorker<T>(worker: Worker, message: unknown, key: string): Promise<T | null> {
  return new Promise(resolve => {
    const done = (value: T | null) => { worker.terminate(); resolve(value); };
    worker.onmessage = (event: MessageEvent<Record<string, unknown>>) => {
      if (event.data.error) console.warn(`[palace-lagoon] ${key} not loaded:`, event.data.error);
      done((event.data[key] as T | undefined) ?? null);
    };
    worker.onerror = event => { console.warn('[palace-lagoon] worker failed', event.message); done(null); };
    worker.postMessage(message);
  });
}
