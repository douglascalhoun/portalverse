import type { Plugin } from 'vite';

const developmentPanels = [
  '/packages/core/src/rooms/reflectionControls.ts',
  '/packages/core/src/rooms/warpControls.ts',
  '/worlds/jp-jungle-path/controls.ts',
];

/** Inspect emitted module code, including lazy chunks, rather than hiding shipped UI. */
export function productionControlsGuard(): Plugin {
  return {
    name: 'production-controls-guard',
    apply: 'build',
    generateBundle(_, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk') continue;
        for (const [id, module] of Object.entries(output.modules)) {
          const path = id.replaceAll('\\', '/').split('?')[0];
          if (module.renderedLength > 0 && developmentPanels.some(panel => path.endsWith(panel))) {
            this.error(`Development tuning UI must not ship: ${id} in ${output.fileName}`);
          }
        }
      }
    },
  };
}
