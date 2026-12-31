import { useCallback, useEffect, useRef, useState } from "react";
import { LINKEDIN_URL, MAP_URL, ORNAMENTS, SUBSTACK_URL, TOTAL, byId, type OrnamentType } from "./data/ornaments";
import { ArtDefs } from "./components/art";
import { Card, RouteCard } from "./components/Card";
import { shrinkTo } from "./components/grow";
import { Sky } from "./components/Sky";
import { Stage } from "./components/Stage";
import { useDesktop, useStill } from "./hooks";
import { loadLit, saveLit } from "./storage";
import { viewKey, type View } from "./view";

const FILTERS: { label: string; type: OrnamentType | null }[] = [
  { label: "Hepsi", type: null },
  { label: "Konular", type: "konu" },
  { label: "Projeler", type: "proje" },
  { label: "Güldeniz'in yazıları", type: "yazi" },
  { label: "Kaynaklar", type: "kaynak" },
];

const fromHash = (): View | null => {
  const m = /^#isik-(\d+)$/.exec(location.hash);
  const id = m ? Number(m[1]) : 0;
  return byId(id) ? { kind: "isik", id } : null;
};
const setHash = (v: View | null) => {
  const hash = v?.kind === "isik" ? `#isik-${v.id}` : "";
  if (location.hash !== hash) history.replaceState(null, "", location.pathname + location.search + hash);
};

export function App() {
  const desktop = useDesktop();
  const still = useStill();
  const [view, setView] = useState<View | null>(fromHash);
  const [lit, setLit] = useState<Set<number>>(() => {
    const s = loadLit();
    const v = fromHash();
    if (v?.kind === "isik") s.add(v.id);
    return s;
  });
  const [filter, setFilter] = useState<OrnamentType | null>(null);
  const [asking, setAsking] = useState(false);
  const [waveAt, setWaveAt] = useState(0);
  const full = lit.size === TOTAL;
  const wasFull = useRef(full);

  useEffect(() => saveLit(lit), [lit]);
  useEffect(() => {
    if (full && !wasFull.current) setWaveAt(performance.now());
    wasFull.current = full;
  }, [full]);

  const open = useCallback((v: View) => {
    setView(v);
    setHash(v);
    if (v.kind === "isik") setLit((s) => (s.has(v.id) ? s : new Set(s).add(v.id)));
  }, []);

  const close = useCallback(() => {
    if (!view) return;
    const key = viewKey(view);
    const card = document.querySelector<HTMLElement>("[data-card].lightcard");
    if (card) shrinkTo(card, key);
    setView(null);
    setHash(null);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true }));
  }, [view]);

  useEffect(() => {
    const onHash = () => {
      const v = fromHash();
      if (v) open(v);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("hashchange", onHash);
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("hashchange", onHash);
      removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // Mobilde açılan süs, kartın üstünde kalan alanda görünsün.
  useEffect(() => {
    if (desktop || !view) return;
    const t = setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-key="${viewKey(view)}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      window.scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight * (view.kind === "hediye" ? 0.8 : 0.13), behavior: still ? "auto" : "smooth" });
    }, 60);
    return () => clearTimeout(t);
  }, [view, desktop, still]);

  const step = (dir: 1 | -1) => {
    if (view?.kind !== "isik") return;
    const cur = byId(view.id)!;
    // Filtre açıksa ve bu süs filtredeyse aynı türün içinde gez.
    const list = filter && cur.type === filter ? ORNAMENTS.filter((o) => o.type === filter) : ORNAMENTS;
    const i = list.findIndex((o) => o.id === view.id);
    open({ kind: "isik", id: list[(i + dir + list.length) % list.length].id });
  };

  const random = () => {
    const closed = ORNAMENTS.filter((o) => !lit.has(o.id));
    const inFilter = closed.filter((o) => !filter || o.type === filter);
    const pool = inFilter.length ? inFilter : closed;
    if (!inFilter.length) setFilter(null);
    if (pool.length) open({ kind: "isik", id: pool[Math.floor(Math.random() * pool.length)].id });
  };

  const reset = () => {
    setAsking(false);
    setLit(new Set());
    setView(null);
    setHash(null);
    setWaveAt(0);
  };

  const linkCls = "underline decoration-amber/60 underline-offset-4 hover:decoration-amber";
  const small = `min-h-11 px-1 text-[15px] ${linkCls}`;

  const footer = (
    <footer className="text-[15px] leading-relaxed text-ivory/80">
      <p>Güldeniz Bektaş hazırladı</p>
      <p className="flex gap-5">
        <a className={`${linkCls} py-2.5`} href={SUBSTACK_URL} target="_blank" rel="noopener noreferrer">Substack</a>
        <a className={`${linkCls} py-2.5`} href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </p>
    </footer>
  );
  const mapLink = (
    <a
      href={MAP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-3xl border-2 border-amber/70 bg-night/70 px-5 py-3 text-[16px] leading-snug transition-colors hover:border-amber hover:bg-night"
    >
      Haritanın tamamını gör: <strong className="font-semibold whitespace-nowrap text-amber">LLM Hattı</strong>
    </a>
  );

  return (
    <>
      <ArtDefs />
      <Sky still={still} />
      <div className="relative mx-auto max-w-[1560px] desk:grid desk:min-h-dvh desk:grid-cols-[290px_minmax(0,1fr)_370px] desk:gap-5 desk:px-10">
        <header className="px-5 pt-9 desk:sticky desk:top-0 desk:flex desk:h-dvh desk:min-h-[640px] desk:flex-col desk:px-0 desk:pt-[clamp(32px,8vh,84px)] desk:pb-8">
          <h1 className="text-[clamp(40px,11.4vw,58px)] leading-[1.05] desk:text-[62px]">AI Yılbaşı Ağacı</h1>
          <p className="mt-4 max-w-[44ch] text-[17px] leading-[1.5]">Bir ışığa dokun. Altından bilmen gereken bir konu, bir proje ya da okunacak bir yazı çıkar.</p>

          <div className="mt-5 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
            <p className="text-[17px] font-semibold tabular-nums" aria-live="polite" data-counter>
              <span className="text-amber">{lit.size}/{TOTAL}</span> ışık yandı
            </p>
            {asking ? (
              <span className="flex items-center gap-3 text-[15px]">
                Işıklar sönsün mü?
                <button type="button" autoFocus className={small} onClick={reset}>Evet</button>
                <button type="button" className={small} onClick={() => setAsking(false)}>Vazgeç</button>
              </span>
            ) : (
              lit.size > 0 && <button type="button" className={small} onClick={() => setAsking(true)}>Baştan başla</button>
            )}
          </div>

          <button
            type="button"
            onClick={random}
            disabled={full}
            className="mt-2 min-h-13 w-full rounded-full bg-berry px-5 py-3 text-[18px] font-bold text-white transition-colors hover:bg-[#e0304a] disabled:cursor-default disabled:bg-berry/40 disabled:text-ivory desk:mt-3"
          >
            {full ? "Bütün ışıklar yandı" : "Bana bir ışık seç"}
          </button>

          <div role="group" aria-label="Filtre" className="mt-5 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.label}
                type="button"
                aria-pressed={filter === f.type}
                onClick={() => setFilter(f.type)}
                className="min-h-11 rounded-full border border-ivory/35 bg-night/70 px-3.5 text-[15px] transition-colors hover:border-ivory/70 aria-pressed:border-ivory aria-pressed:bg-ivory aria-pressed:font-semibold aria-pressed:text-night"
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="mt-6 hidden desk:block">{mapLink}</div>
          <div className="mt-auto hidden pt-6 desk:block">{footer}</div>
        </header>

        <main className="overflow-x-clip pt-6 desk:overflow-x-visible desk:overflow-y-clip desk:pt-0">
          <Stage lit={lit} view={view} filter={filter} desktop={desktop} still={still} waveAt={waveAt} onOpen={open} onClose={close} />
        </main>

        {desktop ? (
          <aside aria-label="İçerik kartı" className="sticky top-0 flex h-dvh items-center py-8">
            <div className="relative flex max-h-full w-full flex-col">
              {view && view.kind !== "hediye" ? <Card view={view} lit={lit} desktop onOpen={open} onStep={step} onClose={close} /> : <RouteCard lit={lit} onOpen={open} />}
            </div>
          </aside>
        ) : (
          <div className={`px-5 pt-6 ${view && view.kind !== "hediye" ? "pb-[70dvh]" : "pb-10"}`}>
            {mapLink}
            <div className="mt-7">{footer}</div>
          </div>
        )}
      </div>

      {!desktop && view && view.kind !== "hediye" && (
        <>
          <div aria-hidden="true" onClick={close} className="fixed inset-0 z-40 bg-gradient-to-t from-night/80 to-transparent" />
          <Card view={view} lit={lit} desktop={false} onOpen={open} onStep={step} onClose={close} />
        </>
      )}
    </>
  );
}
