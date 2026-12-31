/** Kart, dokunulan ışığın büyüyüp açılmasıyla gelir; kapanınca aynı ışığa geri döner. */
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const origin = (key: string) => document.querySelector<HTMLElement>(`[data-key="${key}"]`)?.getBoundingClientRect();

const from = (card: DOMRect, x: number, y: number, size: number) =>
  `translate(${x - (card.left + card.width / 2)}px, ${y - (card.top + card.height / 2)}px) scale(${size / card.width}, ${size / card.height})`;

export function growFrom(card: HTMLElement, key: string) {
  if (calm()) return;
  const o = origin(key);
  const light = card.querySelector<HTMLElement>("[data-light]");
  if (!o || !light) return;
  for (const a of [...card.getAnimations(), ...light.getAnimations()]) a.cancel(); // ölçü son haline göre alınsın
  const c = card.getBoundingClientRect();
  const x = o.left + o.width / 2;
  const y = o.top + o.height / 2;
  const end = getComputedStyle(card).borderRadius;
  card.animate(
    [
      { transform: from(c, x, y, 20), borderRadius: "50%", easing: "cubic-bezier(.2,.9,.3,1)" },
      { transform: from(c, x, y, 150), borderRadius: "50%", offset: 0.36, easing: "cubic-bezier(.5,0,.15,1)" },
      { transform: "none", borderRadius: end },
    ],
    { duration: 760 },
  );
  light.animate([{ opacity: 1 }, { opacity: 1, offset: 0.66, easing: "ease-out" }, { opacity: 0 }], { duration: 1100 });
}

export function shrinkTo(card: HTMLElement, key: string) {
  if (calm()) return;
  const o = origin(key);
  if (!o) return;
  const c = card.getBoundingClientRect();
  const ghost = card.cloneNode(true) as HTMLElement;
  for (const a of ["data-card", "role", "aria-modal", "aria-label"]) ghost.removeAttribute(a);
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  Object.assign(ghost.style, { position: "fixed", left: `${c.left}px`, top: `${c.top}px`, width: `${c.width}px`, height: `${c.height}px`, right: "auto", bottom: "auto", margin: "0", zIndex: "60", pointerEvents: "none" });
  document.body.append(ghost);
  ghost.querySelector<HTMLElement>("[data-light]")?.animate([{ opacity: 0 }, { opacity: 1, offset: 0.45 }, { opacity: 1 }], { duration: 340, fill: "forwards" });
  ghost
    .animate([{ transform: "none", opacity: 1 }, { transform: from(c, o.left + o.width / 2, o.top + o.height / 2, 24), borderRadius: "50%", opacity: 0.7 }], { duration: 340, easing: "cubic-bezier(.5,0,.7,.4)", fill: "forwards" })
    .finished.finally(() => ghost.remove());
}
