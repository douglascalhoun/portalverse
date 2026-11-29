import type { WarpVariantDefinition } from './types';

/** Development-only: parent imports this module through the tuning-control branch. */
export async function loadWarpVariants(): Promise<WarpVariantDefinition[]> {
  const modules = import.meta.glob<{ variants: WarpVariantDefinition[] }>('./*/index.ts');
  const results = await Promise.allSettled(Object.values(modules).map(load => load()));
  const groups = results.flatMap(result => {
    if (result.status === 'fulfilled') return [result.value];
    console.warn('[warp comparison] A design module could not load:', result.reason);
    return [];
  });
  const ids = new Set<string>();
  return groups.flatMap(group => group.variants ?? []).filter(variant => {
    if (!variant || !variant.id || ids.has(variant.id)) return false;
    ids.add(variant.id);
    return true;
  });
}
