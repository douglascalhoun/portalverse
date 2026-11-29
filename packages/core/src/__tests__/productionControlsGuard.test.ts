import { describe, expect, it } from 'vitest';
import { productionControlsGuard } from '../../../../scripts/productionControlsGuard';

function checkChunk(id: string, renderedLength = 20) {
  const hook = productionControlsGuard().generateBundle!;
  const generate = typeof hook === 'function' ? hook : hook.handler;
  const context = { error(message: unknown) { throw new Error(String(message)); } } as ThisParameterType<typeof generate>;
  const bundle = { 'lazy-panel.js': { type: 'chunk', fileName: 'lazy-panel.js',
    isEntry: false, modules: { [id]: { renderedLength } },
  } } as unknown as Parameters<typeof generate>[1];
  return generate.call(context, {} as Parameters<typeof generate>[0], bundle, false);
}

describe('production tuning UI guard', () => {
  it.each([
    '/repo/packages/core/src/rooms/reflectionControls.ts',
    '/repo/packages/core/src/rooms/warpControls.ts',
    '/repo/worlds/jp-jungle-path/controls.ts',
    'C:\\repo\\packages\\core\\src\\rooms\\warpControls.ts?lazy',
  ])('rejects emitted panel code even in a lazy chunk: %s', id => {
    expect(() => checkChunk(id)).toThrow('Development tuning UI must not ship');
  });
  it('allows production artwork and controls eliminated by tree shaking', () => {
    expect(() => checkChunk('/repo/packages/core/src/rooms/warpVariants/claude/floor.ts')).not.toThrow();
    expect(() => checkChunk('/repo/packages/core/src/rooms/reflectionControls.ts', 0)).not.toThrow();
  });
});
