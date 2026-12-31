import { useEffect, useRef, type CSSProperties } from "react";
import { GIFTS } from "../data/ornaments";
import type { Layout } from "../tree/layout";

/** Açılan hediye kutusundan yükselen kupon. */
export function Coupon({ id, layout: L, onClose }: { id: number; layout: Layout; onClose: () => void }) {
  const g = GIFTS[id - 1];
  const p = L.gifts[id - 1];
  const w = Math.min(330, L.w - 20);
  const left = Math.max(10, Math.min(L.w - w - 10, p.x - w / 2));
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), [id]);

  return (
    <div
      key={id}
      role="dialog"
      aria-label={`Hediye: ${g.title}`}
      data-card
      className="coupon absolute z-30"
      // Kutunun ağzından çıksın: alt kenarı kutunun ön yüzünün arkasında kalır.
      style={{ left, width: w, bottom: L.h - (p.y - p.size * 0.62), "--ox": `${p.x - left}px` } as CSSProperties}
    >
      <div className="coupon-paper px-7 pt-6 pb-9 text-night">
        <div className="flex items-center justify-between">
          <p className="text-[15px] font-bold text-berry">Hediye</p>
          <button type="button" onClick={onClose} aria-label="Kapat" className="-my-2 -mr-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-night/10 focus-visible:outline-night">
            <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" /></svg>
          </button>
        </div>
        <h2 ref={title} tabIndex={-1} className="mt-1 text-[24px] leading-[1.2] outline-none">{g.title}</h2>
        <div aria-hidden="true" className="coupon-cut -mx-7 my-5" />
        <a href={g.url} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center justify-center rounded-full bg-berry px-5 text-[17px] font-bold text-white transition-colors hover:bg-[#b3182a] focus-visible:outline-night">{g.action}</a>
      </div>
    </div>
  );
}
