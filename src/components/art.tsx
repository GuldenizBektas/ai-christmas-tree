import { LINES, lineOf, type Ornament } from "../data/ornaments";

const mix = (hex: string, to: number, t: number) =>
  "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + to * t).toString(16).padStart(2, "0")).join("");

/** Süsün dallara ve çevresine verdiği ışığın rengi. */
export function glowColor(o: Ornament) {
  if (o.type === "proje") return "#FFB84D";
  if (o.type === "yazi") return "#C9B8FF";
  if (o.type === "kaynak") return "#FFE9BF";
  return mix(lineOf(o.tier).color, 255, 0.28);
}

/** Dallara vuran ışık: yeşilin üstünde beyaza dönmesin diye daha doygun. */
export function spillColor(o: Ornament) {
  if (o.type === "proje") return "#FF9A1F";
  if (o.type === "yazi") return "#8E6BFF";
  if (o.type === "kaynak") return "#FFC45E";
  return mix(lineOf(o.tier).color, 255, 0.08);
}

function Ball({ id, stops }: { id: string; stops: [string, string][] }) {
  return (
    <radialGradient id={id} cx=".34" cy=".28" r=".82">
      {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
    </radialGradient>
  );
}

/** Bütün süslerin paylaştığı degradeler, sayfada bir kez durur. */
export function ArtDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        {LINES.map((l) => (
          <Ball key={l.code} id={`g-${l.code}`} stops={[["0", mix(l.color, 255, 0.55)], [".28", mix(l.color, 255, 0.14)], [".62", l.color], ["1", mix(l.color, 0, 0.62)]]} />
        ))}
        <Ball id="g-ivory" stops={[["0", "#FFFFFF"], [".45", "#F6F0E6"], [".78", "#CDBFA9"], ["1", "#7D6C58"]]} />
        <Ball id="g-bulb" stops={[["0", "#FFF6DC"], [".3", "#FFD183"], [".64", "#FFB84D"], ["1", "#9A5610"]]} />
        <Ball id="g-lav" stops={[["0", "#FFFFFF"], [".35", "#DED3FF"], [".7", "#C9B8FF"], ["1", "#7B68B8"]]} />
        <linearGradient id="g-gold" x1="0" x2="1"><stop offset="0" stopColor="#8A5F16" /><stop offset=".3" stopColor="#FFE9A8" /><stop offset=".55" stopColor="#E0AC3E" /><stop offset="1" stopColor="#6B470E" /></linearGradient>
        <linearGradient id="g-rim" x1="0" y1="0" x2="1" y2="1"><stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#FFD9A0" stopOpacity=".75" /></linearGradient>
        <linearGradient id="g-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFE2A0" stopOpacity=".85" /><stop offset="1" stopColor="#FFC766" stopOpacity="0" /></linearGradient>
        <clipPath id="c-ball"><circle cx="24" cy="28" r="17" /></clipPath>
      </defs>
    </svg>
  );
}

const Cap = ({ y = 8 }: { y?: number }) => (
  <g>
    <circle cx="24" cy={y - 2.4} r="2.7" fill="none" stroke="#E9C063" strokeWidth="1.4" />
    <path d={`M19.4 ${y + 0.6}h9.2l.9 4.6q-5.5 1.7-11 0z`} fill="url(#g-gold)" />
    <path d={`M20.8 ${y + 1}v4M24 ${y + 1}v4.6M27.2 ${y + 1}v4`} stroke="#6B470E" strokeOpacity=".5" strokeWidth=".6" />
  </g>
);
const Gloss = () => (
  <>
    <circle cx="24" cy="28" r="16.2" fill="none" stroke="url(#g-rim)" strokeWidth="1.5" />
    <ellipse cx="17.6" cy="19.8" rx="5.4" ry="3.1" transform="rotate(-38 17.6 19.8)" fill="#fff" opacity=".78" />
    <circle cx="13.4" cy="26" r="1.2" fill="#fff" opacity=".6" />
  </>
);

export function starPath(cx: number, cy: number, R: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r : R;
    return [cx + Math.cos(a) * q, cy + Math.sin(a) * q] as const;
  });
}
const SMALL_STAR = starPath(24, 28.5, 18, 9.6).map((p) => p.map((n) => n.toFixed(2)).join(" ")).join("L");

export function OrnamentArt({ type, line }: { type: Ornament["type"]; line: string }) {
  return (
    <svg className="art" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {type === "konu" && (
        <>
          <circle cx="24" cy="28" r="17" fill={`url(#g-${line})`} />
          <circle cx="24" cy="28.6" r="6.3" fill="#1B1522" fillOpacity=".28" />
          <circle cx="24" cy="28" r="6.3" fill="none" stroke="#fff" strokeWidth="3.6" />
          <Gloss />
          <Cap />
        </>
      )}
      {type === "kaynak" && (
        <>
          <circle cx="24" cy="28" r="17" fill="url(#g-ivory)" />
          <g clipPath="url(#c-ball)" fill="none" stroke="url(#g-gold)">
            <path d="M5 26q19 9 38 0" strokeWidth="5" />
            <path d="M6 19.5q18 7.6 36 0M6 35.5q18 8 36 0" strokeWidth="1.5" />
          </g>
          <Gloss />
          <Cap />
        </>
      )}
      {type === "proje" && (
        <>
          <path d="M24 12.5c-3.4 0-4.6 1.6-5.4 4.6C17.300 21 11.500 24.500 11.500 32A12.500 13 0 0 0 36.500 32C36.500 24.500 30.700 21 29.400 17.100C28.600 14.100 27.400 12.500 24 12.500z" fill="url(#g-bulb)" />
          <path d="M19.500 35.500q1.500-6 2.600-7.500t1.900 1.700 1.900-1.700 2.600 7.500" fill="none" stroke="#FFFBEF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22.700 19.500q-1 3.600-5 7" fill="none" stroke="#fff" strokeWidth="2.700" strokeLinecap="round" opacity=".8" />
          <path d="M34.600 34q-1.600 7-8.600 9" fill="none" stroke="#FFE2AE" strokeWidth="1.200" strokeLinecap="round" opacity=".8" />
          <path d="M19 6.500h10v7.400q-5 1.800-10 0z" fill="url(#g-gold)" />
          <path d="M19 9q5 1.600 10 0M19 11.500q5 1.600 10 0" stroke="#6B470E" strokeOpacity=".65" strokeWidth=".8" fill="none" />
          <circle cx="24" cy="4.600" r="2.400" fill="none" stroke="#E9C063" strokeWidth="1.300" />
        </>
      )}
      {type === "yazi" && (
        <>
          <path d={`M${SMALL_STAR}Z`} fill="url(#g-lav)" stroke="url(#g-lav)" strokeWidth="4" strokeLinejoin="round" />
          <path d="M24 28.500L24 11M24 28.500L41 23M24 28.500L34.500 43M24 28.500L13.500 43M24 28.500L7 23" stroke="#fff" strokeOpacity=".45" strokeWidth=".9" />
          <path d="M24 28.500L29.600 20.700L41 23zM24 28.500L33.200 31.500L34.500 43zM24 28.500L24 38L13.500 43z" fill="#4A3A86" opacity=".2" />
          <path d="M20.500 19.500l-1.600 3.200-4.600.9" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" opacity=".85" />
          <Cap y={5.500} />
        </>
      )}
    </svg>
  );
}

/** Tepedeki yıldız: her yüzeyi ayrı ışık alan on parça. */
export function TopStar() {
  const pts = starPath(50, 52, 46, 19);
  return (
    <svg className="art block h-full w-full overflow-visible" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {pts.map((p, i) => {
        const q = pts[(i + 1) % 10];
        const nx = (p[0] + q[0]) / 2 - 50;
        const ny = (p[1] + q[1]) / 2 - 52;
        const facing = -(nx * 0.6 + ny * 0.8) / 30;
        const v = Math.max(0, Math.min(1, 0.5 + facing * 0.34 + (i % 2 ? 0.2 : -0.16)));
        const from = [122, 74, 14];
        const mid = [240, 178, 62];
        const to = [255, 246, 208];
        const c = v < 0.5 ? from.map((f, j) => f + (mid[j] - f) * v * 2) : mid.map((f, j) => f + (to[j] - f) * (v - 0.5) * 2);
        const fill = `rgb(${c.map(Math.round).join(",")})`;
        return <path key={i} d={`M50 52L${p.join(" ")}L${q.join(" ")}Z`} fill={fill} stroke={fill} strokeWidth=".7" strokeLinejoin="round" />;
      })}
      <circle cx="46" cy="45" r="2.200" fill="#fff" opacity=".9" />
    </svg>
  );
}

const BOXES = [
  { front: "#E79A34", side: "#8A4F12", top: "#FFCB7A", ribbon: "#F6F0E6", shade: "#BFB19C" },
  { front: "#A892E6", side: "#5A4794", top: "#DCD0FF", ribbon: "#FFB84D", shade: "#B0701A" },
  { front: "#E6DBC8", side: "#8F8069", top: "#FFFAF0", ribbon: "#C9A227", shade: "#7D6212" },
];
export function GiftArt({ n }: { n: number }) {
  const b = BOXES[n - 1];
  return (
    <svg className="art block h-full w-full overflow-visible" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <g className="inside">
        <path d="M6 30l12-7h38l-12 7z" fill="#3A1008" />
        <path d="M10 29.500l9.500-5.300h32l-9 5.300z" fill="#FFD98A" />
        <path className="beam" d="M8 30L-6-14H68L52 24z" fill="url(#g-beam)" />
      </g>
      <path d="M6 30h38v30H6z" fill={b.front} />
      <path d="M44 30l12-7v29l-12 8z" fill={b.side} />
      <path d="M20 30h9v30h-9z" fill={b.ribbon} />
      <path d="M48.500 27.400l3.500-2v29.300l-3.500 2.300z" fill={b.shade} />
      <path d="M6 30h8v30H6z" fill="#fff" opacity=".12" />
      <g className="lid">
        <path d="M6 34h38l12-7v4l-12 7H6z" fill="#1B1522" opacity=".22" />
        <path d="M3 25h42v9H3z" fill={b.front} /><path d="M3 25h42v1.600H3z" fill="#fff" opacity=".35" />
        <path d="M45 25l13-8v9l-13 8z" fill={b.side} />
        <path d="M3 25l13-8h42l-13 8z" fill={b.top} />
        <path d="M19 25h11v9H19zM19 25l13-8h11l-13 8z" fill={b.ribbon} />
        <path d="M8 20.700h44l4-2.500H12z" fill={b.ribbon} opacity=".9" />
        <path d="M31 20C22 21 14 15 18 8.500c4-5 12 3 13 11.500zM31 20c9 1 17-5 13-11.500C40 3.500 32 11.500 31 20z" fill={b.ribbon} stroke={b.shade} strokeWidth="1.200" />
        <path d="M31 20c-5-1-9-4-9-7.500M31 20c5-1 9-4 9-7.500" fill="none" stroke={b.shade} strokeWidth="1.400" />
        <ellipse cx="31" cy="19" rx="4" ry="3.200" fill={b.ribbon} stroke={b.shade} strokeWidth="1" />
      </g>
    </svg>
  );
}

/** Süsün camında ara sıra çakan yıldız parıltısı. */
export const Glint = () => (
  <svg className="glint" viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
    <path d="M0-20Q1-1 20 0Q1 1 0 20Q-1 1-20 0Q-1-1 0-20z" fill="#fff" />
    <circle r="3.200" fill="#fff" />
  </svg>
);
