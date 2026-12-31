import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { GIFTS, LINES, ORNAMENTS, STAR, TOTAL, TYPE_LABEL, lightColor, type OrnamentType } from "../data/ornaments";
import { computeLayout, orbit } from "../tree/layout";
import { codeWidth } from "../tree/letters";
import type { View } from "../view";
import { GiftArt, Glint, OrnamentArt, TopStar, glowColor } from "./art";
import { Coupon } from "./Coupon";
import { TreeCanvas, type TreeHandle } from "./TreeCanvas";
import { useSpin } from "./useSpin";

interface Props {
  lit: Set<number>;
  view: View | null;
  filter: OrnamentType | null;
  desktop: boolean;
  still: boolean;
  waveAt: number;
  onOpen: (v: View) => void;
  onClose: () => void;
}

function measure(el: HTMLElement, desktop: boolean) {
  const w = Math.round(Math.min(el.clientWidth, 720));
  const h = desktop ? Math.max(880, Math.min(innerHeight, 1000)) : w < 560 ? Math.round(Math.max(940, w * 2.45)) : 980;
  return { w, h };
}

export function Stage({ lit, view, filter, desktop, still, waveAt, onOpen, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current!;
    let t = 0;
    const update = () => setDim((d) => {
      const n = measure(el, desktop);
      return d && d.w === n.w && d.h === n.h ? d : n;
    });
    const later = () => {
      clearTimeout(t);
      t = window.setTimeout(update, 160);
    };
    update();
    const ro = new ResizeObserver(later);
    ro.observe(el);
    if (desktop) addEventListener("resize", later);
    return () => {
      clearTimeout(t);
      ro.disconnect();
      removeEventListener("resize", later);
    };
  }, [desktop]);

  const L = useMemo(() => (dim ? computeLayout(dim.w, dim.h) : null), [dim]);
  const tree = useRef<TreeHandle>(null);
  const clicked = useRef(0);
  const [canTurn, setCanTurn] = useState(false);
  const introDone = useRef(false);

  const spin = useSpin(L ? L.tiers[0].r : 200, still, (rot) => {
    tree.current?.rotate(rot);
    if (!L || !ref.current) return;
    for (const el of ref.current.querySelectorAll<HTMLElement>("[data-spot]")) {
      const o = orbit(L.ornaments.get(Number(el.dataset.spot))!, rot);
      el.style.setProperty("--dx", `${o.dx.toFixed(2)}px`);
      el.style.setProperty("--dy", `${o.dy.toFixed(2)}px`);
      el.style.setProperty("--z", String(2 + Math.round(o.depth * 8)));
    }
  });
  const spinRef = useRef(spin);
  spinRef.current = spin;

  const ready = useCallback((ok: boolean) => {
    setCanTurn(ok);
    spinRef.current.enable(ok);
    if (ok && !introDone.current && !still) spinRef.current.intro();
    introDone.current = true;
  }, [still]);

  // Süs tıklanmadan açıldıysa (rastgele, Sonraki, adres) ağaç öne dönsün ki süs görünsün.
  useEffect(() => {
    if (view?.kind === "isik" && clicked.current !== view.id && introDone.current) spinRef.current.front();
    clicked.current = 0;
  }, [view]);

  const progress = lit.size / TOTAL;
  const full = lit.size === TOTAL;

  return (
    <div ref={ref} className="w-full">
      {L && (
        <div className={`stage relative mx-auto select-none ${canTurn ? "can-turn" : ""}`} style={{ width: L.w, height: L.h }} {...spin.handlers}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute transition-opacity duration-1000"
            style={{
              left: L.cx - L.h * 0.62, top: L.h * -0.08, width: L.h * 1.24, height: L.h * 1.16, opacity: 0.62 + 0.38 * progress,
              background: "radial-gradient(closest-side, rgb(255 178 84 / .34), rgb(236 140 66 / .15) 45%, rgb(200 110 60 / .05) 72%, transparent)",
            }}
          />
          <TreeCanvas layout={L} lit={lit} still={still} waveAt={waveAt} handle={tree} onReady={ready} />

          {LINES.map((line, i) => {
            const s = L.signs[i];
            const items = ORNAMENTS.filter((o) => o.tier === line.tier);
            const on = items.filter((o) => lit.has(o.id)).length;
            return (
              <div key={line.code} className="contents">
                <button
                  type="button"
                  data-key={`hat-${line.tier}`}
                  aria-label={`Hat: ${line.name}, ${on}/${items.length} ışık yandı`}
                  onClick={() => onOpen({ kind: "hat", tier: line.tier })}
                  className={`sign absolute z-10 flex flex-col items-end rounded-md pr-1 text-right font-semibold ${L.compact ? "text-[12px]" : "text-[13px] whitespace-nowrap"}`}
                  style={{ left: s.x, top: s.y, width: s.w, height: s.h, "--light": lightColor(line.color) } as CSSProperties}
                >
                  {/* Kodun kendisi ışık katmanında ampullerle yazılıyor. */}
                  <span className="flex shrink-0 items-center tabular-nums" style={{ height: L.letter + 8, paddingRight: codeWidth(line.code, L.letter) + (L.compact ? 6 : 10) }}>{on}/{items.length}</span>
                  <span className="leading-[1.1]">{line.short}</span>
                </button>
                {items.map((o) => {
                  const p = L.ornaments.get(o.id)!;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      className="orn"
                      data-key={`isik-${o.id}`}
                      data-spot={o.id}
                      data-lit={lit.has(o.id)}
                      data-muted={filter !== null && filter !== o.type}
                      data-active={view?.kind === "isik" && view.id === o.id}
                      aria-label={`${TYPE_LABEL[o.type]}: ${o.title}${lit.has(o.id) ? " (açıldı)" : ""}`}
                      onClick={() => {
                        clicked.current = o.id;
                        onOpen({ kind: "isik", id: o.id });
                      }}
                      style={{ left: p.x, top: p.y, width: L.size, height: L.size, "--glow": glowColor(o), "--t": `${2.6 + ((o.id * 37) % 23) / 10}s`, "--d": `${-((o.id * 53) % 97) / 10}s` } as CSSProperties}
                    >
                      <span className="halo" />
                      <OrnamentArt type={o.type} line={line.code} />
                      <span className="lume" />
                      <Glint />
                      <span className="ring" />
                      <span className="tip" aria-hidden="true">{o.title}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}

          {canTurn && ([-1, 1] as const).map((dir, i) => (
            <button
              key={dir}
              type="button"
              aria-label={dir < 0 ? "Ağacı sola çevir" : "Ağacı sağa çevir"}
              onClick={() => spin.nudge(dir)}
              className="turn absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-ivory/75 transition-colors hover:bg-ivory/10 hover:text-ivory"
              style={{ left: L.turns[i].x, top: L.turns[i].y }}
            >
              <svg width="28" height="22" viewBox="0 0 28 22" aria-hidden="true" style={dir > 0 ? { transform: "scaleX(-1)" } : undefined}>
                <path d="M26 6C23 14 12 17 4 12M4 12l1.500 7M4 12l7-1.500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}

          <button
            type="button"
            className="orn star-btn"
            data-key="yildiz"
            data-lit="true"
            data-full={full}
            aria-label={`Yıldız: ${STAR.title}`}
            onClick={() => onOpen({ kind: "yildiz" })}
            style={{ left: L.star.x, top: L.star.y, width: L.star.size, height: L.star.size, "--glow": "#FFC766" } as CSSProperties}
          >
            <span className="halo" />
            <TopStar />
            <span className="tip" aria-hidden="true" style={{ bottom: "auto", top: "calc(100% + 4px)" }}>{STAR.title}</span>
          </button>

          {GIFTS.map((g, i) => {
            const p = L.gifts[i];
            const open = view?.kind === "hediye" && view.id === g.id;
            return (
              <button
                key={g.id}
                type="button"
                className="orn gift"
                data-open={open}
                aria-expanded={open}
                data-key={`hediye-${g.id}`}
                aria-label={`Hediye: ${g.title}`}
                onClick={() => (open ? onClose() : onOpen({ kind: "hediye", id: g.id }))}
                style={{ left: p.x, top: p.y - p.size / 2, width: p.size, height: p.size, borderRadius: 6, "--side": i === 2 ? 1 : -1 } as CSSProperties}
              >
                <GiftArt n={g.id} />
                <span className="tip" aria-hidden="true">{g.title}</span>
              </button>
            );
          })}
          {view?.kind === "hediye" && <Coupon key={view.id} id={view.id} layout={L} onClose={onClose} />}
        </div>
      )}
    </div>
  );
}
