import type * as THREE from 'three/webgpu';
import type { GalaxyView } from '../warpSky';
import type { WarpSettings } from '../warpTuning';

export interface WarpVariantOptions {
  accent: string;
  view: GalaxyView;
  radius: number;
  gateRadius: number;
  /** Continuously integrated galaxy-time uniform, already multiplied by the speed slider. */
  clock: any;
  breathe: () => Promise<void>;
}
export interface WarpVariantInstance {
  root: THREE.Group;
  /** Direction-based infinite stars; may also include a layered galaxy. */
  backgroundNode: any;
  update(player: THREE.Vector3 | null | undefined, dt: number): void;
  setSettings(settings: WarpSettings): void;
  /** Dispose all owned geometries/materials/textures; parent removes root. */
  dispose(): void;
}
export interface WarpVariantDefinition {
  id: string;
  label: string;
  description: string;
  /** Applied only when explicitly selected in the controls; saved settings survive reloads. */
  preset?: Partial<Omit<WarpSettings, 'design' | 'floorEffect'>>;
  create(options: WarpVariantOptions): WarpVariantInstance | Promise<WarpVariantInstance>;
}
