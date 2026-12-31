// Paylaşım görseli ve favicon: çalışan siteden, bütün ışıklar açıkken alınır.
// Kullanım: npm run dev, sonra node scripts/make-images.mjs http://localhost:5199/
import { chromium } from "playwright";
const url = process.argv[2] ?? "http://localhost:5173/";
const b = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const shot = async (viewport, scale, css, path) => {
  const c = await b.newContext({ viewport, deviceScaleFactor: scale, reducedMotion: "reduce" });
  await c.addInitScript(() => localStorage.setItem("ai-yilbasi-agaci:isiklar", JSON.stringify(Array.from({ length: 42 }, (_, i) => i + 1))));
  const p = await c.newPage();
  await p.goto(url);
  await p.addStyleTag({ content: `aside, .sign, .turn, header > :not(h1):not(h1 + p) { display: none !important } ${css}` });
  await p.waitForTimeout(3500);
  await p.screenshot({ path });
  await c.close();
};
await Promise.all([
  shot({ width: 1920, height: 1008 }, 0.625, `
    #root > div { max-width: none !important; padding: 0 60px 0 130px !important; grid-template-columns: 800px 1fr !important; gap: 0 !important }
    header { justify-content: center; padding: 0 !important } h1 { font-size: 176px !important; line-height: .95 !important }
    h1 + p { font-size: 40px !important; max-width: 19em !important; margin-top: 36px !important }`, "public/og.png"),
  ...[["public/favicon.png", 64], ["public/apple-touch-icon.png", 180]].map(([path, px]) =>
    shot({ width: 940, height: 940 }, px / 940, `header, main ~ div { display: none !important } main { padding: 14px 0 0 !important; margin-left: -20px }`, path)),
]);
await b.close();
