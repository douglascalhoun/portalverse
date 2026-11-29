import { expect, it, vi } from 'vitest';

class Element extends EventTarget {
  style = { cssText: '' };
  children: Element[] = [];
  parent: Element | null = null;
  attributes = new Map<string, string>();
  hidden = false;
  value = '';
  textContent = '';
  constructor(public tag: string) { super(); }
  append(...children: Element[]) { for (const child of children) { child.parent = this; this.children.push(child); } }
  setAttribute(key: string, value: string) { this.attributes.set(key, value); }
  closest() { return ['input', 'select', 'textarea'].includes(this.tag) ? this : null; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); }
  find(label: string): Element | undefined {
    if (this.attributes.get('aria-label') === label) return this;
    for (const child of this.children) { const found = child.find(label); if (found) return found; }
  }
}

it('opens Warp controls with K, leaves H to Help, applies dropdown/sliders, and cleans up', async () => {
  const body = new Element('body');
  const window = new EventTarget();
  const storage = new Map<string, string>();
  const document = { body, pointerLockElement: {} as object | null,
    createElement: (tag: string) => new Element(tag),
    exitPointerLock: vi.fn(() => { document.pointerLockElement = null; }),
  };
  vi.stubGlobal('HTMLElement', Element);
  vi.stubGlobal('window', window);
  vi.stubGlobal('document', document);
  vi.stubGlobal('localStorage', { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) });
  let cleanup: (() => void) | undefined;
  let unsubscribe: (() => void) | undefined;
  try {
    const { mountWarpControls, observeWarpSettings } = await import('../rooms/warpControls');
    let settings: any;
    unsubscribe = observeWarpSettings(value => { settings = value; });
    cleanup = mountWarpControls([{ id: 'claude-quiet-glow', label: 'Model design', description: 'A comparison', preset: { opacityDefault: .01, opacityActive: .03, galaxySpeed: 16, flickerMin: .29, flickerMax: 1.17, flickerSpeed: .7, flickerScale: 4.9 }, create: () => { throw new Error('Not mounted by controls'); } }]);
    const panel = body.children[0].children[1];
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
    cleanup(); cleanup = undefined;
    expect(body.children).toHaveLength(0);
    expect(key('KeyK').defaultPrevented).toBe(false);
  } finally { cleanup?.(); unsubscribe?.(); vi.unstubAllGlobals(); }
});
