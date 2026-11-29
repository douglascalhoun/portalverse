import type { WarpVariantDefinition } from './warpVariants/types';
import { PortalPresetBook, portalPresetDefaults } from './portalPresets';
import type { SpiralSettings } from '../engine/portalShapeVariants/spiral/settings';
import type { PortalExperimentSettings } from '../engine/portalShapeVariants/experimentSettings';
import { MAX_GALAXY_SPEED } from './warpMotion';
import { floorEffects, normalizeWarpSettings, warpDefaults, warpProductionSettings, type WarpSettings } from './warpTuning';

const key = 'portalverse.warp.controls.v2';
let settings = { ...warpProductionSettings };
try {
  const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
  if (saved && typeof saved === 'object') settings = normalizeWarpSettings(saved);
  else {
    const legacy = localStorage.getItem('portalverse.warp.galaxy-speed.v1');
    if (legacy !== null) settings = normalizeWarpSettings({ ...settings, galaxySpeed: Number(legacy) });
  }
} catch { /* Storage may be unavailable. */ }
// Apply the chosen reflection once to existing browsers; later edits still persist.
try {
  const reflectionPresetKey = 'portalverse.reflection.screen-4pct.v1';
  if (localStorage.getItem(reflectionPresetKey) !== 'applied') {
    settings = { ...settings, reflectionOpacity: .04, reflectionBlend: 1 };
    localStorage.setItem(key, JSON.stringify(settings));
    localStorage.setItem(reflectionPresetKey, 'applied');
  }
} catch { /* Storage may be unavailable. */ }
const portalKey = 'portalverse.portal.presets.v1';
let savedPortals: unknown;
try { savedPortals = JSON.parse(localStorage.getItem(portalKey) ?? 'null'); } catch { /* Start from current controls. */ }
const portalBook = new PortalPresetBook(settings, savedPortals);
// Apply JP's chosen global look once, including browsers with older preset edits.
const outlineStyleKey = 'portalverse.portal.pale-outline-3pct.v1';
try {
  if (localStorage.getItem(outlineStyleKey) !== 'applied') {
    portalBook.applyOutlineDefaults();
    portalBook.select('noise-bloom');
    localStorage.setItem(portalKey, JSON.stringify(portalBook.export()));
    localStorage.setItem(outlineStyleKey, 'applied');
  }
} catch { /* Defaults still apply when storage is unavailable. */ }
settings = normalizeWarpSettings({ ...settings, ...portalBook.current.settings });
const listeners = new Set<(settings: WarpSettings) => void>();
export function observeWarpSettings(listener: (settings: WarpSettings) => void): () => void {
  listeners.add(listener); listener(settings);
  return () => { listeners.delete(listener); };
}
export function updateWarpSettings(patch: Partial<WarpSettings>) {
  if (patch.portalVariation && patch.portalVariation !== portalBook.current.settings.portalVariation) portalBook.select(patch.portalVariation);
  settings = normalizeWarpSettings({ ...settings, ...patch });
  portalBook.remember(settings);
  try {
    localStorage.setItem(key, JSON.stringify(settings));
    localStorage.setItem(portalKey, JSON.stringify(portalBook.export()));
  } catch { /* Session-only is fine. */ }
  for (const listener of listeners) listener(settings);
}
const updateSettings = updateWarpSettings;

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
  function slider(name: 'opacityDefault' | 'opacityActive' | 'galaxySpeed' | 'flickerMin' | 'flickerMax' | 'flickerSpeed' | 'flickerScale' | 'portalSpeed' | 'portalWobble' | 'portalOutlineOpacity' | keyof SpiralSettings | keyof PortalExperimentSettings, title: string, max: number, step: number, help: string, minimum = 0) {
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
      if (name === 'portalOutlineOpacity') label.hidden = !value.portalOutline;
      if (name.startsWith('flicker')) label.hidden = value.design !== 'claude-quiet-glow';
      if (name.startsWith('portalSpiral')) label.hidden = value.portalVariation !== 'galaxy-spiral';
      if (name === 'portalSpiralSpacing') label.hidden ||= value.portalSpiralLevels === 1;
      if (name.startsWith('portalFlow')) label.hidden = value.portalVariation !== 'galaxy-flow';
      if (name.startsWith('portalNoise')) label.hidden = !value.portalVariation.startsWith('noise-');
      // Inline display:block overrides the browser's default [hidden] styling.
      label.style.display = label.hidden ? 'none' : 'block';
      input.value = String(value[name]);
      output.value = (name === 'galaxySpeed' || name === 'flickerSpeed' || name === 'flickerScale' || name === 'portalSpeed') ? (value[name] === 0 ? 'Paused' : `${value[name].toFixed(1)}×`) : `${Math.round(value[name] * 100)}%`;
      if (name === 'portalSpiralLevels') output.value = String(value[name]);
      if (name === 'portalSpiralArms') output.value = String(value[name]);
      if (name === 'portalSpiralSpacing') output.value = `${value[name].toFixed(2)} m`;
      if (name === 'portalFlowPitch') output.value = `${value[name].toFixed(0)}°`;
      if (name === 'portalFlowArms') output.value = String(value[name]);
      if (name === 'portalNoiseScale' || name === 'portalNoiseSpeed') output.value = `${value[name].toFixed(1)}×`;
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
  for (const variation of portalPresetDefaults) {
    const option = document.createElement('option');
    option.value = variation.id; option.textContent = variation.label; portalSelect.append(option);
  }
  portalSelect.addEventListener('change', () => updateSettings(portalBook.select(portalSelect.value)));
  const portalHelp = document.createElement('small');
  portalHelp.textContent = 'All pieces reveal the destination. Lava variations stretch, merge and separate. Walk through the main opening.';
  portalHelp.style.cssText = 'display:block;color:#a9b5d0;font-size:12px;margin-top:8px;';
  portalLabel.append(portalSelect, portalHelp); panel.append(portalLabel);
  refreshers.push(() => {
    portalSelect.value = portalBook.selectedId;
    portalHelp.textContent = portalBook.current.description;
  });
  const outlineLabel = document.createElement('label');
  outlineLabel.style.cssText = 'display:flex;align-items:center;gap:8px;margin:14px 0;';
  const outlineToggle = document.createElement('input');
  outlineToggle.type = 'checkbox'; outlineToggle.setAttribute('aria-label', 'Portal outline');
  outlineToggle.style.cssText = 'accent-color:#9cbcff;';
  const outlineText = document.createElement('span'); outlineText.textContent = 'Portal outline';
  outlineToggle.addEventListener('change', () => updateSettings({ portalOutline: outlineToggle.checked }));
  outlineLabel.append(outlineToggle, outlineText); panel.append(outlineLabel);
  refreshers.push(value => { outlineToggle.checked = value.portalOutline; });
  const outlineColorLabel = document.createElement('label');
  outlineColorLabel.textContent = 'Outline color';
  outlineColorLabel.style.cssText = 'display:block;margin:16px 0;';
  const outlineColor = document.createElement('input');
  outlineColor.type = 'color'; outlineColor.setAttribute('aria-label', 'Outline color');
  outlineColor.style.cssText = 'display:block;width:100%;height:34px;margin-top:8px;';
  outlineColor.addEventListener('input', () => updateSettings({ portalOutlineColor: outlineColor.value }));
  outlineColorLabel.append(outlineColor); panel.append(outlineColorLabel);
  refreshers.push(value => {
    outlineColor.value = value.portalOutlineColor;
    outlineColorLabel.hidden = !value.portalOutline;
    outlineColorLabel.style.display = value.portalOutline ? 'block' : 'none';
  });
  slider('portalOutlineOpacity', 'Outline opacity', 1, .01, 'Transparency of the portal outline. Zero makes it invisible.');

  slider('portalSpeed', 'Portal speed', 5, .1, 'Speed of the shape motion and orbit. 0 freezes it.');
  slider('portalWobble', 'Portal wobble', 2.5, .05, 'Contour variation in the main opening. Spiral arms have their own controls below.');
  slider('portalSpiralLevels', 'Galaxy layers', 3, 1, 'Each layer is a complete galaxy with its own rotation speed.', 1);
  slider('portalSpiralSpacing', 'Layer spacing', 2, .05, 'Physical distance between galaxies. Move sideways to see their parallax.');
  slider('portalSpiralArms', 'Arms per galaxy', 8, 1, 'Arms spread around the full circumference of every galaxy layer.', 2);
  slider('portalSpiralLength', 'Arm length', 1, .01, 'Low makes short buds. High extends the arms around and away from the opening.');
  slider('portalSpiralThickness', 'Arm thickness', 1, .01, 'Thin ribbons through to thick, stubby lobes.');
  slider('portalSpiralTwist', 'Spiral curl', 1, .01, 'Low is a gentle sweep. High wraps the arms into a whirlpool.');
  slider('portalSpiralMorph', 'Arm morphing', 1, .01, 'How much the arms swell and bend as they turn. Portal wobble controls the centre.');
  slider('portalSpiralBlend', 'Blobby merging', 1, .01, 'Softens the connections between arms and the main opening.');
  slider('portalFlowPitch', 'Whirlpool pitch', 50, 1, 'Low wraps the arms tightly. High opens them into a looser spiral.', 8);
  slider('portalFlowArms', 'Whirlpool arms', 6, 1, 'Arms distributed around the full opening.', 2);
  slider('portalFlowReach', 'Whirlpool reach', 1, .01, 'How far the spiral extends beyond the central passage.');
  slider('portalFlowWidth', 'Flow thickness', 1, .01, 'From narrow flowing bands to broad, soft lobes.');
  slider('portalFlowEvolution', 'Shape evolution', 1, .01, 'Traveling waves bend and swell the arms. Zero leaves a steady rotating spiral.');
  slider('portalFlowBreakup', 'Arm breakup', 1, .01, 'Lets parts of the evolving arms thin, disappear and reconnect.');
  slider('portalNoiseScale', 'Blob scale', 3, .05, 'Larger values make broader organic blobs.', .3);
  slider('portalNoiseSpeed', 'Noise speed', 3, .05, 'Speed of the changing noise mask. Zero freezes its evolution.');
  slider('portalNoiseAmount', 'Noise amount', 1.5, .01, 'How strongly the mask shapes the area around the opening.');
  slider('portalNoiseCoverage', 'Mask coverage', 1, .01, 'How much of the surrounding mask is open to the destination.');
  slider('portalNoiseWarp', 'Blob distortion', 1, .01, 'Bends the noise into more irregular flowing shapes.');
  const restorePortal = document.createElement('button');
  restorePortal.textContent = 'Restore portal preset'; restorePortal.style.cssText = toggle.style.cssText;
  restorePortal.setAttribute('aria-label', 'Restore portal preset');
  restorePortal.addEventListener('click', () => updateSettings(portalBook.restore()));
  const exportDetails = document.createElement('details');
  exportDetails.style.cssText = 'margin:16px 0;';
  const exportSummary = document.createElement('summary'); exportSummary.textContent = 'Portal JSON';
  const exportHelp = document.createElement('p');
  exportHelp.textContent = 'Each portal option remembers its own settings. This JSON updates as you adjust it. Export all includes every dropdown option.';
  exportHelp.style.cssText = 'color:#a9b5d0;font-size:12px;';
  const json = document.createElement('textarea');
  json.readOnly = true; json.rows = 10; json.setAttribute('aria-label', 'Current portal JSON');
  json.style.cssText = 'box-sizing:border-box;width:100%;resize:vertical;background:#080f20;color:#d1dfff;border:1px solid #9baee344;padding:8px;font:11px/1.5 monospace;';
  refreshers.push(() => { json.value = JSON.stringify(portalBook.current, null, 2); });
  const copy = document.createElement('button'); copy.textContent = 'Copy current JSON'; copy.style.cssText = toggle.style.cssText;
  copy.setAttribute('aria-label', 'Copy current portal JSON');
  const exportStatus = document.createElement('p'); exportStatus.setAttribute('role', 'status');
  exportStatus.style.cssText = 'font-size:12px;color:#b9c8e5;';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(portalBook.current, null, 2));
      exportStatus.textContent = 'Current portal JSON copied.';
    } catch {
      json.focus(); json.select();
      exportStatus.textContent = 'Copy the selected JSON with your usual copy shortcut.';
    }
  });
  const download = document.createElement('button'); download.textContent = 'Export all portals JSON';
  download.setAttribute('aria-label', 'Export all portals JSON'); download.style.cssText = `${toggle.style.cssText}margin-top:8px;`;
  download.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(portalBook.export(), null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'portalverse-portal-presets.json';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    exportStatus.textContent = 'Exported every portal option with its latest settings.';
  });
  exportDetails.append(exportSummary, exportHelp, json, copy, download, exportStatus);
  panel.append(restorePortal, exportDetails);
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
