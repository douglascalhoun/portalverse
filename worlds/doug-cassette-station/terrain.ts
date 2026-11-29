import type { RoomCollider, Vec3Tuple } from '@portalverse/core/types';

export const ENTRANCE_Z = 36.25;
export const EXIT_Z = -36.25;

/**
 * Perpendicular Neo-Tokyo Intersection Layout:
 * - Main Player Pedestrian Avenue / Crosswalk runs North-South along Z (X in [-4.5, +4.5]), level at Y = 0.
 * - Perpendicular Neo-Tokyo Vehicle Boulevard & Sunken Trolley Rails run East-West along X (Z in [-5.8, +5.8]), level at Y = 0.
 * - Raised Neo-Tokyo Sidewalks (+0.14 m) occupy the four corner quadrants outside both corridors!
 * - Multi-Story Walkable Floors:
 *   - Floor 2 (Y = 4.40 m): NW "Deckard's Rain Loft" + West Catwalk & NE "Bio-Hybrid Synth Arcade Lounge"
 *   - Floor 3 (Y = 8.60 m): NW "Sky-Static Pirate Broadcast Deck & Rooftop Overlook"
 */
export const PEDESTRIAN_HALF_WIDTH = 4.5;
export const CROSS_ROAD_HALF_WIDTH = 5.8;

/** Floor heights for walkable multi-story & underground sub-levels */
export const FLOOR_2_Y = 4.4;
export const FLOOR_3_Y = 8.6;
export const SUB_1_Y = -4.2;
export const SUB_2_Y = -8.4;

/** Static Spire (Tallest Megatower reaching toward the Static Sky: 7 distinct walkable biomes!) */
export const SPIRE_MIN_X = 6.4;
export const SPIRE_MAX_X = 16.4;
export const SPIRE_MIN_Z = 17.4;
export const SPIRE_MAX_Z = 27.4;
export const SPIRE_CENTER = { x: 11.4, z: 22.4 } as const;
export const SPIRE_FLOORS = [0.14, 6.4, 12.6, 18.8, 25.0, 31.2, 37.4] as const;

/** Block 32 Polygon Dematerialization Boundary (East-West boulevard edges; N-S portals remain clear!) */
export const BOUNDARY_WARN_X = 21.5;
export const BOUNDARY_TELEPORT_X = 31.2;
export const BOUNDARY_WARN_Z_OFFROAD = 31.5;
export const BOUNDARY_TELEPORT_Z_OFFROAD = 37.5;
export const BOUNDARY_RESPAWN_POS: readonly [number, number] = [0, 6.2];

/** Street-level geometric stairwell cutout openings leading down into the Underhive Sub-Level 1 (-4.2 m)! */
export interface UndergroundOpening {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const UNDERGROUND_OPENINGS: ReadonlyArray<UndergroundOpening> = [
  // 1. SW Alley Subway Descent (between B-612 Mural & Walk-in Laundromat, descends West)
  { id: 'sw-subway', minX: -12.4, maxX: -7.8, minZ: 17.4, maxZ: 19.4 },
  // 2. NW Alley Sewer-Market Descent (between White Dragon Noodle Bar & Kowloon Izakaya, descends West)
  { id: 'nw-sewer', minX: -12.4, maxX: -7.8, minZ: -18.8, maxZ: -16.8 },
  // 3. SE Static Spire 1F Casino Basement Vault Descent (inside 1F South bay, descends West)
  { id: 'se-casino-vault', minX: 7.8, maxX: 13.4, minZ: 24.6, maxZ: 26.6 },
];

export function isInsideUndergroundOpening(x: number, z: number): boolean {
  for (const op of UNDERGROUND_OPENINGS) {
    if (x >= op.minX && x <= op.maxX && z >= op.minZ && z <= op.maxZ) return true;
  }
  return false;
}

/** Perpendicular East-West traffic & trolley lanes (all perpendicular to the player's Z path!). */
export const TROLLEY_TRACK_Z = -3.2;
export const SCOOTER_LANE_WEST_Z = 0.5;   // cruising East -> West (-X)
export const SCOOTER_LANE_EAST_Z = 3.5;   // cruising West -> East (+X)

/** Four Iconic Street-Corner Shops + NE Bus Stop framing the perpendicular boulevard! */
export const NOODLE_BAR_POS = { x: -10.2, z: -11.4 } as const;  // NW corner (Ground) + 2F Loft + 3F Rooftop
export const OPTICS_SHOP_POS = { x: 10.6, z: -14.8 } as const;  // NE corner (Walkable Clinic + 2F Synth Arcade)
export const BUS_STOP_POS = { x: 7.4, z: -7.5 } as const;       // NE curb right beside the East-West trolley tracks
export const ANALOG_SHOP_POS = { x: -10.2, z: 12.2 } as const;  // SW corner (Walkable CRT & Cassette Shop)
export const CONBINI_POS = { x: 10.2, z: 12.2 } as const;       // SE corner (Walkable Gekko Mart 24H)

/** The Little Prince & Underhive Iconic Landmarks woven across all vertical layers of Sector 9! */
export const ROSE_SHRINE_SKYBRIDGE_POS = { x: 0.0, y: FLOOR_2_Y, z: -13.75 } as const;
export const ROSE_SHRINE_SUMMIT_POS = { x: 8.2, y: SPIRE_FLOORS[6], z: 19.0 } as const;
export const GOLDEN_FOX_POS = { x: -5.6, y: 0.14, z: 8.2 } as const;
export const DESERT_WELL_POS = { x: 6.1, y: 0.14, z: 16.4 } as const;
export const TAKOYAKI_CART_POS = { x: -6.3, y: 0.14, z: 24.8 } as const;
export const SYNTH_BUSKER_POS = { x: 6.1, y: 0.14, z: -22.8 } as const;
export const STAR_POSTBOX_POS = { x: 6.2, y: 0.0, z: -30.2 } as const;
export const SUB_CISTERN_POS = { x: 6.4, y: SUB_1_Y, z: 17.8 } as const;
export const SUB_TURBINE_VALVE_POS = { x: -2.4, y: SUB_2_Y, z: 0.0 } as const;

/** 14 Hidden Blade Runner, Necromunda & Little Prince Secrets spaced across Underhive, Walk-In Shops, Sky-Bridges & Spire! */
export const EASTER_EGGS: ReadonlyArray<{
  id: string;
  name: string;
  location: string;
  lore: string;
  x: number;
  y: number;
  z: number;
  color: string;
}> = [
  {
    id: 'origami-unicorn',
    name: 'Foil Origami Unicorn',
    location: 'by the White Dragon Noodle counter',
    lore: '"Too bad she won\'t live... but then again, who does?"',
    x: -6.4,
    y: 0.14,
    z: -7.9,
    color: '#e2e8f0',
  },
  {
    id: 'dead-channel-tape',
    name: 'Cassette: DEAD CHANNEL 88',
    location: 'inside Analog Ghost\'s CRT shrine',
    lore: 'Labelled: "When the rain parts, look up. The sky is tuned to a dead channel."',
    x: -10.6,
    y: 0.14,
    z: 12.6,
    color: '#22d3ee',
  },
  {
    id: 'ocular-scanner',
    name: 'Voight-Class Iris Scanner',
    location: 'inside Kuro\'s Bio-Mod Clinic',
    lore: 'Frozen screen reads: "BASELINE: TORTOISE IN DESERT — EMOTIONAL RESPONSE DETECTED."',
    x: 10.8,
    y: 0.14,
    z: -14.8,
    color: '#34d399',
  },
  {
    id: 'trolley-pass-404',
    name: 'Trolley Pass #404',
    location: 'on the Sector 9 Tram Stop bench',
    lore: 'Stamped: "DESTINATION: BEYOND BLOCK 32 — PASSENGERS DISSOLVE INTO POLYGONS."',
    x: 9.4,
    y: 0.14,
    z: -7.5,
    color: '#f472b6',
  },
  {
    id: 'mochi-x',
    name: 'Stray Bio-Cat Mochi-X',
    location: 'inside Gekko Mart 24H Conbini',
    lore: 'Its tiny glowing ear-tag blinks: "PROPERTY OF NO ONE • 9 LIVES LEFT."',
    x: 10.5,
    y: 0.14,
    z: 13.8,
    color: '#fbbf24',
  },
  {
    id: 'esper-case-2049',
    name: 'Esper Case File #2049',
    location: 'in Deckard\'s 2nd-Floor Rain Loft',
    lore: 'Zoomed street photo proves every resident in Sector 9 shares one recurring memory loop.',
    x: -10.2,
    y: FLOOR_2_Y,
    z: -12.6,
    color: '#38bdf8',
  },
  {
    id: 'pirate-signal-log',
    name: 'Pirate Signal Log #09',
    location: 'on the 3rd-Floor Rooftop Broadcast Deck',
    lore: '"Transmitting at 88.4 MHz into the static sky — someone outside the simulation answered."',
    x: -10.2,
    y: FLOOR_3_Y,
    z: -11.4,
    color: '#fb7185',
  },
  {
    id: 'cloud-nine-cassette',
    name: 'Cloud Nine Summit Tape',
    location: 'by the fire-pit atop the 7th-Floor Static Spire Rooftop',
    lore: '"You made it above the acid rain. Stay awhile — listen to the sky hum in B-major."',
    x: 11.4,
    y: SPIRE_FLOORS[6],
    z: 22.4,
    color: '#fde047',
  },
  {
    id: 'b612-glass-rose',
    name: 'Rose of Asteroid B-612',
    location: 'inside the glass bell-jar conservatory on the 2F North Sky-Bridge',
    lore: '"It is the time you have wasted for your rose that makes your rose so important."',
    x: ROSE_SHRINE_SKYBRIDGE_POS.x,
    y: ROSE_SHRINE_SKYBRIDGE_POS.y,
    z: ROSE_SHRINE_SKYBRIDGE_POS.z + 0.65,
    color: '#fb7185',
  },
  {
    id: 'box-with-sheep',
    name: 'Drawing #2: Crate with Three Air Holes',
    location: 'inside the walk-in Sector 9 Police Koban evidence bay',
    lore: '"This is only his box. The sheep you asked for is inside — logged as Unclaimed Contraband #612."',
    x: 12.2,
    y: 0.0,
    z: 33.4,
    color: '#fcd34d',
  },
  {
    id: 'golden-scarf-note',
    name: 'Aviator\'s Star-Bell Chart (B-612)',
    location: 'beside the Rose Conservatory atop Cloud Nine 7F Summit',
    lore: '"In one of the stars I shall be living. In one of them I shall be laughing — 500 million little bells."',
    x: ROSE_SHRINE_SUMMIT_POS.x,
    y: ROSE_SHRINE_SUMMIT_POS.y,
    z: ROSE_SHRINE_SUMMIT_POS.z + 0.85,
    color: '#fde047',
  },
  {
    id: 'clock-orrery-key',
    name: 'Astronomer\'s Brass Orrery Key',
    location: 'on the 2F Clock-Gear Balcony inside the B-612 Clock Archive',
    lore: '"1909 Observation Log: Nobody believed the astronomer until he wore a corporate raincoat."',
    x: -10.8,
    y: FLOOR_2_Y,
    z: -32.2,
    color: '#f59e0b',
  },
  {
    id: 'underhive-cistern-pearl',
    name: 'Subterranean Well-Spring Ledger',
    location: 'inside the Sub-1 Underhive B-612 Cistern (-4.2 m below street)',
    lore: '"The desert well above draws directly from this sunken aquifer beneath Sector 9."',
    x: 6.4,
    y: SUB_1_Y,
    z: 16.4,
    color: '#38bdf8',
  },
  {
    id: 'sump-smuggler-reel',
    name: 'Necromunda Sump Tape #00',
    location: 'inside the Sub-2 Deep Geothermal Turbine Vault (-8.4 m below street)',
    lore: '"Recorded beneath the coolant turbines: the old city wasn\'t demolished — they just built five more on top."',
    x: 1.6,
    y: SUB_2_Y,
    z: -4.4,
    color: '#f97316',
  },
];

export interface WalkableDeck {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
}

export interface StairRamp {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  axis: 'x' | 'z';
  startCoord: number;
  endCoord: number;
  startY: number;
  endY: number;
}

/**
 * Stacked 2nd & 3rd Floor Walkable Slabs:
 * Only engage when player's feet (`fromY`) are near or above the slab (within 1.05 m below),
 * so players walk cleanly underneath at ground level AND climb seamlessly up the stairs!
 */
export const WALKABLE_DECKS: ReadonlyArray<WalkableDeck> = [
  // NW 2nd Floor: Deckard's Rain Loft interior + West fire-escape landing catwalk
  { minX: -15.4, maxX: -6.1, minZ: -15.2, maxZ: -7.55, topY: FLOOR_2_Y },
  // NW 2nd Floor top stair landing (South-West corner — joins seamlessly with West Neon Sky-Overpass!)
  { minX: -15.4, maxX: -12.2, minZ: -7.65, maxZ: -6.15, topY: FLOOR_2_Y },
  // NW 3rd Floor: Sky-Static Pirate Broadcast Rooftop Overlook
  { minX: -14.4, maxX: -6.1, minZ: -15.2, maxZ: -7.55, topY: FLOOR_3_Y },
  // NW 3rd Floor top stair landing (West-North catwalk entry)
  { minX: -15.4, maxX: -14.2, minZ: -9.4, maxZ: -7.55, topY: FLOOR_3_Y },
  // NE 2nd Floor: Bio-Hybrid Synth Arcade & Vinyl Lounge + East stair landing
  { minX: 7.4, maxX: 14.8, minZ: -18.4, maxZ: -11.1, topY: FLOOR_2_Y },
  // NE 2nd Floor top stair landing
  { minX: 13.2, maxX: 14.8, minZ: -11.2, maxZ: -9.55, topY: FLOOR_2_Y },

  // --- INTER-BUILDING SKY-BRIDGES & 2F BALCONY TERRACES (Complete 360° elevated city loop!) ---
  // North Glass Sky-Bridge: NW Deckard's 2F Loft <-> NE 2F Synth Arcade (Y = 4.4)
  { minX: -6.3, maxX: 7.6, minZ: -14.3, maxZ: -11.9, topY: FLOOR_2_Y },
  // East Boulevard Elevated Overpass: NE 2F Synth Arcade <-> SE Gekko 2F Rooftop Bistro (over trolley!)
  { minX: 10.9, maxX: 13.5, minZ: -11.2, maxZ: 8.7, topY: FLOOR_2_Y },
  // SE Gekko 2F Rooftop Bistro Balcony Terrace (above Gekko Mart 24H)
  { minX: 7.2, maxX: 14.0, minZ: 8.5, maxZ: 15.9, topY: FLOOR_2_Y },
  // South Lantern Sky-Bridge: SE Gekko 2F Terrace <-> SW Analog Ghost 2F Listening Balcony
  { minX: -7.5, maxX: 7.5, minZ: 10.9, maxZ: 13.5, topY: FLOOR_2_Y },
  // SW Analog Ghost 2F Rooftop Listening Balcony & Terrace
  { minX: -14.0, maxX: -7.1, minZ: 8.5, maxZ: 15.9, topY: FLOOR_2_Y },
  // SW 2F top stair landing
  { minX: -14.4, maxX: -12.2, minZ: 7.0, maxZ: 8.7, topY: FLOOR_2_Y },
  // West Neon Sky-Overpass: SW Analog 2F Landing <-> NW Deckard 2F Landing (completes 360° loop!)
  { minX: -14.4, maxX: -12.2, minZ: -6.4, maxZ: 7.3, topY: FLOOR_2_Y },

  // --- THE STATIC SPIRE (7 Walkable Biome Floors reaching toward the Static Sky!) ---
  // 2F (Y = 6.4): Moss & Firefly Terrarium + West/South exterior balcony
  { minX: 4.8, maxX: 16.4, minZ: 17.3, maxZ: 29.0, topY: SPIRE_FLOORS[1] },
  // 3F (Y = 12.6): Kowloon Lantern Teahouse & Koi Pond + South/East exterior balconies
  { minX: 6.4, maxX: 18.1, minZ: 17.4, maxZ: 29.0, topY: SPIRE_FLOORS[2] },
  // 4F (Y = 18.8): Clockwork Drone & Pigeon Roost + East/North exterior catwalks
  { minX: 6.4, maxX: 18.1, minZ: 15.8, maxZ: 27.4, topY: SPIRE_FLOORS[3] },
  // 5F (Y = 25.0): Midnight Vinyl & Floating Library Loft + North/West exterior balconies
  { minX: 4.8, maxX: 16.4, minZ: 15.8, maxZ: 27.4, topY: SPIRE_FLOORS[4] },
  // 6F (Y = 31.2): Cloud-Breaker Bonsai & Butterfly Mist Bridge + West balcony
  { minX: 4.8, maxX: 16.4, minZ: 17.4, maxZ: 27.4, topY: SPIRE_FLOORS[5] },
  // 7F SUMMIT (Y = 37.4): Cloud Nine Super Chill Rooftop Sanctuary!
  { minX: 5.4, maxX: 17.4, minZ: 16.4, maxZ: 28.4, topY: SPIRE_FLOORS[6] },

  // --- NORTH DISTRICT WALK-IN 2F BALCONY: ASTRONOMER'S B-612 CLOCK ARCHIVE MEZZANINE (Y = 4.4) ---
  { minX: -13.2, maxX: -7.6, minZ: -35.4, maxZ: -29.0, topY: FLOOR_2_Y },
  { minX: -15.0, maxX: -13.0, minZ: -35.5, maxZ: -34.2, topY: FLOOR_2_Y },

  // --- UNDERHIVE SUB-LEVEL 1 (Y = -4.2 m): TRANSIT SPINE, SEWER-MARKET & B-612 CISTERN ---
  { minX: -4.4, maxX: 4.4, minZ: -20.2, maxZ: 27.2, topY: SUB_1_Y },
  { minX: -14.4, maxX: -10.8, minZ: -20.2, maxZ: 20.6, topY: SUB_1_Y },
  { minX: -14.4, maxX: 10.6, minZ: -19.6, maxZ: -16.0, topY: SUB_1_Y },
  // Mid Cross-Gallery split cleanly around Sub-1->Sub-2 West Sump Ramp (X:-11.0..-5.2, Z:-2.6..-0.6)
  { minX: -14.4, maxX: 12.6, minZ: -0.6, maxZ: 3.2, topY: SUB_1_Y },
  { minX: -5.3, maxX: 12.6, minZ: -3.2, maxZ: -0.5, topY: SUB_1_Y },
  { minX: -14.4, maxX: -10.9, minZ: -3.2, maxZ: -0.5, topY: SUB_1_Y },
  { minX: -14.4, maxX: 9.0, minZ: 15.2, maxZ: 20.2, topY: SUB_1_Y },
  { minX: -4.4, maxX: 9.4, minZ: 23.6, maxZ: 27.2, topY: SUB_1_Y },

  // --- UNDERHIVE SUB-LEVEL 2 (Y = -8.4 m): DEEP GEOTHERMAL SUMP & CONTRABAND TURBINE HALL ---
  { minX: -13.6, maxX: 3.6, minZ: -7.2, maxZ: 7.2, topY: SUB_2_Y },
];

/**
 * Walkable Multi-Story Staircase Ramps (smooth continuous elevation matching visual treads):
 * 0..2: NW Loft/Roof & NE Synth Arcade staircases
 * 3..8: The 6 weaving indoor/exterior staircases of THE STATIC SPIRE (1F Casino -> 7F Chill Rooftop!)
 * 9..10: SW Analog Ghost 2F exterior stair + SE Gekko 2F Terrace -> Spire 2F Moss Balcony sky-ramp!
 */
export const STAIR_RAMPS: ReadonlyArray<StairRamp> = [
  {
    minX: -13.8,
    maxX: -6.3,
    minZ: -7.55,
    maxZ: -6.15,
    axis: 'x',
    startCoord: -6.5,
    endCoord: -13.6,
    startY: 0.14,
    endY: FLOOR_2_Y,
  },
  {
    minX: -15.4,
    maxX: -14.2,
    minZ: -14.8,
    maxZ: -9.2,
    axis: 'z',
    startCoord: -14.6,
    endCoord: -9.4,
    startY: FLOOR_2_Y,
    endY: FLOOR_3_Y,
  },
  {
    minX: 7.5,
    maxX: 13.4,
    minZ: -11.1,
    maxZ: -9.6,
    axis: 'x',
    startCoord: 7.7,
    endCoord: 13.2,
    startY: 0.14,
    endY: FLOOR_2_Y,
  },
  // S1: 1F Lucky Static Casino -> 2F Moss & Firefly Balcony (Indoor North gallery, climbing West)
  {
    minX: 6.6,
    maxX: 15.6,
    minZ: 17.6,
    maxZ: 19.4,
    axis: 'x',
    startCoord: 15.2,
    endCoord: 7.0,
    startY: SPIRE_FLOORS[0],
    endY: SPIRE_FLOORS[1],
  },
  // S2: 2F Moss Balcony -> 3F Kowloon Teahouse (Exterior South Fire Escape, flat entry landing at X<=7.2, climbing East)
  {
    minX: 6.8,
    maxX: 15.8,
    minZ: 27.4,
    maxZ: 29.0,
    axis: 'x',
    startCoord: 7.2,
    endCoord: 15.4,
    startY: SPIRE_FLOORS[1],
    endY: SPIRE_FLOORS[2],
  },
  // S3: 3F Teahouse -> 4F Clockwork Pigeon Roost (Exterior East Gallery, climbing North)
  {
    minX: 16.4,
    maxX: 18.1,
    minZ: 17.8,
    maxZ: 26.8,
    axis: 'z',
    startCoord: 26.4,
    endCoord: 18.2,
    startY: SPIRE_FLOORS[2],
    endY: SPIRE_FLOORS[3],
  },
  // S4: 4F Clockwork Roost -> 5F Midnight Vinyl Library (Exterior North Neon Bridge, climbing West)
  {
    minX: 6.8,
    maxX: 16.0,
    minZ: 15.8,
    maxZ: 17.4,
    axis: 'x',
    startCoord: 15.6,
    endCoord: 7.2,
    startY: SPIRE_FLOORS[3],
    endY: SPIRE_FLOORS[4],
  },
  // S5: 5F Vinyl Library -> 6F Cloud Bonsai Bridge (Exterior West Cloud-Edge Stair, climbing South)
  {
    minX: 4.8,
    maxX: 6.4,
    minZ: 18.0,
    maxZ: 26.8,
    axis: 'z',
    startCoord: 18.4,
    endCoord: 26.4,
    startY: SPIRE_FLOORS[4],
    endY: SPIRE_FLOORS[5],
  },
  // S6: 6F Cloud Bonsai Bridge -> 7F Cloud Nine Chill Rooftop (Warm Cedar Summit Stair, climbing East)
  {
    minX: 6.8,
    maxX: 15.8,
    minZ: 25.5,
    maxZ: 27.3,
    axis: 'x',
    startCoord: 7.2,
    endCoord: 15.4,
    startY: SPIRE_FLOORS[5],
    endY: SPIRE_FLOORS[6],
  },
  // SW Exterior Stair: Ground (0.14) -> SW Analog Ghost 2F Listening Balcony (4.4)
  {
    minX: -13.6,
    maxX: -7.2,
    minZ: 7.1,
    maxZ: 8.6,
    axis: 'x',
    startCoord: -7.4,
    endCoord: -13.2,
    startY: 0.14,
    endY: FLOOR_2_Y,
  },
  // SE Connector Sky-Ramp: SE Gekko 2F Rooftop Bistro (4.4) -> Static Spire 2F Moss Balcony (6.4)
  {
    minX: 9.8,
    maxX: 12.4,
    minZ: 15.6,
    maxZ: 17.6,
    axis: 'z',
    startCoord: 15.7,
    endCoord: 17.4,
    startY: FLOOR_2_Y,
    endY: SPIRE_FLOORS[1],
  },
  // --- UNDERHIVE SUB-LEVEL DESCENT STAIRCASES (Street 0.14 <-> Sub-1 -4.2 <-> Sub-2 -8.4!) ---
  // U1: SW Subway Concourse Descent (X: -7.8 -> -12.2 along Z=18.4)
  {
    minX: -12.35,
    maxX: -7.5,
    minZ: 17.3,
    maxZ: 19.5,
    axis: 'x',
    startCoord: -7.8,
    endCoord: -12.2,
    startY: 0.14,
    endY: SUB_1_Y,
  },
  // U2: NW Sewer-Market Alley Descent (X: -7.8 -> -12.2 along Z=-17.8)
  {
    minX: -12.35,
    maxX: -7.5,
    minZ: -18.9,
    maxZ: -16.7,
    axis: 'x',
    startCoord: -7.8,
    endCoord: -12.2,
    startY: 0.14,
    endY: SUB_1_Y,
  },
  // U3: SE 1F Lucky Static Casino Basement Vault Descent (X: 13.2 -> 8.0 along Z=25.6)
  {
    minX: 7.5,
    maxX: 13.6,
    minZ: 24.5,
    maxZ: 26.7,
    axis: 'x',
    startCoord: 13.2,
    endCoord: 8.0,
    startY: 0.14,
    endY: SUB_1_Y,
  },
  // U4: Sub-1 Mid Cross-Gallery -> Sub-2 Deep Geothermal Sump Ramp (X: -5.3 -> -10.8 along Z=-1.6)
  {
    minX: -11.1,
    maxX: -5.1,
    minZ: -2.6,
    maxZ: -0.6,
    axis: 'x',
    startCoord: -5.3,
    endCoord: -10.8,
    startY: SUB_1_Y,
    endY: SUB_2_Y,
  },
  // Clock Archive Interior Stair: Ground (0.0) -> 2F Clock-Gear Mezzanine Balcony (4.4)
  {
    minX: -14.9,
    maxX: -13.1,
    minZ: -34.9,
    maxZ: -29.2,
    axis: 'z',
    startCoord: -29.4,
    endCoord: -34.6,
    startY: 0.0,
    endY: FLOOR_2_Y,
  },
];

/** Scenic sit-able balconies, benches, noodle stools, underground bunks & rooftop cushions across the city! */
export interface SitSpot {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
}

export const SIT_SPOTS: ReadonlyArray<SitSpot> = [
  { id: 'noodle-stool', name: 'White Dragon Counter Stool', x: -7.45, y: 0.14, z: -11.9 },
  { id: 'bus-bench', name: 'Line 09 Bus Shelter Bench', x: 7.4, y: 0.14, z: -7.9 },
  { id: 'loft-sofa', name: 'Deckard\'s 2F Rain Loft Sofa', x: -8.2, y: FLOOR_2_Y, z: -9.6 },
  { id: 'north-bridge-bench', name: 'North Sky-Bridge Balcony Bench', x: 0.6, y: FLOOR_2_Y, z: -12.6 },
  { id: 'arcade-balcony', name: '2F Synth Arcade Overlook Bench', x: 8.2, y: FLOOR_2_Y, z: -14.8 },
  { id: 'east-overpass-bench', name: 'East Overpass Trolley-Watch Bench', x: 11.7, y: FLOOR_2_Y, z: -1.4 },
  { id: 'west-overpass-bench', name: 'West Neon Overpass Tram-Watch Bench', x: -13.6, y: FLOOR_2_Y, z: 0.4 },
  { id: 'gekko-terrace-bench', name: 'Gekko 2F Bistro Balcony', x: 8.1, y: FLOOR_2_Y, z: 12.2 },
  { id: 'south-bridge-bench', name: 'South Lantern Sky-Bridge Bench', x: 0.0, y: FLOOR_2_Y, z: 12.8 },
  { id: 'analog-balcony-sofa', name: 'Analog Ghost 2F Listening Balcony', x: -8.3, y: FLOOR_2_Y, z: 12.2 },
  { id: 'spire-moss-bench', name: 'Spire 2F Moss & Firefly Balcony', x: 5.5, y: SPIRE_FLOORS[1], z: 22.4 },
  { id: 'spire-cloud-bench', name: 'Spire 6F Cloud-Breaker Balcony', x: 11.4, y: SPIRE_FLOORS[5], z: 18.4 },
  { id: 'cloud-nine-cushion', name: 'Cloud Nine Fire-Pit Cushion', x: 13.1, y: SPIRE_FLOORS[6], z: 23.4 },
  { id: 'cloud-nine-sunset-chair', name: '44-Sunsets Horizon Chair (B-612)', x: 6.7, y: SPIRE_FLOORS[6], z: 23.6 },
  { id: 'takoyaki-stall-stool', name: 'South Avenue Takoyaki Yatai Stool', x: -5.45, y: 0.14, z: 24.8 },
  { id: 'north-busker-bench', name: 'North Avenue Synth-Busker Curb Bench', x: 5.35, y: 0.14, z: -21.2 },
  { id: 'laundromat-bench', name: 'B-612 24H Laundromat Waiting Bench', x: -10.8, y: 0.14, z: 24.8 },
  { id: 'sub1-ripper-stool', name: 'Underhive Sub-1 Ripper & Ramen Stool', x: 7.4, y: SUB_1_Y, z: 0.4 },
];

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/** Ground-only height (strictly Y = 0 on N-S portal avenue & E-W boulevard, +0.14 m on corner sidewalks). */
export function groundHeight(x: number, z: number): number {
  if (Math.abs(z) > 26.5) return 0;
  const ax = Math.abs(x);
  const az = Math.abs(z);
  const outX = smoothstep(PEDESTRIAN_HALF_WIDTH, PEDESTRIAN_HALF_WIDTH + 0.55, ax);
  const outZ = smoothstep(CROSS_ROAD_HALF_WIDTH, CROSS_ROAD_HALF_WIDTH + 0.55, az);
  return 0.14 * outX * outZ;
}

/**
 * Stacked Multi-Story + Underground Walkable Surface Height (`TerrainHeight` compatible!):
 * - When `fromY` is omitted (street queries, portal checks, NPC ground placement), returns `groundHeight(x, z)`.
 * - When `fromY` is provided by `AvatarController`, evaluates all reachable floors from Deep Sump (-8.4 m)
 *   through Underhive Sub-1 (-4.2 m), Street Ground (0..0.14 m, excluding open stairwell cutouts!),
 *   2F Sky-Bridges (4.4 m), 3F Pirate Roof (8.6 m), up to 7F Cloud Nine Spire Summit (37.4 m)!
 */
export function stationHeight(x: number, z: number, fromY?: number): number {
  const base = groundHeight(x, z);
  if (fromY === undefined) return base;

  const reachY = fromY + 0.95;
  let best = -Infinity;

  // Street ground is valid whenever NOT inside an open underground stairwell cutout
  // AND the player's feet are near/above street level (so walking underground at -4.2m never snaps up to 0!)
  if (!isInsideUndergroundOpening(x, z) && base <= reachY) {
    best = base;
  }

  for (const s of STAIR_RAMPS) {
    if (x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ) {
      const coord = s.axis === 'x' ? x : z;
      const t = Math.max(0, Math.min(1, (coord - s.startCoord) / (s.endCoord - s.startCoord)));
      const sy = s.startY + (s.endY - s.startY) * t;
      if (sy <= reachY && sy > best) {
        best = sy;
      }
    }
  }

  for (const d of WALKABLE_DECKS) {
    if (x >= d.minX && x <= d.maxX && z >= d.minZ && z <= d.maxZ) {
      if (d.topY <= reachY && d.topY > best) {
        best = d.topY;
      }
    }
  }

  return best > -Infinity ? best : base;
}

export interface SolidBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional lower Y bound (defaults to -1 so ground obstacles block from floor up). */
  minY?: number;
  maxY: number;
}

export interface SolidCylinder {
  x: number;
  z: number;
  radius: number;
  minY?: number;
  maxY: number;
}

export interface DoorSpec {
  side: 'north' | 'south' | 'east' | 'west';
  /** Center coordinate along the wall's axis (Z for east/west walls, X for north/south walls). */
  center: number;
  /** Clear walkable doorway width in meters. */
  width: number;
}

/**
 * Generates solid perimeter wall collision boxes around a walkable room interior
 * with one or more open doorways so the player can walk cleanly inside and stay inside walls!
 */
export function addRoomWallColliders(
  boxes: SolidBox[],
  spec: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
    minY: number;
    maxY: number;
    thickness?: number;
    doors?: DoorSpec[];
  },
): void {
  const t = spec.thickness ?? 0.24;
  const doors = spec.doors ?? [];

  const pushWallSpan = (
    side: DoorSpec['side'],
    fixedMin: number,
    fixedMax: number,
    spanMin: number,
    spanMax: number,
  ) => {
    const sideDoors = doors
      .filter(d => d.side === side)
      .sort((a, b) => a.center - b.center);
    let cursor = spanMin;
    for (const d of sideDoors) {
      const gapMin = Math.max(spanMin, d.center - d.width * 0.5);
      const gapMax = Math.min(spanMax, d.center + d.width * 0.5);
      if (gapMin > cursor + 0.08) {
        if (side === 'north' || side === 'south') {
          boxes.push({ minX: cursor, maxX: gapMin, minZ: fixedMin, maxZ: fixedMax, minY: spec.minY, maxY: spec.maxY });
        } else {
          boxes.push({ minX: fixedMin, maxX: fixedMax, minZ: cursor, maxZ: gapMin, minY: spec.minY, maxY: spec.maxY });
        }
      }
      cursor = Math.max(cursor, gapMax);
    }
    if (spanMax > cursor + 0.08) {
      if (side === 'north' || side === 'south') {
        boxes.push({ minX: cursor, maxX: spanMax, minZ: fixedMin, maxZ: fixedMax, minY: spec.minY, maxY: spec.maxY });
      } else {
        boxes.push({ minX: fixedMin, maxX: fixedMax, minZ: cursor, maxZ: spanMax, minY: spec.minY, maxY: spec.maxY });
      }
    }
  };

  pushWallSpan('north', spec.minZ, spec.minZ + t, spec.minX, spec.maxX);
  pushWallSpan('south', spec.maxZ - t, spec.maxZ, spec.minX, spec.maxX);
  pushWallSpan('west', spec.minX, spec.minX + t, spec.minZ, spec.maxZ);
  pushWallSpan('east', spec.maxX - t, spec.maxX, spec.minZ, spec.maxZ);
}

/**
 * Computes player polygon-dematerialization intensity (`0..1`) as they approach
 * the Block 32 outer simulation boundary (keeping the N-S portal avenue clear!).
 */
export function computePlayerBoundaryFactor(x: number, z: number): {
  dematerialize01: number;
  shouldTeleport: boolean;
} {
  const ax = Math.abs(x);
  const az = Math.abs(z);
  const onPortalAvenue = ax <= PEDESTRIAN_HALF_WIDTH + 1.5;

  const fx = Math.max(0, Math.min(1, (ax - BOUNDARY_WARN_X) / (BOUNDARY_TELEPORT_X - BOUNDARY_WARN_X)));
  const fz = onPortalAvenue
    ? 0
    : Math.max(0, Math.min(1, (az - BOUNDARY_WARN_Z_OFFROAD) / (BOUNDARY_TELEPORT_Z_OFFROAD - BOUNDARY_WARN_Z_OFFROAD)));

  const dematerialize01 = Math.max(fx, fz);
  const shouldTeleport = ax >= BOUNDARY_TELEPORT_X || (!onPortalAvenue && az >= BOUNDARY_TELEPORT_Z_OFFROAD);
  return { dematerialize01, shouldTeleport };
}

export interface StationColliderOptions {
  onBoundaryTeleport?: () => void;
  /**
   * Optional dynamic override invoked before static wall resolution:
   * handles seated balcony/stool anchoring AND carrying the player inside the
   * moving Electro-Punk Trolley until Block 32 polygon warp!
   */
  overrideMove?: (from: Readonly<Vec3Tuple>, to: Readonly<Vec3Tuple>, radius: number) => [number, number] | null;
}

export function createStationCollider(
  boxes: SolidBox[],
  cylinders: SolidCylinder[],
  options: StationColliderOptions = {},
): RoomCollider {
  return {
    move(from: Readonly<Vec3Tuple>, to: Readonly<Vec3Tuple>, radius: number, height: number): [number, number] {
      const feetY = to[1];
      const headY = feetY + height;

      if (options.overrideMove) {
        const overridden = options.overrideMove(from, to, radius);
        if (overridden) return overridden;
      }

      // Block 32 Simulation Boundary: dematerialize into polygons and warp back to Sector 9 crosswalk!
      const boundary = computePlayerBoundaryFactor(to[0], to[2]);
      if (boundary.shouldTeleport) {
        options.onBoundaryTeleport?.();
        return [BOUNDARY_RESPAWN_POS[0], BOUNDARY_RESPAWN_POS[1]];
      }

      // Swept sub-stepping (max 0.08m per substep) + 3-pass sliding prevents sprinting players
      // from ever tunneling through thin interior walls, stairwell retaining walls, or underground bulkheads!
      const totalDx = to[0] - from[0];
      const totalDz = to[2] - from[2];
      const totalDist = Math.hypot(totalDx, totalDz);
      const substeps = Math.max(1, Math.min(10, Math.ceil(totalDist / 0.08)));

      let x = from[0];
      let z = from[2];
      const stepDx = totalDx / substeps;
      const stepDz = totalDz / substeps;

      for (let s = 0; s < substeps; s++) {
        x += stepDx;
        z += stepDz;
        for (let pass = 0; pass < 3; pass++) {
          for (const c of cylinders) {
            const cMinY = c.minY ?? -0.4;
            if (feetY >= c.maxY - 0.12 || headY <= cMinY + 0.08) continue;
            const dx = x - c.x;
            const dz = z - c.z;
            const minD = c.radius + radius;
            const dSq = dx * dx + dz * dz;
            if (dSq < minD * minD) {
              const d = Math.sqrt(dSq);
              if (d > 1e-4) {
                x = c.x + (dx / d) * minD;
                z = c.z + (dz / d) * minD;
              } else {
                x = c.x + minD;
              }
            }
          }
          for (const b of boxes) {
            const bMinY = b.minY ?? -0.4;
            if (feetY >= b.maxY - 0.12 || headY <= bMinY + 0.08) continue;
            const cx = Math.max(b.minX, Math.min(b.maxX, x));
            const cz = Math.max(b.minZ, Math.min(b.maxZ, z));
            const dx = x - cx;
            const dz = z - cz;
            const dSq = dx * dx + dz * dz;
            if (dSq < radius * radius) {
              const d = Math.sqrt(dSq);
              if (d > 1e-4) {
                const push = radius - d;
                x += (dx / d) * push;
                z += (dz / d) * push;
              } else {
                const left = x - b.minX;
                const right = b.maxX - x;
                const top = z - b.minZ;
                const bottom = b.maxZ - z;
                const m = Math.min(left, right, top, bottom);
                if (m === left) x = b.minX - radius;
                else if (m === right) x = b.maxX + radius;
                else if (m === top) z = b.minZ - radius;
                else z = b.maxZ + radius;
              }
            }
          }
        }
      }

      // Final boundary check after wall sliding so pushing along the outer edge still triggers Block 32 warp!
      if (computePlayerBoundaryFactor(x, z).shouldTeleport) {
        options.onBoundaryTeleport?.();
        return [BOUNDARY_RESPAWN_POS[0], BOUNDARY_RESPAWN_POS[1]];
      }

      return [x, z];
    },
  };
}
