import type { PortalDefinition, WorldManifest } from '../types';
import { routeGates } from './roomLayout';

/** Physical doors, independent of the visit order in the catalog. */
export function roomDoors(id: string, catalog: WorldManifest[]): PortalDefinition[] {
  const room = catalog.find(room => room.id === id);
  if (!room || room.kind !== 'local') return [];
  return [...routeGates(id, catalog), ...(room.portals ?? [])];
}

export const oppositeDoor = (id: string): string | undefined =>
  ({ entrance: 'exit', exit: 'entrance', west: 'east', east: 'west' } as Record<string, string>)[id];

/** Nearby graph nodes, nearest first; never recursively load the entire circuit. */
export function connectedRoomWindow(catalog: WorldManifest[], center: string, heading = 1, radius = 2): Array<{ id: string; distance: number }> {
  if (!catalog.some(room => room.id === center)) return [];
  const local = new Set(catalog.filter(room => room.kind === 'local').map(room => room.id));
  const seen = new Set([center]);
  let frontier = [center];
  const result: Array<{ id: string; distance: number }> = [];
  for (let distance = 1; distance <= radius; distance++) {
    const next: string[] = [];
    for (const id of frontier) {
      const doors = roomDoors(id, catalog);
      const preferred = heading === 1 ? 'exit' : 'entrance';
      doors.sort((a, b) => Number(b.id === preferred) - Number(a.id === preferred));
      for (const portal of doors) {
        if (portal.remoteUrl || !local.has(portal.targetWorldId) || seen.has(portal.targetWorldId)) continue;
        seen.add(portal.targetWorldId);
        next.push(portal.targetWorldId);
        result.push({ id: portal.targetWorldId, distance });
      }
    }
    frontier = next;
  }
  return result;
}
