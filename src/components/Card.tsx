import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LINES, ORNAMENTS, PROJECTS, STAR, TYPE_LABEL, byId, lightColor, lineOf, type Line, type Ornament } from "../data/ornaments";
import { viewKey, type View } from "../view";
import { OrnamentArt, TopStar, glowColor } from "./art";
import { growFrom } from "./grow";

interface Props {
  view: View;
  lit: Set<number>;
  desktop: boolean;
  onOpen: (v: View) => void;
  onStep: (dir: 1 | -1) => void;
  onClose: () => void;
}

const LINK_TEXT = { konu: "LLM Hattı'nda aç", yazi: "Yazıyı oku", kaynak: "Kaynağı aç", proje: "Kaynağa git" } as const;
const primary =
  "flex min-h-12 w-full items-center justify-center rounded-full bg-berry px-5 py-3 text-center text-[17px] font-bold text-white transition-colors hover:bg-[#b3182a] focus-visible:outline-night";
const secondary =
  "min-h-11 rounded-full border border-night/25 px-3 py-2 text-[15px] font-medium transition-colors hover:border-night/60 hover:bg-night/5 focus-visible:outline-night";

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a className={primary} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

const Tag = ({ line, code }: { line: Line; code: string }) => (
  <p className="flex items-center gap-2 text-[15px]">
    <span className="rounded-[4px] px-1.5 py-0.5 text-[13px] font-bold tabular-nums" style={{ background: line.color, color: line.ink }}>{code}</span>
    {line.name}
  </p>
);

const Title = ({ children }: { children: ReactNode }) => (
  <h2 tabIndex={-1} data-title className="text-[27px] leading-[1.18] [overflow-wrap:anywhere] outline-none">{children}</h2>
);

function OrnamentBody({ o }: { o: Ornament }) {
  const line = lineOf(o.tier);
  return (
    <>
      <div className="flex items-center gap-4">
        <span className="hero h-[76px] w-[76px] shrink-0"><OrnamentArt type={o.type} line={line.code} /></span>
        <div>
          <p className="mb-1 text-[16px] font-bold">{TYPE_LABEL[o.type]}</p>
          <Tag line={line} code={o.code} />
        </div>
      </div>
      <Title>{o.title}</Title>
      <p className="text-[17px] leading-[1.55]">{o.summary}</p>
      {o.steps && (
        <section>
          <h3 className="mb-3 text-[19px]">Nasıl yapılır</h3>
          <ol className="flex flex-col gap-3">
            {o.steps.map((s, i) => (
              <li key={s} className="grid grid-cols-[28px_1fr] gap-3 text-[16px] leading-[1.5]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber text-[14px] font-bold">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
          <dl className="mt-5 flex flex-col gap-3 border-t border-night/15 pt-4 text-[15px] leading-[1.5]">
            {o.outcome && <div><dt className="font-bold">Sonunda elinde ne olacak</dt><dd>{o.outcome}</dd></div>}
            {o.needs && <div><dt className="font-bold">Ne lazım</dt><dd>{o.needs}</dd></div>}
          </dl>
          <p className="mt-3 text-[15px]">Seviye: <strong className="font-bold">{o.level}</strong></p>
        </section>
      )}
      {(o.url || o.status === "yakinda") && (
        <div className="flex flex-col gap-3">
          {o.status === "yakinda" && (
            <p className="rounded-md bg-white/70 px-3.5 py-2.5 text-[15px] leading-snug">Bu durağın yazısı hazırlanıyor. Yerini haritada şimdiden görebilirsin.</p>
          )}
          {o.source && (
            <div className="rounded-md bg-white/70 px-3.5 py-3 text-[15px] leading-snug">
              <p className="font-bold">Kaynak: {o.source.title}</p>
              <p className="mt-1">{o.source.note}</p>
            </div>
          )}
          {o.url && <Out href={o.url}>{LINK_TEXT[o.type]}</Out>}
          {o.status === "yakinda" && o.meanwhile && (
            <div className="mt-2">
              <p className="mb-2 text-[15px] font-bold">Hazır olana kadar buna bakabilirsin</p>
              <a href={o.meanwhile.url} target="_blank" rel="noopener noreferrer" className="group block rounded-2xl border border-night/20 px-4 py-3 transition-colors hover:border-night/50 hover:bg-night/5 focus-visible:outline-night">
                <span className="block text-[16px] leading-snug font-bold text-berry underline decoration-berry/40 underline-offset-3 group-hover:decoration-berry">{o.meanwhile.title}</span>
                <span className="mt-1 block text-[15px] leading-snug">{o.meanwhile.note}</span>
              </a>
            </div>
          )}
        </div>
      )}
    </>
  );
}

const pick = (not?: number) => {
  const pool = PROJECTS.filter((p) => p.id !== not);
  return pool[Math.floor(Math.random() * pool.length)];
};

function StarBody({ onOpen }: { onOpen: Props["onOpen"] }) {
  const [p, setP] = useState(() => pick());
  const line = lineOf(p.tier);
  return (
    <>
      <span className="hero h-20 w-20"><TopStar /></span>
      <Title>{STAR.title}</Title>
      <p className="text-[17px]">{STAR.summary}</p>
      <div aria-live="polite" className="flex flex-col gap-2 border-y border-night/15 py-5">
        <Tag line={line} code={p.code} />
        <h3 className="text-[22px] leading-[1.2]">{p.title}</h3>
        <p className="text-[16px]">{p.summary}</p>
        <p className="text-[15px]">Seviye: <strong className="font-semibold">{p.level}</strong></p>
      </div>
      <div className="flex flex-col gap-2.5">
        <button type="button" className={primary} onClick={() => onOpen({ kind: "isik", id: p.id })}>Bu projeyi aç</button>
        <button type="button" className={secondary} onClick={() => setP(pick(p.id))}>Başka seç</button>
      </div>
    </>
  );
}

function LineBody({ tier, lit, onOpen }: { tier: number; lit: Set<number>; onOpen: Props["onOpen"] }) {
  const line = lineOf(tier);
  const stops = ORNAMENTS.filter((o) => o.tier === tier && o.type === "konu");
  return (
    <>
      <Tag line={line} code={line.code} />
      <Title>{line.name}</Title>
      <ul className="relative flex flex-col">
        <span aria-hidden="true" className="absolute top-7 bottom-7 left-[10px] w-1 rounded" style={{ background: line.color }} />
        {stops.map((o) => (
          <li key={o.id}>
            <button type="button" onClick={() => onOpen({ kind: "isik", id: o.id })} className="relative flex min-h-14 w-full items-center gap-4 rounded-md text-left hover:underline focus-visible:outline-night">
              <span aria-hidden="true" className="h-6 w-6 shrink-0 rounded-full border-4" style={{ borderColor: line.color, background: lit.has(o.id) ? "#FFB84D" : "#fff" }} />
              <span>
                <span className="block text-[13px] font-semibold tabular-nums">{o.code}</span>
                <span className="block text-[17px] leading-snug">{o.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Out href={line.url}>Hattın tamamını gör</Out>
    </>
  );
}

export function Card({ view, lit, desktop, onOpen, onStep, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const id = view.kind === "isik" ? view.id : view.kind === "hat" ? view.tier : 0;
  const o = view.kind === "isik" ? byId(view.id) : undefined;
  const glow = o ? glowColor(o) : view.kind === "hat" ? lightColor(lineOf(view.tier).color) : "#FFC766";

  // Dokunulan ışık büyüsün ve karta açılsın. Sonraki / Önceki ile gezerken kart yerinde kalır.
  useLayoutEffect(() => growFrom(ref.current!, viewKey(view)), []);

  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
    // Önceki / Sonraki ile gezerken odak düğmede kalsın.
    if (!(document.activeElement as HTMLElement | null)?.dataset?.step) {
      ref.current?.querySelector<HTMLElement>("[data-title]")?.focus({ preventScroll: true });
    }
  }, [view.kind, id]);

  const trap = (e: React.KeyboardEvent) => {
    if (desktop || e.key !== "Tab") return;
    const f = [...ref.current!.querySelectorAll<HTMLElement>("a[href], button")];
    const i = f.indexOf(document.activeElement as HTMLElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  };

  const label = o ? `${TYPE_LABEL[o.type]}: ${o.title}` : "Kart";
  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal={desktop ? undefined : true}
      aria-label={label}
      onKeyDown={trap}
      data-card
      className={
        "lightcard flex flex-col overflow-hidden text-night " +
        (desktop ? "max-h-full w-full rounded-[30px]" : "fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[74dvh] max-w-[640px] rounded-t-[30px]")
      }
      style={{ "--glow": glow } as CSSProperties}
    >
      <button type="button" onClick={onClose} className="absolute top-4 right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#fff4e0] hover:bg-[#f3e3cc] focus-visible:outline-night" aria-label="Kapat">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
      <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-7 pb-6 desk:px-7">
        <div key={`${view.kind}-${id}`} className="settle flex flex-col gap-5 [&>*:first-child]:mr-12">
          {o && <OrnamentBody o={o} />}
          {view.kind === "yildiz" && <StarBody onOpen={onOpen} />}
          {view.kind === "hat" && <LineBody tier={view.tier} lit={lit} onOpen={onOpen} />}
        </div>
      </div>
      {o && (
        <nav aria-label="Işıklar arasında gez" className="grid shrink-0 grid-cols-2 gap-2.5 border-t border-night/15 px-6 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] desk:px-7">
          <button type="button" data-step="-1" className={secondary} onClick={() => onStep(-1)}>Önceki ışık</button>
          <button type="button" data-step="1" className={secondary} onClick={() => onStep(1)}>Sonraki ışık</button>
        </nav>
      )}
      <div data-light aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 opacity-0" />
      <p className="sr-only" aria-live="polite">{o ? label : ""}</p>
    </div>
  );
}

/** Masaüstünde hiçbir süs seçili değilken: ağacın yol haritası. */
export function RouteCard({ lit, onOpen }: { lit: Set<number>; onOpen: Props["onOpen"] }) {
  return (
    <div style={{ "--glow": "#FFC766" } as CSSProperties} className="flex flex-col gap-4 lightcard rounded-[30px] px-7 py-7 text-night">
      <h2 className="text-[26px] leading-[1.18]">Ağaç bir öğrenme yolu</h2>
      <p className="text-[17px]">En alt kat temel, tepeye çıktıkça zorlaşıyor.</p>
      <ul className="flex flex-col">
        {[...LINES].reverse().map((l) => {
          const items = ORNAMENTS.filter((o) => o.tier === l.tier);
          return (
            <li key={l.code} className="border-t border-night/15">
              <button type="button" onClick={() => onOpen({ kind: "hat", tier: l.tier })} className="flex min-h-13 w-full items-center gap-3 text-left hover:underline focus-visible:outline-night">
                <span className="w-9 rounded-[4px] py-0.5 text-center text-[13px] font-bold" style={{ background: l.color, color: l.ink }}>{l.code}</span>
                <span className="flex-1 text-[16px]">{l.name}</span>
                <span className="text-[15px] tabular-nums">{items.filter((o) => lit.has(o.id)).length}/{items.length}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
