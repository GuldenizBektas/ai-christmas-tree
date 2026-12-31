# AI Yılbaşı Ağacı

React, Vite, TypeScript ve Tailwind ile tamamen statik, tek sayfalık site.

- `npm install`, `npm run dev`: geliştirme
- `npm run build`: yayınlanacak dosyalar `dist/` klasörüne çıkar
- İçerik: `src/data/ornaments.ts`. Yazısı hazır olmayan duraklarda `meanwhile` ile önerilen kaynak görünür.
- `npm run duraklar`: haritaya bakar, yazısı yayına giren durakları `"acik"` yapar
- `node scripts/check-links.mjs`: bütün bağlantıları kontrol eder
- `node scripts/make-images.mjs http://localhost:5173/`: paylaşım görselini ve favicon'u yeniden üretir

Paylaşım görselinin adresi Vercel'de kendiliğinden doğru yazılır. Başka bir yerde yayınlarken
`SITE_URL=https://alanadi.com npm run build` kullan.
