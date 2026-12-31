import { byId } from "./data/ornaments";

const KEY = "ai-yilbasi-agaci:isiklar";

export function loadLit(): Set<number> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return new Set(Array.isArray(raw) ? raw.filter((n): n is number => typeof n === "number" && !!byId(n)) : []);
  } catch {
    return new Set(); // Gizli sekme, kapalı depolama ya da bozuk kayıt: sayaç bellekte devam eder.
  }
}

export function saveLit(lit: Set<number>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...lit]));
  } catch {
    // Kaydedilemese de site çalışır.
  }
}
