'use client';

// Flow Field — thousands of short strokes riding a slowly turning noise field, each
// leaving a thin fading trail, like iron filings or wind on a weather map. The pointer
// opens a vortex: strokes near it swirl around it before the field takes them back.
//
// Canvas 2D, no libraries. Each stroke keeps a short history of points and the frame is
// redrawn clean every tick — crisper than fading the canvas toward paper, which on an
// 8-bit canvas never fully clears and leaves grey ghosts.
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

export const DEFAULT_PROPS = /* @props */ { density: 0.6, speed: 0.8, trail: 0.85, paper: '#f3f0e8', ink: '#1d2a24', accent: '#e8481c' } /* @end-props */;

type Props = typeof DEFAULT_PROPS;

export function init(root: HTMLElement, _libs: Record<string, unknown>, initial: Props) {
  const canvas = root.querySelector('[data-ml-canvas]') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let props = initial;
  let w = 0;
  let h = 0;
  let raf = 0;
  let visible = true;
  let time = 0;
  let last = performance.now();
  const pointer = { x: -9999, y: -9999, on: 0, target: 0 };

  // Seeded so the composition is the same on every load.
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const hash = (x: number, y: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const noise = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };

  type P = { xs: number[]; ys: number[]; life: number; age: number; hot: boolean };
  let parts: P[] = [];
  const trailLength = () => Math.round(4 + props.trail * 26);
  const spawn = (p: P) => {
    const x = rand() * w;
    const y = rand() * h;
    p.xs = [x];
    p.ys = [y];
    p.life = 90 + rand() * 220;
    p.age = 0;
    p.hot = rand() < 0.05;
    return p;
  };
  const populate = () => {
    const n = Math.round(((w * h) / 1000) * (0.15 + props.density * 0.7));
    parts = Array.from({ length: n }, () => spawn({ xs: [], ys: [], life: 0, age: 0, hot: false }));
  };

  const resize = () => {
    const r = root.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    populate();
  };

  const step = (dt: number) => {
    const scale = 0.0016;
    const v = 60 * props.speed;
    const keep = trailLength();
    for (const p of parts) {
      const x = p.xs[p.xs.length - 1];
      const y = p.ys[p.ys.length - 1];
      const a = noise(x * scale + time * 0.02, y * scale - time * 0.015) * Math.PI * 2.6;
      let vx = Math.cos(a) * v;
      let vy = Math.sin(a) * v;
      if (pointer.on > 0.01) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d2 = dx * dx + dy * dy;
        const k = Math.exp(-d2 / 14000) * pointer.on;
        // Tangential swirl plus a little inward pull.
        vx += (-dy * 2.4 - dx * 0.6) * k;
        vy += (dx * 2.4 - dy * 0.6) * k;
      }
      const nx = x + vx * dt;
      const ny = y + vy * dt;
      p.xs.push(nx);
      p.ys.push(ny);
      while (p.xs.length > keep) {
        p.xs.shift();
        p.ys.shift();
      }
      p.age += 1;
      p.life -= 1;
      if (p.life <= 0 || nx < -20 || nx > w + 20 || ny < -20 || ny > h + 20) spawn(p);
    }
  };

  // Strokes are drawn in two passes — the older half of each trail faint, the
  // newer half full — which reads as a taper without per-segment styling.
  const strokeAll = (hot: boolean, colour: string, width: number) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    for (const [alpha, from, to] of [[0.28, 0, 0.55], [0.85, 0.5, 1]] as const) {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (const p of parts) {
        if (p.hot !== hot || p.xs.length < 2) continue;
        const n = p.xs.length;
        const a = Math.floor((n - 1) * from);
        const b = Math.max(a + 1, Math.ceil((n - 1) * to));
        // Fade in over a stroke's first frames so new ones don't pop.
        if (p.age < 8 && alpha > 0.5) continue;
        ctx.moveTo(p.xs[a], p.ys[a]);
        for (let i = a + 1; i <= b; i++) ctx.lineTo(p.xs[i], p.ys[i]);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  const paint = () => {
    ctx.fillStyle = props.paper;
    ctx.fillRect(0, 0, w, h);
    strokeAll(false, props.ink, 1);
    strokeAll(true, props.accent, 1.8);
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    time += dt * 10 * props.speed;
    pointer.on += (pointer.target - pointer.on) * Math.min(1, dt * 4);
    step(dt);
    paint();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const play = () => {
    if (reduced || raf || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const pause = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  // A settled frame: run the field for a few seconds' worth of steps, off screen.
  const settle = () => {
    for (let i = 0; i < 60; i++) {
      time += 0.16 * props.speed;
      step(1 / 60);
    }
    paint();
  };

  const onMove = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.target = 1;
  };
  const onLeave = () => {
    pointer.target = 0;
  };
  const onVisibility = () => (document.hidden ? pause() : play());
  let lastSize = '';
  const ro = new ResizeObserver(() => {
    const r = root.getBoundingClientRect();
    const size = `${Math.round(r.width)}x${Math.round(r.height)}`;
    if (size === lastSize) return;
    lastSize = size;
    resize();
    settle();
  });
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) play();
    else pause();
  });

  resize();
  settle();
  ro.observe(root);
  io.observe(root);
  if (!reduced) {
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    play();
  }
  root.dataset.mlReady = '1';
  if (reduced) root.dataset.mlReduced = '1';

  return {
    update(next: Props) {
      const reseed = next.density !== props.density;
      props = next;
      if (reseed) populate();
      if (reduced || !raf) settle();
    },
    destroy() {
      pause();
      ro.disconnect();
      io.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}

export default function FlowField({ children, ...overrides }: Partial<Props> & { children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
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
    <div
      ref={ref}
      data-ml-root=""
      className="relative isolate h-[100svh] min-h-[480px] w-full overflow-hidden"
      style={{ '--ml-paper': props.paper, '--ml-ink': props.ink, '--ml-accent': props.accent, background: 'var(--ml-paper)' } as CSSProperties}
    >
      <canvas data-ml-canvas="" aria-hidden="true" className="absolute inset-0 h-full w-full" />
      {children && <div className="relative z-10 h-full">{children}</div>}
    </div>
  );
}
