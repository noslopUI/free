'use client';

// Tilt Glare Card — a member pass that tilts toward the pointer like a card held in the
// hand: a specular glare slides across its face, and the layers inside sit at different
// depths so the logo, the number and the holder's name separate as it turns. Let go and it
// eases back flat.
//
// CSS 3D transforms driven by a small spring in init; no libraries.
import { useEffect, useRef, type CSSProperties } from 'react';

export const DEFAULT_PROPS = /* @props */ { tilt: 14, glare: 0.55, depth: 0.6, surface: '#1b1f2a', ink: '#f4f1ea', accent: '#ff6a3d' } /* @end-props */;

type Props = typeof DEFAULT_PROPS;

const STYLES = `
[data-ml-root] [data-ml-card]{transform-style:preserve-3d;will-change:transform}
[data-ml-root] [data-ml-layer]{transform:translateZ(calc(var(--z,0) * var(--depth,0.6) * 1px))}
[data-ml-root] [data-ml-glare]{background:radial-gradient(circle at var(--gx,50%) var(--gy,30%), rgba(255,255,255,calc(var(--glare,0.5) * 0.9)) 0%, rgba(255,255,255,0) 55%);mix-blend-mode:soft-light;opacity:var(--go,0);transition:opacity .4s ease}
`;

export function init(root: HTMLElement, _libs: Record<string, unknown>, initial: Props) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let props = initial;
  const card = root.querySelector('[data-ml-card]') as HTMLElement;
  const glare = root.querySelector('[data-ml-glare]') as HTMLElement;
  const s = { rx: 0, ry: 0, vx: 0, vy: 0, tx: 0, ty: 0, gx: 50, gy: 30 };
  let raf = 0;
  let last = performance.now();

  const applyProps = () => {
    root.style.setProperty('--depth', String(props.depth));
    glare.style.setProperty('--glare', String(props.glare));
  };
  const render = () => {
    card.style.transform = `rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
    glare.style.setProperty('--gx', `${s.gx.toFixed(1)}%`);
    glare.style.setProperty('--gy', `${s.gy.toFixed(1)}%`);
  };
  // A light spring: stiff enough to feel attached, soft enough to settle.
  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    const k = 140;
    const c = 18;
    s.vx += ((s.tx - s.rx) * k - s.vx * c) * dt;
    s.vy += ((s.ty - s.ry) * k - s.vy * c) * dt;
    s.rx += s.vx * dt;
    s.ry += s.vy * dt;
    render();
    const moving = Math.abs(s.tx - s.rx) + Math.abs(s.ty - s.ry) + Math.abs(s.vx) + Math.abs(s.vy) > 0.02;
    if (moving && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const onMove = (e: PointerEvent) => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const cx = Math.max(-1, Math.min(1, px * 2 - 1));
    const cy = Math.max(-1, Math.min(1, py * 2 - 1));
    s.tx = -cy * props.tilt;
    s.ty = cx * props.tilt;
    s.gx = px * 100;
    s.gy = py * 100;
    glare.style.setProperty('--go', '1');
    kick();
  };
  const onLeave = () => {
    s.tx = 0;
    s.ty = 0;
    glare.style.setProperty('--go', '0');
    kick();
  };

  applyProps();
  render();
  if (!reduced) {
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
  }
  root.dataset.mlReady = '1';
  if (reduced) root.dataset.mlReduced = '1';

  return {
    update(next: Props) {
      props = next;
      applyProps();
    },
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      card.style.transform = '';
    },
  };
}

export default function TiltGlareCard(overrides: Partial<Props>) {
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
      className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden px-6"
      style={
        {
          '--ml-surface': props.surface,
          '--ml-ink': props.ink,
          '--ml-accent': props.accent,
          background: 'radial-gradient(90% 70% at 50% 40%, #e9e6df 0%, #d6d2c8 100%)',
          perspective: '1100px',
          fontFamily: "'Instrument Sans', system-ui, sans-serif",
        } as CSSProperties
      }
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;600;700&family=IBM+Plex+Mono:wght@500&display=swap" />
      <div
        data-ml-card=""
        data-ml-video-target=""
        className="relative aspect-[1.586] w-[min(88vw,460px)] rounded-[22px] shadow-[0_40px_80px_-30px_rgba(20,20,30,0.55),0_8px_20px_-10px_rgba(20,20,30,0.4)]"
        style={{ background: 'var(--ml-surface)', color: 'var(--ml-ink)' }}
      >
        <div className="absolute inset-0 overflow-hidden rounded-[22px]">
          <div
            className="absolute -right-16 -top-24 h-72 w-72 rounded-full opacity-90"
            style={{ background: 'radial-gradient(circle at 35% 35%, var(--ml-accent), transparent 68%)' }}
          />
          <div data-ml-glare="" className="pointer-events-none absolute inset-0" />
        </div>
        <div data-ml-layer="" className="absolute left-7 top-6 flex items-center gap-2.5" style={{ '--z': 40 } as CSSProperties}>
          <span className="grid h-8 w-8 place-items-center rounded-full font-bold" style={{ background: 'var(--ml-accent)', color: 'var(--ml-surface)' }}>
            O
          </span>
          <span className="text-[15px] font-semibold tracking-tight">Orbit Club</span>
        </div>
        <span data-ml-layer="" className="absolute right-7 top-7 text-[11px] uppercase tracking-[0.2em] opacity-60" style={{ '--z': 25 } as CSSProperties}>
          Founding member
        </span>
        <div data-ml-layer="" className="absolute bottom-16 left-7 text-[clamp(18px,4.4vw,24px)] tracking-[0.18em]" style={{ '--z': 60, fontFamily: "'IBM Plex Mono', monospace" } as CSSProperties}>
          0042 7781 0915 3360
        </div>
        <div data-ml-layer="" className="absolute bottom-6 left-7 right-7 flex items-end justify-between text-[13px]" style={{ '--z': 35 } as CSSProperties}>
          <span>
            <span className="block text-[10px] uppercase tracking-[0.2em] opacity-55">Holder</span>
            Ana Okafor
          </span>
          <span className="text-right">
            <span className="block text-[10px] uppercase tracking-[0.2em] opacity-55">Since</span>
            03 / 26
          </span>
        </div>
      </div>
    </section>
  );
}
