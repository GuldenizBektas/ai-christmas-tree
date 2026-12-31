import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { LINES, ORNAMENTS, TOTAL, byId } from "../data/ornaments";
import { DPR, drawGround, drawTree, drawTrunk, makeCanvas } from "../tree/drawTree";
import { SPILL_SCALE, createFoliage, type Foliage } from "../tree/foliage";
import { orbit, type Layout } from "../tree/layout";
import { buildWords, type LightWord } from "../tree/letters";
import { buildBulbs, drawLights, drawSpill, makeSprites, type Bulb, type Sprites } from "../tree/lights";
import { spillColor } from "./art";

export interface TreeHandle {
  /** Ağacı verilen açıyla yeniden çizer. */
  rotate(rot: number): void;
}
interface Scene { L: Layout; bulbs: Bulb[]; words: LightWord[]; sprites: Sprites }
interface Props {
  layout: Layout;
  lit: Set<number>;
  still: boolean;
  waveAt: number;
  handle: Ref<TreeHandle>;
  onReady: (canTurn: boolean) => void;
}

const WAVE_MS = 3200;

export function TreeCanvas({ layout, lit, still, waveAt, handle, onReady }: Props) {
  const base = useRef<HTMLCanvasElement>(null);
  const leaves = useRef<HTMLCanvasElement>(null);
  const top = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const foliage = useRef<Foliage | null>(null);
  const spill = useRef<HTMLCanvasElement | null>(null);
  const rot = useRef(0);
  const state = useRef({ lit, waveAt, still, onReady });
  state.current = { lit, waveAt, still, onReady };

  const paintLeaves = () => {
    const s = scene.current;
    if (!s || !foliage.current) return;
    spill.current ??= document.createElement("canvas");
    const progress = state.current.lit.size / TOTAL;
    const spots = [...state.current.lit].map((id) => {
      const p = s.L.ornaments.get(id)!;
      const o = orbit(p, rot.current);
      return { x: p.x + o.dx, y: p.y + o.dy, color: spillColor(byId(id)!) };
    });
    drawSpill(spill.current, s.L, s.bulbs, spots, rot.current, progress, SPILL_SCALE);
    foliage.current.draw(rot.current, progress, spill.current);
  };
  const paintLights = (now: number) => {
    const s = scene.current;
    const cv = top.current;
    if (!s || !cv) return;
    const { lit: on, waveAt: at, still: calm } = state.current;
    const since = now - at;
    drawLights(cv.getContext("2d")!, s.L, s.bulbs, s.words, s.sprites, now / 1000, {
      progress: on.size / TOTAL,
      wave: !calm && at && since < WAVE_MS ? Math.max(0, since / WAVE_MS) : -1,
      still: calm,
      rot: rot.current,
      tiers: LINES.map((l) => {
        const items = ORNAMENTS.filter((o) => o.tier === l.tier);
        return items.filter((o) => on.has(o.id)).length / items.length;
      }),
    });
  };

  useImperativeHandle(handle, () => ({
    rotate(r) {
      rot.current = r;
      paintLeaves();
      paintLights(performance.now());
    },
  }));

  useEffect(() => {
    let raf = 0;
    let last = 0;
    let dead = false;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 48) return; // yaklaşık 20 fps
      last = now;
      paintLights(now);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still && !dead) raf = requestAnimationFrame(tick);
    };
    const restore = () => {
      foliage.current = createFoliage(leaves.current!);
      foliage.current?.load(layout);
      paintLeaves();
    };
    const lost = (e: Event) => e.preventDefault();
    const gl = leaves.current!;
    gl.addEventListener("webglcontextlost", lost);
    gl.addEventListener("webglcontextrestored", restore);
    // Önce sayfa görünsün, ağır çizim hemen ardından gelsin.
    const t = setTimeout(() => {
      if (scene.current?.L !== layout) {
        foliage.current ??= createFoliage(gl);
        foliage.current?.load(layout);
        scene.current = { L: layout, bulbs: buildBulbs(layout), words: buildWords(layout), sprites: scene.current?.sprites ?? makeSprites() };
        const b = base.current!;
        b.width = layout.w * DPR;
        b.height = layout.h * DPR;
        const ctx = b.getContext("2d")!;
        ctx.drawImage(drawGround(layout), 0, 0);
        if (foliage.current) {
          const trunk = makeCanvas(layout.w, layout.h);
          drawTrunk(trunk.ctx, layout);
          ctx.drawImage(trunk.c, 0, 0);
        } else {
          ctx.drawImage(drawTree(layout), 0, 0);
        }
        top.current!.width = b.width;
        top.current!.height = b.height;
      }
      paintLeaves();
      paintLights(performance.now());
      for (const c of [base, leaves, top]) c.current!.style.opacity = "1";
      state.current.onReady(!!foliage.current);
      run();
    }, 30);
    document.addEventListener("visibilitychange", run);
    return () => {
      dead = true;
      clearTimeout(t);
      cancelAnimationFrame(raf);
      gl.removeEventListener("webglcontextlost", lost);
      gl.removeEventListener("webglcontextrestored", restore);
      document.removeEventListener("visibilitychange", run);
    };
  }, [layout, still]);

  useEffect(() => {
    paintLeaves();
    if (still) paintLights(performance.now());
  }, [lit, still]);

  const cls = "pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700";
  return (
    <>
      <canvas ref={base} aria-hidden="true" className={cls} />
      <canvas ref={leaves} aria-hidden="true" data-tree className={cls} />
      <canvas ref={top} aria-hidden="true" className={cls} />
    </>
  );
}
