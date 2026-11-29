import { NO_GROUND } from '@portalverse/core/rooms/kit';
import {
  CROSS_ROAD_HALF_WIDTH,
  PEDESTRIAN_HALF_WIDTH,
  type StairRamp,
} from './terrain';

export const MIDNIGHT_SUB_Y = -4.2;
export const MIDNIGHT_STREET_Y = 0.0;
export const MIDNIGHT_F2_Y = 4.4;
export const MIDNIGHT_F3_Y = 8.8;
export const MIDNIGHT_ROOF_Y = 13.2;

export const SUBWAY_TRACK_Z = -18.2;

export interface Rect2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ElevatedDeck extends Rect2D {
  id: string;
  y: number;
}

/**
 * 4 real Tokyo subway stairwell shaft cutouts punched straight through the street surface
 * (NW, NE, SW, SE — all clear of the N-S portal avenue |X| <= 4.5 and E-W streetcar road |Z| <= 5.8!).
 */
export const MIDNIGHT_SUBWAY_OPENINGS: ReadonlyArray<Rect2D> = [
  // D1: SW Subway Entrance
  { minX: -13.4, maxX: -7.6, minZ: 15.0, maxZ: 17.8 },
  // D2: SE Subway Entrance
  { minX: 7.6, maxX: 13.4, minZ: 15.0, maxZ: 17.8 },
  // D3: NW Subway Platform Descent
  { minX: -13.4, maxX: -7.6, minZ: -12.8, maxZ: -10.0 },
  // D4: NE Subway Platform Descent
  { minX: 7.6, maxX: 13.4, minZ: -12.8, maxZ: -10.0 },
];

export function isInsideMidnightSubwayOpening(x: number, z: number): boolean {
  for (const o of MIDNIGHT_SUBWAY_OPENINGS) {
    if (x >= o.minX && x <= o.maxX && z >= o.minZ && z <= o.maxZ) return true;
  }
  return false;
}

/**
 * All 10 interconnected ramps & staircases linking Subway (-4.2) <-> Street (0) <-> 2F (4.4)
 * <-> 3F (8.8) <-> Lo-Fi Rooftop Bar (13.2) into an endless walkable vertical loop!
 */
export const MIDNIGHT_RAMPS: ReadonlyArray<StairRamp> = [
  // --- 4 STREET (0.0) <-> TOKYO SUBWAY (-4.2) STAIRWELLS ---
  { minX: -13.4, maxX: -7.6, minZ: 15.0, maxZ: 17.8, axis: 'x', startCoord: -7.6, endCoord: -13.4, startY: MIDNIGHT_STREET_Y, endY: MIDNIGHT_SUB_Y },
  { minX: 7.6, maxX: 13.4, minZ: 15.0, maxZ: 17.8, axis: 'x', startCoord: 7.6, endCoord: 13.4, startY: MIDNIGHT_STREET_Y, endY: MIDNIGHT_SUB_Y },
  { minX: -13.4, maxX: -7.6, minZ: -12.8, maxZ: -10.0, axis: 'x', startCoord: -7.6, endCoord: -13.4, startY: MIDNIGHT_STREET_Y, endY: MIDNIGHT_SUB_Y },
  { minX: 7.6, maxX: 13.4, minZ: -12.8, maxZ: -10.0, axis: 'x', startCoord: 7.6, endCoord: 13.4, startY: MIDNIGHT_STREET_Y, endY: MIDNIGHT_SUB_Y },

  // --- 3 STREET (0.0) <-> 2F SKY-MAZE (4.4) STAIRCASES ---
  // U1: NW Alley Stair climbing West (-6.8 -> -13.2 along Z = -7.2)
  { minX: -13.2, maxX: -6.8, minZ: -8.1, maxZ: -6.3, axis: 'x', startCoord: -6.8, endCoord: -13.2, startY: MIDNIGHT_STREET_Y, endY: MIDNIGHT_F2_Y },
  // U2: SE Alley Stair climbing East (+6.8 -> +13.2 along Z = +7.2)
  { minX: 6.8, maxX: 13.2, minZ: 6.3, maxZ: 8.1, axis: 'x', startCoord: 6.8, endCoord: 13.2, startY: MIDNIGHT_STREET_Y, endY: MIDNIGHT_F2_Y },
  // U3: SW Back-Alley Stair climbing North (Z: +13.2 -> +7.2 along X = -14.2)
  { minX: -15.1, maxX: -13.3, minZ: 7.2, maxZ: 13.2, axis: 'z', startCoord: 13.2, endCoord: 7.2, startY: MIDNIGHT_STREET_Y, endY: MIDNIGHT_F2_Y },

  // --- 2 SECOND-FLOOR (4.4) <-> 3F CATWALK LABYRINTH (8.8) STAIRCASES ---
  // U4: West 2F -> 3F Fire Escape (Z: -7.2 -> -13.2 along X = -14.4)
  { minX: -15.3, maxX: -13.5, minZ: -13.2, maxZ: -7.2, axis: 'z', startCoord: -7.2, endCoord: -13.2, startY: MIDNIGHT_F2_Y, endY: MIDNIGHT_F3_Y },
  // U5: East 2F -> 3F Fire Escape (Z: +7.2 -> +13.2 along X = +14.4)
  { minX: 13.5, maxX: 15.3, minZ: 7.2, maxZ: 13.2, axis: 'z', startCoord: 7.2, endCoord: 13.2, startY: MIDNIGHT_F2_Y, endY: MIDNIGHT_F3_Y },

  // --- 1 THIRD-FLOOR (8.8) <-> 4F LO-FI ROOFTOP BAR (13.2) STAIRCASE ---
  // U6: North 3F Catwalk -> Lo-Fi Rooftop Bar (X: -13.0 -> -6.8 along Z = -14.6)
  { minX: -13.0, maxX: -6.8, minZ: -15.5, maxZ: -13.7, axis: 'x', startCoord: -13.0, endCoord: -6.8, startY: MIDNIGHT_F3_Y, endY: MIDNIGHT_ROOF_Y },
];

/**
 * Walkable decks across Sub-Level -1 (Tokyo Subway & Underground Bars), 2F Sky-Maze,
 * 3F Fire-Escape Catwalk Labyrinth, and 4F Lo-Fi Midnight Rooftop Bar!
 */
export const MIDNIGHT_DECKS: ReadonlyArray<ElevatedDeck> = [
  // --- SUB-LEVEL -1 (-4.2 m): TOKYO SUBWAY STATION, PLATFORM & UNDERGROUND BARS ---
  // Subway Platform & Concourse North (Z: -16.6..-9.4, X: -18..+18)
  { id: 'sub-platform-north', minX: -18.0, maxX: 18.0, minZ: -16.6, maxZ: -9.4, y: MIDNIGHT_SUB_Y },
  // Central Underground Spine & Underground Bar/Shop Concourse (X: -6.0..+6.0, Z: -10.0..+19.0)
  { id: 'sub-central-concourse', minX: -6.0, maxX: 6.0, minZ: -10.0, maxZ: 19.0, y: MIDNIGHT_SUB_Y },
  // Underground West Gallery + Yoru Bar & Cassette 88 Shop (X: -16.5..-5.5, Z: -10.0..+19.0)
  { id: 'sub-west-gallery', minX: -16.5, maxX: -5.5, minZ: -10.0, maxZ: 19.0, y: MIDNIGHT_SUB_Y },
  // Underground East Gallery + Subway Arcade Nook (X: +5.5..+16.5, Z: -10.0..+19.0)
  { id: 'sub-east-gallery', minX: 5.5, maxX: 16.5, minZ: -10.0, maxZ: 19.0, y: MIDNIGHT_SUB_Y },

  // --- 2F (+4.4 m): COMPLETE 360° SKY-BRIDGE & BALCONY LOOP ---
  // North Sky-Bridge crossing over N-S crosswalk (Z: -9.8..-6.2, X: -16.0..+16.0)
  { id: 'f2-north-bridge', minX: -16.0, maxX: 16.0, minZ: -9.8, maxZ: -6.2, y: MIDNIGHT_F2_Y },
  // South Sky-Bridge crossing over N-S crosswalk (Z: +6.2..+9.8, X: -16.0..+16.0)
  { id: 'f2-south-bridge', minX: -16.0, maxX: 16.0, minZ: 6.2, maxZ: 9.8, y: MIDNIGHT_F2_Y },
  // West Sky-Overpass crossing over E-W streetcar boulevard (X: -15.6..-12.4, Z: -15.8..+15.8)
  { id: 'f2-west-overpass', minX: -15.6, maxX: -12.4, minZ: -15.8, maxZ: 15.8, y: MIDNIGHT_F2_Y },
  // East Sky-Overpass crossing over E-W streetcar boulevard (X: +12.4..+15.6, Z: -15.8..+15.8)
  { id: 'f2-east-overpass', minX: 12.4, maxX: 15.6, minZ: -15.8, maxZ: 15.8, y: MIDNIGHT_F2_Y },

  // --- 3F (+8.8 m): UPPER FIRE-ESCAPE & CATWALK MAZE ---
  // North Upper Catwalk connecting West & East 3F galleries to the Lo-Fi Rooftop stair U6!
  { id: 'f3-north-catwalk', minX: -15.6, maxX: 15.6, minZ: -15.8, maxZ: -12.8, y: MIDNIGHT_F3_Y },
  // South Upper Catwalk overlooking the crosswalk
  { id: 'f3-south-catwalk', minX: -15.6, maxX: 15.6, minZ: 12.6, maxZ: 15.6, y: MIDNIGHT_F3_Y },
  // East & West 3F Connector Bridges spanning over the E-W boulevard
  { id: 'f3-west-catwalk', minX: -15.6, maxX: -13.0, minZ: -15.6, maxZ: 15.6, y: MIDNIGHT_F3_Y },
  { id: 'f3-east-catwalk', minX: 13.0, maxX: 15.6, minZ: -15.6, maxZ: 15.6, y: MIDNIGHT_F3_Y },

  // --- 4F (+13.2 m): LO-FI MIDNIGHT ROOFTOP BAR SANCTUARY ---
  { id: 'lofi-rooftop-bar', minX: -7.2, maxX: 15.6, minZ: -16.0, maxZ: -7.4, y: MIDNIGHT_ROOF_Y },
];

function sampleRamp(r: StairRamp, x: number, z: number): number | null {
  if (x < r.minX || x > r.maxX || z < r.minZ || z > r.maxZ) return null;
  const c = r.axis === 'x' ? x : z;
  const t = Math.max(0, Math.min(1, (c - r.startCoord) / (r.endCoord - r.startCoord)));
  return r.startY + (r.endY - r.startY) * t;
}

/**
 * Multi-elevation terrain height resolver for the Lonely Midnight Tokyo Maze:
 * - Always flat Y = 0 across Entrance (Z=+36.25), Exit (Z=-36.25), crosswalk & E-W boulevard.
 * - Seamlessly walks down all 4 open Tokyo subway stairwells to Sub-Level -1 (-4.2 m),
 *   and up all 6 staircases through 2F (4.4 m) -> 3F (8.8 m) -> Lo-Fi Rooftop Bar (13.2 m)!
 */
export function midnightHeight(x: number, z: number, fromY?: number): number {
  const candidates: number[] = [];

  // 1. Continuous street ground outside physical subway shaft cutouts
  if (!isInsideMidnightSubwayOpening(x, z)) {
    if (fromY === undefined || MIDNIGHT_STREET_Y <= fromY + 0.95) {
      candidates.push(MIDNIGHT_STREET_Y);
    }
  }

  // 2. All 10 ramps & stairwells
  for (const r of MIDNIGHT_RAMPS) {
    const ry = sampleRamp(r, x, z);
    if (ry !== null) candidates.push(ry);
  }

  // 3. All stacked walkable decks (Subway, 2F, 3F, Lo-Fi Rooftop Bar)
  for (const d of MIDNIGHT_DECKS) {
    if (x >= d.minX && x <= d.maxX && z >= d.minZ && z <= d.maxZ) {
      candidates.push(d.y);
    }
  }

  if (candidates.length === 0) return NO_GROUND;
  if (fromY === undefined) {
    // Default ground query (no player elevation): return street if present, else closest to 0
    if (candidates.includes(MIDNIGHT_STREET_Y)) return MIDNIGHT_STREET_Y;
    return candidates.reduce((best, c) => (Math.abs(c) < Math.abs(best) ? c : best), candidates[0]);
  }

  // Filter reachable surfaces (never snap up through a solid ceiling > +1.15 m above feet!)
  const reachable = candidates.filter(c => c <= fromY + 1.15);
  if (reachable.length === 0) return Math.min(...candidates);

  // Pick the highest reachable surface at or just below the player's feet
  let best = reachable[0];
  for (let i = 1; i < reachable.length; i++) {
    if (reachable[i] > best) best = reachable[i];
  }
  return best;
}

/**
 * Pure Tokyo Underground Subway Train state machine (East -> West along Z = -18.2 at Y = -4.2).
 */
export interface SubwayTrainState {
  phase: 'APPROACHING' | 'BOARDING' | 'DEPARTING' | 'TUNNEL_WAIT';
  x: number;
  speed: number;
  timer: number;
  doorOpen: number;
  arrivedEvent: boolean;
}

export function createSubwayState(initialWait = 3.5): SubwayTrainState {
  return {
    phase: 'TUNNEL_WAIT',
    x: 42,
    speed: 0,
    timer: initialWait,
    doorOpen: 0,
    arrivedEvent: false,
  };
}

export function stepSubwayTrain(state: SubwayTrainState, dt: number): void {
  const safeDt = Math.min(dt, 0.1);
  state.arrivedEvent = false;
  if (state.phase === 'TUNNEL_WAIT') {
    state.timer -= safeDt;
    state.doorOpen = 0;
    state.x = 44;
    if (state.timer <= 0) {
      state.phase = 'APPROACHING';
      state.speed = 13.5;
    }
  } else if (state.phase === 'APPROACHING') {
    const dist = Math.max(0, state.x - 0);
    state.speed = Math.max(2.2, Math.min(13.5, dist * 0.72 + 1.5));
    state.x -= state.speed * safeDt;
    if (state.x <= 0) {
      state.x = 0;
      state.speed = 0;
      state.phase = 'BOARDING';
      state.timer = 9.0;
      state.arrivedEvent = true;
    }
  } else if (state.phase === 'BOARDING') {
    state.timer -= safeDt;
    state.doorOpen = state.timer > 1.2 ? Math.min(1, state.doorOpen + safeDt * 2.5) : Math.max(0, state.doorOpen - safeDt * 2.5);
    if (state.timer <= 0) {
      state.phase = 'DEPARTING';
      state.doorOpen = 0;
    }
  } else {
    state.speed = Math.min(15.5, state.speed + safeDt * 5.2);
    state.x -= state.speed * safeDt;
    if (state.x < -46) {
      state.phase = 'TUNNEL_WAIT';
      state.timer = 11.0;
      state.speed = 0;
      state.x = 44;
    }
  }
}

export interface HiddenCatSpec {
  id: string;
  location: string;
  x: number;
  y: number;
  z: number;
  ry: number;
  coat: string;
  eyeColor: string;
}

/** 8 quiet midnight cats curled or perched in hidden spots across all 4 elevations! */
export const HIDDEN_CATS: ReadonlyArray<HiddenCatSpec> = [
  { id: 'cat-nw-alley', location: 'NW Alley Condenser Ledge', x: -16.8, y: 0.92, z: -15.4, ry: 0.6, coat: '#1e2028', eyeColor: '#fbbf24' },
  { id: 'cat-subway-gate', location: 'Subway Platform Ticket Gate', x: -5.4, y: MIDNIGHT_SUB_Y + 0.95, z: -12.6, ry: 0.2, coat: '#d97706', eyeColor: '#fef08a' },
  { id: 'cat-yoru-bar', location: 'Underground Yoru Bar Counter', x: -14.2, y: MIDNIGHT_SUB_Y + 1.02, z: 3.4, ry: Math.PI * 0.5, coat: '#e2e8f0', eyeColor: '#38bdf8' },
  { id: 'cat-f2-overpass', location: '2F Sky-Overpass Railing', x: 0.0, y: MIDNIGHT_F2_Y + 0.98, z: -6.4, ry: Math.PI, coat: '#27272a', eyeColor: '#34d399' },
  { id: 'cat-f2-se-corner', location: '2F SE Fire-Escape Landing', x: 14.8, y: MIDNIGHT_F2_Y + 0.02, z: 14.6, ry: -Math.PI * 0.75, coat: '#92400e', eyeColor: '#fde047' },
  { id: 'cat-f3-catwalk', location: '3F Upper Catwalk Girder', x: -14.8, y: MIDNIGHT_F3_Y + 0.02, z: 14.2, ry: Math.PI * 0.3, coat: '#334155', eyeColor: '#f59e0b' },
  { id: 'cat-rooftop-bar', location: 'Lo-Fi Rooftop Bar Turntable', x: 3.2, y: MIDNIGHT_ROOF_Y + 1.06, z: -14.2, ry: 0.15, coat: '#f59e0b', eyeColor: '#fef08a' },
  { id: 'cat-south-alley', location: 'South Alley Rain Doorway', x: 11.4, y: 0.02, z: 24.6, ry: -Math.PI * 0.45, coat: '#18181b', eyeColor: '#22d3ee' },
];

export type ArcadeGameId = 'snake' | 'breakout' | 'pong';

export interface ArcadeCabinetSpec {
  id: ArcadeGameId;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  z: number;
  ry: number;
  accent: string;
}

/** 3 fully playable old retro CRT arcade cabinets scattered across Street, Subway & Lo-Fi Rooftop Bar! */
export const ARCADE_CABINETS: ReadonlyArray<ArcadeCabinetSpec> = [
  {
    id: 'snake',
    title: "NEON SNAKE '84",
    subtitle: 'West Midnight Alley CRT',
    x: -11.4,
    y: MIDNIGHT_STREET_Y,
    z: 11.2,
    ry: Math.PI * 0.5,
    accent: '#22d3ee',
  },
  {
    id: 'breakout',
    title: 'STATIC BREAKOUT',
    subtitle: 'Subway Concourse Arcade Nook',
    x: 11.8,
    y: MIDNIGHT_SUB_Y,
    z: -4.2,
    ry: -Math.PI * 0.5,
    accent: '#f472b6',
  },
  {
    id: 'pong',
    title: 'MIDNIGHT PONG',
    subtitle: 'Lo-Fi Rooftop Bar Corner',
    x: 13.4,
    y: MIDNIGHT_ROOF_Y,
    z: -13.6,
    ry: -Math.PI * 0.5,
    accent: '#fbbf24',
  },
];

/**
 * Pure street-level architectural building blocks forming interconnected Tokyo alleyways
 * & walk-through corridors while keeping N-S portal avenue (|X| <= 4.5) and E-W boulevard (|Z| <= 5.8) clear!
 */
export const MIDNIGHT_BLOCKS: ReadonlyArray<Rect2D & { id: string; height: number; walkThrough?: boolean }> = [
  // 4 Inner Corner Blocks (with walk-through doorway passages along back-alleys!)
  { id: 'nw-block-a', minX: -12.4, maxX: -6.4, minZ: -20.5, maxZ: -13.4, height: 13.0, walkThrough: true },
  { id: 'ne-block-a', minX: 6.4, maxX: 12.4, minZ: -20.5, maxZ: -13.4, height: 13.0, walkThrough: true },
  { id: 'sw-block-a', minX: -12.4, maxX: -6.4, minZ: 18.4, maxZ: 25.5, height: 15.2, walkThrough: true },
  { id: 'se-block-a', minX: 6.4, maxX: 12.4, minZ: 18.4, maxZ: 25.5, height: 14.4, walkThrough: true },
  // Outer Flanking Warrens framing deep alleys along X = ±16..24 & Z = ±26..34
  { id: 'nw-alley-wall', minX: -23.5, maxX: -16.8, minZ: -16.2, maxZ: -7.2, height: 18.0 },
  { id: 'ne-alley-wall', minX: 16.8, maxX: 23.5, minZ: -16.2, maxZ: -7.2, height: 17.5 },
  { id: 'sw-alley-wall', minX: -23.5, maxX: -16.8, minZ: 7.2, maxZ: 16.2, height: 16.8 },
  { id: 'se-alley-wall', minX: 16.8, maxX: 23.5, minZ: 7.2, maxZ: 16.2, height: 18.6 },
  // North & South Portal Framing Tenements (leaving wide alley gaps at Z = ±26..28!)
  { id: 'nw-portal-block', minX: -14.8, maxX: -6.6, minZ: -34.2, maxZ: -28.0, height: 16.4 },
  { id: 'ne-portal-block', minX: 6.6, maxX: 14.8, minZ: -34.2, maxZ: -28.0, height: 15.8 },
  { id: 'sw-portal-block', minX: -14.8, maxX: -6.6, minZ: 28.0, maxZ: 34.2, height: 15.2 },
  { id: 'se-portal-block', minX: 6.6, maxX: 14.8, minZ: 28.0, maxZ: 34.2, height: 16.0 },
];

export function clearsCorridors(r: Rect2D): boolean {
  const clearsNS = r.maxX < -PEDESTRIAN_HALF_WIDTH || r.minX > PEDESTRIAN_HALF_WIDTH;
  const clearsEW = r.maxZ < -CROSS_ROAD_HALF_WIDTH || r.minZ > CROSS_ROAD_HALF_WIDTH;
  return clearsNS && clearsEW;
}
