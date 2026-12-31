import { useEffect, useState } from "react";

export function useMedia(query: string) {
  const [match, setMatch] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}
export const useDesktop = () => useMedia("(min-width: 1140px)");
export const useStill = () => useMedia("(prefers-reduced-motion: reduce)");
