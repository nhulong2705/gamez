import { C } from "@/lib/design-tokens";

// Decorative "ruler" rule — a strip of tick marks, like a stationery ruler.
export default function RulerRule({ color = C.borderStrong }) {
  return (
    <div
      style={{
        height: 10,
        marginBottom: 20,
        backgroundImage: `repeating-linear-gradient(90deg, ${color} 0, ${color} 1px, transparent 1px, transparent 8px)`,
        backgroundSize: "100% 6px",
        backgroundPosition: "left top",
        backgroundRepeat: "no-repeat",
        opacity: 0.55,
      }}
    />
  );
}
