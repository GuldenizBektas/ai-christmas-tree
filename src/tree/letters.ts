import { LINES } from "../data/ornaments";
import type { Layout, Point } from "./layout";

type Stroke = [number, number][];
const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number): Stroke =>
  Array.from({ length: 17 }, (_, i) => {
    const a = ((from + ((to - from) * i) / 16) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
const bowl: Stroke = [[0, 1], [0, 0], ...arc(0.28, 0.27, 0.28, 0.27, -90, 90), [0, 0.54]];
/** Tek çizgiyle yazılan harfler, 1 birim yüksekliğe göre. */
const GLYPHS: Record<string, { w: number; s: Stroke[] }> = {
  L: { w: 0.5, s: [[[0, 0], [0, 1], [0.5, 1]]] },
  P: { w: 0.56, s: [bowl] },
  R: { w: 0.58, s: [bowl, [[0.26, 0.54], [0.58, 1]]] },
  G: { w: 0.66, s: [[...arc(0.36, 0.5, 0.36, 0.5, -42, -335), [0.68, 0.56], [0.4, 0.56]]] },
  A: { w: 0.68, s: [[[0, 1], [0.34, 0], [0.68, 1]], [[0.13, 0.64], [0.55, 0.64]]] },
  M: { w: 0.76, s: [[[0, 1], [0, 0], [0.38, 0.62], [0.76, 0], [0.76, 1]]] },
  C: { w: 0.62, s: [arc(0.36, 0.5, 0.36, 0.5, -44, -316)] },
  D: { w: 0.62, s: [[[0, 0], [0, 1], ...arc(0.2, 0.5, 0.42, 0.5, 90, -90), [0, 0]]] },
};
const GAP = 0.27;
export const codeWidth = (code: string, h: number) => ([...code].reduce((n, c) => n + GLYPHS[c].w, 0) + GAP * (code.length - 1)) * h;

/** Çizgi boyunca eşit aralıklı noktalar. */
export function along(pts: Point[], gap: number): Point[] {
  const out: Point[] = [pts[0]];
  let need = gap;
  for (let i = 1; i < pts.length; i++) {
    let a = pts[i - 1];
    const b = pts[i];
    let d = Math.hypot(b.x - a.x, b.y - a.y);
    while (d >= need) {
      a = { x: a.x + ((b.x - a.x) * need) / d, y: a.y + ((b.y - a.y) * need) / d };
      out.push(a);
      d = Math.hypot(b.x - a.x, b.y - a.y);
      need = gap;
    }
    need -= d;
  }
  return out;
}

export interface LightWord { strokes: Point[][]; bulbs: Point[]; exit: Point }

export function buildWords(L: Layout): LightWord[] {
  return LINES.map((line, i) => {
    const s = L.signs[i];
    const h = L.letter;
    let x = s.x + s.w - 5 - codeWidth(line.code, h);
    const y = s.y + 5;
    const strokes: Point[][] = [];
    for (const ch of line.code) {
      const g = GLYPHS[ch];
      for (const st of g.s) strokes.push(st.map(([px, py]) => ({ x: x + px * h, y: y + py * h })));
      x += (g.w + GAP) * h;
    }
    const bulbs = strokes.flatMap((st) => along(st, h / 6.4));
    return { strokes, bulbs, exit: { x: s.x + s.w - 4, y: y + h } };
  });
}
