import { variants as codex } from './codex';
import { variants as claude } from './claude';
import { variants as gemini } from './gemini';
import { variants as spiral } from './spiral';
import { variants as noise } from './noise';
import { variants as flow } from './flow';

export const portalShapeVariants = [...flow, ...noise, ...spiral, ...codex, ...claude, ...gemini];
export const portalShapeCatalog = new Map(portalShapeVariants.map(variant => [variant.id, variant]));
