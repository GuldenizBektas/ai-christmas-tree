// Kullanım: node scripts/check-links.mjs (Node 22.18+ TypeScript dosyasını doğrudan okur)
import { ORNAMENTS, LINES, GIFTS, MAP_URL, SUBSTACK_URL, LINKEDIN_URL } from "../src/data/ornaments.ts";
const urls = [...new Set([...ORNAMENTS, ...LINES, ...GIFTS].flatMap((x) => [x.url, x.meanwhile?.url]).filter(Boolean).concat(MAP_URL, SUBSTACK_URL, LINKEDIN_URL))];
const check = async (u) => {
  try {
    const r = await fetch(u, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(15000) });
    console.log(r.status, u, r.url.replace(/\/$/, "") !== u.replace(/\/$/, "") ? "-> " + r.url : "");
  } catch (e) { console.log("ERR", u, String(e)); }
};
// Aynı anda en fazla 8 istek.
await Promise.all(Array.from({ length: 8 }, async () => { while (urls.length) await check(urls.shift()); }));
