import { useEffect, useRef } from "react";

interface Star { x: number; y: number; r: number; a: number; v: number; p: number; cross: boolean; warm: boolean }

const makeStars = (n: number): Star[] =>
  Array.from({ length: n }, () => {
    const big = Math.random();
    return {
      x: Math.random(),
      y: Math.pow(Math.random(), 1.25), // yukarı doğru sıklaşsın
      r: big > 0.94 ? 1.5 + Math.random() * 0.7 : 0.45 + Math.random() * 0.75,
      a: 0.35 + Math.random() * 0.6,
      v: 0.4 + Math.random() * 1.7,
      p: Math.random() * 6.3,
      cross: big > 0.955,
      warm: Math.random() < 0.35,
    };
  });

function drawStar(ctx: CanvasRenderingContext2D, s: Star, w: number, h: number, k: number) {
  const x = s.x * w;
  const y = s.y * h;
  // Yazıların arkasında yıldızlar küçük ve sönük: masaüstünde sol sütun, dar ekranda her yer.
  const quiet = w < 1140 || x < (w - Math.min(w, 1560)) / 2 + 345;
  ctx.globalAlpha = s.a * k * (quiet ? 0.42 : 1);
  ctx.fillStyle = s.warm ? "#FFD9A0" : "#FFF6EC";
  ctx.beginPath();
  ctx.arc(x, y, quiet ? Math.min(s.r, 1) : s.r, 0, 6.3);
  ctx.fill();
  if (!s.cross || quiet) return;
  const l = s.r * (3.4 + 3.2 * k);
  ctx.beginPath();
  ctx.moveTo(x, y - l);
  ctx.quadraticCurveTo(x, y, x + l, y);
  ctx.quadraticCurveTo(x, y, x, y + l);
  ctx.quadraticCurveTo(x, y, x - l, y);
  ctx.quadraticCurveTo(x, y, x, y - l);
  ctx.fill();
}

/** Yıldızlı gökyüzü ve seyrek, yavaş kar. Hareket azaltılmışsa yıldızlar sabit durur, kar yağmaz. */
export function Sky({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const stars = makeStars(Math.round(Math.min(420, 130 + innerWidth / 5)));
    const flakes = Array.from({ length: still ? 0 : Math.min(60, Math.round(innerWidth / 22)) }, () => ({
      x: Math.random(), y: Math.random(), r: 0.9 + Math.random() * 1.7, v: 8 + Math.random() * 13, p: Math.random() * 6.3, a: 0.2 + Math.random() * 0.4,
    }));
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    const paint = (now: number, dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) drawStar(ctx, s, w, h, still ? 0.8 : 0.58 + 0.42 * Math.sin((now / 1000) * s.v + s.p));
      ctx.fillStyle = "#FFF6EC";
      for (const f of flakes) {
        f.y += (f.v * dt) / h;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x * w + Math.sin(now / 2600 + f.p) * 12, f.y * h, f.r, 0, 6.3);
        ctx.fill();
      }
    };
    const size = () => {
      w = innerWidth;
      h = innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      paint(performance.now(), 0);
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 48) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      paint(now, dt);
    };
    const vis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still) raf = requestAnimationFrame(tick);
    };
    size();
    vis();
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [still]);
  return (
    <div aria-hidden="true" className="sky pointer-events-none fixed inset-0">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}
