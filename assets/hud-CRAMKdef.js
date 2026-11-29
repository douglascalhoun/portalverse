const u=[{id:"pillar",name:"Pillar",key:"1",hint:"Hold to raise a column of packed sand where you aim; aim at your own feet to ride it up"},{id:"wall",name:"Wall",key:"2",hint:"Hold and sweep your aim to raise a wall along it"},{id:"stairs",name:"Stairs",key:"3",hint:"Hold to raise packed steps from your feet up toward your aim"},{id:"dune",name:"Dune",key:"4",hint:"Hold to heap loose sand; it slumps to the angle of repose like a real dune"},{id:"wave",name:"Wave",key:"5",hint:"Press to send a wave of sand rolling out around you"},{id:"draw",name:"Draw",key:"6",hint:"Hold and sweep to draw grooves in the sand; 7/8/9/0 switch line, rake, wave, rings"}],N=[{key:"7",name:"Line"},{key:"8",name:"Rake"},{key:"9",name:"Wave"},{key:"0",name:"Rings"}],L="portalverse:dunes-bend-hud-collapsed",B={pillar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c3-1.4 5-1.8 8-1.8s5 .4 8 1.8"/><path d="M8.5 18.2V6.8c0-.9 1.6-1.6 3.5-1.6s3.5.7 3.5 1.6v11.4"/><ellipse cx="12" cy="6.8" rx="3.5" ry="1.3"/></svg>',wall:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19c4-1 14-1 18 0"/><path d="M4.5 18.2V10l5.5-2.6 4.5 1.5L19.5 7v11.2"/><path d="M10 7.4v10.8M14.5 8.9v9.3"/></svg>',stairs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 19.5h17"/><path d="M4.5 19.5V16h4v-3.5h4V9h4V5.5h3v14"/></svg>',dune:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 18.5c4.2-.6 7.5-4.4 10.6-10 1.4 4.2 3.8 7.8 8.4 10"/><path d="M13.1 8.5c-.6 4.1.2 7.2 2.4 10"/></svg>',wave:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="12" r="6" stroke-dasharray="6.5 3.2"/><circle cx="12" cy="12" r="9.6" stroke-dasharray="8 4.2"/></svg>',draw:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 16.5c3-3.5 5.5-3.5 8.5 0s5.5 3.5 8.5 0"/><path d="M5 11c2.5-2.6 4.8-2.6 7.3 0s4.8 2.6 7.3 0" opacity=".6"/><path d="M15.8 4.2l4 4-6.4 6.4-4.2.4.4-4.2 6.2-6.6z"/></svg>'},P=`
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
`;function T(){try{return window.localStorage.getItem(L)==="1"}catch{return!1}}function F(z){try{window.localStorage.setItem(L,z?"1":"0")}catch{}}class I{constructor(e){this.actions=e,this.style=document.createElement("style"),this.style.textContent=P,document.head.appendChild(this.style),this.collapsed=T();const t=this.card=document.createElement("div");t.className=this.collapsed?"sb-card sb-collapsed":"sb-card",t.setAttribute("role","region"),t.setAttribute("aria-label","Sandbending controls");for(const r of["pointerdown","mousedown","touchstart","click","wheel","contextmenu"])t.addEventListener(r,p=>p.stopPropagation());const i=document.createElement("div");i.className="sb-head",i.innerHTML='<div class="sb-brand"><span class="sb-dot"></span><span class="sb-title">Sandbending</span></div>';const n=document.createElement("span");n.className="sb-pill-meta",this.pillFormEl=document.createElement("span"),this.pillFormEl.className="sb-pill-form",this.pillFormEl.textContent=`1 · ${u[0].name}`,this.pillWindEl=document.createElement("span"),this.pillWindEl.textContent="0.0 m/s",n.append(this.pillFormEl,this.pillWindEl),i.appendChild(n);const o=document.createElement("button");o.type="button",o.className="sb-toggle",o.setAttribute("aria-label","Toggle sandbending panel"),o.innerHTML='<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 7.5L6 4l3.5 3.5"/></svg>',i.appendChild(o),i.addEventListener("click",()=>{this.collapsed=!this.collapsed,this.card.classList.toggle("sb-collapsed",this.collapsed),F(this.collapsed),this.lastPlace=0,this.place()}),t.appendChild(i);const a=document.createElement("div");a.className="sb-body",t.appendChild(a);const s=document.createElement("div");s.className="sb-forms",u.forEach((r,p)=>{const h=document.createElement("button");h.type="button",h.className="sb-chip",h.title=`${r.name} (${r.key}) — ${r.hint}`,h.innerHTML=`<span class="sb-chip-key">${r.key}</span><span class="sb-chip-icon">${B[r.id]}</span><span class="sb-chip-name">${r.name}</span>`,h.addEventListener("click",()=>this.actions.form(p)),this.chips.push(h),s.appendChild(h)}),a.appendChild(s);const d=document.createElement("div");d.className="sb-hint-box",this.hintEl=document.createElement("div"),this.hintEl.className="sb-hint",this.hintEl.textContent=u[0].hint,d.appendChild(this.hintEl),this.patternsEl=document.createElement("div"),this.patternsEl.className="sb-patterns";for(const r of N){const p=document.createElement("span");p.className="sb-pat",p.innerHTML=`<span class="sb-pat-k">${r.key}</span>${r.name}`,this.patternPills.push(p),this.patternsEl.appendChild(p)}d.appendChild(this.patternsEl),a.appendChild(d);const l=document.createElement("div");l.className="sb-metrics";const c=document.createElement("div");c.className="sb-size-box";const x=document.createElement("div");x.className="sb-size-top";const f=document.createElement("span");f.className="sb-label",f.textContent="Brush",this.sizeValEl=document.createElement("span"),this.sizeValEl.className="sb-size-val",this.sizeValEl.textContent="1.5 m",x.append(f,this.sizeValEl),this.sizeSlider=document.createElement("input"),this.sizeSlider.type="range",this.sizeSlider.className="sb-range",this.sizeSlider.min="0.4",this.sizeSlider.max="4",this.sizeSlider.step="0.1",this.sizeSlider.value="1.5",this.sizeSlider.setAttribute("aria-label","Brush radius"),this.sizeSlider.addEventListener("pointerdown",()=>{this.draggingSlider=!0}),this.sizeSlider.addEventListener("pointerup",()=>{this.draggingSlider=!1}),this.sizeSlider.addEventListener("pointercancel",()=>{this.draggingSlider=!1}),this.sizeSlider.addEventListener("change",()=>{this.draggingSlider=!1}),this.sizeSlider.addEventListener("input",()=>{this.actions.size(Number(this.sizeSlider.value))}),c.append(x,this.sizeSlider),l.appendChild(c);const w=this.windEl=document.createElement("div");w.className="sb-wind";const M="http://www.w3.org/2000/svg",b=document.createElementNS(M,"svg");b.setAttribute("viewBox","0 0 28 28"),b.classList.add("sb-vane"),b.innerHTML='<circle cx="14" cy="14" r="11.5" fill="rgba(0,0,0,0.22)" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.2"/><circle cx="14" cy="3.8" r="1" fill="currentColor" opacity="0.45"/>',this.vaneArrow=document.createElementNS(M,"g"),this.vaneArrow.classList.add("sb-vane-arrow"),this.vaneArrow.innerHTML='<path d="M14 5.2L17.6 15.6L14 13.5L10.4 15.6Z" fill="currentColor"/><line x1="14" y1="13.5" x2="14" y2="21.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',b.appendChild(this.vaneArrow);const v=document.createElement("div");v.className="sb-wind-text",this.windSpeedEl=document.createElement("span"),this.windSpeedEl.className="sb-wind-speed",this.windSpeedEl.textContent="0.0 m/s",this.windTagEl=document.createElement("span"),this.windTagEl.className="sb-wind-tag",this.windTagEl.textContent="Wind",v.append(this.windSpeedEl,this.windTagEl),w.append(b,v),l.appendChild(w),a.appendChild(l);const k=document.createElement("div");k.className="sb-desktop",this.lockTipEl=document.createElement("div"),this.lockTipEl.className="sb-lock-tip",this.lockTipEl.textContent="Click the view to aim with the mouse";const y=document.createElement("div");y.className="sb-legend",y.textContent="Hold left mouse or Z: shape · Right mouse or X: dig · Wheel or [ ]: size · L: let every form crumble · 1-6: form";const E=document.createElement("div");E.className="sb-desktop-row";const g=document.createElement("button");g.type="button",g.className="sb-crumble-sm",g.textContent="Crumble all (L)",g.addEventListener("click",()=>this.actions.crumble()),E.appendChild(g),k.append(this.lockTipEl,y,E),a.appendChild(k);const S=document.createElement("div");S.className="sb-touch";const C=document.createElement("div");C.className="sb-hold-row",this.shapeBtn=document.createElement("button"),this.shapeBtn.type="button",this.shapeBtn.className="sb-hold-btn",this.shapeBtn.textContent="Shape",this.bindHold(this.shapeBtn,"shape"),this.digBtn=document.createElement("button"),this.digBtn.type="button",this.digBtn.className="sb-hold-btn sb-dig-btn",this.digBtn.textContent="Dig",this.bindHold(this.digBtn,"dig"),C.append(this.shapeBtn,this.digBtn);const m=document.createElement("button");m.type="button",m.className="sb-crumble-touch",m.textContent="Crumble all forms",m.addEventListener("click",()=>this.actions.crumble()),S.append(C,m),a.appendChild(S),this.reticle=document.createElement("div"),this.reticle.className="sb-reticle",this.reticle.dataset.aim="none",document.body.append(this.card,this.reticle)}style;card;reticle;pillFormEl;pillWindEl;chips=[];hintEl;patternsEl;patternPills=[];sizeValEl;sizeSlider;windEl;vaneArrow;windSpeedEl;windTagEl;lockTipEl;shapeBtn;digBtn;collapsed;lastPlace=0;draggingSlider=!1;shapePointerId=null;digPointerId=null;lastForm=-1;lastPattern=-1;lastSizeStr="";lastMin=Number.NaN;lastMax=Number.NaN;lastShaping=null;lastDigging=null;lastAim=null;lastTouch=null;lastLocked=null;lastWindSpeedStr="";lastWindDirDeg=Number.NaN;lastBlowing=null;bindHold(e,t){const i=()=>t==="shape"?this.shapePointerId:this.digPointerId,n=s=>{t==="shape"?this.shapePointerId=s:this.digPointerId=s},o=s=>{t==="shape"?this.actions.shape(s):this.actions.dig(s)};e.addEventListener("pointerdown",s=>{if(s.preventDefault(),s.stopPropagation(),i()===null){n(s.pointerId);try{e.setPointerCapture(s.pointerId)}catch{}o(!0)}});const a=s=>{i()===s.pointerId&&(s.stopPropagation(),n(null),o(!1))};e.addEventListener("pointerup",a),e.addEventListener("pointercancel",a),e.addEventListener("lostpointercapture",a)}place(){const e=performance.now();if(e-this.lastPlace<300)return;this.lastPlace=e;const t=this.card.style;if(this.collapsed){t.bottom=t.top=t.maxHeight="";return}const i=document.querySelector("#mobile-controls:not(.hidden) .mobile-actions");if(!i){t.bottom=t.top=t.maxHeight="";return}const n=i.getBoundingClientRect().top,o=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hud-top-bottom"))||64;t.top="auto",t.bottom=`${Math.max(12,window.innerHeight-n+10)}px`,t.maxHeight=`${Math.max(140,n-o-22)}px`}update(e){this.place();const t=Math.max(0,Math.min(u.length-1,Math.floor(e.form)));if(t!==this.lastForm){this.lastForm>=0&&this.chips[this.lastForm]&&(this.chips[this.lastForm].classList.remove("active"),this.chips[this.lastForm].setAttribute("aria-pressed","false")),this.lastForm=t;const c=u[t];this.chips[t].classList.add("active"),this.chips[t].setAttribute("aria-pressed","true"),this.hintEl.textContent=c.hint,this.pillFormEl.textContent=`${c.key} · ${c.name}`,this.patternsEl.classList.toggle("show",c.id==="draw")}const i=Math.max(0,Math.min(N.length-1,Math.floor(e.pattern)));i!==this.lastPattern&&(this.lastPattern>=0&&this.patternPills[this.lastPattern]&&this.patternPills[this.lastPattern].classList.remove("active"),this.lastPattern=i,this.patternPills[i].classList.add("active"));const[n,o]=e.sizeRange;n!==this.lastMin&&(this.lastMin=n,this.sizeSlider.min=String(n)),o!==this.lastMax&&(this.lastMax=o,this.sizeSlider.max=String(o));const a=e.size.toFixed(1);a!==this.lastSizeStr&&(this.lastSizeStr=a,this.sizeValEl.textContent=`${a} m`,this.draggingSlider||(this.sizeSlider.value=a)),e.touch!==this.lastTouch&&(this.lastTouch=e.touch,this.card.classList.toggle("sb-is-touch",e.touch)),e.locked!==this.lastLocked&&(this.lastLocked=e.locked,this.lockTipEl.style.display=e.locked?"none":""),e.shaping!==this.lastShaping&&(this.lastShaping=e.shaping,this.shapeBtn.classList.toggle("active",e.shaping),this.reticle.classList.toggle("shaping",e.shaping)),e.digging!==this.lastDigging&&(this.lastDigging=e.digging,this.digBtn.classList.toggle("active",e.digging),this.reticle.classList.toggle("digging",e.digging)),e.aim!==this.lastAim&&(this.lastAim=e.aim,this.reticle.dataset.aim=e.aim);const s=`${Math.max(0,e.wind.speed).toFixed(1)} m/s`;s!==this.lastWindSpeedStr&&(this.lastWindSpeedStr=s,this.windSpeedEl.textContent=s,this.pillWindEl.textContent=s);const d=Math.round(e.wind.dirDeg);d!==this.lastWindDirDeg&&(this.lastWindDirDeg=d,this.vaneArrow.setAttribute("transform",`rotate(${d} 14 14)`));const l=e.wind.blow>.05;l!==this.lastBlowing&&(this.lastBlowing=l,this.windEl.classList.toggle("blowing",l),this.card.classList.toggle("sb-blowing",l),this.windTagEl.textContent=l?"Sand blowing":"Wind")}dispose(){this.shapePointerId!==null&&(this.shapePointerId=null,this.actions.shape(!1)),this.digPointerId!==null&&(this.digPointerId=null,this.actions.dig(!1)),this.card.remove(),this.reticle.remove(),this.style.remove()}}export{I as BendHud,u as FORMS};
