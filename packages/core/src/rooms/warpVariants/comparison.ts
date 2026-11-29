import type * as THREE from 'three/webgpu';
import type { WarpSettings } from '../warpTuning';
import type { WarpVariantDefinition, WarpVariantInstance, WarpVariantOptions } from './types';

/** Keeps the previous design visible during async creation; latest selection wins. */
export class WarpComparison {
  private current: WarpVariantInstance | null = null;
  private requested = 'original';
  private generation = 0;
  private disposed = false;
  constructor(
    private readonly scene: THREE.Scene,
    private readonly baseline: { floor: THREE.Object3D; sky: any },
    private readonly variants: WarpVariantDefinition[],
    private readonly options: WarpVariantOptions,
    private settings: WarpSettings,
    private readonly status: (message: string) => void,
  ) {}

  apply(settings: WarpSettings): void {
    this.settings = settings;
    this.current?.setSettings(settings);
    if (settings.design === this.requested) return;
    this.requested = settings.design;
    const generation = ++this.generation;
    if (settings.design === 'original') {
      this.releaseCurrent();
      this.baseline.floor.visible = true;
      this.scene.backgroundNode = this.baseline.sky;
      this.status('');
      return;
    }
    const definition = this.variants.find(variant => variant.id === settings.design);
    if (!definition) {
      this.status('That design is unavailable. Choose another design.');
      return;
    }
    this.status(`Preparing ${definition.label}…`);
    void this.create(definition, generation);
  }

  private async create(definition: WarpVariantDefinition, generation: number): Promise<void> {
    let next: WarpVariantInstance | null = null;
    try {
      next = await definition.create(this.options);
      if (this.disposed || generation !== this.generation) {
        next.dispose();
        return;
      }
      next.setSettings(this.settings);
      this.releaseCurrent();
      this.current = next;
      this.scene.add(next.root);
      this.scene.backgroundNode = next.backgroundNode;
      this.baseline.floor.visible = false;
      this.status('');
    } catch (error) {
      next?.root.removeFromParent();
      next?.dispose();
      if (!this.disposed && generation === this.generation) {
        this.status(`Could not load ${definition.label}. Choose another design.`);
        console.error('[warp comparison]', error);
      }
    }
  }

  update(player: THREE.Vector3 | null | undefined, dt: number): void {
    this.current?.update(player, dt);
  }
  private releaseCurrent(): void {
    this.current?.root.removeFromParent();
    this.current?.dispose();
    this.current = null;
  }
  dispose(): void {
    this.disposed = true;
    this.generation++;
    this.releaseCurrent();
  }
}
