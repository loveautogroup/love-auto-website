/**
 * Christmas 2026 decorations, drawn in code (owner-approved mock 3, Bob,
 * 2026-12-08; source: Love Auto Group/Brand/christmas-mocks-2026-12/assets/xmas.js).
 * Strings of C9 bulbs, snowbanks, a far row of snowy pines, roof-line snow with
 * icicles, and falling snow with six-armed crystals. Nothing here touches car
 * photos or their badges. Only runs while <html> has the "xmas" class.
 */

const NS = "http://www.w3.org/2000/svg";
const BULB: Record<string, string> = { red: "#ff3b30", white: "#fff3c8", gold: "#ffc53d", green: "#3fd27f", blue: "#61b8ff" };

/** The theme switches itself off after Dec 26 (end of the day, Central). */
export const XMAS_END_UTC = Date.UTC(2026, 11, 27, 6, 0, 0);

/** Fired on window when the theme is switched after the page loaded (SiteSettingsSync). */
export const XMAS_EVENT = "lag:xmas";

export function xmasOn(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("xmas");
}

export function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Attrs = Record<string, string | number>;
function el(tag: string, attrs: Attrs, parent?: Element) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  if (parent) parent.appendChild(e);
  return e;
}
function svgIn(host: Element, w: number, h: number, cls: string, preserve?: string) {
  const s = el("svg", { viewBox: `0 0 ${w} ${h}`, class: cls, "aria-hidden": "true", focusable: "false" }, host);
  if (preserve) s.setAttribute("preserveAspectRatio", preserve);
  return s;
}
function glowFilter(svg: Element, id: string, blur: number) {
  const defs = el("defs", {}, svg);
  const f = el("filter", { id, x: "-150%", y: "-150%", width: "400%", height: "400%" }, defs);
  el("feGaussianBlur", { stdDeviation: blur }, f);
}

function bulb(parent: Element, x: number, y: number, tilt: number, color: string, size: number, i: number, glowId: string) {
  const g = el("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${size})`, class: "xm-bulb", style: `--d:${((i * 0.53) % 2.7).toFixed(2)}s` }, parent);
  el("circle", { cx: 0, cy: 19, r: 17, fill: BULB[color], class: "glow", filter: `url(#${glowId})` }, g);
  el("rect", { x: -4, y: -1, width: 8, height: 8, rx: 1.5, fill: "#1f2a1e" }, g);
  el("path", { d: "M-5.5 7 C -10.5 14 -8.5 27 0 32 C 8.5 27 10.5 14 5.5 7 Z", fill: BULB[color], class: "glass" }, g);
  el("path", { d: "M-3 11 C -5 15 -4.6 21 -2.4 24", stroke: "rgba(255,255,255,.75)", "stroke-width": 1.8, fill: "none", "stroke-linecap": "round" }, g);
}

export type StrandOpts = { swags?: number; sag?: number; spacing?: number; size?: number; colors?: string[]; wire?: string; top?: number; offset?: number };
/** A string of lights hanging in swags across the host's width. */
export function strand(host: HTMLElement, opts: StrandOpts = {}) {
  const o = { swags: 6, sag: 22, spacing: 52, size: 1, colors: ["red", "white", "gold", "green"], wire: "#16241a", top: 4, offset: 0, ...opts };
  const w = Math.max(200, host.clientWidth);
  // fewer swags on a narrow screen so each swag keeps its shape
  const swags = Math.max(2, Math.min(o.swags, Math.round(w / 180)));
  const h = Math.round(o.top + o.sag + 40 * o.size + 6);
  const svg = svgIn(host, w, h, "xm-strand-svg");
  svg.setAttribute("width", String(w));
  svg.setAttribute("height", String(h));
  const gid = "g" + Math.random().toString(36).slice(2, 8);
  glowFilter(svg, gid, 7 * o.size);
  const seg = w / swags;
  let d = `M0 ${o.top}`;
  for (let i = 0; i < swags; i++) {
    const x1 = (i + 1) * seg;
    d += ` Q ${x1 - seg / 2} ${o.top + o.sag * 2} ${x1} ${o.top}`;
  }
  const path = el("path", { d, fill: "none", stroke: o.wire, "stroke-width": 2.2 * o.size, "stroke-linecap": "round" }, svg) as SVGPathElement;
  const L = path.getTotalLength();
  const n = Math.max(2, Math.floor(L / (o.spacing * o.size)));
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * L;
    const p = path.getPointAtLength(t);
    const q = path.getPointAtLength(Math.min(L, t + 1));
    const ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    bulb(svg, p.x, p.y, ang * 0.45, o.colors[(i + o.offset) % o.colors.length], o.size, i, gid);
  }
}

export type DriftOpts = { height?: number; front?: string; back?: string; seed?: number; lumps?: number; rise?: number; backRise?: number };
/** The path data for a snowbank (flat bottom, lumpy top), 1440 wide. */
export function driftPaths(opts: DriftOpts = {}) {
  const o = { height: 90, front: "#f6f9fc", back: "#d9e4ee", seed: 4, lumps: 9, rise: 0.55, backRise: 0.85, ...opts };
  const W = 1440, H = o.height;
  const lumpy = (rise: number, seed2: number) => {
    const rr = rng(seed2);
    const pts: [number, number][] = [];
    for (let i = 0; i <= o.lumps; i++) {
      const x = (i / o.lumps) * W + (i && i < o.lumps ? (rr() - 0.5) * (W / o.lumps) * 0.4 : 0);
      const y = H - H * rise * (0.55 + rr() * 0.45);
      pts.push([x, y]);
    }
    let d = `M0 ${H} L0 ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const mx = (x0 + x1) / 2;
      d += ` C ${mx.toFixed(1)} ${(y0 - H * 0.08).toFixed(1)} ${mx.toFixed(1)} ${(y1 - H * 0.08).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }
    return d + ` L${W} ${H} Z`;
  };
  return { W, H, back: o.back ? lumpy(o.backRise, o.seed + 11) : "", front: lumpy(o.rise, o.seed), o };
}
export function drift(host: HTMLElement, opts: DriftOpts = {}) {
  const p = driftPaths(opts);
  const svg = svgIn(host, p.W, p.H, "xm-drift-svg", "none");
  if (p.back) el("path", { d: p.back, fill: p.o.back }, svg);
  el("path", { d: p.front, fill: p.o.front }, svg);
}

/** Snow resting on top of a car card (above the photo, never over it). */
export function cap(host: HTMLElement, opts: { seed?: number; back?: string } = {}) {
  drift(host, { height: 26, front: "#ffffff", back: opts.back ?? "#c7d5e2", seed: opts.seed ?? 9, lumps: 6, rise: 0.8, backRise: 0.98 });
}

export type PinesOpts = { color?: string; snowColor?: string; count?: number; seed?: number; minH?: number; maxH?: number };
/** A far row of snowy pines. */
export function pines(host: HTMLElement, opts: PinesOpts = {}) {
  const o = { color: "#0f1d2e", snowColor: "#c9d6e3", count: 22, seed: 5, minH: 0.35, maxH: 1, ...opts };
  const W = 1440, H = 260, r = rng(o.seed);
  const svg = svgIn(host, W, H, "xm-pines-svg", "none");
  for (let i = 0; i < o.count; i++) {
    const x = (i / (o.count - 1)) * W + (r() - 0.5) * 40;
    const h = H * (o.minH + r() * (o.maxH - o.minH));
    const w = h * (0.36 + r() * 0.12);
    const y0 = H - h;
    el("path", { d: `M${x} ${y0} L${x - w / 2} ${H} L${x + w / 2} ${H} Z`, fill: o.color }, svg);
    for (let k = 1; k <= 3; k++) {
      const yy = y0 + (h * k) / 3.6, ww = ((w / 2) * (yy - y0)) / h;
      el("path", { d: `M${x - ww} ${yy} Q ${x} ${yy - 7} ${x + ww} ${yy} Q ${x} ${yy + 4} ${x - ww} ${yy} Z`, fill: o.snowColor }, svg);
    }
    el("path", { d: `M${x} ${y0} L${x - w * 0.12} ${y0 + h * 0.12} L${x + w * 0.12} ${y0 + h * 0.12} Z`, fill: o.snowColor }, svg);
  }
}

/** Snow hanging off a roof line, with icicles (under the header). */
export function eaves(host: HTMLElement, opts: { height?: number; color?: string; shade?: string; seed?: number; icicles?: number } = {}) {
  const o = { height: 46, color: "#f6f9fc", shade: "#cfdbe6", seed: 12, icicles: 34, ...opts };
  const W = 1440, H = o.height, r = rng(o.seed);
  const svg = svgIn(host, W, H, "xm-eaves-svg", "none");
  const base = H * 0.36;
  let d = `M0 0 L${W} 0 L${W} ${base}`;
  const n = 26;
  for (let i = n; i > 0; i--) {
    const x0 = (i / n) * W, x1 = ((i - 1) / n) * W;
    d += ` Q ${((x0 + x1) / 2).toFixed(1)} ${(base + 6 + r() * 12).toFixed(1)} ${x1.toFixed(1)} ${base.toFixed(1)}`;
  }
  el("path", { d: d + " Z", fill: o.color }, svg);
  for (let i = 0; i < o.icicles; i++) {
    const x = (i + 0.3 + r() * 0.4) * (W / o.icicles);
    const len = 8 + r() * (H - base - 6);
    el("path", { d: `M${x - 4} ${base + 2} L${x + 4} ${base + 2} L${x} ${base + len} Z`, fill: o.shade }, svg);
  }
}

/** A six-armed snowflake crystal (owner: "actual snowflakes mixed in"). */
function crystal(ctx: CanvasRenderingContext2D, x: number, y: number, R: number, rot: number, alpha: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
  ctx.lineWidth = Math.max(1, R / 7);
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    ctx.rotate(Math.PI / 3);
    ctx.moveTo(0, 0); ctx.lineTo(0, -R);
    ctx.moveTo(0, -R * 0.55); ctx.lineTo(-R * 0.26, -R * 0.78); ctx.moveTo(0, -R * 0.55); ctx.lineTo(R * 0.26, -R * 0.78);
    ctx.moveTo(0, -R * 0.3); ctx.lineTo(-R * 0.18, -R * 0.44); ctx.moveTo(0, -R * 0.3); ctx.lineTo(R * 0.18, -R * 0.44);
  }
  ctx.stroke();
  ctx.restore();
}

export type SnowOpts = { density?: number; maxR?: number; speed?: number; wind?: number; seed?: number; bokeh?: number; shadow?: boolean };
type Flake = { x: number; y: number; z: number; rad: number; vy: number; ph: number; big: boolean; cry: boolean; rot: number; vr: number };

/**
 * Falling snow on a canvas that fills its sizing box (the canvas's parent, or
 * the viewport when `fixed`). Returns a stop function.
 */
export function snow(canvas: HTMLCanvasElement, opts: SnowOpts & { fixed?: boolean } = {}) {
  const o = { density: 0.1, maxR: 3.2, speed: 1, wind: 0.35, seed: 7, bokeh: 0, shadow: false, fixed: false, ...opts };
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const r = rng(o.seed);
  let W = 0, H = 0, flakes: Flake[] = [], raf = 0, stopped = false;
  const size = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (o.fixed) {
      W = document.documentElement.clientWidth;
      H = window.innerHeight;
    } else {
      const b = (canvas.parentElement as HTMLElement).getBoundingClientRect();
      W = b.width;
      H = b.height;
    }
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(((W * H) / 10000) * o.density);
    flakes = [];
    for (let i = 0; i < n; i++) {
      const z = r();
      flakes.push({ x: r() * W, y: r() * H, z, rad: 1.3 + z * o.maxR, vy: (0.35 + z * 0.9) * o.speed, ph: r() * 6.28, big: false, cry: r() < 0.18, rot: r() * 6.28, vr: (r() - 0.5) * 0.02 });
    }
    for (let i = 0; i < o.bokeh; i++) {
      flakes.push({ x: r() * W, y: r() * H, z: 1, rad: 6 + r() * 7, vy: 1.4 * o.speed, ph: r() * 6.28, big: true, cry: false, rot: 0, vr: 0 });
    }
    draw();
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    if (o.shadow) {
      ctx.shadowColor = "rgba(60,90,125,.55)";
      ctx.shadowBlur = 2.5;
    }
    for (const f of flakes) {
      if (f.cry) {
        ctx.filter = "none";
        crystal(ctx, f.x, f.y, 6 + f.z * 9, f.rot, 0.8 + f.z * 0.2);
        continue;
      }
      ctx.filter = f.big ? "blur(3px)" : "none";
      ctx.beginPath();
      ctx.fillStyle = f.big ? "rgba(255,255,255,.18)" : `rgba(255,255,255,${0.6 + f.z * 0.4})`;
      ctx.arc(f.x, f.y, f.rad, 0, 6.283);
      ctx.fill();
    }
  };
  const step = (t: number) => {
    if (stopped) return;
    for (const f of flakes) {
      f.y += f.vy;
      f.x += Math.sin(t / 1400 + f.ph) * 0.35 * (0.4 + f.z) + o.wind * f.z;
      if (f.cry) f.rot += f.vr;
      if (f.y > H + 10) { f.y = -10; f.x = r() * W; }
      if (f.x > W + 10) f.x = -10;
      if (f.x < -10) f.x = W + 10;
    }
    draw();
    raf = requestAnimationFrame(step);
  };
  size();
  const ro = o.fixed ? null : new ResizeObserver(() => size());
  if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
  if (o.fixed) window.addEventListener("resize", size);
  if (!reducedMotion()) raf = requestAnimationFrame(step);
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    ro?.disconnect();
    if (o.fixed) window.removeEventListener("resize", size);
  };
}
