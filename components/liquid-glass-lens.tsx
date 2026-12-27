'use client';

// Liquid Glass Lens — a pane of thick glass you can drag across the page. It magnifies
// what's under it and bends it hard at the rim, the way a real lens compresses the world
// toward its edge, with a bright specular lip on top.
//
// How: init clones the scene behind the lens into the lens itself, keeps the clone aligned
// with the page underneath as the lens moves, magnifies it, and runs it through an SVG
// displacement filter whose map is generated for the lens's shape (strong at the rim,
// still in the middle). This works in every modern browser — `backdrop-filter: url()`
// would only work in Chromium. No libraries.
//
// Dragging works under reduced motion (the motion is the visitor's own); the lens just
// stops where it's left instead of springing.
import { useEffect, useRef, type CSSProperties } from 'react';

export const DEFAULT_PROPS = /* @props */ { refraction: 70, magnify: 1.12, frost: 0.1, tint: '#ffffff', paper: '#f1ece2', ink: '#16130f', accent: '#ff5a1f' } /* @end-props */;

type Props = typeof DEFAULT_PROPS;

export function init(root: HTMLElement, _libs: Record<string, unknown>, initial: Props) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let props = initial;
  const scene = root.querySelector('[data-ml-scene]') as HTMLElement;
  const lens = root.querySelector('[data-ml-lens]') as HTMLElement;
  const view = root.querySelector('[data-ml-lens-view]') as HTMLElement;
  const tintEl = root.querySelector('[data-ml-lens-tint]') as HTMLElement;
  const fid = `ml-glass-${Math.random().toString(36).slice(2, 8)}`;

  // The filter lives in a zero-size SVG inside the root.
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  const filter = document.createElementNS(svgNS, 'filter');
  filter.setAttribute('id', fid);
  filter.setAttribute('color-interpolation-filters', 'sRGB');
  filter.setAttribute('x', '0');
  filter.setAttribute('y', '0');
  filter.setAttribute('width', '1');
  filter.setAttribute('height', '1');
  const feImage = document.createElementNS(svgNS, 'feImage');
  feImage.setAttribute('result', 'map');
  feImage.setAttribute('preserveAspectRatio', 'none');
  // Softening the map before it's used: feDisplacementMap samples
  // nearest-neighbour, so any step in the map shows as a stair on every edge.
  const feSoft = document.createElementNS(svgNS, 'feGaussianBlur');
  feSoft.setAttribute('in', 'map');
  feSoft.setAttribute('stdDeviation', '2.2');
  feSoft.setAttribute('result', 'smooth');
  const feDisp = document.createElementNS(svgNS, 'feDisplacementMap');
  feDisp.setAttribute('in', 'SourceGraphic');
  feDisp.setAttribute('in2', 'smooth');
  feDisp.setAttribute('xChannelSelector', 'R');
  feDisp.setAttribute('yChannelSelector', 'G');
  // And a whisper of blur after it: displacement lands on whole pixels, which
  // stair-steps bent edges on 1x screens. Glass can afford the softness.
  const feAA = document.createElementNS(svgNS, 'feGaussianBlur');
  feAA.setAttribute('stdDeviation', '0.55');
  filter.append(feImage, feSoft, feDisp, feAA);
  svg.appendChild(filter);
  root.appendChild(svg);

  const clone = scene.cloneNode(true) as HTMLElement;
  clone.removeAttribute('data-ml-scene');
  clone.setAttribute('aria-hidden', 'true');
  clone.setAttribute('inert', '');
  clone.style.position = 'absolute';
  clone.style.margin = '0';
  clone.style.pointerEvents = 'none';
  view.appendChild(clone);
  view.style.filter = `url(#${fid})`;

  // Displacement map for a rounded rectangle: neutral grey in the middle,
  // pushing samples outward in a band along the rim (so the edge pulls the
  // world in from beyond it, like a convex lens).
  const buildMap = (w: number, h: number, radius: number) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    const g = c.getContext('2d') as CanvasRenderingContext2D;
    const img = g.createImageData(c.width, c.height);
    const band = Math.min(w, h) * 0.32;
    const hw = w / 2;
    const hh = h / 2;
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const px = x + 0.5 - hw;
        const py = y + 0.5 - hh;
        // Signed distance to the rounded rect (negative inside).
        const qx = Math.abs(px) - (hw - radius);
        const qy = Math.abs(py) - (hh - radius);
        const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
        const sd = outside + Math.min(Math.max(qx, qy), 0) - radius;
        const depth = Math.max(0, -sd);
        const k = Math.pow(Math.max(0, 1 - depth / band), 2.2);
        const len = Math.hypot(px, py) || 1;
        const i = (y * c.width + x) * 4;
        img.data[i] = 128 + (px / len) * k * 127;
        img.data[i + 1] = 128 + (py / len) * k * 127;
        img.data[i + 2] = 128;
        img.data[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c.toDataURL();
  };

  const pos = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
  let size = { w: 0, h: 0 };
  let raf = 0;

  const layout = () => {
    const r = root.getBoundingClientRect();
    const lr = lens.getBoundingClientRect();
    size = { w: lr.width, h: lr.height };
    clone.style.width = `${r.width}px`;
    clone.style.height = `${r.height}px`;
    const radius = parseFloat(getComputedStyle(lens).borderTopLeftRadius) || 40;
    const url = buildMap(size.w, size.h, Math.min(radius, size.h / 2));
    feImage.setAttribute('href', url);
    feImage.setAttributeNS('http://www.w3.org/1999/xlink', 'href', url);
    feImage.setAttribute('width', String(size.w));
    feImage.setAttribute('height', String(size.h));
    if (!pos.tx && !pos.ty) {
      pos.x = pos.tx = r.width / 2 - size.w / 2;
      pos.y = pos.ty = r.height * 0.52 - size.h / 2;
    }
    place();
  };
  const applyProps = () => {
    feDisp.setAttribute('scale', String(props.refraction));
    tintEl.style.background = props.tint;
    tintEl.style.opacity = String(props.frost);
  };
  // Lens at (x, y) in root space; the clone sits at (-x, -y) inside it,
  // magnified about the lens centre.
  const place = () => {
    lens.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
    const cx = pos.x + size.w / 2;
    const cy = pos.y + size.h / 2;
    clone.style.left = `${-pos.x}px`;
    clone.style.top = `${-pos.y}px`;
    clone.style.transformOrigin = `${cx}px ${cy}px`;
    clone.style.transform = `scale(${props.magnify})`;
  };

  const frame = () => {
    raf = 0;
    const dt = 1 / 60;
    const k = 200;
    const c = 24;
    pos.vx += ((pos.tx - pos.x) * k - pos.vx * c) * dt;
    pos.vy += ((pos.ty - pos.y) * k - pos.vy * c) * dt;
    pos.x += pos.vx * dt;
    pos.y += pos.vy * dt;
    place();
    if (Math.abs(pos.tx - pos.x) + Math.abs(pos.ty - pos.y) + Math.abs(pos.vx) + Math.abs(pos.vy) > 0.1 && !document.hidden) {
      raf = requestAnimationFrame(frame);
    }
  };
  const kick = () => {
    if (reduced) {
      pos.x = pos.tx;
      pos.y = pos.ty;
      place();
      return;
    }
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const drag = { on: false, dx: 0, dy: 0, id: -1 };
  const onDown = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    drag.on = true;
    drag.id = e.pointerId;
    drag.dx = e.clientX - r.left - pos.tx;
    drag.dy = e.clientY - r.top - pos.ty;
    lens.setPointerCapture(e.pointerId);
    lens.style.cursor = 'grabbing';
  };
  const onMove = (e: PointerEvent) => {
    if (!drag.on || e.pointerId !== drag.id) return;
    const r = root.getBoundingClientRect();
    pos.tx = Math.max(-size.w * 0.4, Math.min(r.width - size.w * 0.6, e.clientX - r.left - drag.dx));
    pos.ty = Math.max(-size.h * 0.4, Math.min(r.height - size.h * 0.6, e.clientY - r.top - drag.dy));
    kick();
  };
  const onUp = (e: PointerEvent) => {
    if (!drag.on || e.pointerId !== drag.id) return;
    drag.on = false;
    lens.style.cursor = '';
    if (lens.hasPointerCapture(e.pointerId)) lens.releasePointerCapture(e.pointerId);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 60 : 20;
    const keys: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const d = keys[e.key];
    if (!d) return;
    e.preventDefault();
    pos.tx += d[0];
    pos.ty += d[1];
    kick();
  };
  const ro = new ResizeObserver(layout);

  applyProps();
  layout();
  ro.observe(root);
  lens.addEventListener('pointerdown', onDown);
  lens.addEventListener('pointermove', onMove);
  lens.addEventListener('pointerup', onUp);
  lens.addEventListener('pointercancel', onUp);
  lens.addEventListener('keydown', onKey);
  root.dataset.mlReady = '1';
  if (reduced) root.dataset.mlReduced = '1';

  return {
    update(next: Props) {
      props = next;
      applyProps();
      place();
    },
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      lens.removeEventListener('pointerdown', onDown);
      lens.removeEventListener('pointermove', onMove);
      lens.removeEventListener('pointerup', onUp);
      lens.removeEventListener('pointercancel', onUp);
      lens.removeEventListener('keydown', onKey);
      clone.remove();
      svg.remove();
      view.style.filter = '';
      lens.style.transform = '';
    },
  };
}

export default function LiquidGlassLens(overrides: Partial<Props>) {
  const ref = useRef<HTMLElement>(null);
  const props = { ...DEFAULT_PROPS, ...overrides };
  const key = JSON.stringify(props);
  const handle = useRef<ReturnType<typeof init> | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    handle.current = init(ref.current, {}, props);
    return () => handle.current?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    handle.current?.update(props);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <section
      ref={ref}
      data-ml-root=""
      className="relative h-[100svh] min-h-[520px] w-full select-none overflow-hidden"
      style={{ '--ml-paper': props.paper, '--ml-ink': props.ink, '--ml-accent': props.accent, '--ml-tint': props.tint } as CSSProperties}
    >
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@500&display=swap" />
      {/* The scene: something with edges and colour for the glass to bend. */}
      <div data-ml-scene="" className="absolute inset-0 overflow-hidden" style={{ background: 'var(--ml-paper)', color: 'var(--ml-ink)' }}>
        <div className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 46px, color-mix(in oklab, var(--ml-ink) 10%, transparent) 46px 48px)' }} />
        <div className="absolute left-[8%] top-[14%] h-[34vmin] w-[34vmin] rounded-full" style={{ background: 'var(--ml-accent)' }} />
        <div className="absolute bottom-[10%] right-[9%] h-[26vmin] w-[48vmin] rounded-[3vmin]" style={{ background: 'var(--ml-ink)' }} />
        <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[clamp(5rem,2rem+15vw,15rem)] uppercase leading-[0.85]" style={{ fontFamily: "'Anton', Impact, sans-serif" }}>
          See clearly
        </p>
        <p className="absolute bottom-[6%] left-[6%] max-w-[16rem] text-sm leading-snug opacity-70" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          Drag the glass. Arrow keys move it too.
        </p>
      </div>
      <div
        data-ml-lens=""
        data-ml-video-target=""
        tabIndex={0}
        aria-label="Glass lens. Drag it, or use the arrow keys to move it."
        className="absolute left-0 top-0 h-[min(34vmin,240px)] w-[min(62vw,400px)] cursor-grab touch-none overflow-hidden rounded-[56px] outline-none focus-visible:ring-2 focus-visible:ring-offset-4"
        style={{
          boxShadow:
            '0 30px 60px -20px rgba(0,0,0,.35), 0 8px 18px -8px rgba(0,0,0,.25), inset 0 1.5px 1px rgba(255,255,255,.75), inset 0 -1px 1px rgba(0,0,0,.18), inset 0 0 0 1px rgba(255,255,255,.35)',
        }}
      >
        <div data-ml-lens-view="" className="absolute inset-0 overflow-hidden" />
        <div data-ml-lens-tint="" className="pointer-events-none absolute inset-0" />
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ background: 'linear-gradient(160deg, rgba(255,255,255,.45) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,.18) 100%)' }}
        />
      </div>
    </section>
  );
}
