import type { CycleSnapshot, TrolleyState } from './worldState';
import { FLOOR_2_Y } from './terrain';

/**
 * "THE SIMS" AUTONOMOUS AI MOTIVE & SOCIAL NARRATIVE ENGINE — SECTOR 9 RAIN CORNER
 *
 * Drives named Sector 9 residents with real-time Sims motives (hunger, energy, social, curiosity),
 * autonomous destination choosing across the street corner & walkable interiors, live NPC-to-NPC
 * overheard conversations, mood plumbob crystals, and an overarching reactive mystery:
 * "THE BLOCK 32 SIGNAL".
 */

export type SimActivity =
  | 'EATING_NOODLES'
  | 'CHATTING'
  | 'SHOPPING_CONBINI'
  | 'TUNING_CRTS'
  | 'CLINIC_CHECKUP'
  | 'LOUNGE_ARCADE'
  | 'WATCHING_STATIC'
  | 'BUS_WATCHING'
  | 'STROLLING';

export type SimMood = 'THRIVING' | 'HUNGRY' | 'SOCIAL' | 'CURIOUS' | 'TIRED';

export interface SimMotives {
  hunger: number;    // 0..100 (low -> walks to White Dragon or Gekko Mart)
  energy: number;    // 0..100 (low -> rests at Lounge / Bus Stop / Conbini hot matcha)
  social: number;    // 0..100 (low -> seeks another Sim for live overheard conversation)
  curiosity: number; // 0..100 (high -> investigates Static Sky, Analog Ghost, or Block 32 anomaly)
}

export interface SimAnchor {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  activity: SimActivity;
  faceYaw: number;
}

export const SIM_ANCHORS: ReadonlyArray<SimAnchor> = [
  { id: 'noodle-east', label: 'White Dragon counter', x: -6.3, y: 0.14, z: -10.8, activity: 'EATING_NOODLES', faceYaw: -Math.PI / 2 },
  { id: 'noodle-south', label: 'White Dragon south stool', x: -6.2, y: 0.14, z: -12.6, activity: 'EATING_NOODLES', faceYaw: -Math.PI / 2 },
  { id: 'conbini-front', label: 'Gekko Mart 24H', x: 6.4, y: 0.14, z: 12.2, activity: 'SHOPPING_CONBINI', faceYaw: Math.PI / 2 },
  { id: 'conbini-inside', label: 'Gekko Mart drink cooler', x: 9.2, y: 0.14, z: 12.2, activity: 'SHOPPING_CONBINI', faceYaw: Math.PI / 2 },
  { id: 'analog-front', label: 'Analog Ghost CRT wall', x: -6.4, y: 0.14, z: 12.2, activity: 'TUNING_CRTS', faceYaw: -Math.PI / 2 },
  { id: 'analog-inside', label: 'Analog Ghost tape deck', x: -9.2, y: 0.14, z: 12.2, activity: 'TUNING_CRTS', faceYaw: -Math.PI / 2 },
  { id: 'clinic-front', label: 'Kuro Bio-Mod Clinic', x: 6.5, y: 0.14, z: -14.8, activity: 'CLINIC_CHECKUP', faceYaw: Math.PI / 2 },
  { id: 'bus-corner', label: 'Line 09 Bus Shelter', x: 5.8, y: 0.14, z: -7.4, activity: 'BUS_WATCHING', faceYaw: Math.PI },
  { id: 'crosswalk-nw', label: 'NW Crosswalk overlook', x: -5.4, y: 0.14, z: -6.9, activity: 'WATCHING_STATIC', faceYaw: Math.PI * 0.25 },
  { id: 'crosswalk-sw', label: 'SW Crosswalk corner', x: -5.4, y: 0.14, z: 7.4, activity: 'STROLLING', faceYaw: Math.PI * 0.75 },
  { id: 'crosswalk-se', label: 'SE Crosswalk corner', x: 5.4, y: 0.14, z: 7.4, activity: 'STROLLING', faceYaw: -Math.PI * 0.75 },
  { id: 'lounge-2f', label: '2F Bio-Hybrid Arcade Lounge', x: 10.6, y: FLOOR_2_Y, z: -14.8, activity: 'LOUNGE_ARCADE', faceYaw: -Math.PI / 2 },
];

export interface NarrativeProgress {
  orderedNoodles: boolean;
  visitedLoft: boolean;
  pulsedRooftopSignal: boolean;
  teleportedFromBoundary: boolean;
  tendedRose?: boolean;
  foxTameStage?: number;
  secretsFound: number;
}

export interface OverheardChatter {
  speakerA: string;
  speakerB: string;
  line: string;
  x: number;
  y: number;
  z: number;
  timer: number;
}

export interface SimAgentState {
  id: string;
  name: string;
  speciesLabel: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  targetAnchor: SimAnchor;
  activity: SimActivity;
  mood: SimMood;
  motives: SimMotives;
  stateTimer: number;
  walking: boolean;
  chatPartnerId: string | null;
  floorLocked?: number;
}

const OVERHEARD_SCRIPTS: ReadonlyArray<{ a: string; b: string }> = [
  {
    a: 'Did you see the sky flicker when the rain slowed? Five hundred million golden stars blinking right behind the dead-channel snow!',
    b: 'Mina-9 says someone set up a pirate broadcast rig up on the 3rd-floor roof above White Dragon to listen to them laugh.',
  },
  {
    a: 'My bio-optics glitched when I walked past Block 32 on the east boulevard. My hands turned into cyan triangles!',
    b: 'Don\'t walk past the neon towers — the whole block snaps you right back to the crosswalk.',
  },
  {
    a: 'Chef Kenta\'s spicy miso is the only thing keeping me warm tonight. Two! Two! Four!',
    b: 'Grab a hot matcha from Gekko 24H too — Baku unlocked the inside coolers.',
  },
  {
    a: 'Have you met Renard, the golden fox by the SW lantern niche? He says if you come back at the same hour, he\'ll tell you a secret.',
    b: 'And did you see the glowing rose under a glass bell jar up on the 2F North Sky-Bridge? Pure Asteroid B-612 magic.',
  },
  {
    a: 'Poor Lamplighter K-612 keeps running between all four corner lamps! Our little city spins from dusk to dawn every two minutes.',
    b: 'Hey, orders are orders! At least the vintage biplane circling Asteroid B-612 overhead keeps him company.',
  },
  {
    a: 'Have you climbed the steel stairs beside White Dragon? There\'s a noir loft on the 2nd floor with an Esper photo scanner.',
    b: 'Yeah, someone left a glowing Case File #2049 on the desk — and a tiny wooden mail-plane hanging from the ceiling!',
  },
  {
    a: 'Someone painted a huge Boa Constrictor digesting an Elephant on the wall outside Analog Ghost.',
    b: 'Haha, grown-ups keep asking why there\'s a neon hat on the alley wall! What is essential is invisible to the eyes.',
  },
  {
    a: 'Mochi-X wandered inside Gekko Mart to sleep by the warm bao counter.',
    b: 'Smartest bio-cat in Sector 9. Knows the rain never really stops for long.',
  },
];

export function computeSimMood(m: SimMotives, activity: SimActivity): SimMood {
  if (activity === 'CHATTING') return 'SOCIAL';
  if (m.hunger < 38) return 'HUNGRY';
  if (m.energy < 32) return 'TIRED';
  if (m.curiosity > 68 || activity === 'WATCHING_STATIC' || activity === 'TUNING_CRTS') return 'CURIOUS';
  return 'THRIVING';
}

export function moodPlumbobColor(mood: SimMood): string {
  switch (mood) {
    case 'HUNGRY': return '#fbbf24';
    case 'SOCIAL': return '#f472b6';
    case 'CURIOUS': return '#22d3ee';
    case 'TIRED': return '#a78bfa';
    default: return '#34d399';
  }
}

export function activityStatusLabel(sim: SimAgentState): string {
  switch (sim.activity) {
    case 'EATING_NOODLES': return `🍜 Craving hot miso (${Math.round(sim.motives.hunger)}% full)`;
    case 'CHATTING': return `💬 Gossiping about Sector 9 (${Math.round(sim.motives.social)}% social)`;
    case 'SHOPPING_CONBINI': return `🥤 Grabbing hot matcha at Gekko 24H`;
    case 'TUNING_CRTS': return `📺 Scanning Analog Ghost frequencies`;
    case 'CLINIC_CHECKUP': return `👁️ Calibrating bio-optics at Kuro's`;
    case 'LOUNGE_ARCADE': return `🕹️ Playing Static Runner in 2F Lounge`;
    case 'WATCHING_STATIC': return `📡 Staring up at the dead-channel sky & B-612`;
    case 'BUS_WATCHING': return `🚋 Waiting for Line 09 Electro-Trolley`;
    default: return `🌧️ Strolling Sector 9 (${sim.mood.toLowerCase()})`;
  }
}

/**
 * Generates dynamic, reactive dialogue lines reflecting both the NPC's live Sims motives
 * AND the player's overarching narrative discoveries across Sector 9!
 */
export function buildReactiveSimLine(
  sim: SimAgentState,
  cycle: CycleSnapshot,
  narrative: NarrativeProgress,
  baseLines: ReadonlyArray<string>,
  lineIdx: number,
): string {
  if (lineIdx === 0) {
    if (narrative.pulsedRooftopSignal) {
      return `Whoa — did you fire up the 3rd-floor pirate transmitter?! Every neon sign in Sector 9 pulsed when the static sky cleared!`;
    }
    if (narrative.tendedRose) {
      return `I smelled fresh crimson rose petals drifting off the 2F Sky-Bridge! You watered the B-612 Rose under glass — you're responsible for her now.`;
    }
    if ((narrative.foxTameStage ?? 0) >= 2) {
      return `Renard-B612 let you tame him?! That golden fox only shares his secret with travelers who see with the heart.`;
    }
    if (narrative.teleportedFromBoundary) {
      return `You just dematerialized past Block 32 and snapped back to the crosswalk! Told you this street corner loops back on itself.`;
    }
    if (narrative.visitedLoft) {
      return `You went up the steel stairs into Deckard's 2nd-floor Rain Loft? Careful — that Esper terminal remembers everyone who visits.`;
    }
    if (sim.mood === 'HUNGRY') {
      return `Starving (${Math.round(sim.motives.hunger)}% full)... heading straight to White Dragon for Chef Kenta's spicy miso!`;
    }
    if (cycle.weather === 'STATIC_BREAK') {
      return `Look straight up while the rain clouds are parted — golden stars twinkling behind the TV static like 500 million tiny bells!`;
    }
  }
  return baseLines[lineIdx % baseLines.length];
}

export class Sector9SimsEngine {
  readonly sims: SimAgentState[] = [];
  activeChatter: OverheardChatter | null = null;
  private scriptCursor = 0;

  registerSim(init: {
    id: string;
    name: string;
    speciesLabel: string;
    startAnchorId: string;
    hunger?: number;
    energy?: number;
    social?: number;
    curiosity?: number;
    floorLocked?: number;
  }): SimAgentState {
    const anchor = SIM_ANCHORS.find(a => a.id === init.startAnchorId) ?? SIM_ANCHORS[0];
    const motives: SimMotives = {
      hunger: init.hunger ?? 65,
      energy: init.energy ?? 75,
      social: init.social ?? 60,
      curiosity: init.curiosity ?? 55,
    };
    const sim: SimAgentState = {
      id: init.id,
      name: init.name,
      speciesLabel: init.speciesLabel,
      x: anchor.x,
      y: anchor.y,
      z: anchor.z,
      yaw: anchor.faceYaw,
      targetAnchor: anchor,
      activity: anchor.activity,
      mood: computeSimMood(motives, anchor.activity),
      motives,
      stateTimer: 4 + (this.sims.length * 2.3) % 7,
      walking: false,
      chatPartnerId: null,
      floorLocked: init.floorLocked,
    };
    this.sims.push(sim);
    return sim;
  }

  private pickNextAnchor(sim: SimAgentState, cycle: CycleSnapshot, seedIdx: number): SimAnchor {
    if (sim.floorLocked !== undefined) {
      const sameFloor = SIM_ANCHORS.filter(a => Math.abs(a.y - sim.floorLocked!) < 0.5);
      return sameFloor[seedIdx % sameFloor.length] ?? sim.targetAnchor;
    }

    const groundAnchors = SIM_ANCHORS.filter(a => a.y < 1.0);
    if (sim.motives.hunger < 42) {
      return seedIdx % 2 === 0 ? groundAnchors[0] : groundAnchors[2]; // White Dragon or Gekko Mart
    }
    if (sim.motives.energy < 36) {
      return groundAnchors.find(a => a.id === 'bus-corner') ?? groundAnchors[0];
    }
    if (cycle.weather === 'STATIC_BREAK' || sim.motives.curiosity > 72) {
      return seedIdx % 2 === 0
        ? (groundAnchors.find(a => a.id === 'crosswalk-nw') ?? groundAnchors[0])
        : (groundAnchors.find(a => a.id === 'analog-front') ?? groundAnchors[0]);
    }
    return groundAnchors[seedIdx % groundAnchors.length];
  }

  update(dt: number, elapsed: number, cycle: CycleSnapshot, _trolley: TrolleyState): void {
    const safeDt = Math.min(dt, 0.1);

    if (this.activeChatter) {
      this.activeChatter.timer -= safeDt;
      if (this.activeChatter.timer <= 0) this.activeChatter = null;
    }

    for (let i = 0; i < this.sims.length; i++) {
      const s = this.sims[i];

      // 1. Decay & replenish Sims motives organically based on current activity
      s.motives.hunger = Math.max(10, Math.min(100, s.motives.hunger + (s.activity === 'EATING_NOODLES' || s.activity === 'SHOPPING_CONBINI' ? 7.5 : -1.35) * safeDt));
      s.motives.energy = Math.max(15, Math.min(100, s.motives.energy + (s.activity === 'BUS_WATCHING' || s.activity === 'LOUNGE_ARCADE' ? 6.0 : -0.95) * safeDt));
      s.motives.social = Math.max(12, Math.min(100, s.motives.social + (s.activity === 'CHATTING' ? 9.5 : -1.4) * safeDt));
      const curiosityDrift = cycle.weather === 'STATIC_BREAK' ? 2.4 : (s.activity === 'TUNING_CRTS' || s.activity === 'WATCHING_STATIC' ? -5.0 : 0.8);
      s.motives.curiosity = Math.max(15, Math.min(100, s.motives.curiosity + curiosityDrift * safeDt));

      // 2. Move toward target anchor smoothly (keeping sidewalks/corridors clean)
      const dx = s.targetAnchor.x - s.x;
      const dz = s.targetAnchor.z - s.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.28) {
        const speed = 1.65;
        const step = Math.min(dist, speed * safeDt);
        s.x += (dx / dist) * step;
        s.z += (dz / dist) * step;
        s.y = s.targetAnchor.y;
        s.yaw = Math.atan2(dx, dz);
        s.walking = true;
        s.chatPartnerId = null;
      } else {
        s.walking = false;
        s.y = s.targetAnchor.y;
        if (!s.chatPartnerId) {
          s.yaw = s.targetAnchor.faceYaw;
          s.activity = s.targetAnchor.activity;
        }
        s.stateTimer -= safeDt;

        // 3. Autonomous Social Pairing: if another nearby non-walking Sim is within 3.2m, strike up a conversation!
        if (!s.chatPartnerId && s.motives.social < 70) {
          for (let j = i + 1; j < this.sims.length; j++) {
            const other = this.sims[j];
            if (other.walking || other.chatPartnerId || Math.abs(other.y - s.y) > 0.5) continue;
            const pairDist = Math.hypot(other.x - s.x, other.z - s.z);
            if (pairDist < 3.4) {
              s.chatPartnerId = other.id;
              other.chatPartnerId = s.id;
              s.activity = 'CHATTING';
              other.activity = 'CHATTING';
              s.stateTimer = 7.5;
              other.stateTimer = 7.5;
              s.yaw = Math.atan2(other.x - s.x, other.z - s.z);
              other.yaw = Math.atan2(s.x - other.x, s.z - other.z);
              const script = OVERHEARD_SCRIPTS[this.scriptCursor % OVERHEARD_SCRIPTS.length];
              this.scriptCursor++;
              this.activeChatter = {
                speakerA: s.name,
                speakerB: other.name,
                line: `${s.name}: "${script.a}"  —  ${other.name}: "${script.b}"`,
                x: (s.x + other.x) * 0.5,
                y: s.y,
                z: (s.z + other.z) * 0.5,
                timer: 7.2,
              };
              break;
            }
          }
        }

        // 4. Pick next autonomous destination when current goal finishes!
        if (s.stateTimer <= 0) {
          if (s.chatPartnerId) {
            const partner = this.sims.find(p => p.id === s.chatPartnerId);
            if (partner) partner.chatPartnerId = null;
            s.chatPartnerId = null;
          }
          const seed = Math.floor(elapsed * 0.5) + i * 3 + Math.floor(s.motives.hunger);
          const next = this.pickNextAnchor(s, cycle, seed);
          s.targetAnchor = next;
          s.activity = next.activity;
          s.stateTimer = 8.5 + ((i * 3.7 + elapsed) % 7.5);
        }
      }

      s.mood = computeSimMood(s.motives, s.activity);
    }
  }
}
