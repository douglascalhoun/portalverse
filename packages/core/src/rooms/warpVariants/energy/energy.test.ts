import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three/webgpu';
import { EnergyFluid, FLOW_SIZE } from './fluid';
import { createEnergyFloor } from './floor';

describe('Prism energy flow', () => {
  it('starts with a settled pool and displaces its existing charge when moving', () => {
    const idle = new EnergyFluid(), moving = new EnergyFluid();
    for (let i = 0; i < 120; i++) {
      idle.step(0, 0);
      moving.step(i / 30, 0, 1, 0);
    }
    expect(idle.rgba.length).toBe(FLOW_SIZE * FLOW_SIZE * 4);
    const charge = Array.from(idle.rgba).filter((_, i) => i % 4 >= 2);
    expect(Math.max(...charge)).toBeGreaterThan(60);
    expect(charge.some(value => value > 10 && value < 60)).toBe(true);
    expect(moving.rgba).not.toEqual(idle.rgba);
    // Fixed boundary remains clear, so textures never introduce a wrapped edge.
    for (let x = 0; x < FLOW_SIZE; x++) {
      expect(idle.rgba[x * 4 + 2]).toBe(0);
      expect(idle.rgba[x * 4 + 3]).toBe(0);
    }
  });

  it('stays nearly still at rest, responds to walking, then settles after stopping', () => {
    const idle = new EnergyFluid(), walking = new EnergyFluid();
    const momentum = (fluid: EnergyFluid) => {
      let total = 0;
      for (let i = 0; i < fluid.rgba.length; i += 4) {
        total += Math.hypot(fluid.rgba[i] - 128, fluid.rgba[i + 1] - 128);
      }
      return total;
    };
    for (let i = 0; i < 90; i++) {
      idle.step(0, 0);
      walking.step(i / 30, 0, 1, 0);
    }
    const disturbed = momentum(walking);
    expect(disturbed).toBeGreaterThan(momentum(idle) * 5 + 100);
    for (let i = 0; i < 120; i++) walking.step(3, 0);
    expect(momentum(walking)).toBeLessThan(disturbed * .2);
  });

  it('does not inject a movement impulse on arrival or teleport', () => {
    const step = vi.spyOn(EnergyFluid.prototype, 'step');
    const floor = createEnergyFloor({ radius: 14, accent: '#70dfbd' });
    try {
      floor.update(new THREE.Vector3(0, 0, 12), 1 / 30);
      expect(step.mock.calls.at(-1)?.slice(2)).toEqual([0, 0]);
      floor.update(new THREE.Vector3(0, 0, -12), 1 / 30);
      expect(step.mock.calls.at(-1)?.slice(2)).toEqual([0, 0]);
      floor.update(new THREE.Vector3(.05, 0, -12), 1 / 30);
      expect(step.mock.calls.at(-1)?.[2]).toBeCloseTo(1.5);
    } finally { floor.dispose(); step.mockRestore(); }
  });

  it('bounds simulation work and does no fluid stepping in previews or high flight', () => {
    const step = vi.spyOn(EnergyFluid.prototype, 'step');
    const floor = createEnergyFloor({ radius: 14, accent: '#70dfbd' });
    try {
      floor.update(null, 1);
      floor.update(new THREE.Vector3(0, 10, 0), 1);
      expect(step).not.toHaveBeenCalled();
      floor.update(new THREE.Vector3(0, 0, 0), 10);
      expect(step.mock.calls.length).toBeLessThanOrEqual(3);
      expect(step.mock.calls.length).toBeGreaterThan(0);
      floor.update(new THREE.Vector3(8, 0, -4), 1 / 60);
      expect(floor.state).toMatchObject({ x: 8, z: -4 });
      floor.update(null, Number.NaN);
      expect(Number.isFinite(floor.state.presence)).toBe(true);
    } finally { floor.dispose(); step.mockRestore(); }
  });

  it('ends at the walkable circle and releases its two simulation textures exactly once', () => {
    const floor = createEnergyFloor({ radius: 16, accent: '#70dfbd' });
    const positions = floor.mesh.geometry.getAttribute('position');
    for (let i = 0; i < positions.count; i++) {
      expect(Math.hypot(positions.getX(i), positions.getZ(i))).toBeLessThan(14.00001);
    }
    const textureDispose = vi.spyOn(THREE.DataTexture.prototype, 'dispose');
    const geometryDispose = vi.spyOn(floor.mesh.geometry, 'dispose');
    try {
      floor.dispose(); floor.dispose();
      expect(textureDispose).toHaveBeenCalledTimes(2);
      expect(geometryDispose).toHaveBeenCalledTimes(1);
    } finally { textureDispose.mockRestore(); }
  });
});
