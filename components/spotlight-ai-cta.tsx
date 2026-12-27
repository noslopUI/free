'use client';

// Spotlight Call to Action: a centred headline and one button on near-black, under a
// hard-edged stage light that lands in a pool on the floor where the button stands.
//
// The lamp swings in once when the section is first seen and then leans a little towards
// the pointer. Beam and pool share one offset, --sl-x. With reduced motion, or no script,
// the light stands still and centred.

import { useEffect, useRef } from 'react';

function init(root: HTMLElement | null) {
  if (!root || root.dataset.slReady) return;
  root.dataset.slReady = '1';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var reach = function () {
    return Math.min(36, root!.clientWidth * 0.04);
  };
  var cur = 0,
    target = 0,
    raf = 0,
    last = 0,
    tau = 260;
  var paint = function () {
    root!.style.setProperty('--sl-x', cur.toFixed(1) + 'px');
  };
  var step = function (now: number) {
    var dt = last ? Math.min(64, now - last) : 16;
    last = now;
    cur += (target - cur) * (1 - Math.exp(-dt / tau));
    if (Math.abs(target - cur) < 0.3) {
      cur = target;
      raf = 0;
      last = 0;
      tau = 180;
    } else {
      raf = requestAnimationFrame(step);
    }
    paint();
  };
  var run = function () {
    if (!raf) raf = requestAnimationFrame(step);
  };

  var swing = function () {
    cur = -Math.min(260, root!.clientWidth * 0.3);
    paint();
    run();
  };
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(
      function (entries) {
        if (!entries[0].isIntersecting) return;
        seen.disconnect();
        swing();
      },
      { threshold: 0.35 },
    );
    seen.observe(root);
  }

  root.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var r = root!.getBoundingClientRect();
    target = ((e.clientX - r.left) / r.width - 0.5) * 2 * reach();
    run();
  });
  root.addEventListener('pointerleave', function () {
    target = 0;
    run();
  });
}

const STYLES = `
[data-sl]{--sl-x:0px;--sl-pool:min(820px,calc(100% - 24px));--sl-floor:200px;--sl-pad:72px;position:relative;overflow:hidden;background:#0b0a09;color:#fff3dc;font-family:Archivo,system-ui,sans-serif;text-align:center}
[data-sl] *{box-sizing:border-box}
[data-sl-beam]{position:absolute;left:0;right:0;top:0;bottom:calc(var(--sl-pad) + var(--sl-floor) / 2);pointer-events:none;background:linear-gradient(180deg,rgba(255,232,186,.2),rgba(255,232,186,.14));clip-path:polygon(calc(50% - 38px) 0,calc(50% + 38px) 0,calc(50% + var(--sl-x) + min(410px,50% - 12px)) 100%,calc(50% + var(--sl-x) - min(410px,50% - 12px)) 100%)}
[data-sl-lamp]{position:absolute;left:50%;top:0;width:96px;height:14px;margin-left:-48px;background:#2b2824;border-bottom:5px solid #fff6e4}
[data-sl-stack]{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-height:clamp(640px,88vh,820px);padding:96px 20px var(--sl-pad)}
[data-sl-h]{margin:0;font-family:'Big Shoulders Display','Arial Narrow',sans-serif;font-weight:900;font-size:clamp(3.75rem,11vw,9rem);line-height:.92;letter-spacing:0;text-transform:uppercase}
[data-sl-h] span{display:block;text-wrap:balance}
[data-sl-line]{margin:28px 0 0;max-width:48ch;font-size:clamp(1.0625rem,1.6vw,1.25rem);line-height:1.5;text-wrap:balance}
[data-sl-floor]{position:relative;align-self:stretch;height:var(--sl-floor);margin-top:40px;display:flex;align-items:center;justify-content:center}
[data-sl-pool]{position:absolute;top:0;bottom:0;left:50%;width:var(--sl-pool);border-radius:50%;background:#efd9a8;transform:translateX(calc(-50% + var(--sl-x)))}
[data-sl] a[data-sl-btn]{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:64px;padding:0 44px;border-radius:3px;background:#0b0a09;color:#fff3dc;font-weight:700;font-size:1.1875rem;text-decoration:none}
[data-sl] a[data-sl-btn]:hover{background:#3b2f19;color:#fff}
[data-sl] a[data-sl-btn]:focus-visible{outline:3px solid #0b0a09;outline-offset:5px}
@media (max-width:640px){
[data-sl]{--sl-floor:150px;--sl-pad:40px}
[data-sl-stack]{min-height:640px;padding-left:16px;padding-right:16px}
[data-sl-floor]{margin-left:-16px;margin-right:-16px}
[data-sl-h]{font-size:18vw}
}
@media (prefers-reduced-motion:no-preference){[data-sl] a[data-sl-btn]{transition:background-color 140ms ease-out}}
`;

export default function SpotlightCallToAction() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => init(ref.current), []);

  return (
    <section ref={ref} data-sl="">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;700&family=Big+Shoulders+Display:wght@900&display=swap"
      />
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <div data-sl-beam="" aria-hidden="true" />
      <div data-sl-lamp="" aria-hidden="true" />
      <div data-sl-stack="">
        <h2 data-sl-h="">
          <span>Friday, 7.30.</span> <span>Eleven seats left.</span>
        </h2>
        <p data-sl-line="">The Salt Road at <span style={{ whiteSpace: 'nowrap' }}>Ladle Yard Theatre</span>, Buxton. Every seat is £14.</p>
        <div data-sl-floor="">
          <div data-sl-pool="" aria-hidden="true" />
          <a data-sl-btn="" href="#">
            Choose a seat
          </a>
        </div>
      </div>
    </section>
  );
}
