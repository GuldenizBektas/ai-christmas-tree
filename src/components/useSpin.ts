import { useCallback, useEffect, useRef, type PointerEvent, type MouseEvent } from "react";

/** Ağaç her iki yana en çok bu kadar döner (yaklaşık 40 derece): süsler hep önde kalsın. */
const MAX = 0.7;
const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v));

/** Sürükleyerek çevirme, bırakınca yavaşlayarak durma, düğmeyle çevirme. */
export function useSpin(radius: number, still: boolean, apply: (rot: number) => void) {
  const s = useRef({ rot: 0, vel: 0, target: null as number | null, drag: null as null | { x: number; rot: number; moved: boolean; id: number; t: number }, raf: 0, dragged: false });
  const fn = useRef(apply);
  fn.current = apply;
  const enabled = useRef(false);

  const loop = useCallback(() => {
    const q = s.current;
    cancelAnimationFrame(q.raf);
    let last = performance.now();
    const tick = (now: number) => {
      const f = Math.min(3, (now - last) / 16.7);
      last = now;
      if (q.drag?.moved) {
        // konumu parmak belirliyor
      } else if (q.target !== null) {
        q.rot += (q.target - q.rot) * (1 - Math.pow(0.9, f));
        if (Math.abs(q.target - q.rot) < 0.002) {
          q.rot = q.target;
          q.target = null;
        }
      } else {
        q.rot += q.vel * f;
        q.vel *= Math.pow(0.93, f);
        const over = q.rot - clamp(q.rot);
        if (over) {
          q.vel *= Math.pow(0.6, f);
          q.rot -= over * (1 - Math.pow(0.84, f));
          if (Math.abs(over) < 0.002) q.rot = clamp(q.rot);
        }
      }
      fn.current(q.rot);
      const moving = q.drag?.moved || q.target !== null || Math.abs(q.vel) > 0.0004 || q.rot !== clamp(q.rot);
      q.raf = moving ? requestAnimationFrame(tick) : 0;
    };
    q.raf = requestAnimationFrame(tick);
  }, []);
  useEffect(() => () => cancelAnimationFrame(s.current.raf), []);

  const turnTo = useCallback((rot: number) => {
    const q = s.current;
    if (!enabled.current) return;
    q.vel = 0;
    q.target = clamp(rot);
    if (still) q.rot = q.target;
    loop();
  }, [loop, still]);

  return {
    current: () => s.current.rot,
    enable: (on: boolean) => { enabled.current = on; },
    /** Bir açıdan başlayıp öne dönerek ağacın çevrilebildiğini gösterir. */
    intro: () => {
      s.current.rot = -0.5;
      turnTo(0);
    },
    front: () => {
      if (s.current.rot !== 0 || s.current.target !== null) turnTo(0);
    },
    nudge: (dir: 1 | -1) => turnTo((s.current.target ?? s.current.rot) + dir * 0.35),
    handlers: {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        s.current.dragged = false;
        if (!enabled.current || e.button !== 0) return;
        s.current.drag = { x: e.clientX, rot: s.current.rot, moved: false, id: e.pointerId, t: e.timeStamp };
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const q = s.current;
        const d = q.drag;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x;
        if (!d.moved) {
          if (Math.abs(dx) < 7) return;
          d.moved = q.dragged = true;
          d.x = e.clientX;
          q.target = null;
          e.currentTarget.setPointerCapture(e.pointerId);
          loop();
          return;
        }
        const raw = d.rot + dx / radius;
        const next = clamp(raw) + (raw - clamp(raw)) * 0.25; // sınırda lastik gibi dirensin
        q.vel = still ? 0 : ((next - q.rot) / Math.max(1, e.timeStamp - d.t)) * 16.7 * 0.6 + q.vel * 0.4;
        d.t = e.timeStamp;
        q.rot = next;
      },
      onPointerUp: () => { s.current.drag = null; },
      onPointerCancel: () => { s.current.drag = null; },
      // Çevirme bittiğinde altta kalan süs açılmasın.
      onClickCapture: (e: MouseEvent) => {
        if (!s.current.dragged) return;
        s.current.dragged = false;
        e.preventDefault();
        e.stopPropagation();
      },
    },
  };
}
