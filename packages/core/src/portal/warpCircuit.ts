import type { WorldManifest } from '../types';

type Door = 'entrance' | 'exit' | 'west' | 'east';
type Visit = { room: WorldManifest; incoming: Door; outgoing: Door };

/**
 * Build one directed circuit, then connect every edge in both directions.
 * A junction occurs twice: once on its catalog axis and once after its side anchor.
 * Ordinary rooms always occur once, including rooms inserted between old neighbors.
 */
export function resolveWarpCircuit(worlds: WorldManifest[]): WorldManifest[] {
  const local = worlds.filter(room => room.kind === 'local');
  const hubs = local.filter(room => room.warpJunction);
  if (!hubs.length) return worlds;
  const ordinary = local.filter(room => !room.warpJunction);
  // Each junction needs two distinct gaps to avoid direct junction-to-junction links.
  if (ordinary.length < hubs.length * 2) {
    throw new Error('Warp circuit needs at least two ordinary rooms per junction');
  }
  const resolved = new Map(local.map(room => [room.id, { ...room,
    routeLinks: {}, portals: room.portals?.map(portal => ({ ...portal })),
  } as WorldManifest]));
  const gaps = new Map<number, Visit>();
  const reserve = (preferred: number, visit: Visit) => {
    for (let offset = 0; offset < ordinary.length; offset++) {
      const gap = (preferred + offset + ordinary.length) % ordinary.length;
      if (!gaps.has(gap)) { gaps.set(gap, visit); return; }
    }
    throw new Error('No free gap for warp junction');
  };
  for (const hub of hubs) {
    const index = local.indexOf(hub);
    let previous = (index - 1 + local.length) % local.length;
    while (local[previous].warpJunction) previous = (previous - 1 + local.length) % local.length;
    reserve(ordinary.indexOf(local[previous]), { room: hub, incoming: 'entrance', outgoing: 'exit' });
  }
  for (const hub of hubs) {
    const anchor = ordinary.findIndex(room => room.id === hub.warpJunction!.sideAfter);
    // If an anchor is archived/removed, choose a deterministic free gap instead.
    reserve(anchor >= 0 ? anchor : Math.floor(ordinary.length / 2),
      { room: hub, incoming: 'west', outgoing: 'east' });
  }
  const visits: Visit[] = [];
  ordinary.forEach((room, index) => {
    visits.push({ room, incoming: 'entrance', outgoing: 'exit' });
    const hub = gaps.get(index);
    if (hub) visits.push(hub);
  });
  const connect = (from: Visit, door: Door, to: Visit, landing: Door) => {
    const room = resolved.get(from.room.id)!;
    const link = { targetWorldId: to.room.id, targetSpawnId: landing };
    if (door === 'entrance' || door === 'exit') room.routeLinks![door] = link;
    else {
      const portal = room.portals?.find(portal => portal.id === door);
      if (!portal) throw new Error(`Warp junction ${room.id} needs a ${door} portal`);
      Object.assign(portal, link, { label: to.room.name, colorA: to.room.accentColor });
    }
  };
  visits.forEach((visit, index) => {
    const next = visits[(index + 1) % visits.length];
    connect(visit, visit.outgoing, next, next.incoming);
    connect(next, next.incoming, visit, visit.outgoing);
  });
  return worlds.map(room => resolved.get(room.id) ?? room);
}
