import type { WarpVariantDefinition } from './warpVariants/types';
import { portalVariations } from '../engine/organicPortalTuning';
import { MAX_GALAXY_SPEED } from './warpMotion';
import { floorEffects, normalizeWarpSettings, warpDefaults, type WarpSettings } from './warpTuning';

const key = 'portalverse.warp.controls.v2';
let settings = { ...warpDefaults };
try {
  const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
  if (saved && typeof saved === 'object') settings = normalizeWarpSettings(saved);
  else {
    const legacy = localStorage.getItem('portalverse.warp.galaxy-speed.v1');
    if (legacy !== null) settings = normalizeWarpSettings({ ...settings, galaxySpeed: Number(legacy) });
  }
} catch { /* Storage may be unavailable. */ }
const listeners = new Set<(settings: WarpSettings) => void>();
export function observeWarpSettings(listener: (settings: WarpSettings) => void): () => void {
  listeners.add(listener); listener(settings);
  return () => { listeners.delete(listener); };
}
function updateSettings(patch: Partial<WarpSettings>) {
  settings = normalizeWarpSettings({ ...settings, ...patch });
  try { localStorage.setItem(key, JSON.stringify(settings)); } catch { /* Session-only is fine. */ }
  for (const listener of listeners) listener(settings);
}

/** Dynamically imported in development only; only the active room owns the panel. */
let comparisonStatus = '';
const statusListeners = new Set<(message: string) => void>();
export function setWarpComparisonStatus(message: string): void {
  comparisonStatus = message;
  for (const listener of statusListeners) listener(message);
}

export function mountWarpControls(variants: WarpVariantDefinition[] = []): () => void {
  const host = document.createElement('aside');
  host.setAttribute('aria-label', 'Warp controls');
  host.style.cssText = 'position:fixed;top:80px;right:16px;z-index:35;width:min(310px,calc(100vw - 32px));color:#e2eaff;font:13px/1.5 system-ui;';
  const toggle = document.createElement('button');
  toggle.textContent = 'Warp controls · K';
  toggle.style.cssText = 'padding:9px 13px;border:1px solid #9baee355;border-radius:10px;background:#10172aee;color:inherit;font:inherit;cursor:pointer;';
  const panel = document.createElement('div');
  panel.style.cssText = 'margin-top:8px;padding:16px;border:1px solid #9baee344;border-radius:12px;background:#10172af5;max-height:calc(100dvh - 175px);overflow:auto;';
  const refreshers: Array<(value: WarpSettings) => void> = [];
  const designLabel = document.createElement('label');
  designLabel.textContent = 'Model / design';
  const designSelect = document.createElement('select');
  designSelect.setAttribute('aria-label', 'Model / design');
  designSelect.style.cssText = 'display:block;width:100%;margin:8px 0;padding:8px;border:1px solid #9baee355;border-radius:6px;background:#1b2440;color:inherit;font:inherit;';
  const designs = [{ id: 'original', label: 'Original · comparison baseline', description: 'The earlier floor and galaxy, for comparison.' }, ...variants];
  for (const design of designs) {
    const option = document.createElement('option'); option.value = design.id; option.textContent = design.label; designSelect.append(option);
  }
  const designDescription = document.createElement('p');
  designDescription.style.cssText = 'font-size:12px;color:#b9c8e5;margin:6px 0 12px;';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.style.cssText = 'font-size:12px;color:#e3ca91;margin:6px 0 12px;';
  const showStatus = (message: string) => { status.textContent = message; status.hidden = !message; };
  statusListeners.add(showStatus); showStatus(comparisonStatus);
  designSelect.addEventListener('change', () => updateSettings({
    ...variants.find(variant => variant.id === designSelect.value)?.preset,
    design: designSelect.value,
  }));
  designLabel.append(designSelect, designDescription, status); panel.append(designLabel);
  refreshers.push(value => {
    designSelect.value = value.design;
    designDescription.textContent = designs.find(design => design.id === value.design)?.description ?? 'This design is unavailable in this build.';
  });
  const effectLabel = document.createElement('label');
  effectLabel.textContent = 'Floor effect';
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Floor effect');
  select.style.cssText = 'display:block;width:100%;margin:8px 0;padding:8px;border:1px solid #9baee355;border-radius:6px;background:#1b2440;color:inherit;font:inherit;';
  for (const effect of floorEffects) {
    const option = document.createElement('option'); option.value = String(effect.value); option.textContent = effect.label; select.append(option);
  }
  const description = document.createElement('p');
  description.style.cssText = 'font-size:12px;color:#a9b5d0;margin:6px 0 18px;';
  select.addEventListener('change', () => updateSettings({ floorEffect: Number(select.value) }));
  effectLabel.append(select, description); panel.append(effectLabel);
  refreshers.push(value => {
    effectLabel.hidden = value.design !== 'original';
    select.value = String(value.floorEffect);
    description.textContent = floorEffects.find(effect => effect.value === value.floorEffect)!.description;
  });
  function slider(name: 'opacityDefault' | 'opacityActive' | 'galaxySpeed' | 'flickerMin' | 'flickerMax' | 'flickerSpeed' | 'flickerScale' | 'portalSpeed' | 'portalWobble', title: string, max: number, step: number, help: string, minimum = 0) {
    const label = document.createElement('label');
    label.textContent = title; label.style.cssText = 'display:block;margin:16px 0;';
    const output = document.createElement('output');
    output.style.cssText = 'float:right;color:#c4d5ff;font-variant-numeric:tabular-nums;';
    const input = document.createElement('input');
    input.type = 'range'; input.min = String(minimum); input.max = String(max); input.step = String(step);
    input.setAttribute('aria-label', title);
    input.style.cssText = 'display:block;width:100%;margin:10px 0;accent-color:#9cbcff;';
    input.addEventListener('input', () => {
      const value = Number(input.value);
      const patch: Partial<WarpSettings> = { [name]: value };
      if (name === 'flickerMin' && value > settings.flickerMax) patch.flickerMax = value;
      if (name === 'flickerMax' && value < settings.flickerMin) patch.flickerMin = value;
      updateSettings(patch);
    });
    const detail = document.createElement('small'); detail.textContent = help;
    detail.style.cssText = 'display:block;color:#a9b5d0;font-size:12px;';
    label.append(output, input, detail); panel.append(label);
    refreshers.push(value => {
      if (name.startsWith('flicker')) label.hidden = value.design !== 'claude-quiet-glow';
      input.value = String(value[name]);
      output.value = (name === 'galaxySpeed' || name === 'flickerSpeed' || name === 'flickerScale' || name === 'portalSpeed') ? (value[name] === 0 ? 'Paused' : `${value[name].toFixed(1)}×`) : `${Math.round(value[name] * 100)}%`;
      input.setAttribute('aria-valuetext', output.value);
    });
  }
  slider('opacityDefault', 'Default opacity', 1, .01, 'Floor visibility outside your reveal field.');
  slider('opacityActive', 'Active opacity', 1, .01, 'Floor visibility around you. Cell centres stay clearer than their edges.');
  slider('galaxySpeed', 'Galaxy speed', MAX_GALAXY_SPEED, .5, '0 pauses. Try 20× to see the separate layers move.');
  slider('flickerMin', 'Flicker min brightness', 5, .01, 'Dim end of the outline glow. 0 lets it fade out.');
  slider('flickerMax', 'Flicker max brightness', 5, .01, 'Bright end of the outline glow. Raise this to see more flicker.');
  slider('flickerSpeed', 'Flicker speed', 8, .1, '0 freezes the flicker. Higher values make it change faster.');
  slider('flickerScale', 'Flicker pattern scale', 10, .1, 'Larger values make broader patches of light; smaller values make finer flicker.', .1);
  const portalLabel = document.createElement('label');
  portalLabel.textContent = 'Portal variation';
  portalLabel.style.cssText = 'display:block;margin:20px 0 10px;';
  const portalSelect = document.createElement('select');
  portalSelect.setAttribute('aria-label', 'Portal variation');
  portalSelect.style.cssText = designSelect.style.cssText;
  for (const variation of portalVariations) {
    const option = document.createElement('option');
    option.value = variation.value; option.textContent = variation.label; portalSelect.append(option);
  }
  portalSelect.addEventListener('change', () => updateSettings({ portalVariation: portalSelect.value as WarpSettings['portalVariation'] }));
  const portalHelp = document.createElement('small');
  portalHelp.textContent = 'Orbiting pieces are extra windows into the destination. Walk through the main opening.';
  portalHelp.style.cssText = 'display:block;color:#a9b5d0;font-size:12px;margin-top:8px;';
  portalLabel.append(portalSelect, portalHelp); panel.append(portalLabel);
  refreshers.push(value => { portalSelect.value = value.portalVariation; });
  slider('portalSpeed', 'Portal speed', 5, .1, 'Speed of the shape motion and orbit. 0 freezes it.');
  slider('portalWobble', 'Portal wobble', 2.5, .05, '0 is round. 100% is the liked outline; higher values make deeper bulges.');
  const hint = document.createElement('p');
  hint.textContent = 'Saved in this browser. Press K to release the mouse and open these controls.';
  hint.style.cssText = 'color:#a9b5d0;font-size:12px;margin:8px 0 12px;';
  const reset = document.createElement('button'); reset.textContent = 'Reset controls'; reset.style.cssText = toggle.style.cssText;
  reset.addEventListener('click', () => updateSettings(warpDefaults)); panel.append(hint, reset);
  host.append(toggle, panel);
  const unsubscribe = observeWarpSettings(value => refreshers.forEach(refresh => refresh(value)));
  const setOpen = (open: boolean) => {
    if (open && document.pointerLockElement) document.exitPointerLock();
    panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.setAttribute('aria-expanded', 'true');
  toggle.addEventListener('click', () => setOpen(panel.hidden));
  for (const type of ['pointerdown', 'click', 'keydown']) host.addEventListener(type, event => event.stopPropagation());
  const shortcut = (event: KeyboardEvent) => {
    if (event.code !== 'KeyK' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof HTMLElement && event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (!event.repeat) setOpen(panel.hidden || !!document.pointerLockElement);
  };
  window.addEventListener('keydown', shortcut, { capture: true });
  document.body.append(host);
  return () => { unsubscribe(); statusListeners.delete(showStatus); window.removeEventListener('keydown', shortcut, { capture: true }); host.remove(); };
}
