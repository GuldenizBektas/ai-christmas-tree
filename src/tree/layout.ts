import { ORNAMENTS, type Tier } from "../data/ornaments";

export interface TierGeo {
  tier: Tier;
  /** Koninin tepesi ve eteğinin merkezi. */
  y0: number;
  y1: number;
  r: number;
}
export interface Point { x: number; y: number }
/** Süsün gövde çevresindeki yeri: a = 0 tam ön. */
export interface Spot extends Point { a: number; r: number }
/** Ağaç döndükçe süsün kayması. */
export const orbit = (s: Spot, rot: number) => ({
  dx: s.r * (Math.sin(s.a + rot) - Math.sin(s.a)),
  dy: s.r * TILT * (Math.cos(s.a + rot) - Math.cos(s.a)),
  depth: Math.cos(s.a + rot),
});
export interface SignGeo extends Point { w: number; h: number }
export interface Layout {
  compact: boolean;
  w: number;
  h: number;
  cx: number;
  pitch: number;
  apex: number;
  ground: number;
  tiers: TierGeo[];
  star: { x: number; y: number; size: number };
  size: number;
  ornaments: Map<number, Spot>;
  /** Işıkla yazılan hat harflerinin boyu. */
  letter: number;
  signs: SignGeo[];
  gifts: (Point & { size: number })[];
  /** Ağacı çeviren iki düğme. */
  turns: [Point, Point];
}

/** Elips basıklığı: hafif yukarıdan bakış. */
export const TILT = 0.2;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Bütün konumlar sahne ölçüsünden, kat ve sıraya göre hesaplanır. */
export function computeLayout(w: number, h: number): Layout {
  const compact = w < 480;
  const signW = compact ? 68 : 114;
  const margin = compact ? 51 : 74;
  const signH = compact ? 56 : 58;
  const r1 = Math.min((w - margin - 8) / 2.12, h * 0.31);
  const cx = Math.max(w / 2, margin + r1 * 1.06);
  const r6 = Math.max(90, r1 * 0.4);

  const starSize = clamp(w * 0.15, 58, 92);
  const apex = starSize * 0.98;
  const ground = h - 34;
  const y1 = ground - (compact ? 92 : 106) - r1 * TILT;
  const pitch = (y1 - apex) / 6.3;

  const tiers: TierGeo[] = [];
  for (let i = 1; i <= 6; i++) {
    const y = y1 - (i - 1) * pitch;
    tiers.push({ tier: i as Tier, y1: y, y0: i === 6 ? apex - 4 : y - pitch * 1.75, r: r1 + ((r6 - r1) * (i - 1)) / 5 });
  }

  const size = clamp(pitch * 0.43, 44, 48);
  const ornaments = new Map<number, Spot>();
  for (const t of tiers) {
    const items = ORNAMENTS.filter((o) => o.tier === t.tier);
    const rows = [items.filter((o) => o.type === "konu"), items.filter((o) => o.type !== "konu")];
    rows.forEach((row, ri) => {
      const upper = ri === 0;
      const rr = t.r * (upper ? 0.8 : 0.88);
      const gap = Math.max(size + 1, t.r * (upper ? 0.46 : 0.45));
      const base = t.y1 - pitch * 0.07 - (upper ? pitch * 0.5 : 0);
      row.forEach((o, i) => {
        const dx = (i - (row.length - 1) / 2) * gap;
        const sag = TILT * Math.sqrt(Math.max(0, rr * rr - dx * dx));
        ornaments.set(o.id, { x: cx + dx, y: base + sag, a: Math.asin(dx / rr), r: rr });
      });
    });
  }

  // Harfler katların arasındaki girintiye, ağacın soluna asılır.
  const letter = compact ? 21 : 27;
  const signs = tiers.map((t) => {
    const upper = ORNAMENTS.filter((o) => o.tier === t.tier && o.type === "konu").map((o) => ornaments.get(o.id)!.x);
    const right = Math.min(cx - t.r * (compact ? 0.84 : 0.93), Math.min(...upper) - size / 2 - 5);
    return { x: Math.max(2, right - signW), y: t.y1 - pitch * 0.5 - signH / 2, w: signW, h: signH };
  });

  const g = compact ? [70, 60, 54] : [104, 84, 72].map((n) => Math.round(n * Math.min(1, r1 / 262)));
  const gifts = [
    { x: cx - r1 * 0.55, y: ground + 8, size: g[0] },
    { x: cx + r1 * (compact ? 0.36 : 0.38), y: ground + 12, size: g[1] },
    { x: cx + r1 * (compact ? 0.36 : 0.38) + g[1] / 2 + g[2] / 2 + (compact ? 4 : 8), y: ground + 4, size: g[2] },
  ];
  const turns: [Point, Point] = compact
    ? [{ x: cx - 92, y: 44 }, { x: cx + 92, y: 44 }]
    : [{ x: cx - r1 * 1.0, y: ground - 14 }, { x: Math.min(w - 22, Math.max(cx + r1 * 1.06, gifts[2].x + g[2] / 2 + 24)), y: ground - 14 }];
  return { turns, letter, compact, w, h, cx, pitch, apex, ground, tiers, star: { x: cx, y: apex - starSize * 0.42, size: starSize }, size, ornaments, signs, gifts };
}
