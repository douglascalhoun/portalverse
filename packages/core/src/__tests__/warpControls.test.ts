import { expect, it, vi } from 'vitest';

class Element extends EventTarget {
  style = { cssText: '', display: '' };
  children: Element[] = [];
  parent: Element | null = null;
  attributes = new Map<string, string>();
  hidden = false;
  value = '';
  checked = false;
  textContent = '';
  constructor(public tag: string) { super(); }
  append(...children: Element[]) { for (const child of children) { child.parent = this; this.children.push(child); } }
  setAttribute(key: string, value: string) { this.attributes.set(key, value); }
  closest() { return ['input', 'select', 'textarea'].includes(this.tag) ? this : null; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); }
  click() { this.dispatchEvent(new Event('click')); }
  find(label: string): Element | undefined {
    if (this.attributes.get('aria-label') === label) return this;
    for (const child of this.children) { const found = child.find(label); if (found) return found; }
  }
}

it('opens Warp controls with K, leaves H to Help, applies dropdown/sliders, and cleans up', async () => {
  const body = new Element('body');
  const window = new EventTarget();
  const storage = new Map<string, string>();
  storage.set('portalverse.warp.controls.v2', JSON.stringify({ reflectionOpacity: .8, reflectionBlend: 5, portalVariation: 'galaxy-flow', portalOutlineColor: '#ff0000', portalOutlineOpacity: .8, portalOutline: false }));
  const document = { body, pointerLockElement: {} as object | null,
    createElement: (tag: string) => new Element(tag),
    exitPointerLock: vi.fn(() => { document.pointerLockElement = null; }),
  };
  vi.stubGlobal('HTMLElement', Element);
  vi.stubGlobal('window', window);
  vi.stubGlobal('document', document);
  vi.stubGlobal('localStorage', { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) });
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  let exportedBlob: Blob | undefined;
  const createUrl = vi.spyOn(URL, 'createObjectURL').mockImplementation(blob => { exportedBlob = blob as Blob; return 'blob:portal-test'; });
  const revokeUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  let cleanup: (() => void) | undefined;
  let unsubscribe: (() => void) | undefined;
  try {
    const { mountWarpControls, observeWarpSettings } = await import('../rooms/warpControls');
    let settings: any;
    unsubscribe = observeWarpSettings(value => { settings = value; });
    cleanup = mountWarpControls([{ id: 'claude-quiet-glow', label: 'Model design', description: 'A comparison', preset: { opacityDefault: .01, opacityActive: .03, galaxySpeed: 16, flickerMin: .29, flickerMax: 1.17, flickerSpeed: .7, flickerScale: 4.9 }, create: () => { throw new Error('Not mounted by controls'); } }]);
    const panel = body.children[0].children[1];
    expect(settings).toMatchObject({ portalVariation: 'noise-bloom', portalOutline: true, portalOutlineColor: '#b5c8dc', portalOutlineOpacity: .03 });
    expect(settings).toMatchObject({ reflectionOpacity: .04, reflectionBlend: 1 });
    expect(storage.get('portalverse.reflection.screen-4pct.v1')).toBe('applied');
    expect(storage.get('portalverse.portal.pale-outline-3pct.v1')).toBe('applied');
    for (const preset of JSON.parse(storage.get('portalverse.portal.presets.v1')!).portals) {
      expect(preset.settings).toMatchObject({ portalOutline: true, portalOutlineColor: '#b5c8dc', portalOutlineOpacity: .03 });
    }
    const design = body.find('Model / design')!;
    design.value = 'claude-quiet-glow'; design.dispatchEvent(new Event('change'));
    expect(settings).toMatchObject({ design: 'claude-quiet-glow', opacityDefault: .01, opacityActive: .03, galaxySpeed: 16, flickerMin: .29, flickerMax: 1.17, flickerSpeed: .7, flickerScale: 4.9 });
    expect(body.find('Default opacity')!.value).toBe('0.01');
    expect(body.find('Active opacity')!.value).toBe('0.03');
    expect(body.find('Galaxy speed')!.value).toBe('16');
    const key = (code: string) => { const event = new Event('keydown', { cancelable: true }); Object.assign(event, { code }); window.dispatchEvent(event); return event; };
    expect(key('KeyH').defaultPrevented).toBe(false);
    expect(document.exitPointerLock).not.toHaveBeenCalled();
    expect(key('KeyK').defaultPrevented).toBe(true);
    expect(document.exitPointerLock).toHaveBeenCalledOnce();
    expect(panel.hidden).toBe(false);
    key('KeyK'); expect(panel.hidden).toBe(true);
    key('KeyK'); expect(panel.hidden).toBe(false);
    for (const [label, value, event] of [['Model / design', 'claude-quiet-glow', 'change'], ['Floor effect', '2', 'change'], ['Default opacity', '0', 'input'], ['Active opacity', '.8', 'input'], ['Galaxy speed', '20', 'input'], ['Flicker min brightness', '.2', 'input'], ['Flicker max brightness', '2.5', 'input'], ['Flicker speed', '3', 'input'], ['Flicker pattern scale', '4', 'input'], ['Portal variation', 'both', 'change'], ['Portal speed', '2', 'input'], ['Portal wobble', '1.5', 'input']]) {
      const control = body.find(label)!;
      expect(control).toBeTruthy(); control.value = value; control.dispatchEvent(new Event(event));
    }
    expect(settings).toMatchObject({ design: 'claude-quiet-glow', floorEffect: 2, opacityDefault: 0, opacityActive: .8, galaxySpeed: 20, flickerMin: .2, flickerMax: 2.5, flickerSpeed: 3, flickerScale: 4, portalVariation: 'both', portalSpeed: 2, portalWobble: 1.5 });
    expect(storage.has('portalverse.warp.controls.v2')).toBe(true);
    const outline = body.find('Portal outline')!;
    expect(outline.checked).toBe(true);
    outline.checked = false; outline.dispatchEvent(new Event('change'));
    expect(settings.portalOutline).toBe(false);
    expect(JSON.parse(storage.get('portalverse.warp.controls.v2')!).portalOutline).toBe(false);
    expect(body.find('Outline color')!.parent!.style.display).toBe('none');
    expect(body.find('Outline opacity')!.parent!.style.display).toBe('none');
    outline.checked = true; outline.dispatchEvent(new Event('change'));
    const outlineColor = body.find('Outline color')!;
    const outlineOpacity = body.find('Outline opacity')!;
    expect(outlineColor.parent!.style.display).toBe('block');
    expect(outlineOpacity.parent!.style.display).toBe('block');
    outlineColor.value = '#ff8800'; outlineColor.dispatchEvent(new Event('input'));
    outlineOpacity.value = '.23'; outlineOpacity.dispatchEvent(new Event('input'));
    expect(JSON.parse(body.find('Current portal JSON')!.value).settings).toMatchObject({ portalOutlineColor: '#ff8800', portalOutlineOpacity: .23 });
    const portalVariation = body.find('Portal variation')!;
    expect(body.find('Galaxy layers')!.parent!.hidden).toBe(true);
    portalVariation.value = 'galaxy-spiral'; portalVariation.dispatchEvent(new Event('change'));
    for (const [label, value] of [['Galaxy layers', '3'], ['Layer spacing', '1.2'], ['Arms per galaxy', '6'], ['Arm length', '.9'], ['Arm thickness', '.7'], ['Spiral curl', '.8'], ['Arm morphing', '.6'], ['Blobby merging', '.4']]) {
      const control = body.find(label)!;
      expect(control.parent!.hidden).toBe(false);
      control.value = value; control.dispatchEvent(new Event('input'));
    }
    expect(settings).toMatchObject({ portalSpiralLevels: 3, portalSpiralLength: .9, portalSpiralThickness: .7, portalSpiralTwist: .8, portalSpiralMorph: .6, portalSpiralBlend: .4 });
    expect(JSON.parse(storage.get('portalverse.warp.controls.v2')!)).toMatchObject({ portalSpiralLevels: 3, portalSpiralMorph: .6 });
    portalVariation.value = 'lava-mixed'; portalVariation.dispatchEvent(new Event('change'));
    expect(body.find('Galaxy layers')!.parent!.hidden).toBe(true);
    expect(settings.portalVariation).toBe('lava-mixed');
    portalVariation.value = 'both'; portalVariation.dispatchEvent(new Event('change'));
    const minimum = body.find('Flicker min brightness')!;
    const maximum = body.find('Flicker max brightness')!;
    minimum.value = '4'; minimum.dispatchEvent(new Event('input'));
    expect(settings).toMatchObject({ flickerMin: 4, flickerMax: 4 });
    expect(maximum.value).toBe('4');
    maximum.value = '0'; maximum.dispatchEvent(new Event('input'));
    expect(settings).toMatchObject({ flickerMin: 0, flickerMax: 0 });
    expect(minimum.value).toBe('0');
    expect(JSON.parse(storage.get('portalverse.warp.controls.v2')!)).toMatchObject({ flickerMin: 0, flickerMax: 0, flickerSpeed: 3, flickerScale: 4, portalVariation: 'both', portalSpeed: 2, portalWobble: 1.5 });
    design.value = 'original'; design.dispatchEvent(new Event('change'));
    expect(minimum.parent!.hidden).toBe(true);
    design.value = 'claude-quiet-glow'; design.dispatchEvent(new Event('change'));
    expect(minimum.parent!.hidden).toBe(false);
    const beforePreset = { design: settings.design, galaxySpeed: settings.galaxySpeed, opacityDefault: settings.opacityDefault, opacityActive: settings.opacityActive };
    portalVariation.value = 'galaxy-lumpy'; portalVariation.dispatchEvent(new Event('change'));
    expect(settings).toMatchObject({ ...beforePreset, portalVariation: 'galaxy-spiral', portalSpeed: 4.8, portalWobble: .6, portalOutline: true, portalSpiralLevels: 3, portalSpiralSpacing: .3, portalSpiralLength: .36, portalSpiralThickness: 0, portalSpiralBlend: .63 });
    const speed = body.find('Portal speed')!;
    speed.value = '3.2'; speed.dispatchEvent(new Event('input'));
    expect(JSON.parse(body.find('Current portal JSON')!.value)).toMatchObject({ id: 'galaxy-lumpy', settings: { portalSpeed: 3.2 } });
    body.find('Copy current portal JSON')!.click();
    await Promise.resolve();
    expect(JSON.parse(writeText.mock.calls[0][0]).description).toContain('sorta cool');
    body.find('Export all portals JSON')!.click();
    const exported = JSON.parse(await exportedBlob!.text());
    expect(exported.selectedId).toBe('galaxy-lumpy');
    expect(exported.portals.find((p: any) => p.id === 'galaxy-lumpy').settings.portalSpeed).toBe(3.2);
    expect(exported.portals.find((p: any) => p.id === 'both').settings.portalSpeed).toBe(2);
    portalVariation.value = 'both'; portalVariation.dispatchEvent(new Event('change'));
    expect(settings.portalSpeed).toBe(2);
    portalVariation.value = 'galaxy-lumpy'; portalVariation.dispatchEvent(new Event('change'));
    expect(settings.portalSpeed).toBe(3.2);
    body.find('Restore portal preset')!.click();
    expect(settings.portalSpeed).toBe(4.8);
    expect(JSON.parse(storage.get('portalverse.portal.presets.v1')!).selectedId).toBe('galaxy-lumpy');
    portalVariation.value = 'galaxy-flow'; portalVariation.dispatchEvent(new Event('change'));
    expect(body.find('Galaxy layers')!.parent!.hidden).toBe(true);
    expect(body.find('Blob scale')!.parent!.hidden).toBe(true);
    const pitch = body.find('Whirlpool pitch')!;
    expect(pitch.parent!.hidden).toBe(false);
    pitch.value = '19'; pitch.dispatchEvent(new Event('input'));
    expect(settings.portalFlowPitch).toBe(19);
    portalVariation.value = 'noise-bloom'; portalVariation.dispatchEvent(new Event('change'));
    expect(pitch.parent!.hidden).toBe(true);
    expect(body.find('Galaxy layers')!.parent!.hidden).toBe(true);
    const blobScale = body.find('Blob scale')!;
    expect(blobScale.parent!.hidden).toBe(false);
    blobScale.value = '2.4'; blobScale.dispatchEvent(new Event('input'));
    expect(JSON.parse(body.find('Current portal JSON')!.value).settings.portalNoiseScale).toBe(2.4);
    for (const variant of ['noise-bloom', 'noise-dissolve']) {
      portalVariation.value = variant; portalVariation.dispatchEvent(new Event('change'));
      for (const label of ['Galaxy layers', 'Layer spacing', 'Arms per galaxy', 'Arm length', 'Arm thickness', 'Spiral curl', 'Arm morphing', 'Blobby merging', 'Whirlpool pitch', 'Whirlpool arms', 'Whirlpool reach', 'Flow thickness', 'Shape evolution', 'Arm breakup']) {
        expect(body.find(label)!.parent!.style.display, `${variant}: ${label}`).toBe('none');
      }
      for (const label of ['Blob scale', 'Noise speed', 'Noise amount', 'Mask coverage', 'Blob distortion', 'Portal speed', 'Portal wobble']) {
        expect(body.find(label)!.parent!.style.display, `${variant}: ${label}`).toBe('block');
      }
    }
    portalVariation.value = 'galaxy-spiral'; portalVariation.dispatchEvent(new Event('change'));
    expect(blobScale.parent!.hidden).toBe(true);
    expect(blobScale.parent!.style.display).toBe('none');
    expect(body.find('Arms per galaxy')!.parent!.style.display).toBe('block');
    const layers = body.find('Galaxy layers')!;
    layers.value = '1'; layers.dispatchEvent(new Event('input'));
    expect(body.find('Layer spacing')!.parent!.hidden).toBe(true);
    portalVariation.value = 'galaxy-flow'; portalVariation.dispatchEvent(new Event('change'));
    expect(pitch.value).toBe('19');
    expect(pitch.parent!.style.display).toBe('block');
    const { mountReflectionControls } = await import('../rooms/reflectionControls');
    let closeReflection = mountReflectionControls();
    try {
      const opacity = body.find('Reflection opacity')!;
      opacity.value = '.37'; opacity.dispatchEvent(new Event('input'));
      const blend = body.find('Reflection blend')!;
      blend.value = '1'; blend.dispatchEvent(new Event('change'));
      expect(settings).toMatchObject({ reflectionOpacity: .37, reflectionBlend: 1 });
      expect(JSON.parse(storage.get('portalverse.warp.controls.v2')!)).toMatchObject({ reflectionOpacity: .37, reflectionBlend: 1 });
      expect(blend.children.map(option => option.textContent)).toEqual(['Add', 'Screen', 'Normal', 'Overlay', 'Subtract', 'Multiply']);
      for (const value of [3, 4, 5, 0]) {
        blend.value = String(value); blend.dispatchEvent(new Event('change'));
        expect(settings.reflectionBlend).toBe(value);
        expect(JSON.parse(storage.get('portalverse.warp.controls.v2')!).reflectionBlend).toBe(value);
      }
      body.find('Toggle reflection controls')!.click();
      expect(body.find('Galaxy reflection controls')!.children[1].hidden).toBe(true);
      closeReflection();
      closeReflection = mountReflectionControls();
      expect(body.find('Galaxy reflection controls')!.children[1].hidden).toBe(true);
      expect(body.find('Reflection opacity')!.value).toBe('0.37');
    } finally { closeReflection(); }
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(revokeUrl).toHaveBeenCalledWith('blob:portal-test');
    cleanup(); cleanup = undefined;
    expect(body.children).toHaveLength(0);
    expect(key('KeyK').defaultPrevented).toBe(false);
  } finally { cleanup?.(); unsubscribe?.(); createUrl.mockRestore(); revokeUrl.mockRestore(); vi.unstubAllGlobals(); }
});
