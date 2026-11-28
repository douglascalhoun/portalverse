/**
 * The Resonance Hall's panel (active only): the thermostat's dial and the humidity, what they do to the sound right
 * now in numbers (the speed of sound, the air's density and impedance, the last note's wavelength, your distance's
 * delay and your ears' time difference, the air's absorption over your path, the hall's reverberation, the pipes'
 * and strings' tuning, the warm vault's bending of the wavefronts), the air's absorption curve against 20 °C, and
 * what's shown and heard (reflections, paths, the waves' speed, the distances). `[` and `]` turn the dial from
 * anywhere (Shift for 5°). On a phone it folds down to a chip.
 */
import {
  TUNED_AT, absorptionDbPerM, cents, density, impedance, itd, midiHz, pipeHz, rt60, speedOfSound, stringCents, wavefront, dcdT,
} from './physics';
import { CEILING_Y, HALL_ACOUSTICS, PIPES } from './layout';
import { T_MAX, T_MIN, fireFor, type HallState } from './state';
import type { PathInfo } from './audio';

const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const noteName = (n: number) => `${NAMES[n % 12]}${Math.floor(n / 12) - 1}`;
const CSS = `
.rh-panel{position:fixed;right:14px;top:calc(var(--hud-top-bottom,64px) + 10px);width:344px;max-height:calc(100vh - var(--hud-top-bottom,64px) - 30px);overflow:auto;z-index:27;
  background:linear-gradient(180deg,rgba(24,16,12,.86),rgba(10,12,20,.86));color:#f3e6d2;border:1px solid rgba(255,190,120,.28);border-radius:14px;
  font:12px/1.35 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.45);backdrop-filter:blur(8px);user-select:none;-webkit-user-select:none}
.rh-panel *{box-sizing:border-box}
.rh-head{display:flex;align-items:center;gap:8px;padding:10px 12px 6px;cursor:pointer}
.rh-title{font-weight:650;letter-spacing:.04em;font-size:13px;flex:1}
.rh-chip{font:600 12px ui-monospace,SFMono-Regular,Menlo,monospace;padding:2px 8px;border-radius:99px;background:rgba(255,255,255,.08)}
.rh-body{padding:0 12px 12px}
.rh-folded .rh-body{display:none}
.rh-dialrow{display:flex;align-items:center;gap:10px}
.rh-dial{width:132px;height:132px;flex:none;touch-action:none;cursor:grab}
.rh-dial:active{cursor:grabbing}
.rh-side{flex:1;display:flex;flex-direction:column;gap:6px}
.rh-btns{display:flex;gap:6px}
.rh-btn{flex:1;background:rgba(255,255,255,.08);color:inherit;border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:5px 0;font:600 13px inherit;cursor:pointer}
.rh-btn:hover{background:rgba(255,255,255,.16)}
.rh-btn.on{background:rgba(255,170,90,.28);border-color:rgba(255,190,120,.6)}
.rh-sub{opacity:.72;font-size:11px}
.rh-range{width:100%;accent-color:#ffb36b}
.rh-grid{display:grid;grid-template-columns:112px minmax(0,1fr);gap:4px 8px;margin-top:10px;font-size:11.5px}
.rh-grid dt{opacity:.7}
.rh-grid dd{margin:0;text-align:right;font:11.5px ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere}
.rh-sec{margin-top:10px;font-weight:650;font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.65}
.rh-chart{width:100%;height:96px;display:block;margin-top:4px;border-radius:8px;background:rgba(0,0,0,.25)}
.rh-toggles{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.rh-toggles .rh-btn{flex:1 1 auto;font-size:11.5px;padding:5px 8px}
.rh-note{margin-top:8px;font-size:11px;opacity:.7}
.rh-paths{margin-top:4px;font:11px ui-monospace,SFMono-Regular,Menlo,monospace;display:grid;grid-template-columns:1fr auto auto;gap:1px 8px}
.rh-listen{margin-top:8px;width:100%}
@media (max-width:640px){.rh-panel{left:10px;right:10px;width:auto;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);max-height:52vh}}
`;

export class HallPanel {
  private readonly root: HTMLDivElement;
  private readonly style: HTMLStyleElement;
  private readonly chip: HTMLSpanElement;
  private readonly needle: SVGLineElement;
  private readonly dialText: SVGTextElement;
  private readonly arc: SVGPathElement;
  private readonly humid: HTMLInputElement;
  private readonly humidText: HTMLSpanElement;
  private readonly values = new Map<string, HTMLElement>();
  private readonly chart: HTMLCanvasElement;
  private readonly pathsEl: HTMLDivElement;
  private readonly listenBtn: HTMLButtonElement;
  private readonly toggles: Record<string, HTMLButtonElement> = {};
  private chartFor = '';
  private lastText = 0;
  private dragging = false;
  private lastPlace = 0;
  private readonly onKey: (e: KeyboardEvent) => void;

  constructor(private readonly S: HallState, private readonly onListen: () => void) {
    this.style = document.createElement('style');
    this.style.textContent = CSS;
    document.head.appendChild(this.style);
    const root = (this.root = document.createElement('div'));
    root.className = 'rh-panel';
    if (window.matchMedia('(max-width: 640px)').matches) root.classList.add('rh-folded');
    // (clicks here are the panel's, not the world's: no pointer lock, no tap-to-walk)
    for (const ev of ['pointerdown', 'mousedown', 'touchstart', 'click', 'wheel'] as const) root.addEventListener(ev, e => e.stopPropagation());

    const head = document.createElement('div');
    head.className = 'rh-head';
    head.innerHTML = '<span class="rh-title">AIR &amp; SOUND · the thermostat</span>';
    this.chip = document.createElement('span');
    this.chip.className = 'rh-chip';
    head.appendChild(this.chip);
    head.addEventListener('click', () => root.classList.toggle('rh-folded'));
    root.appendChild(head);

    const body = document.createElement('div');
    body.className = 'rh-body';
    root.appendChild(body);

    // ---- the dial
    const row = document.createElement('div');
    row.className = 'rh-dialrow';
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-70 -70 140 140');
    svg.classList.add('rh-dial');
    svg.innerHTML = `<defs><linearGradient id="rh-g" x1="0" x2="1"><stop offset="0" stop-color="#3d7cff"/><stop offset=".45" stop-color="#e9d9b8"/><stop offset="1" stop-color="#ff4b1f"/></linearGradient></defs>
      <circle r="62" fill="#1a120d" stroke="#b8894b" stroke-width="3"/>
      <path d="${arcPath(50, -135, 135)}" stroke="url(#rh-g)" stroke-width="7" fill="none" stroke-linecap="round" opacity=".35"/>`;
    this.arc = document.createElementNS(NS, 'path');
    this.arc.setAttribute('stroke', 'url(#rh-g)');
    this.arc.setAttribute('stroke-width', '7');
    this.arc.setAttribute('fill', 'none');
    this.arc.setAttribute('stroke-linecap', 'round');
    svg.appendChild(this.arc);
    for (let k = 0; k <= 7; k++) {
      const a = ((-135 + (270 * k) / 7) * Math.PI) / 180;
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', String(Math.sin(a) * 38));
      t.setAttribute('y', String(-Math.cos(a) * 38 + 3));
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-size', '7.5');
      t.setAttribute('fill', '#cdb894');
      t.textContent = String(T_MIN + 10 * k);
      svg.appendChild(t);
    }
    this.needle = document.createElementNS(NS, 'line');
    this.needle.setAttribute('x1', '0');
    this.needle.setAttribute('y1', '6');
    this.needle.setAttribute('x2', '0');
    this.needle.setAttribute('y2', '-48');
    this.needle.setAttribute('stroke', '#ff5a2a');
    this.needle.setAttribute('stroke-width', '2.6');
    this.needle.setAttribute('stroke-linecap', 'round');
    svg.appendChild(this.needle);
    const hub = document.createElementNS(NS, 'circle');
    hub.setAttribute('r', '6');
    hub.setAttribute('fill', '#d9a75c');
    svg.appendChild(hub);
    this.dialText = document.createElementNS(NS, 'text');
    this.dialText.setAttribute('y', '30');
    this.dialText.setAttribute('text-anchor', 'middle');
    this.dialText.setAttribute('font-size', '13');
    this.dialText.setAttribute('font-weight', '700');
    this.dialText.setAttribute('fill', '#fff1dc');
    svg.appendChild(this.dialText);
    const drag = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      let a = (Math.atan2(x, -y) * 180) / Math.PI;
      a = Math.max(-135, Math.min(135, a));
      this.setTemperature(T_MIN + ((a + 135) / 270) * (T_MAX - T_MIN));
    };
    svg.addEventListener('pointerdown', e => { this.dragging = true; svg.setPointerCapture(e.pointerId); drag(e); });
    svg.addEventListener('pointermove', e => { if (this.dragging) drag(e); });
    svg.addEventListener('pointerup', () => { this.dragging = false; });
    svg.addEventListener('wheel', e => { e.preventDefault(); this.setTemperature(this.S.air.temperature - Math.sign(e.deltaY)); }, { passive: false });
    row.appendChild(svg);

    const side = document.createElement('div');
    side.className = 'rh-side';
    const btns = document.createElement('div');
    btns.className = 'rh-btns';
    for (const [label, d] of [['−5', -5], ['−1', -1], ['+1', 1], ['+5', 5]] as const) {
      const b = document.createElement('button');
      b.className = 'rh-btn';
      b.textContent = label;
      b.addEventListener('click', () => this.setTemperature(this.S.air.temperature + d));
      btns.appendChild(b);
    }
    side.appendChild(btns);
    const presets = document.createElement('div');
    presets.className = 'rh-btns';
    for (const [label, tC] of [['❄ −15°', -15], ['20°', 20], ['🔥 45°', 45]] as const) {
      const b = document.createElement('button');
      b.className = 'rh-btn';
      b.textContent = label;
      b.addEventListener('click', () => this.setTemperature(tC));
      presets.appendChild(b);
    }
    side.appendChild(presets);
    const hl = document.createElement('div');
    hl.className = 'rh-sub';
    this.humidText = document.createElement('span');
    hl.append('Humidity ', this.humidText);
    side.appendChild(hl);
    this.humid = document.createElement('input');
    this.humid.type = 'range';
    this.humid.min = '5';
    this.humid.max = '95';
    this.humid.step = '1';
    this.humid.className = 'rh-range';
    this.humid.value = String(S.air.humidity);
    this.humid.addEventListener('input', () => { this.S.air.humidity = Number(this.humid.value); });
    side.appendChild(this.humid);
    const hint = document.createElement('div');
    hint.className = 'rh-sub';
    hint.textContent = 'Drag the dial · [ ] keys turn it';
    side.appendChild(hint);
    row.appendChild(side);
    body.appendChild(row);

    this.listenBtn = document.createElement('button');
    this.listenBtn.className = 'rh-btn rh-listen on';
    this.listenBtn.textContent = '🔊 Tap to hear the hall';
    this.listenBtn.addEventListener('click', () => this.onListen());
    body.appendChild(this.listenBtn);

    // ---- the numbers
    const grid = document.createElement('dl');
    grid.className = 'rh-grid';
    const add = (key: string, label: string, title: string) => {
      const dt = document.createElement('dt');
      dt.textContent = label;
      dt.title = title;
      const dd = document.createElement('dd');
      dd.title = title;
      grid.append(dt, dd);
      this.values.set(key, dd);
    };
    add('c', 'Speed of sound', 'c = √(γRT/M) for moist air: faster in warm air, whose molecules move faster');
    add('rho', 'Density · ρc', 'ρ = pM/RT and the characteristic impedance ρc: warm air is thinner, and the same sound power is a little less pressure in it');
    add('lambda', 'Last note', 'the wavelength λ = c/f of the note just struck: the rings in the air are drawn this far apart');
    add('delay', 'To your ears', 'how far the sound has come, and how long it took at this temperature');
    add('itd', 'Ear to ear', 'the interaural time difference (Woodworth, a 8.75 cm head): the far ear hears it later; your brain reads direction from it');
    add('abs', 'Air absorption', 'ISO 9613-1: molecular relaxation of O₂ and N₂ (set by the water vapour) plus viscosity: dB over your path at 1 / 4 / 8 kHz');
    add('rt', 'Reverb RT60', 'Sabine-Eyring with the air’s absorption (4mV): the hall’s tail at 500 Hz / 4 kHz / 8 kHz');
    add('pipes', 'Glass pipes', 'an open pipe sings f = c/2L: its pitch follows the speed of sound');
    add('strings', 'Piano strings', 'steel strings on an iron frame slacken a little as they warm: f ∝ √tension');
    add('beat', 'Pipe vs piano B2', 'the two B2s beat this many times a second once the temperature pulls them apart');
    add('lift', 'Refraction', 'warm air pooled under the vault is faster: wavefronts bend down toward the cooler floor (their centres rise)');
    body.appendChild(grid);

    const s1 = document.createElement('div');
    s1.className = 'rh-sec';
    s1.textContent = 'Air absorption, dB/km · now vs 20 °C';
    body.appendChild(s1);
    this.chart = document.createElement('canvas');
    this.chart.className = 'rh-chart';
    this.chart.width = 552;
    this.chart.height = 192;
    body.appendChild(this.chart);

    const s2 = document.createElement('div');
    s2.className = 'rh-sec';
    s2.textContent = 'What you hear: 7 paths';
    body.appendChild(s2);
    this.pathsEl = document.createElement('div');
    this.pathsEl.className = 'rh-paths';
    body.appendChild(this.pathsEl);

    const tg = document.createElement('div');
    tg.className = 'rh-toggles';
    const toggle = (key: string, label: string, on: () => boolean, flip: () => void) => {
      const b = document.createElement('button');
      b.className = 'rh-btn';
      b.textContent = label;
      b.addEventListener('click', () => { flip(); this.syncToggles(); });
      (b as unknown as { _on: () => boolean })._on = on;
      this.toggles[key] = b;
      tg.appendChild(b);
    };
    toggle('refl', 'Wall reflections', () => S.reflections, () => { S.reflections = !S.reflections; });
    toggle('paths', 'Show paths', () => S.paths, () => { S.paths = !S.paths; });
    toggle('slow', 'Waves ×1/70', () => S.slow > 1, () => { S.slow = S.slow > 1 ? 1 : 70; });
    toggle('dist', 'Distances ×1', () => S.distance > 1, () => { S.distance = S.distance === 1 ? 4 : S.distance === 4 ? 16 : 1; });
    body.appendChild(tg);
    const note = document.createElement('div');
    note.className = 'rh-note';
    note.textContent = 'Every number is computed live from the air. Distances ×4 / ×16 stretch every path so the air’s absorption and the echoes’ delays can be heard as in a far bigger hall.';
    body.appendChild(note);

    document.body.appendChild(root);
    this.syncToggles();

    this.onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (e.key === '[' || e.key === '{') this.setTemperature(this.S.air.temperature - (e.shiftKey ? 5 : 2));
      else if (e.key === ']' || e.key === '}') this.setTemperature(this.S.air.temperature + (e.shiftKey ? 5 : 2));
    };
    window.addEventListener('keydown', this.onKey);
  }

  setTemperature(t: number): void {
    const v = Math.round(Math.min(T_MAX, Math.max(T_MIN, t)) * 2) / 2;
    this.S.air.temperature = v;
    this.S.fire = fireFor(v);
  }

  private syncToggles(): void {
    for (const b of Object.values(this.toggles)) b.classList.toggle('on', (b as unknown as { _on: () => boolean })._on());
    this.toggles.slow.textContent = this.S.slow > 1 ? `Waves slowed ×1/${this.S.slow}` : 'Waves at true speed';
    this.toggles.dist.textContent = `Distances ×${this.S.distance}`;
  }

  /** on a touch screen the panel sits just above the touch buttons (and below the top bar), wherever they are */
  private place(): void {
    const now = performance.now();
    if (now - this.lastPlace < 300) return;
    this.lastPlace = now;
    const pad = document.querySelector<HTMLElement>('#mobile-controls:not(.hidden) .mobile-actions');
    const st = this.root.style;
    if (!pad) {
      st.bottom = st.top = st.maxHeight = '';
      return;
    }
    const above = pad.getBoundingClientRect().top;
    const hud = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hud-top-bottom')) || 64;
    st.top = 'auto';
    st.bottom = `${Math.max(0, window.innerHeight - above + 10)}px`;
    st.maxHeight = `${Math.max(120, above - hud - 24)}px`;
  }

  /** each frame: the dial, and (a few times a second) the numbers */
  update(o: { listening: boolean; distance: number | null; azimuth: number | null; lastNote: number | null; paths: PathInfo[]; rt60: number[] }): void {
    this.place();
    const S = this.S;
    const T = S.air.temperature;
    const u = (T - T_MIN) / (T_MAX - T_MIN);
    const ang = -135 + 270 * u;
    this.needle.setAttribute('transform', `rotate(${ang})`);
    this.arc.setAttribute('d', arcPath(50, -135, ang));
    this.dialText.textContent = `${T.toFixed(1)} °C`;
    this.chip.textContent = `${T.toFixed(0)} °C · ${speedOfSound(S.air).toFixed(1)} m/s`;
    this.humidText.textContent = `${S.air.humidity.toFixed(0)} %`;
    this.listenBtn.style.display = o.listening ? 'none' : '';
    const now = performance.now();
    if (now - this.lastText < 120) return;
    this.lastText = now;
    const air = S.air;
    const ref = { ...air, temperature: TUNED_AT };
    const c = speedOfSound(air), c20 = speedOfSound(ref);
    const set = (k: string, v: string) => { const el = this.values.get(k); if (el && el.textContent !== v) el.textContent = v; };
    set('c', `${c.toFixed(1)} m/s  (${c - c20 >= 0 ? '+' : ''}${(c - c20).toFixed(1)})`);
    set('rho', `${density(air).toFixed(3)} kg/m³ · ${impedance(air).toFixed(0)} rayl`);
    if (o.lastNote !== null) {
      const f = midiHz(o.lastNote);
      const lam = c / f;
      set('lambda', `${noteName(o.lastNote)} ${f.toFixed(1)} Hz → λ ${lam >= 1 ? `${lam.toFixed(2)} m` : `${(lam * 100).toFixed(1)} cm`}`);
    }
    if (o.distance !== null) {
      const d = o.distance * S.distance;
      set('delay', `${d.toFixed(1)} m → ${(1000 * d / c).toFixed(1)} ms`);
      const a = abs3(d, air);
      set('abs', `${a[0].toFixed(2)} / ${a[1].toFixed(2)} / ${a[2].toFixed(2)} dB`);
    } else {
      set('delay', '—');
      set('abs', '—');
    }
    if (o.azimuth !== null) {
      const v = itd(o.azimuth, c) * 1e6;
      set('itd', Math.abs(v) < 15 ? `${Math.abs(v).toFixed(0)} µs · straight ahead` : `${Math.abs(v).toFixed(0)} µs · ${v > 0 ? 'left' : 'right'} ear first`);
    } else set('itd', '—');
    const rt = o.rt60.length ? o.rt60 : rt60(HALL_ACOUSTICS, air);
    set('rt', `${rt[2].toFixed(2)} / ${rt[5].toFixed(2)} / ${rt[6].toFixed(2)} s`);
    const b2 = midiHz(PIPES[0].note);
    const pc = cents(b2, pipeHz(b2, air));
    const sc = stringCents(T);
    set('pipes', `${pc >= 0 ? '+' : ''}${pc.toFixed(0)} cents`);
    set('strings', `${sc >= 0 ? '+' : ''}${sc.toFixed(1)} cents`);
    const pipeB2 = pipeHz(b2, air), stringB2 = b2 * Math.pow(2, sc / 1200);
    set('beat', `${Math.abs(pipeB2 - stringB2).toFixed(2)} beats/s`);
    const strat = Math.max(0, T + 5) * 0.35;
    const g = (dcdT(air) * strat) / CEILING_Y;
    const lift = wavefront(30 / c, c, g).lift;
    set('lift', strat > 0.5 ? `vault +${strat.toFixed(0)} °C · fronts lift ${lift.toFixed(2)} m by 30 m` : 'still air: straight');
    // the paths
    if (o.paths.length) {
      const rows = o.paths.slice(0, 7).map(p => `<span>${p.id}</span><span>${p.delayMs.toFixed(1)} ms</span><span>${p.levelDb.toFixed(0)} dB</span>`).join('');
      if (this.pathsEl.innerHTML !== rows) this.pathsEl.innerHTML = rows;
    } else if (!this.pathsEl.innerHTML) {
      this.pathsEl.innerHTML = '<span style="grid-column:1/4;opacity:.6">tap to hear the hall</span>';
    }
    this.drawChart();
  }

  private drawChart(): void {
    const air = this.S.air;
    const key = `${air.temperature}:${air.humidity}`;
    if (key === this.chartFor) return;
    this.chartFor = key;
    const cv = this.chart, g = cv.getContext('2d');
    if (!g) return;
    const W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    const fx = (f: number) => (Math.log10(f / 50) / Math.log10(16000 / 50)) * (W - 40) + 30;
    const fy = (db: number) => H - 18 - (Math.log10(Math.max(0.01, db) / 0.01) / Math.log10(1000 / 0.01)) * (H - 30);
    g.font = '18px ui-sans-serif, system-ui';
    g.fillStyle = 'rgba(255,240,220,.45)';
    g.strokeStyle = 'rgba(255,255,255,.08)';
    g.lineWidth = 1;
    for (const f of [100, 1000, 10000]) {
      g.beginPath(); g.moveTo(fx(f), 6); g.lineTo(fx(f), H - 18); g.stroke();
      g.fillText(f >= 1000 ? `${f / 1000}k` : String(f), fx(f) - 12, H - 2);
    }
    for (const d of [0.1, 1, 10, 100]) {
      g.beginPath(); g.moveTo(30, fy(d)); g.lineTo(W - 8, fy(d)); g.stroke();
      g.fillText(String(d), 0, fy(d) + 6);
    }
    const curve = (a: typeof air, style: string, width: number, dash: number[]) => {
      g.strokeStyle = style; g.lineWidth = width; g.setLineDash(dash);
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const f = 50 * Math.pow(16000 / 50, i / 120);
        const y = fy(absorptionDbPerM(f, a) * 1000);
        if (i === 0) g.moveTo(fx(f), y); else g.lineTo(fx(f), y);
      }
      g.stroke();
      g.setLineDash([]);
    };
    curve({ ...air, temperature: 20 }, 'rgba(255,255,255,.45)', 2, [6, 6]);
    const u = (air.temperature - T_MIN) / (T_MAX - T_MIN);
    curve(air, `hsl(${220 - 210 * u}, 90%, 62%)`, 3.5, []);
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKey);
    this.root.remove();
    this.style.remove();
  }
}

function abs3(d: number, air: { temperature: number; humidity: number }): [number, number, number] {
  return [1000, 4000, 8000].map(f => -absorptionDbPerM(f, air) * d) as [number, number, number];
}

function arcPath(r: number, a0: number, a1: number): string {
  const p = (a: number) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
  const [x0, y0] = p(a0), [x1, y1] = p(Math.max(a0 + 0.01, a1));
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}
