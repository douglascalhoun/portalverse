/**
 * The Singing Dunes' sandbending HUD: a compact glass card with the six sandbending forms, active form hint,
 * brush size slider, live wind vane / saltation indicator, desktop controls legend, touch hold buttons, and a
 * centre-screen aiming reticle. Diffs every field in `update()` so per-frame calls touch the DOM only on change.
 */

export type FormId = 'pillar' | 'wall' | 'stairs' | 'dune' | 'wave' | 'draw';

export interface FormInfo {
  id: FormId;
  name: string;
  key: string;
  hint: string;
}

export const FORMS: readonly FormInfo[] = [
  {
    id: 'pillar',
    name: 'Pillar',
    key: '1',
    hint: 'Hold to raise a column of packed sand where you aim; aim at your own feet to ride it up',
  },
  {
    id: 'wall',
    name: 'Wall',
    key: '2',
    hint: 'Hold and sweep your aim to raise a wall along it',
  },
  {
    id: 'stairs',
    name: 'Stairs',
    key: '3',
    hint: 'Hold to raise packed steps from your feet up toward your aim',
  },
  {
    id: 'dune',
    name: 'Dune',
    key: '4',
    hint: 'Hold to heap loose sand; it slumps to the angle of repose like a real dune',
  },
  {
    id: 'wave',
    name: 'Wave',
    key: '5',
    hint: 'Press to send a wave of sand rolling out around you',
  },
  {
    id: 'draw',
    name: 'Draw',
    key: '6',
    hint: 'Hold and sweep to draw grooves in the sand; 7/8/9/0 switch line, rake, wave, rings',
  },
];

const DRAW_PATTERNS = [
  { key: '7', name: 'Line' },
  { key: '8', name: 'Rake' },
  { key: '9', name: 'Wave' },
  { key: '0', name: 'Rings' },
] as const;

export interface BendHudState {
  form: number;                 // index into FORMS
  pattern: number;              // Draw's pattern 0..3 (line, rake, wave, rings)
  size: number;                 // the brush radius (m)
  sizeRange: [number, number];  // e.g. [0.4, 4]
  shaping: boolean;             // the shape action is held now
  digging: boolean;             // the dig action is held now
  aim: 'sand' | 'far' | 'none'; // the aim is on sand in reach / on sand too far / at the sky
  touch: boolean;               // touch controls are on (show big hold buttons)
  locked: boolean;              // desktop pointer lock is on
  wind: { speed: number; dirDeg: number; blow: number }; // m/s incl. gust; relative to view (0 = away, 90 = right); blow 0..1.5
}

export interface BendHudActions {
  form(i: number): void;
  size(r: number): void;
  shape(down: boolean): void;
  dig(down: boolean): void;
  crumble(): void;
}

const STORAGE_KEY = 'portalverse:dunes-bend-hud-collapsed';

const FORM_ICONS: Record<FormId, string> = {
  pillar:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M4 20c3-1.4 5-1.8 8-1.8s5 .4 8 1.8"/>' +
    '<path d="M8.5 18.2V6.8c0-.9 1.6-1.6 3.5-1.6s3.5.7 3.5 1.6v11.4"/>' +
    '<ellipse cx="12" cy="6.8" rx="3.5" ry="1.3"/>' +
    '</svg>',
  wall:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M3 19c4-1 14-1 18 0"/>' +
    '<path d="M4.5 18.2V10l5.5-2.6 4.5 1.5L19.5 7v11.2"/>' +
    '<path d="M10 7.4v10.8M14.5 8.9v9.3"/>' +
    '</svg>',
  stairs:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M3.5 19.5h17"/>' +
    '<path d="M4.5 19.5V16h4v-3.5h4V9h4V5.5h3v14"/>' +
    '</svg>',
  dune:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M2.5 18.5c4.2-.6 7.5-4.4 10.6-10 1.4 4.2 3.8 7.8 8.4 10"/>' +
    '<path d="M13.1 8.5c-.6 4.1.2 7.2 2.4 10"/>' +
    '</svg>',
  wave:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="2.2"/>' +
    '<circle cx="12" cy="12" r="6" stroke-dasharray="6.5 3.2"/>' +
    '<circle cx="12" cy="12" r="9.6" stroke-dasharray="8 4.2"/>' +
    '</svg>',
  draw:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M3.5 16.5c3-3.5 5.5-3.5 8.5 0s5.5 3.5 8.5 0"/>' +
    '<path d="M5 11c2.5-2.6 4.8-2.6 7.3 0s4.8 2.6 7.3 0" opacity=".6"/>' +
    '<path d="M15.8 4.2l4 4-6.4 6.4-4.2.4.4-4.2 6.2-6.6z"/>' +
    '</svg>',
};

const CSS = `
.sb-card {
  position: fixed;
  right: 14px;
  top: calc(var(--hud-top-bottom, 64px) + 10px);
  width: 312px;
  max-width: calc(100vw - 24px);
  max-height: calc(100dvh - var(--hud-top-bottom, 64px) - 24px);
  overflow-y: auto;
  z-index: 26;
  pointer-events: auto;
  background: linear-gradient(168deg, rgba(22, 16, 12, 0.80), rgba(10, 14, 26, 0.78));
  color: #f6ead6;
  border: 1px solid rgba(244, 189, 114, 0.28);
  border-radius: 14px;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 224, 176, 0.08);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  font: 12px/1.38 -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  touch-action: manipulation;
  transition: width 160ms ease, border-color 180ms ease;
}
.sb-card * { box-sizing: border-box; }
.sb-card.sb-collapsed {
  width: auto;
  overflow: visible;
  border-radius: 999px;
}
.sb-card.sb-blowing {
  border-color: rgba(248, 194, 112, 0.56);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.44), 0 0 22px rgba(245, 174, 82, 0.16);
}

.sb-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  cursor: pointer;
}
.sb-collapsed .sb-head {
  padding: 7px 12px;
}
.sb-brand {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  flex: 1;
}
.sb-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f2b45e;
  box-shadow: 0 0 10px rgba(242, 180, 94, 0.8);
  flex: none;
}
.sb-title {
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #fdebd0;
  white-space: nowrap;
}
.sb-pill-meta {
  display: none;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: rgba(246, 234, 214, 0.8);
  white-space: nowrap;
}
.sb-collapsed .sb-pill-meta {
  display: inline-flex;
}
.sb-pill-form {
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(242, 180, 94, 0.22);
  border: 1px solid rgba(242, 180, 94, 0.42);
  color: #ffdfb0;
  font-weight: 600;
  font-size: 11px;
}
.sb-toggle {
  appearance: none;
  border: 0;
  background: rgba(255, 255, 255, 0.07);
  color: rgba(246, 234, 214, 0.82);
  width: 22px;
  height: 22px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
  transition: transform 160ms ease, background 140ms ease;
}
.sb-toggle:hover { background: rgba(255, 255, 255, 0.14); }
.sb-collapsed .sb-toggle svg { transform: rotate(180deg); }

.sb-body {
  padding: 0 11px 11px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.sb-collapsed .sb-body { display: none; }

/* Six form chips */
.sb-forms {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}
.sb-chip {
  appearance: none;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 7px 4px 6px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.045);
  color: rgba(246, 234, 214, 0.86);
  font-family: inherit;
  cursor: pointer;
  touch-action: manipulation;
  transition: background 120ms ease, border-color 120ms ease, color 120ms ease, transform 100ms ease, box-shadow 140ms ease;
}
.sb-chip:hover {
  background: rgba(245, 190, 118, 0.12);
  border-color: rgba(245, 190, 118, 0.34);
}
.sb-chip:active { transform: scale(0.97); }
.sb-chip.active {
  background: linear-gradient(160deg, rgba(244, 178, 88, 0.30), rgba(212, 126, 52, 0.22));
  border-color: rgba(252, 204, 128, 0.78);
  color: #fff6e6;
  box-shadow: 0 0 14px rgba(244, 178, 88, 0.24), inset 0 1px 0 rgba(255, 240, 212, 0.22);
}
.sb-chip-key {
  position: absolute;
  top: 4px;
  left: 5px;
  font: 700 9.5px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
  color: rgba(246, 234, 214, 0.56);
}
.sb-chip.active .sb-chip-key { color: #ffdca2; }
.sb-chip-icon {
  width: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.sb-chip-icon svg { width: 100%; height: 100%; }
.sb-chip-name {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

/* Active form hint + Draw pattern pills */
.sb-hint-box {
  padding: 7px 9px;
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.24);
  border: 1px solid rgba(255, 255, 255, 0.07);
}
.sb-hint {
  font-size: 11.5px;
  line-height: 1.38;
  color: rgba(246, 234, 214, 0.88);
}
.sb-patterns {
  display: none;
  margin-top: 6px;
  gap: 4px;
  flex-wrap: wrap;
}
.sb-patterns.show { display: flex; }
.sb-pat {
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(246, 234, 214, 0.68);
}
.sb-pat.active {
  background: rgba(244, 178, 88, 0.26);
  border-color: rgba(252, 204, 128, 0.66);
  color: #fff3db;
}
.sb-pat-k {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  opacity: 0.72;
  margin-right: 3px;
}

/* Size slider + wind gauge row */
.sb-metrics {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: stretch;
}
.sb-size-box {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  padding: 7px 9px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.sb-size-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.sb-label {
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(246, 234, 214, 0.62);
}
.sb-size-val {
  font: 650 11.5px ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
  color: #ffdfb0;
}
.sb-range {
  width: 100%;
  margin: 0;
  accent-color: #f0b15c;
  cursor: pointer;
}

/* Wind gauge */
.sb-wind {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 9px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: background 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
}
.sb-wind.blowing {
  background: rgba(245, 174, 78, 0.16);
  border-color: rgba(250, 198, 114, 0.56);
  box-shadow: 0 0 14px rgba(245, 174, 78, 0.24);
}
.sb-vane {
  width: 26px;
  height: 26px;
  flex: none;
  color: #dce7f8;
}
.sb-wind.blowing .sb-vane { color: #ffd48a; }
.sb-wind-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 56px;
}
.sb-wind-speed {
  font: 650 11.5px/1.1 ui-monospace, SFMono-Regular, Menlo, monospace;
  font-variant-numeric: tabular-nums;
  color: #f6ead6;
}
.sb-wind-tag {
  font-size: 9.5px;
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgba(246, 234, 214, 0.54);
  white-space: nowrap;
}
.sb-wind.blowing .sb-wind-tag {
  color: #ffd080;
  text-shadow: 0 0 8px rgba(248, 184, 84, 0.55);
}

/* Desktop controls legend & quick crumble */
.sb-desktop {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sb-lock-tip {
  padding: 5px 8px;
  border-radius: 8px;
  background: rgba(242, 180, 94, 0.14);
  border: 1px solid rgba(242, 180, 94, 0.34);
  color: #ffe3b5;
  font-size: 11px;
  font-weight: 600;
  text-align: center;
}
.sb-legend {
  font-size: 10.8px;
  line-height: 1.45;
  color: rgba(226, 214, 196, 0.72);
}
.sb-desktop-row {
  display: flex;
  justify-content: flex-end;
}
.sb-crumble-sm {
  appearance: none;
  padding: 4px 9px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(246, 234, 214, 0.84);
  font: 600 10.8px inherit;
  cursor: pointer;
  transition: background 120ms ease, border-color 120ms ease;
}
.sb-crumble-sm:hover {
  background: rgba(245, 165, 95, 0.18);
  border-color: rgba(245, 185, 115, 0.45);
}

/* Touch controls (big hold buttons + crumble) */
.sb-touch {
  display: none;
  flex-direction: column;
  gap: 7px;
}
.sb-card.sb-is-touch .sb-desktop { display: none; }
.sb-card.sb-is-touch .sb-touch { display: flex; }

.sb-hold-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.sb-hold-btn {
  appearance: none;
  min-height: 48px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1.5px solid rgba(250, 200, 126, 0.42);
  background: linear-gradient(160deg, rgba(240, 174, 84, 0.24), rgba(186, 108, 42, 0.18));
  color: #fff3de;
  font: 700 13.5px inherit;
  letter-spacing: 0.03em;
  cursor: pointer;
  touch-action: none;
  transition: transform 90ms ease, background 100ms ease, border-color 100ms ease, box-shadow 120ms ease;
}
.sb-hold-btn.sb-dig-btn {
  border-color: rgba(214, 152, 118, 0.4);
  background: linear-gradient(160deg, rgba(164, 92, 62, 0.24), rgba(88, 52, 42, 0.24));
  color: #f8dfd2;
}
.sb-hold-btn.active {
  transform: scale(0.97);
  border-color: rgba(255, 224, 164, 0.95);
  background: linear-gradient(160deg, rgba(248, 188, 96, 0.56), rgba(216, 130, 50, 0.48));
  box-shadow: 0 0 18px rgba(248, 188, 96, 0.45);
}
.sb-hold-btn.sb-dig-btn.active {
  border-color: rgba(255, 188, 150, 0.92);
  background: linear-gradient(160deg, rgba(206, 112, 74, 0.52), rgba(138, 66, 44, 0.46));
  box-shadow: 0 0 18px rgba(206, 112, 74, 0.42);
}
.sb-crumble-touch {
  appearance: none;
  min-height: 36px;
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.07);
  color: rgba(246, 234, 214, 0.9);
  font: 650 12px inherit;
  cursor: pointer;
  touch-action: manipulation;
}
.sb-crumble-touch:active { background: rgba(245, 174, 82, 0.22); }

/* Centre-screen aiming reticle */
.sb-reticle {
  position: fixed;
  left: 50%;
  top: 50%;
  width: 24px;
  height: 24px;
  transform: translate(-50%, -50%) scale(0.85);
  border-radius: 50%;
  border: 1.5px solid transparent;
  pointer-events: none;
  z-index: 20;
  opacity: 0;
  transition: opacity 140ms ease, transform 120ms ease, border-color 140ms ease, box-shadow 140ms ease;
}
.sb-reticle::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 3.5px;
  height: 3.5px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  background: currentColor;
}
.sb-reticle[data-aim='sand'] {
  opacity: 0.92;
  transform: translate(-50%, -50%) scale(1);
  color: #ffd894;
  border-color: rgba(250, 198, 112, 0.88);
  box-shadow: 0 0 12px rgba(246, 182, 82, 0.42), inset 0 0 6px rgba(246, 182, 82, 0.18);
}
.sb-reticle[data-aim='far'] {
  opacity: 0.42;
  transform: translate(-50%, -50%) scale(0.86);
  color: rgba(226, 232, 240, 0.72);
  border-color: rgba(226, 232, 240, 0.46);
  border-style: dashed;
}
.sb-reticle[data-aim='none'] {
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.72);
}
.sb-reticle.shaping[data-aim='sand'] {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1.22);
  color: #fff2ce;
  border-color: rgba(255, 224, 148, 0.98);
  box-shadow: 0 0 18px rgba(255, 196, 92, 0.82), inset 0 0 10px rgba(255, 210, 120, 0.36);
}
.sb-reticle.digging[data-aim='sand'] {
  opacity: 1;
  transform: translate(-50%, -50%) scale(0.88);
  color: #ffc4a4;
  border-color: rgba(255, 158, 108, 0.96);
  box-shadow: 0 0 16px rgba(235, 120, 72, 0.72), inset 0 0 8px rgba(235, 120, 72, 0.3);
}

@media (max-width: 640px) {
  .sb-card {
    right: 10px;
    width: min(304px, calc(100vw - 20px));
    top: auto;
    bottom: calc(env(safe-area-inset-bottom, 0px) + 152px);
    max-height: 50dvh;
  }
  .sb-card.sb-collapsed {
    width: auto;
    top: calc(var(--hud-top-bottom, 64px) + 8px);
    bottom: auto;
  }
}
`;

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeCollapsed(v: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, v ? '1' : '0');
  } catch {
    // ignore storage errors (private mode / restricted origin)
  }
}

export class BendHud {
  private readonly style: HTMLStyleElement;
  private readonly card: HTMLDivElement;
  private readonly reticle: HTMLDivElement;
  private readonly pillFormEl: HTMLSpanElement;
  private readonly pillWindEl: HTMLSpanElement;
  private readonly chips: HTMLButtonElement[] = [];
  private readonly hintEl: HTMLDivElement;
  private readonly patternsEl: HTMLDivElement;
  private readonly patternPills: HTMLSpanElement[] = [];
  private readonly sizeValEl: HTMLSpanElement;
  private readonly sizeSlider: HTMLInputElement;
  private readonly windEl: HTMLDivElement;
  private readonly vaneArrow: SVGGElement;
  private readonly windSpeedEl: HTMLSpanElement;
  private readonly windTagEl: HTMLSpanElement;
  private readonly lockTipEl: HTMLDivElement;
  private readonly shapeBtn: HTMLButtonElement;
  private readonly digBtn: HTMLButtonElement;

  private collapsed: boolean;
  private lastPlace = 0;
  private draggingSlider = false;
  private shapePointerId: number | null = null;
  private digPointerId: number | null = null;

  // Diff cache so update() touches DOM only when displayed values change
  private lastForm = -1;
  private lastPattern = -1;
  private lastSizeStr = '';
  private lastMin = Number.NaN;
  private lastMax = Number.NaN;
  private lastShaping: boolean | null = null;
  private lastDigging: boolean | null = null;
  private lastAim: BendHudState['aim'] | null = null;
  private lastTouch: boolean | null = null;
  private lastLocked: boolean | null = null;
  private lastWindSpeedStr = '';
  private lastWindDirDeg = Number.NaN;
  private lastBlowing: boolean | null = null;

  constructor(private readonly actions: BendHudActions) {
    this.style = document.createElement('style');
    this.style.textContent = CSS;
    document.head.appendChild(this.style);

    this.collapsed = readCollapsed();

    // ---- Card container
    const card = (this.card = document.createElement('div'));
    card.className = this.collapsed ? 'sb-card sb-collapsed' : 'sb-card';
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', 'Sandbending controls');
    // Stop clicks/gestures on the panel from reaching the WebGPU canvas or mobile look pad
    for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click', 'wheel', 'contextmenu'] as const) {
      card.addEventListener(ev, (e) => e.stopPropagation());
    }

    // ---- Header (clickable pill toggle)
    const head = document.createElement('div');
    head.className = 'sb-head';
    head.innerHTML =
      '<div class="sb-brand"><span class="sb-dot"></span><span class="sb-title">Sandbending</span></div>';

    const pillMeta = document.createElement('span');
    pillMeta.className = 'sb-pill-meta';
    this.pillFormEl = document.createElement('span');
    this.pillFormEl.className = 'sb-pill-form';
    this.pillFormEl.textContent = `1 · ${FORMS[0].name}`;
    this.pillWindEl = document.createElement('span');
    this.pillWindEl.textContent = '0.0 m/s';
    pillMeta.append(this.pillFormEl, this.pillWindEl);
    head.appendChild(pillMeta);

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'sb-toggle';
    toggleBtn.setAttribute('aria-label', 'Toggle sandbending panel');
    toggleBtn.innerHTML =
      '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M2.5 7.5L6 4l3.5 3.5"/></svg>';
    head.appendChild(toggleBtn);
    head.addEventListener('click', () => {
      this.collapsed = !this.collapsed;
      this.card.classList.toggle('sb-collapsed', this.collapsed);
      writeCollapsed(this.collapsed);
      this.lastPlace = 0;
      this.place();
    });
    card.appendChild(head);

    // ---- Body
    const body = document.createElement('div');
    body.className = 'sb-body';
    card.appendChild(body);

    // 1. Six form chips
    const formsGrid = document.createElement('div');
    formsGrid.className = 'sb-forms';
    FORMS.forEach((f, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sb-chip';
      btn.title = `${f.name} (${f.key}) — ${f.hint}`;
      btn.innerHTML =
        `<span class="sb-chip-key">${f.key}</span>` +
        `<span class="sb-chip-icon">${FORM_ICONS[f.id]}</span>` +
        `<span class="sb-chip-name">${f.name}</span>`;
      btn.addEventListener('click', () => this.actions.form(idx));
      this.chips.push(btn);
      formsGrid.appendChild(btn);
    });
    body.appendChild(formsGrid);

    // 2. Active form hint + Draw pattern pills
    const hintBox = document.createElement('div');
    hintBox.className = 'sb-hint-box';
    this.hintEl = document.createElement('div');
    this.hintEl.className = 'sb-hint';
    this.hintEl.textContent = FORMS[0].hint;
    hintBox.appendChild(this.hintEl);

    this.patternsEl = document.createElement('div');
    this.patternsEl.className = 'sb-patterns';
    for (const pat of DRAW_PATTERNS) {
      const p = document.createElement('span');
      p.className = 'sb-pat';
      p.innerHTML = `<span class="sb-pat-k">${pat.key}</span>${pat.name}`;
      this.patternPills.push(p);
      this.patternsEl.appendChild(p);
    }
    hintBox.appendChild(this.patternsEl);
    body.appendChild(hintBox);

    // 3. Size slider + Wind gauge
    const metrics = document.createElement('div');
    metrics.className = 'sb-metrics';

    const sizeBox = document.createElement('div');
    sizeBox.className = 'sb-size-box';
    const sizeTop = document.createElement('div');
    sizeTop.className = 'sb-size-top';
    const sizeLbl = document.createElement('span');
    sizeLbl.className = 'sb-label';
    sizeLbl.textContent = 'Brush';
    this.sizeValEl = document.createElement('span');
    this.sizeValEl.className = 'sb-size-val';
    this.sizeValEl.textContent = '1.5 m';
    sizeTop.append(sizeLbl, this.sizeValEl);

    this.sizeSlider = document.createElement('input');
    this.sizeSlider.type = 'range';
    this.sizeSlider.className = 'sb-range';
    this.sizeSlider.min = '0.4';
    this.sizeSlider.max = '4';
    this.sizeSlider.step = '0.1';
    this.sizeSlider.value = '1.5';
    this.sizeSlider.setAttribute('aria-label', 'Brush radius');
    this.sizeSlider.addEventListener('pointerdown', () => { this.draggingSlider = true; });
    this.sizeSlider.addEventListener('pointerup', () => { this.draggingSlider = false; });
    this.sizeSlider.addEventListener('pointercancel', () => { this.draggingSlider = false; });
    this.sizeSlider.addEventListener('change', () => { this.draggingSlider = false; });
    this.sizeSlider.addEventListener('input', () => {
      this.actions.size(Number(this.sizeSlider.value));
    });
    sizeBox.append(sizeTop, this.sizeSlider);
    metrics.appendChild(sizeBox);

    const windEl = (this.windEl = document.createElement('div'));
    windEl.className = 'sb-wind';
    const NS = 'http://www.w3.org/2000/svg';
    const vaneSvg = document.createElementNS(NS, 'svg');
    vaneSvg.setAttribute('viewBox', '0 0 28 28');
    vaneSvg.classList.add('sb-vane');
    vaneSvg.innerHTML =
      '<circle cx="14" cy="14" r="11.5" fill="rgba(0,0,0,0.22)" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.2"/>' +
      '<circle cx="14" cy="3.8" r="1" fill="currentColor" opacity="0.45"/>';
    this.vaneArrow = document.createElementNS(NS, 'g');
    this.vaneArrow.classList.add('sb-vane-arrow');
    this.vaneArrow.innerHTML =
      '<path d="M14 5.2L17.6 15.6L14 13.5L10.4 15.6Z" fill="currentColor"/>' +
      '<line x1="14" y1="13.5" x2="14" y2="21.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>';
    vaneSvg.appendChild(this.vaneArrow);

    const windText = document.createElement('div');
    windText.className = 'sb-wind-text';
    this.windSpeedEl = document.createElement('span');
    this.windSpeedEl.className = 'sb-wind-speed';
    this.windSpeedEl.textContent = '0.0 m/s';
    this.windTagEl = document.createElement('span');
    this.windTagEl.className = 'sb-wind-tag';
    this.windTagEl.textContent = 'Wind';
    windText.append(this.windSpeedEl, this.windTagEl);
    windEl.append(vaneSvg, windText);
    metrics.appendChild(windEl);
    body.appendChild(metrics);

    // 4. Desktop legend + subtle Crumble button
    const desktopBox = document.createElement('div');
    desktopBox.className = 'sb-desktop';
    this.lockTipEl = document.createElement('div');
    this.lockTipEl.className = 'sb-lock-tip';
    this.lockTipEl.textContent = 'Click the view to aim with the mouse';
    const legend = document.createElement('div');
    legend.className = 'sb-legend';
    legend.textContent =
      'Hold left mouse or Z: shape · Right mouse or X: dig · Wheel or [ ]: size · L: let every form crumble · 1-6: form';
    const desktopRow = document.createElement('div');
    desktopRow.className = 'sb-desktop-row';
    const crumbleDesktop = document.createElement('button');
    crumbleDesktop.type = 'button';
    crumbleDesktop.className = 'sb-crumble-sm';
    crumbleDesktop.textContent = 'Crumble all (L)';
    crumbleDesktop.addEventListener('click', () => this.actions.crumble());
    desktopRow.appendChild(crumbleDesktop);
    desktopBox.append(this.lockTipEl, legend, desktopRow);
    body.appendChild(desktopBox);

    // 5. Touch hold buttons + Crumble button
    const touchBox = document.createElement('div');
    touchBox.className = 'sb-touch';
    const holdRow = document.createElement('div');
    holdRow.className = 'sb-hold-row';

    this.shapeBtn = document.createElement('button');
    this.shapeBtn.type = 'button';
    this.shapeBtn.className = 'sb-hold-btn';
    this.shapeBtn.textContent = 'Shape';
    this.bindHold(this.shapeBtn, 'shape');

    this.digBtn = document.createElement('button');
    this.digBtn.type = 'button';
    this.digBtn.className = 'sb-hold-btn sb-dig-btn';
    this.digBtn.textContent = 'Dig';
    this.bindHold(this.digBtn, 'dig');

    holdRow.append(this.shapeBtn, this.digBtn);

    const crumbleTouch = document.createElement('button');
    crumbleTouch.type = 'button';
    crumbleTouch.className = 'sb-crumble-touch';
    crumbleTouch.textContent = 'Crumble all forms';
    crumbleTouch.addEventListener('click', () => this.actions.crumble());

    touchBox.append(holdRow, crumbleTouch);
    body.appendChild(touchBox);

    // ---- Centre-screen aiming reticle
    this.reticle = document.createElement('div');
    this.reticle.className = 'sb-reticle';
    this.reticle.dataset.aim = 'none';

    document.body.append(this.card, this.reticle);
  }

  private bindHold(btn: HTMLButtonElement, kind: 'shape' | 'dig'): void {
    const getId = () => (kind === 'shape' ? this.shapePointerId : this.digPointerId);
    const setId = (id: number | null) => {
      if (kind === 'shape') this.shapePointerId = id;
      else this.digPointerId = id;
    };
    const emit = (down: boolean) => {
      if (kind === 'shape') this.actions.shape(down);
      else this.actions.dig(down);
    };

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (getId() !== null) return;
      setId(e.pointerId);
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        // synthetic pointer events may not support capture
      }
      emit(true);
    });
    const release = (e: PointerEvent) => {
      if (getId() !== e.pointerId) return;
      e.stopPropagation();
      setId(null);
      emit(false);
    };
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
  }

  /** Keep the card clear of mobile touch buttons (and below the top bar) when touch controls are visible. */
  private place(): void {
    const now = performance.now();
    if (now - this.lastPlace < 300) return;
    this.lastPlace = now;
    const st = this.card.style;
    if (this.collapsed) {
      st.bottom = st.top = st.maxHeight = '';
      return;
    }
    const pad = document.querySelector<HTMLElement>('#mobile-controls:not(.hidden) .mobile-actions');
    if (!pad) {
      st.bottom = st.top = st.maxHeight = '';
      return;
    }
    const above = pad.getBoundingClientRect().top;
    const hud = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hud-top-bottom')) || 64;
    st.top = 'auto';
    st.bottom = `${Math.max(12, window.innerHeight - above + 10)}px`;
    st.maxHeight = `${Math.max(140, above - hud - 22)}px`;
  }

  update(s: BendHudState): void {
    this.place();

    // Form selection
    const formIdx = Math.max(0, Math.min(FORMS.length - 1, Math.floor(s.form)));
    if (formIdx !== this.lastForm) {
      if (this.lastForm >= 0 && this.chips[this.lastForm]) {
        this.chips[this.lastForm].classList.remove('active');
        this.chips[this.lastForm].setAttribute('aria-pressed', 'false');
      }
      this.lastForm = formIdx;
      const info = FORMS[formIdx];
      this.chips[formIdx].classList.add('active');
      this.chips[formIdx].setAttribute('aria-pressed', 'true');
      this.hintEl.textContent = info.hint;
      this.pillFormEl.textContent = `${info.key} · ${info.name}`;
      this.patternsEl.classList.toggle('show', info.id === 'draw');
    }

    // Draw pattern 0..3
    const patIdx = Math.max(0, Math.min(DRAW_PATTERNS.length - 1, Math.floor(s.pattern)));
    if (patIdx !== this.lastPattern) {
      if (this.lastPattern >= 0 && this.patternPills[this.lastPattern]) {
        this.patternPills[this.lastPattern].classList.remove('active');
      }
      this.lastPattern = patIdx;
      this.patternPills[patIdx].classList.add('active');
    }

    // Size range & brush radius
    const [rMin, rMax] = s.sizeRange;
    if (rMin !== this.lastMin) {
      this.lastMin = rMin;
      this.sizeSlider.min = String(rMin);
    }
    if (rMax !== this.lastMax) {
      this.lastMax = rMax;
      this.sizeSlider.max = String(rMax);
    }
    const sizeStr = s.size.toFixed(1);
    if (sizeStr !== this.lastSizeStr) {
      this.lastSizeStr = sizeStr;
      this.sizeValEl.textContent = `${sizeStr} m`;
      if (!this.draggingSlider) {
        this.sizeSlider.value = sizeStr;
      }
    }

    // Touch vs desktop mode
    if (s.touch !== this.lastTouch) {
      this.lastTouch = s.touch;
      this.card.classList.toggle('sb-is-touch', s.touch);
    }

    // Desktop pointer-lock hint
    if (s.locked !== this.lastLocked) {
      this.lastLocked = s.locked;
      this.lockTipEl.style.display = s.locked ? 'none' : '';
    }

    // Shaping / digging hold states
    if (s.shaping !== this.lastShaping) {
      this.lastShaping = s.shaping;
      this.shapeBtn.classList.toggle('active', s.shaping);
      this.reticle.classList.toggle('shaping', s.shaping);
    }
    if (s.digging !== this.lastDigging) {
      this.lastDigging = s.digging;
      this.digBtn.classList.toggle('active', s.digging);
      this.reticle.classList.toggle('digging', s.digging);
    }

    // Aim reticle state
    if (s.aim !== this.lastAim) {
      this.lastAim = s.aim;
      this.reticle.dataset.aim = s.aim;
    }

    // Wind gauge (quantized to prevent redundant DOM writes each frame)
    const speedStr = `${Math.max(0, s.wind.speed).toFixed(1)} m/s`;
    if (speedStr !== this.lastWindSpeedStr) {
      this.lastWindSpeedStr = speedStr;
      this.windSpeedEl.textContent = speedStr;
      this.pillWindEl.textContent = speedStr;
    }
    const dirRounded = Math.round(s.wind.dirDeg);
    if (dirRounded !== this.lastWindDirDeg) {
      this.lastWindDirDeg = dirRounded;
      this.vaneArrow.setAttribute('transform', `rotate(${dirRounded} 14 14)`);
    }
    const blowing = s.wind.blow > 0.05;
    if (blowing !== this.lastBlowing) {
      this.lastBlowing = blowing;
      this.windEl.classList.toggle('blowing', blowing);
      this.card.classList.toggle('sb-blowing', blowing);
      this.windTagEl.textContent = blowing ? 'Sand blowing' : 'Wind';
    }
  }

  dispose(): void {
    if (this.shapePointerId !== null) {
      this.shapePointerId = null;
      this.actions.shape(false);
    }
    if (this.digPointerId !== null) {
      this.digPointerId = null;
      this.actions.dig(false);
    }
    this.card.remove();
    this.reticle.remove();
    this.style.remove();
  }
}
