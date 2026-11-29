import { reflectionBlends } from './warpTuning';
import { observeWarpSettings, updateWarpSettings } from './warpControls';

/** Small, optional reflection panel; never reopens the disabled room tuning panels. */
export function mountReflectionControls(): () => void {
  const host = document.createElement('aside');
  host.setAttribute('aria-label', 'Galaxy reflection controls');
  host.style.cssText = 'position:fixed;right:16px;top:80px;z-index:35;width:260px;color:#e2eaff;font:13px/1.5 system-ui;';
  const toggle = document.createElement('button');
  toggle.setAttribute('aria-label', 'Toggle reflection controls');
  toggle.style.cssText = 'padding:8px 12px;border:1px solid #9baee355;border-radius:9px;background:#10172aee;color:inherit;cursor:pointer;';
  const panel = document.createElement('div');
  panel.style.cssText = 'padding:14px;margin-top:6px;border:1px solid #9baee344;border-radius:10px;background:#10172af5;';
  const blendLabel = document.createElement('label'); blendLabel.textContent = 'Reflection blend';
  const blend = document.createElement('select'); blend.setAttribute('aria-label', 'Reflection blend');
  blend.style.cssText = 'display:block;width:100%;margin:6px 0 14px;padding:7px;background:#1b2440;color:inherit;border:1px solid #9baee355;border-radius:6px;';
  for (const { value, label } of reflectionBlends) {
    const option = document.createElement('option'); option.value = String(value); option.textContent = label; blend.append(option);
  }
  blend.addEventListener('change', () => updateWarpSettings({ reflectionBlend: Number(blend.value) }));
  blendLabel.append(blend);
  const opacityLabel = document.createElement('label'); opacityLabel.textContent = 'Reflection opacity';
  const output = document.createElement('output'); output.style.cssText = 'float:right;color:#c4d5ff;';
  const opacity = document.createElement('input'); opacity.type = 'range'; opacity.min = '0'; opacity.max = '1'; opacity.step = '.01';
  opacity.setAttribute('aria-label', 'Reflection opacity');
  opacity.style.cssText = 'display:block;width:100%;margin:10px 0;accent-color:#9cbcff;';
  opacity.addEventListener('input', () => updateWarpSettings({ reflectionOpacity: Number(opacity.value) }));
  opacityLabel.append(output, opacity);
  const hint = document.createElement('small'); hint.textContent = 'One frozen galaxy snapshot. Settings are saved.';
  hint.style.cssText = 'color:#a9b5d0;';
  panel.append(blendLabel, opacityLabel, hint); host.append(toggle, panel);
  let open = true;
  try { open = localStorage.getItem('portalverse.reflection.panel') !== 'closed'; } catch { /* Session only. */ }
  const show = () => {
    panel.hidden = !open;
    toggle.textContent = open ? 'Reflection · Hide' : 'Reflection';
    toggle.setAttribute('aria-expanded', String(open));
  };
  show();
  toggle.addEventListener('click', () => {
    open = !open;
    if (open && document.pointerLockElement) document.exitPointerLock();
    show();
    try { localStorage.setItem('portalverse.reflection.panel', open ? 'open' : 'closed'); } catch { /* Session only. */ }
  });
  for (const type of ['pointerdown', 'click', 'keydown']) host.addEventListener(type, event => event.stopPropagation());
  const unsubscribe = observeWarpSettings(settings => {
    host.style.display = settings.design === 'claude-quiet-glow' ? 'block' : 'none';
    blend.value = String(settings.reflectionBlend);
    opacity.value = String(settings.reflectionOpacity);
    output.value = `${Math.round(settings.reflectionOpacity * 100)}%`;
    opacity.setAttribute('aria-valuetext', output.value);
  });
  document.body.append(host);
  return () => { unsubscribe(); host.remove(); };
}
