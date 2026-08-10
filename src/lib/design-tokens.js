// Design tokens — VPP Minh Kim brand. Ported verbatim from the original
// single-file artifact (vpp-quan-ly-ban-hang.jsx). Keep using these tokens
// for any new UI instead of hardcoding hex values — see CLAUDE.md's
// "Conventions" section.
export const C = {
  paper: "#F8F8F6",
  paperAlt: "#F1EFE7",
  cream: "#EADBC8",
  creamSoft: "#F6EFE3",
  ink: "#14213D",
  inkSoft: "#40607A",
  inkFaint: "#E9ECF2",
  mint: "#2E8E7C",
  mintSoft: "#E1F2ED",
  gold: "#C6870C",
  goldSoft: "#FCF1D9",
  coral: "#CC4C60",
  coralSoft: "#F9E9EC",
  plum: "#40607A",
  plumSoft: "#E9EEF2",
  border: "#E1DED4",
  borderStrong: "#CFC9B8",
  text: "#1B2333",
  muted: "#5E6B7A",
  caramel: "#A9762F",
  caramelSoft: "#F6EFE3",
  rust: "#8A5A2B",
  rustSoft: "#F3EADD",
  olive: "#77843B",
  oliveSoft: "#EFF3E1",
};

// per-module colour, like a set of coloured index tabs
export const MOD = {
  dashboard: { fg: C.ink, bg: C.inkFaint },
  products: { fg: C.mint, bg: C.mintSoft },
  orders: { fg: C.gold, bg: C.goldSoft },
  customers: { fg: C.coral, bg: C.coralSoft },
  reports: { fg: C.plum, bg: C.plumSoft },
  storefront: { fg: C.caramel, bg: C.caramelSoft },
  purchasing: { fg: C.rust, bg: C.rustSoft },
  promotions: { fg: C.olive, bg: C.oliveSoft },
  staff: { fg: C.ink, bg: C.inkFaint },
};

export const panelStyle = { background: C.paper, border: `1px solid ${C.border}`, borderRadius: 12, padding: 18, boxShadow: "0 1px 0 rgba(35,42,61,0.02)" };
export const panelTitleStyle = { fontFamily: "Poppins, sans-serif", fontSize: 15.5, fontWeight: 700, color: C.ink, marginBottom: 12 };

export const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  fontFamily: "Inter, sans-serif",
  fontSize: 14,
  padding: "9px 11px",
  borderRadius: 7,
  border: `1.5px solid ${C.borderStrong}`,
  color: C.text,
  background: C.paper,
  outline: "none",
};
