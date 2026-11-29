import { expect, it } from 'vitest';
import * as THREE from 'three/webgpu';
import { vec3 } from 'three/tsl';
import { createGalaxySnapshot } from './galaxySnapshot';
import { galaxyFrame } from './galaxy';

it('captures the real particle counts once, restores renderer state, and leaves shared resources owned by the galaxy', () => {
  const galaxy = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.MeshBasicMaterial());
  mesh.count = 58123;
  galaxy.add(mesh);
  let geometryDisposed = 0;
  mesh.geometry.addEventListener('dispose', () => geometryDisposed++);
  const snapshot = createGalaxySnapshot(galaxy, galaxyFrame({ azimuth: 24, elevation: 33, inclination: 64, roll: 16, spin: 0 }));
  const sample = snapshot.sample(vec3(0), vec3(0, 1, 0));
  let photograph: THREE.TextureNode | undefined;
  sample.traverse((node: THREE.Node) => { if (node.updateBeforeType === 'frame') photograph = node as THREE.TextureNode; });
  expect(photograph).toBeDefined();
  let target: THREE.RenderTarget | null = null;
  let captures = 0;
  let clear = new THREE.Color('#123456');
  let alpha = .4;
  const renderer = {
    coordinateSystem: THREE.WebGPUCoordinateSystem, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05,
    outputColorSpace: THREE.SRGBColorSpace, autoClear: false, autoClearColor: true, autoClearDepth: true, autoClearStencil: true,
    opaque: true, transparent: true,
    getRenderTarget: () => target, setRenderTarget: (value: THREE.RenderTarget | null) => { target = value; },
    getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0,
    getRenderObjectFunction: () => null, setRenderObjectFunction: () => {},
    getPixelRatio: () => 1, setPixelRatio: () => {}, getMRT: () => null, setMRT: () => {},
    getClearColor: (out: THREE.Color) => out.copy(clear), getClearAlpha: () => alpha,
    setClearColor: (value: THREE.Color | number, nextAlpha: number) => { clear = new THREE.Color(value); alpha = nextAlpha; },
    getScissorTest: () => false, setScissorTest: () => {},
    render: (scene: THREE.Scene) => {
      captures++;
      expect((scene.children[0].children[0] as THREE.Mesh).count).toBe(58123);
      expect(target?.width).toBe(1024);
      expect(scene.children[0]).not.toBe(galaxy);
    },
  } as unknown as THREE.WebGPURenderer;
  const frame = new THREE.NodeFrame();
  frame.renderer = renderer;
  photograph!.updateBefore(frame);
  photograph!.updateBefore(frame);
  photograph!.updateBefore(frame);
  expect(captures).toBe(1);
  expect(target).toBeNull();
  expect(renderer.toneMapping).toBe(THREE.ACESFilmicToneMapping);
  expect(renderer.autoClear).toBe(false);
  expect(clear.getHexString()).toBe('123456');
  expect(alpha).toBe(.4);
  snapshot.dispose(); snapshot.dispose();
  photograph!.updateBefore(frame);
  expect(captures).toBe(1);
  expect(geometryDisposed).toBe(0);
  expect(galaxy.children[0]).toBe(mesh);
  mesh.geometry.dispose(); mesh.material.dispose();
});
