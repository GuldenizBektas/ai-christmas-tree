import { TILT, type Layout } from "./layout";
import { mulberry32 } from "./random";

export const DPR = 2;
const RINGS = 11;

type RGB = [number, number, number];
const STOPS: [number, RGB][] = [
  [0, [6, 13, 13]],
  [0.2, [10, 28, 23]],
  [0.42, [24, 60, 40]],
  [0.65, [44, 92, 52]],
  [0.85, [84, 134, 68]],
  [1, [142, 180, 98]],
];
const SHADES = 28;
const RAMP = Array.from({ length: SHADES }, (_, i) => {
  const v = i / (SHADES - 1);
  let k = 0;
  while (k < STOPS.length - 2 && v > STOPS[k + 1][0]) k++;
  const [a, ca] = STOPS[k];
  const [b, cb] = STOPS[k + 1];
  const t = (v - a) / (b - a);
  return `rgb(${ca.map((c, j) => Math.round(c + (cb[j] - c) * t)).join(",")})`;
});
const shade = (v: number) => RAMP[Math.max(0, Math.min(SHADES - 1, Math.round(v * (SHADES - 1))))];
const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(w * DPR);
  c.height = Math.round(h * DPR);
  const ctx = c.getContext("2d")!;
  ctx.scale(DPR, DPR);
  return { c, ctx };
}

export function drawTrunk(ctx: CanvasRenderingContext2D, L: Layout) {
  const rnd = mulberry32(5);
  const r1 = L.tiers[0].r;
  const top = L.tiers[0].y1 - 20;
  const hw = r1 * 0.085;
  const g = ctx.createLinearGradient(L.cx - hw, 0, L.cx + hw, 0);
  g.addColorStop(0, "#5a3b26");
  g.addColorStop(0.28, "#8a5f3d");
  g.addColorStop(0.6, "#3d2618");
  g.addColorStop(1, "#130b0a");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(L.cx - hw, top);
  ctx.quadraticCurveTo(L.cx - hw, L.ground - 14, L.cx - hw * 1.55, L.ground);
  ctx.quadraticCurveTo(L.cx, L.ground + hw * 0.7, L.cx + hw * 1.55, L.ground);
  ctx.quadraticCurveTo(L.cx + hw, L.ground - 14, L.cx + hw, top);
  ctx.fill();
  // Kabuk çizgileri
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 34; i++) {
    const x = L.cx + (rnd() * 2 - 1) * hw * 0.92;
    const y = top + rnd() * (L.ground - top - 12);
    ctx.strokeStyle = rnd() > 0.5 ? "rgba(12,6,6,.5)" : "rgba(190,140,95,.16)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + rnd() * 3 - 1.5, y + 8, x + rnd() * 2 - 1, y + 10 + rnd() * 16);
    ctx.stroke();
  }
  // Eteğin gövdeye düşen gölgesi
  const s = ctx.createLinearGradient(0, L.tiers[0].y1 + r1 * TILT - 16, 0, L.ground);
  s.addColorStop(0, "rgba(5,4,8,.92)");
  s.addColorStop(0.7, "rgba(5,4,8,.12)");
  s.addColorStop(1, "rgba(5,4,8,.35)");
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = s;
  ctx.fillRect(L.cx - hw * 2, top, hw * 4, L.ground - top + 20);
  ctx.restore();
}

/** Bir eksen (dal ya da yan sürgün) boyunca iki yana kısa iğneler. */
function needles(
  ctx: CanvasRenderingContext2D, rnd: () => number,
  x0: number, y0: number, x1: number, y1: number, len: number, light: number, step: number,
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  const n = Math.max(2, Math.round(d / step));
  // side -1 ve 1: ışığa (sol üst) bakan yan daha açık
  for (const side of [-1, 1]) {
    const nx = -uy * side;
    const ny = ux * side;
    const facing = -(nx * 0.55 + ny * 0.83);
    ctx.strokeStyle = shade(light * (1 + facing * 0.32) + (rnd() - 0.5) * 0.07);
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = (i + rnd() * 0.7) / n;
      const px = x0 + dx * t;
      const py = y0 + dy * t;
      const l = len * (0.7 + rnd() * 0.55) * (1 - t * 0.25);
      const spread = 0.62 + rnd() * 0.35;
      ctx.moveTo(px, py);
      ctx.lineTo(px + (ux * 0.72 + nx * spread) * l, py + (uy * 0.72 + ny * spread) * l + l * 0.12);
    }
    ctx.stroke();
  }
}

/** Ağacın sabit 2B hali: WebGL2 olmayan tarayıcılar için. */
export function drawTree(L: Layout) {
  const { c, ctx } = makeCanvas(L.w, L.h);
  const rnd = mulberry32(2027);
  const k = Math.max(0.78, Math.min(1.15, L.tiers[0].r / 230));
  ctx.lineCap = "round";
  drawTrunk(ctx, L);

  L.tiers.forEach((T, ti) => {
    for (let ring = 0; ring < RINGS; ring++) {
      const t = 1 - ring / RINGS;
      const R = T.r * (0.07 + 0.93 * Math.pow(t, 0.94));
      const yc = T.y0 + (T.y1 - T.y0) * t;
      const count = Math.round(Math.max(9, Math.min(58, (Math.PI * 2 * R) / (23 * k))));
      const phase = rnd() * Math.PI * 2;
      const angles = Array.from({ length: count }, (_, i) => phase + ((i + (rnd() - 0.5) * 0.7) / count) * Math.PI * 2);
      angles.sort((a, b) => Math.sin(a) - Math.sin(b)); // arkadan öne
      const under = ti === 5 ? 0.35 + 0.65 * smooth(0, 0.4, t) : 0.16 + 0.84 * smooth(0.36, 0.86, t);

      for (const a of angles) {
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        if (sa < -0.3 && t < 0.45 && ti < 5) continue; // üst katın tamamen örttüğü arka dallar
        const reach = R * (0.84 + rnd() * 0.25);
        const tone = 0.68 + rnd() * 0.56; // dallar birbirinden ayrılsın
        const front = 0.5 + 0.5 * sa;
        const side = 1 - 0.66 * smooth(-0.35, 0.95, ca) + 0.12 * Math.max(0, -ca);
        const droop = R * (0.24 + rnd() * 0.06);
        const yj = (rnd() - 0.5) * 9 * k;
        const at = (u: number) => {
          const rad = reach * (0.26 + 0.74 * u);
          return {
            x: L.cx + ca * rad,
            y: yc + yj + sa * rad * TILT - droop * Math.pow(1 - u, 1.25) - 3.5 * k * u * u * u,
          };
        };
        const lum = (u: number) => (0.07 + 1.02 * Math.pow(u, 1.9) * (0.2 + 0.8 * Math.pow(front, 0.9))) * under * side * tone;

        // Dalın odunu
        const p0 = at(0);
        const pm = at(0.5);
        const p1 = at(1);
        ctx.lineWidth = 1.5 * k;
        ctx.strokeStyle = front > 0.5 ? "#21160f" : "#0c0a0b";
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(pm.x, pm.y, p1.x, p1.y);
        ctx.stroke();

        ctx.lineWidth = 0.9 * k;
        const nl = 7.8 * k;
        const SEG = 4;
        for (let s = 0; s < SEG; s++) {
          const u0 = s / SEG;
          const u1 = (s + 1) / SEG;
          const q0 = at(u0);
          const q1 = at(u1);
          // Yan sürgünler: dalı yelpaze gibi açar
          if (s > 0) {
            const base = Math.atan2(q1.y - q0.y, q1.x - q0.x);
            const tl = Math.min(26 * k, R * 0.2) * (1.15 - u0 * 0.6);
            for (const sd of [-1, 1]) {
              const ang = base + sd * (0.55 + rnd() * 0.4);
              const l = tl * (0.75 + rnd() * 0.5);
              needles(ctx, rnd, q0.x, q0.y, q0.x + Math.cos(ang) * l, q0.y + Math.sin(ang) * l * 0.85 + 1.5, nl * 0.85, lum(u0 + 0.2), 3.3 * k);
            }
          }
          needles(ctx, rnd, q0.x, q0.y, q1.x, q1.y, nl, lum(u1), 3 * k);
        }
      }
    }

    // Üst katın bu katın omuzlarına düşürdüğü gölge
    const up = L.tiers[ti + 1];
    if (up) {
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.translate(L.cx + up.r * 0.08, up.y1 + up.r * TILT * 0.55);
      ctx.scale(1, 0.34);
      const g = ctx.createRadialGradient(0, 0, up.r * 0.55, 0, 0, up.r * 1.22);
      g.addColorStop(0, "rgba(4,7,10,.82)");
      g.addColorStop(0.6, "rgba(4,7,10,.5)");
      g.addColorStop(1, "rgba(4,7,10,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-up.r * 1.3, -up.r * 1.3, up.r * 2.6, up.r * 2.6);
      ctx.restore();
    }
  });

  // Tepe sürgünü
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.2;
    needles(ctx, rnd, L.cx, L.apex + 20, L.cx + Math.cos(a) * 15, L.apex + 20 + Math.sin(a) * 26, 6 * k, 0.5 - i * 0.04, 3);
  }

  // Bütün hacim için son ışık: sol üst sıcak, sağ taraf gölge
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  const r1 = L.tiers[0].r;
  const g = ctx.createLinearGradient(L.cx - r1, L.apex, L.cx + r1, L.apex + r1 * 0.7);
  g.addColorStop(0, "rgba(255,205,120,.10)");
  g.addColorStop(0.42, "rgba(255,205,120,0)");
  g.addColorStop(0.6, "rgba(8,6,16,.08)");
  g.addColorStop(1, "rgba(8,6,16,.52)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, L.w, L.h);
  ctx.restore();
  return c;
}

/** Zemindeki yumuşak gölge ve sıcak ışık yansıması. */
export function drawGround(L: Layout) {
  const { c, ctx } = makeCanvas(L.w, L.h);
  const r1 = L.tiers[0].r;
  const blob = (x: number, y: number, rx: number, ry: number, stops: [number, string][]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    ctx.fillStyle = g;
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  };
  const rx = Math.min(r1 * 1.25, L.cx, L.w - L.cx);
  blob(L.cx, L.ground + 2, rx, 32, [[0, "rgba(255,184,77,.42)"], [0.45, "rgba(255,160,70,.18)"], [1, "rgba(255,160,70,0)"]]);
  blob(L.cx + r1 * 0.1, L.ground + 5, r1 * 0.78, 17, [[0, "rgba(8,5,10,.85)"], [0.5, "rgba(8,5,10,.45)"], [1, "rgba(8,5,10,0)"]]);
  return c;
}
