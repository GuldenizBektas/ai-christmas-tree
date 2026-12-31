import { LINES, lightColor } from "../data/ornaments";
import { DPR } from "./drawTree";
import { TILT, type Layout } from "./layout";
import { along, type LightWord } from "./letters";
import { mulberry32 } from "./random";

/** Gövde çevresinde açısıyla duran ampul; a = 0 tam ön. */
export interface Bulb {
  a: number; r: number; y: number;
  size: number;
  power: number;
  speed: number;
  phase: number;
  /** Saniye cinsinden yıldız parlaması aralığı, 0 ise hiç parlamaz. */
  sparkle: number;
  hue: 0 | 1;
}

const TAU = Math.PI * 2;

/** Ağacı çepeçevre saran kablo. */
function cable(L: Layout, ti: number, which: 0 | 1) {
  const T = L.tiers[ti];
  const r = T.r * (which ? 0.7 : 0.93);
  const y = T.y1 - L.pitch * (which ? 0.38 : 0.1);
  const slope = (which ? -1 : 1) * L.pitch * 0.1;
  return { r, y: (a: number) => y + Math.sin(a) * slope + Math.sin(a * 8 + ti * 2 + which) * 2.2 };
}
const project = (L: Layout, b: { a: number; r: number; y: number }, rot: number) => {
  const c = Math.cos(b.a + rot);
  return { x: L.cx + Math.sin(b.a + rot) * b.r, y: b.y + c * b.r * TILT * 1.05, c };
};
const facing = (c: number) => Math.max(0, Math.min(1, (c + 0.06) / 0.4));

export function buildBulbs(L: Layout): Bulb[] {
  const rnd = mulberry32(42);
  const out: Bulb[] = [];
  const add = (a: number, r: number, y: number, size: number, power: number, sparkP: number) =>
    out.push({
      a, r, y, size, power,
      speed: 0.5 + rnd() * 2.4,
      phase: rnd() * TAU,
      sparkle: rnd() < sparkP ? 4 + rnd() * 8 : 0,
      hue: rnd() < 0.3 ? 1 : 0,
    });
  L.tiers.forEach((T, ti) => {
    for (const which of [0, 1] as const) {
      const cb = cable(L, ti, which);
      const n = Math.round((cb.r * TAU) / (which ? 9 : 8));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + (rnd() - 0.5) * 0.02;
        add(a, cb.r, cb.y(a) + 1.5 + (rnd() - 0.5) * 3.5, (which ? 11 : 13) * (0.8 + rnd() * 0.45), 0.75 + rnd() * 0.25, 0.1);
      }
    }
    // Dalların arasındaki küçük ışıklar
    const inner = Math.round(T.r * 0.55);
    for (let i = 0; i < inner; i++) {
      const t = 0.42 + rnd() * 0.55;
      const r = T.r * t * 0.97;
      add(rnd() * TAU, r, T.y0 + (T.y1 - T.y0) * t - rnd() * r * 0.1, 6 + rnd() * 3, 0.5 + rnd() * 0.45, 0.03);
    }
  });
  return out;
}

function drawCables(ctx: CanvasRenderingContext2D, L: Layout, rot: number) {
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = "rgba(9,14,12,.85)";
  ctx.beginPath();
  L.tiers.forEach((_, ti) => {
    for (const which of [0, 1] as const) {
      const cb = cable(L, ti, which);
      for (let i = 0; i <= 60; i++) {
        const a = -Math.PI / 2 - rot + (Math.PI * i) / 60;
        const p = project(L, { a, r: cb.r, y: cb.y(a) }, rot);
        if (i) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      }
    }
  });
  ctx.stroke();
}

const warmBlob = () => radial(32, [[0, "rgba(255,176,82,.5)"], [0.35, "rgba(255,150,60,.2)"], [1, "rgba(255,140,50,0)"]]);
let blob: HTMLCanvasElement | null = null;

export interface Spill { x: number; y: number; color: string }

/** Kabloların ve açılan süslerin dallara vurduğu ışığın küçük haritası. */
export function drawSpill(cv: HTMLCanvasElement, L: Layout, bulbs: Bulb[], spots: Spill[], rot: number, progress: number, scale: number) {
  const w = Math.round(L.w * scale);
  const h = Math.round(L.h * scale);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const ctx = cv.getContext("2d")!;
  blob ??= warmBlob();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  for (const b of bulbs) {
    const p = project(L, b, rot);
    const f = facing(p.c);
    if (!f) continue;
    const r = b.size * 2.3;
    ctx.globalAlpha = 0.2 * b.power * f;
    ctx.drawImage(blob, p.x - r, p.y - r, r * 2, r * 2);
  }
  const r = L.size * 1.8;
  ctx.globalAlpha = 1 - 0.5 * progress; // ışıklar çoğaldıkça üst üste binip beyaza dönmesin
  for (const s of spots) {
    const g = ctx.createRadialGradient(s.x, s.y, L.size * 0.25, s.x, s.y, r);
    g.addColorStop(0, `${s.color}E6`);
    g.addColorStop(0.4, `${s.color}80`);
    g.addColorStop(1, `${s.color}00`);
    ctx.fillStyle = g;
    ctx.fillRect(s.x - r, s.y - r, r * 2, r * 2);
  }
}

function radial(size: number, stops: [number, string][]) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export function makeSprites() {
  const warm = radial(64, [[0, "rgba(255,250,232,1)"], [0.13, "rgba(255,232,180,1)"], [0.24, "rgba(255,184,77,.62)"], [0.55, "rgba(255,150,50,.16)"], [1, "rgba(255,140,40,0)"]]);
  const pale = radial(64, [[0, "rgba(255,255,250,1)"], [0.14, "rgba(255,244,216,1)"], [0.25, "rgba(255,214,140,.6)"], [0.55, "rgba(255,190,110,.15)"], [1, "rgba(255,180,90,0)"]]);
  const star = document.createElement("canvas");
  star.width = star.height = 96;
  const ctx = star.getContext("2d")!;
  ctx.translate(48, 48);
  for (const [rot, len] of [[0, 46], [Math.PI / 2, 46], [Math.PI / 4, 20], [-Math.PI / 4, 20]] as const) {
    ctx.save();
    ctx.rotate(rot);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0, "rgba(255,220,150,0)");
    g.addColorStop(0.5, "rgba(255,252,240,1)");
    g.addColorStop(1, "rgba(255,220,150,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.quadraticCurveTo(0, -2.6, len, 0);
    ctx.quadraticCurveTo(0, 2.6, -len, 0);
    ctx.fill();
    ctx.restore();
  }
  // Hat harflerinin renkli ampulleri
  const letters = LINES.map((l) => {
    const c = lightColor(l.color);
    return radial(64, [[0, "#FFFFFF"], [0.1, "#FFFFFF"], [0.22, c], [0.34, `${c}99`], [0.62, `${c}2E`], [1, `${c}00`]]);
  });
  return { warm, pale, star, letters };
}
export type Sprites = ReturnType<typeof makeSprites>;

export interface FrameState {
  /** 0-1: açılan süs oranı. */
  progress: number;
  /** Bitiş dalgasının ilerleyişi, dalga yoksa -1. */
  wave: number;
  still: boolean;
  rot: number;
  /** Her katta yanan süslerin oranı: harfler bununla parlar. */
  tiers: number[];
}

export function drawLights(ctx: CanvasRenderingContext2D, L: Layout, bulbs: Bulb[], words: LightWord[], sp: Sprites, time: number, st: FrameState) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, L.w, L.h);
  drawCables(ctx, L, st.rot);
  ctx.globalCompositeOperation = "lighter";
  const level = 0.86 + 0.14 * st.progress;
  const waveY = st.wave < 0 ? 0 : L.ground + 80 - st.wave * (L.ground + 200);
  for (const b of bulbs) {
    const p = project(L, b, st.rot);
    const f = facing(p.c);
    if (!f) continue;
    let v = b.power * level * f;
    if (!st.still) v *= 0.52 + 0.48 * Math.sin(time * b.speed + b.phase);
    else v *= 0.82;
    v = Math.max(0.1 * f, v);
    let boost = 0;
    if (st.wave >= 0) {
      const d = (p.y - waveY) / 70;
      boost = Math.exp(-d * d);
      v = Math.min(1, v + boost * f);
    }
    const r = b.size * (1 + boost * 0.9);
    ctx.globalAlpha = Math.min(1, v);
    ctx.drawImage(b.hue ? sp.pale : sp.warm, p.x - r, p.y - r, r * 2, r * 2);
    if (b.sparkle) {
      const q = st.still ? 0.42 : ((time + b.phase * 3) % b.sparkle) / 0.7;
      if (q < 1) {
        const s = Math.sin(q * Math.PI);
        const sr = b.size * 1.9 * s;
        if (st.still && b.sparkle > 7) continue;
        ctx.globalAlpha = s * 0.95 * f;
        ctx.drawImage(sp.star, p.x - sr, p.y - sr, sr * 2, sr * 2);
      }
    }
  }
  words.forEach((w, ti) => {
    // Harflerin ucundan ağacın kablosuna uzanan ışık
    const cb = cable(L, ti, 0);
    const a = -1.3 - st.rot;
    const end = project(L, { a, r: cb.r, y: cb.y(a) }, st.rot);
    const dx = end.x - w.exit.x;
    const link = along(
      Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return { x: w.exit.x + dx * t, y: w.exit.y + (end.y - w.exit.y) * t * t + Math.sin(t * Math.PI) * 5 };
      }),
      7,
    );
    const sprite = sp.letters[ti];
    const wv = st.wave < 0 ? 0 : Math.exp(-(((w.exit.y - waveY) / 70) ** 2));
    const on = Math.min(1, 0.72 + 0.28 * st.tiers[ti] + wv);
    ctx.strokeStyle = lightColor(LINES[ti].color);
    ctx.lineWidth = 1.3;
    ctx.lineJoin = "round";
    ctx.globalAlpha = 0.5 * on;
    ctx.beginPath();
    for (const st2 of w.strokes) st2.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
    const dot = (p: { x: number; y: number }, i: number, r: number, k: number) => {
      const tw = st.still ? 0.95 : 0.84 + 0.16 * Math.sin(time * (1.1 + (i % 5) * 0.35) + i * 1.7);
      ctx.globalAlpha = Math.min(1, k * on * tw);
      const q = r * (1 + wv * 0.5);
      ctx.drawImage(sprite, p.x - q, p.y - q, q * 2, q * 2);
    };
    const r = L.letter * 0.33;
    w.bulbs.forEach((p, i) => dot(p, i, r, 1));
    link.forEach((p, i) => dot(p, i, r * 0.72, 0.8));
  });
  if (st.wave >= 0) {
    ctx.globalAlpha = 0.5 * Math.sin(Math.min(1, st.wave) * Math.PI);
    const g = ctx.createRadialGradient(L.cx, waveY, 0, L.cx, waveY, L.tiers[0].r);
    g.addColorStop(0, "rgba(255,200,110,.55)");
    g.addColorStop(1, "rgba(255,170,70,0)");
    ctx.fillStyle = g;
    ctx.setTransform(DPR, 0, 0, DPR * 0.3, 0, waveY * 0.7 * DPR);
    ctx.fillRect(0, waveY - L.h, L.w, L.h * 2);
  }
}
