import { createOrganicPortal } from './OrganicPortal';
import type { PortalDefinition, PortalVisualHandle } from '../types';

export interface ArchwayPortalOptions {
  passage?: boolean;
  visualStyle?: 'organic';
  /** Engine-owned entrance/exit gate. Route gates are always one-way. */
  routeGate?: boolean;
}

/** Whether a portal only accepts travellers through its front (+Z) face. */
export function isOneWay(handle: Pick<PortalVisualHandle, 'aperture'>): boolean {
  return handle.aperture.userData.oneWay === true;
}

/** Shared organic destination window for route gates, room links and spawned portals. */
export function createArchwayPortal(
  portal: PortalDefinition,
  options: ArchwayPortalOptions = {},
): PortalVisualHandle {
  return createOrganicPortal(portal, options);
}
