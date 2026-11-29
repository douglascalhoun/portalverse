import { describe, expect, it } from 'vitest';
import * as THREE from 'three/webgpu';
import { PortalRipplePass } from '../engine/PortalRipplePass';
import { PortalReveal, PORTAL_REVEAL_SECONDS } from '../engine/PortalReveal';
import { PERFORMANCE_PROFILES } from '../engine/performanceProfile';

interface Draw {
  scene: THREE.Object3D;
  target: THREE.RenderTarget | null;
  toneMapping: THREE.ToneMapping;
  outputColorSpace: string;
}

/** A renderer that records the output settings in force at each draw. */
function fakeRenderer() {
  let current: THREE.RenderTarget | null = null;
  const draws: Draw[] = [];
  const copies: Array<[THREE.Texture, THREE.Texture]> = [];
  const renderer = {
    toneMapping: THREE.ACESFilmicToneMapping as THREE.ToneMapping,
    outputColorSpace: THREE.SRGBColorSpace as string,
    getDrawingBufferSize: (out: THREE.Vector2) => out.set(1600, 900),
    getRenderTarget: () => current,
    setRenderTarget: (target: THREE.RenderTarget | null) => { current = target; },
    clear: () => {},
    copyTextureToTexture: (source: THREE.Texture, destination: THREE.Texture) => copies.push([source, destination]),
    render(scene: THREE.Object3D) {
      draws.push({ scene, target: current, toneMapping: this.toneMapping, outputColorSpace: this.outputColorSpace });
    },
  };
  return { renderer, draws, copies, pass: new PortalRipplePass(renderer as unknown as THREE.WebGPURenderer) };
}

// Three.js inserts its own full-screen output pass (through an extra buffer) whenever the
// renderer has tone mapping or a non-linear output space while drawing to the screen.
const neutral = { toneMapping: THREE.NoToneMapping, outputColorSpace: THREE.LinearSRGBColorSpace };
const configured = { toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace };

describe('the ripple pass draws straight to the screen', () => {
  it('draws the composite with neutral renderer output, and the scene with the configured one', () => {
    const { renderer, draws, pass } = fakeRenderer();
    let duringScene: unknown;
    pass.render(() => {
      duringScene = { toneMapping: renderer.toneMapping, outputColorSpace: renderer.outputColorSpace };
    });
    expect(duringScene).toEqual(configured);
    expect(draws).toHaveLength(1);
    expect(draws[0]).toMatchObject({ target: null, ...neutral });
    expect(renderer).toMatchObject(configured);
    pass.dispose();
  });

  it('applies the tone mapping and colour space in its own shader', () => {
    const { draws, pass } = fakeRenderer();
    pass.render(() => {});
    const quad = draws[0].scene.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicNodeMaterial>;
    expect(quad.material.colorNode).toMatchObject({
      isRenderOutputNode: true,
      _toneMapping: THREE.ACESFilmicToneMapping,
      outputColorSpace: THREE.SRGBColorSpace,
    });
    pass.dispose();
  });

  it('warms up the same screen pipeline that later frames use', () => {
    const { renderer, draws, pass } = fakeRenderer();
    pass.warmUp();
    expect(draws.at(-1)).toMatchObject({ target: null, ...neutral });
    expect(renderer).toMatchObject(configured);
    pass.dispose();
  });

  it('restores the renderer output settings when the composite throws', () => {
    const { renderer, pass } = fakeRenderer();
    renderer.render = () => { throw new Error('lost device'); };
    expect(() => pass.render(() => {})).toThrow('lost device');
    expect(renderer).toMatchObject(configured);
    pass.dispose();
  });

  it('asks for no multisampled canvas on profiles that only draw a full-screen quad to it', () => {
    for (const profile of Object.values(PERFORMANCE_PROFILES)) {
      if (profile.useRipplePass) expect(profile.antialias, profile.id).toBe(false);
    }
  });
});


describe('portal silhouette reveal', () => {
  const opening = () => {
    const aperture = new THREE.Mesh(new THREE.CircleGeometry(2, 32), new THREE.MeshBasicMaterial());
    const viewer = new THREE.PerspectiveCamera(65, 16 / 9, .1, 100);
    viewer.position.set(2, 1, 5);
    viewer.updateMatrixWorld();
    aperture.updateMatrixWorld();
    return { aperture, viewer, dispose: () => { aperture.geometry.dispose(); aperture.material.dispose(); } };
  };

  it('does no capture or mask work before a frame exists, or when the portal already fills the view', () => {
    const { pass, draws, copies } = fakeRenderer();
    const { aperture, viewer, dispose } = opening();
    pass.beginPortalReveal(aperture, viewer, false);
    expect(draws).toHaveLength(0);
    pass.render(() => {});
    const count = draws.length;
    pass.beginPortalReveal(aperture, viewer, true);
    expect(draws).toHaveLength(count);
    expect(copies).toHaveLength(0);
    pass.dispose(); dispose();
  });

  it('captures once at handoff, keeps source meshes untouched, and never renders a second room during growth', () => {
    const { pass, draws, copies, renderer } = fakeRenderer();
    const { aperture, viewer, dispose } = opening();
    const sourceMaterial = aperture.material;
    pass.render(() => {});
    pass.beginPortalReveal(aperture, viewer, false);
    expect(copies).toHaveLength(1);
    expect(copies[0][0]).not.toBe(copies[0][1]);
    expect(copies[0][0].type).toBe(THREE.HalfFloatType);
    expect(copies[0][1].type).toBe(THREE.HalfFloatType);
    expect(aperture.material).toBe(sourceMaterial);
    expect(aperture.parent).toBeNull();
    expect(renderer.getRenderTarget()).toBeNull();
    const count = draws.length;
    let roomDraws = 0;
    for (let i = 0; i < 25; i++) {
      pass.update(1 / 60, i / 60, 1, 1);
      pass.render(() => { roomDraws++; });
    }
    expect(roomDraws).toBe(25);
    expect(draws.length - count).toBe(25); // only the existing fullscreen composite
    expect(copies).toHaveLength(1);
    pass.dispose(); dispose();
  });

  it('flattens an interrupted reveal before reusing its snapshot and resets cleanly on resize', () => {
    const { pass, renderer, draws, copies } = fakeRenderer();
    const { aperture, viewer, dispose } = opening();
    pass.render(() => {});
    pass.beginPortalReveal(aperture, viewer, false);
    pass.update(0, 0, 0, 0);
    pass.update(.05, .05, 1, 1);
    const count = draws.length;
    pass.beginPortalReveal(aperture, viewer, false);
    expect(copies).toHaveLength(2);
    expect(copies[1][0]).not.toBe(copies[0][0]); // composed scratch frame, not the raw room
    expect(draws[count].target?.texture).toBe(copies[1][0]);
    renderer.getDrawingBufferSize = out => out.set(900, 1600);
    pass.render(() => {});
    // Resize cancels the old-aspect mask; the next crossing uses the current raw frame.
    pass.beginPortalReveal(aperture, viewer, false);
    expect(copies[2][0]).toBe(copies[0][0]);
    pass.dispose(); dispose();
  });

  it('starts from the exact aperture, progresses monotonically and terminates at the live view', () => {
    const { renderer } = fakeRenderer();
    const { aperture, viewer, dispose } = opening();
    const reveal = new PortalReveal();
    reveal.build(renderer as unknown as THREE.WebGPURenderer, aperture, viewer, 16 / 9);
    reveal.update(1 / 60);
    expect(reveal.progress.value).toBe(0); // the crossing frame never skips the starting contour
    reveal.update(.08);
    expect(reveal.progress.value).toBeCloseTo(.08 / PORTAL_REVEAL_SECONDS);
    reveal.update(NaN); reveal.update(-1);
    expect(reveal.progress.value).toBeCloseTo(.08 / PORTAL_REVEAL_SECONDS);
    reveal.update(PORTAL_REVEAL_SECONDS);
    expect(reveal.active).toBe(false);
    expect(reveal.progress.value).toBe(1);
    reveal.dispose(); dispose();
  });
});
