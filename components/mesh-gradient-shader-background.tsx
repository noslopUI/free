'use client';

// Mesh Gradient — four colour fields drifting through each other on a domain-warped plane,
// the pointer pushing a soft current through them.
//
// Raw WebGL, one fragment shader, no libraries. The palette is four props (base, shade,
// glow, accent) so it comes straight from a design system's tokens rather than the stock
// purple-to-pink; a full cycle takes tens of seconds at the default speed. A whisper of
// dither keeps the gradient from banding on 8-bit screens.
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

export const DEFAULT_PROPS = /* @props */ { base: '#10130e', shade: '#0f3a2b', glow: '#d4ff3a', accent: '#2f63ff', speed: 0.35, warp: 0.55 } /* @end-props */;

type Props = typeof DEFAULT_PROPS;

export function init(root: HTMLElement, _libs: Record<string, unknown>, initial: Props) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let props = initial;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
  root.prepend(canvas);
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false }) as WebGLRenderingContext;

  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}';
  const fs = `
    precision highp float;
    uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uWarp; uniform float uPress;
    uniform vec3 uBase; uniform vec3 uShade; uniform vec3 uGlow; uniform vec3 uAccent;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);
      return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
    float fbm(vec2 p){float v=0.0;float a=0.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.02;a*=0.5;}return v;}
    void main(){
      vec2 uv=gl_FragCoord.xy/uRes;
      vec2 p=uv*vec2(uRes.x/uRes.y,1.0);
      float t=uTime*0.06;
      // Domain warp: two layers of fbm push the sample point around.
      vec2 q=vec2(fbm(p*1.3+t),fbm(p*1.3-t+5.2));
      vec2 r=vec2(fbm(p*1.1+q*2.0+vec2(1.7,9.2)+t*0.7),fbm(p*1.1+q*2.0+vec2(8.3,2.8)-t*0.5));
      vec2 m=uMouse*vec2(uRes.x/uRes.y,1.0);
      float d=distance(p,m);
      vec2 push=(p-m)*exp(-d*d*6.0)*0.35*uPress;
      vec2 w=p+(r-0.5)*uWarp*1.2+push;
      // Four colour fields at slowly orbiting centres, blended by distance.
      vec2 c1=vec2(0.25+0.15*sin(t*1.3),0.30+0.12*cos(t*1.1))*vec2(uRes.x/uRes.y,1.0);
      vec2 c2=vec2(0.75+0.12*cos(t*0.9),0.25+0.15*sin(t*1.4))*vec2(uRes.x/uRes.y,1.0);
      vec2 c3=vec2(0.70+0.14*sin(t*1.2+2.0),0.78+0.10*cos(t*0.8))*vec2(uRes.x/uRes.y,1.0);
      vec2 c4=vec2(0.20+0.12*cos(t*1.0+1.0),0.75+0.14*sin(t*1.25))*vec2(uRes.x/uRes.y,1.0);
      float w1=1.0/pow(distance(w,c1)+0.08,2.4);
      float w2=1.0/pow(distance(w,c2)+0.08,2.4);
      float w3=1.0/pow(distance(w,c3)+0.08,2.4);
      float w4=1.0/pow(distance(w,c4)+0.08,2.4);
      vec3 col=(uShade*w1+uGlow*w2*0.85+uAccent*w3+uBase*w4*1.6)/(w1+w2*0.85+w3+w4*1.6);
      col=mix(uBase,col,0.92);
      col+=(h(gl_FragCoord.xy+uTime)-0.5)/255.0*2.0;
      gl_FragColor=vec4(col,1.0);
    }`;
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type) as WebGLShader;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  };
  const prog = gl.createProgram() as WebGLProgram;
  const vsh = shader(gl.VERTEX_SHADER, vs);
  const fsh = shader(gl.FRAGMENT_SHADER, fs);
  gl.attachShader(prog, vsh);
  gl.attachShader(prog, fsh);
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(prog, name);
  const uRes = u('uRes'), uTime = u('uTime'), uMouse = u('uMouse'), uWarp = u('uWarp'), uPress = u('uPress');
  const uCols = { base: u('uBase'), shade: u('uShade'), glow: u('uGlow'), accent: u('uAccent') };

  const rgb = (hex: string) => {
    const v = hex.replace('#', '');
    const full = v.length === 3 ? v.split('').map((c) => c + c).join('') : v.slice(0, 6);
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  };
  const setColours = () => {
    for (const key of ['base', 'shade', 'glow', 'accent'] as const) {
      const [r, g, b] = rgb(props[key]);
      gl.uniform3f(uCols[key], r, g, b);
    }
    gl.uniform1f(uWarp, props.warp);
  };

  let raf = 0;
  let visible = true;
  let time = 18;
  let last = performance.now();
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, press: 0, target: 0 };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = root.getBoundingClientRect();
    // The gradient is soft by nature: render at 60% and let the browser scale.
    canvas.width = Math.max(1, Math.round(r.width * dpr * 0.6));
    canvas.height = Math.max(1, Math.round(r.height * dpr * 0.6));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };
  const draw = () => {
    gl.uniform1f(uTime, time);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.uniform1f(uPress, mouse.press);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt * props.speed * 10;
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3);
    mouse.press += (mouse.target - mouse.press) * Math.min(1, dt * 2.5);
    draw();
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
  const onMove = (e: PointerEvent) => {
    const r = root.getBoundingClientRect();
    mouse.tx = (e.clientX - r.left) / r.width;
    mouse.ty = 1 - (e.clientY - r.top) / r.height;
    mouse.target = 1;
  };
  const onLeave = () => {
    mouse.target = 0;
  };
  const onVisibility = () => (document.hidden ? pause() : play());
  const ro = new ResizeObserver(() => {
    resize();
    draw();
  });
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) play();
    else pause();
  });

  setColours();
  resize();
  draw();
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
      props = next;
      setColours();
      if (!raf) draw();
    },
    destroy() {
      pause();
      ro.disconnect();
      io.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vsh);
      gl.deleteShader(fsh);
      canvas.remove();
    },
  };
}

export default function MeshGradient({ children, ...overrides }: Partial<Props> & { children?: ReactNode }) {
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
      style={
        {
          '--ml-base': props.base,
          '--ml-shade': props.shade,
          '--ml-glow': props.glow,
          '--ml-accent': props.accent,
          background: 'var(--ml-base)',
        } as CSSProperties
      }
    >
      {children && <div className="relative z-10 h-full">{children}</div>}
    </div>
  );
}
