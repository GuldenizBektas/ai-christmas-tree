import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Paylaşım görseli mutlak adres ister. Vercel bu değişkeni build sırasında kendisi verir;
// başka bir yerde yayınlarken SITE_URL=https://... ile build al.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = (process.env.SITE_URL ?? (host ? `https://${host}` : "")).replace(/\/$/, "");

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "site-url",
      transformIndexHtml: {
        order: "pre",
        handler: (html) => html.replaceAll("__SITE_URL__", siteUrl ? `${siteUrl}/` : "./"),
      },
    },
  ],
});
