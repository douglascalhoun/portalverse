import { variants as codex } from './codex';
import { variants as claude } from './claude';
import { variants as gemini } from './gemini';
import { variants as spiral } from './spiral';

export const portalShapeVariants = [...spiral, ...codex, ...claude, ...gemini];
export const portalShapeCatalog = new Map(portalShapeVariants.map(variant => [variant.id, variant]));
