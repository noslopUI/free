'use client';

// Fill-From-Entry Buttons — the hover fill grows as a circle from the exact point the
// pointer came in, and drains toward the point it left. The label swaps colour as the fill
// passes under it, so the button reads as being flooded rather than recoloured. Focus by
// keyboard fills from the centre.
//
// One absolutely-positioned circle per button, scaled with the Web Animations API from the
// entry point; no libraries.
//
// Under reduced motion the fill appears instantly.
import { useEffect, useRef, type CSSProperties } from 'react';

export const DEFAULT_PROPS = /* @props */ { duration: 520, paper: '#101113', ink: '#f3f2ee', fill: '#c6f24e' } /* @end-props */;

type Props = typeof DEFAULT_PROPS;

const LABELS = ['Book a call', 'Pricing', 'Read the docs'];

const STYLES = `
[data-ml-root] [data-ml-fill-btn]{position:relative;overflow:hidden;isolation:isolate;box-shadow:inset 0 0 0 1.5px color-mix(in oklab, var(--ml-ink) 35%, transparent);color:var(--ml-ink)}
[data-ml-root] [data-ml-fill-btn]:focus-visible{outline:2px solid var(--ml-fill);outline-offset:4px}
[data-ml-root] [data-ml-fill-btn] [data-ml-blob]{position:absolute;border-radius:9999px;background:var(--ml-fill);z-index:-1;transform:scale(0);pointer-events:none}
[data-ml-root] [data-ml-fill-btn] [data-ml-text]{transition:color .25s ease}
[data-ml-root] [data-ml-fill-btn][data-filled="1"] [data-ml-text]{color:var(--ml-paper)}
`;

export function init(root: HTMLElement, _libs: Record<string, unknown>, initial: Props) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let props = initial;
  const buttons = Array.from(root.querySelectorAll<HTMLElement>('[data-ml-fill-btn]'));
  const cleanups: Array<() => void> = [];

  for (const btn of buttons) {
    const blob = document.createElement('span');
    blob.setAttribute('data-ml-blob', '');
    blob.setAttribute('aria-hidden', 'true');
    btn.prepend(blob);
    let anim: Animation | null = null;

    // Size the circle so that, centred on (x, y), it covers the farthest corner.
    const place = (x: number, y: number) => {
      const r = btn.getBoundingClientRect();
      const lx = x - r.left;
      const ly = y - r.top;
      const rad = Math.max(Math.hypot(lx, ly), Math.hypot(r.width - lx, ly), Math.hypot(lx, r.height - ly), Math.hypot(r.width - lx, r.height - ly));
      blob.style.width = blob.style.height = `${rad * 2}px`;
      blob.style.left = `${lx - rad}px`;
      blob.style.top = `${ly - rad}px`;
    };
    const current = () => {
      const m = getComputedStyle(blob).transform;
      if (!m || m === 'none') return 0;
      return parseFloat(m.split('(')[1]) || 0;
    };
    const grow = (x: number, y: number) => {
      const from = current();
      anim?.cancel();
      place(x, y);
      btn.dataset.filled = '1';
      if (reduced) {
        blob.style.transform = 'scale(1)';
        return;
      }
      anim = blob.animate([{ transform: `scale(${from})` }, { transform: 'scale(1)' }], {
        duration: props.duration * (1 - from * 0.6),
        easing: 'cubic-bezier(.2,.75,.2,1)',
        fill: 'forwards',
      });
    };
    const drain = (x: number, y: number) => {
      const from = current();
      anim?.cancel();
      // Recentre on the exit point at the same visual coverage, then shrink.
      place(x, y);
      btn.dataset.filled = '0';
      if (reduced) {
        blob.style.transform = 'scale(0)';
        return;
      }
      anim = blob.animate([{ transform: `scale(${from})` }, { transform: 'scale(0)' }], {
        duration: props.duration * 0.75,
        easing: 'cubic-bezier(.5,0,.75,0)',
        fill: 'forwards',
      });
    };
    const onEnter = (e: PointerEvent) => grow(e.clientX, e.clientY);
    const onLeave = (e: PointerEvent) => drain(e.clientX, e.clientY);
    const centre = () => {
      const r = btn.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2] as const;
    };
    const onFocus = () => {
      if (btn.matches(':focus-visible')) grow(...centre());
    };
    const onBlur = () => {
      if (btn.dataset.filled === '1') drain(...centre());
    };
    btn.addEventListener('pointerenter', onEnter);
    btn.addEventListener('pointerleave', onLeave);
    btn.addEventListener('focus', onFocus);
    btn.addEventListener('blur', onBlur);
    cleanups.push(() => {
      anim?.cancel();
      btn.removeEventListener('pointerenter', onEnter);
      btn.removeEventListener('pointerleave', onLeave);
      btn.removeEventListener('focus', onFocus);
      btn.removeEventListener('blur', onBlur);
      blob.remove();
      delete btn.dataset.filled;
    });
  }

  root.dataset.mlReady = '1';
  if (reduced) root.dataset.mlReduced = '1';

  return {
    update(next: Props) {
      props = next;
    },
    destroy() {
      for (const c of cleanups) c();
    },
  };
}

export default function DirectionFillButtons(overrides: Partial<Props>) {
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
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center gap-6 overflow-hidden px-6"
      style={
        {
          '--ml-paper': props.paper,
          '--ml-ink': props.ink,
          '--ml-fill': props.fill,
          background: 'var(--ml-paper)',
          color: 'var(--ml-ink)',
          fontFamily: "'Manrope', system-ui, sans-serif",
        } as CSSProperties
      }
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@600;800&display=swap" />
      <div data-ml-video-target="" className="flex w-full max-w-md flex-col gap-4">
        {LABELS.map((l) => (
          <a key={l} href={`#${l.toLowerCase().replace(/\s+/g, '-')}`} data-ml-fill-btn="" className="flex items-center justify-between rounded-2xl px-7 py-6 text-xl font-extrabold tracking-tight">
            <span data-ml-text="">{l}</span>
            <span data-ml-text="" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
