export type View =
  | { kind: "isik"; id: number }
  | { kind: "yildiz" }
  | { kind: "hediye"; id: number }
  | { kind: "hat"; tier: number };

export const viewKey = (v: View) => (v.kind === "yildiz" ? "yildiz" : v.kind === "hat" ? `hat-${v.tier}` : `${v.kind}-${v.id}`);
