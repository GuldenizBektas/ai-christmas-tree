// Haritadaki konu sayfalarına bakar, yazısı yayına giren durakların status alanını günceller.
// Kullanım: npm run duraklar
import { readFileSync, writeFileSync } from "node:fs";
import { ORNAMENTS } from "../src/data/ornaments.ts";

const file = new URL("../src/data/ornaments.ts", import.meta.url);
let src = readFileSync(file, "utf8");
let changed = 0;
await Promise.all(
  ORNAMENTS.filter((o) => o.type === "konu").map(async (o) => {
    const r = await fetch(o.url, { signal: AbortSignal.timeout(20000) }).catch(() => null);
    if (!r?.ok) return console.log(`${o.code}: sayfa açılmadı, dokunulmadı`);
    const text = (await r.text()).replace(/<[^>]+>/g, " ");
    const now = /Yazı hazırlanıyor\./.test(text) ? "yakinda" : "acik";
    if (now === o.status) return;
    src = src.replace(new RegExp(`(id: ${o.id}, [^\\n]*status: )"${o.status}"`), `$1"${now}"`);
    changed++;
    console.log(`${o.code}: ${o.status} -> ${now}`);
  }),
);
if (changed) writeFileSync(file, src);
console.log(changed ? `${changed} durak güncellendi.` : "Değişen durak yok.");
