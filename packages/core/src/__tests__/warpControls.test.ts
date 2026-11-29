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
    cleanup = mountWarpControls([{ id: 'demo', label: 'Model design', description: 'A comparison', create: () => { throw new Error('Not mounted by controls'); } }]);
    const panel = body.children[0].children[1];
    const key = (code: string) => { const event = new Event('keydown', { cancelable: true }); Object.assign(event, { code }); window.dispatchEvent(event); return event; };
    expect(key('KeyH').defaultPrevented).toBe(false);
    expect(document.exitPointerLock).not.toHaveBeenCalled();
    expect(key('KeyK').defaultPrevented).toBe(true);
    expect(document.exitPointerLock).toHaveBeenCalledOnce();
    expect(panel.hidden).toBe(false);
    key('KeyK'); expect(panel.hidden).toBe(true);
    key('KeyK'); expect(panel.hidden).toBe(false);
    for (const [label, value, event] of [['Model / design', 'demo', 'change'], ['Floor effect', '2', 'change'], ['Default opacity', '0', 'input'], ['Active opacity', '.8', 'input'], ['Galaxy speed', '20', 'input']]) {
      const control = body.find(label)!;
      expect(control).toBeTruthy(); control.value = value; control.dispatchEvent(new Event(event));
    }
    expect(settings).toMatchObject({ design: 'demo', floorEffect: 2, opacityDefault: 0, opacityActive: .8, galaxySpeed: 20 });
    expect(storage.has('portalverse.warp.controls.v2')).toBe(true);
    cleanup(); cleanup = undefined;
    expect(body.children).toHaveLength(0);
    expect(key('KeyK').defaultPrevented).toBe(false);
  } finally { cleanup?.(); unsubscribe?.(); vi.unstubAllGlobals(); }
});
