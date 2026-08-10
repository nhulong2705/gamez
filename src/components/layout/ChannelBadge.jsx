import { Store, ShoppingBag } from "lucide-react";
import { C } from "@/lib/design-tokens";

export default function ChannelBadge({ channel }) {
  const isWeb = channel === "Website online";
  return (
    <span
      style={{
        display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700,
        color: isWeb ? C.caramel : C.inkSoft, background: isWeb ? C.caramelSoft : C.inkFaint,
        padding: "3px 9px", borderRadius: 6,
      }}
    >
      {isWeb ? <Store size={11} /> : <ShoppingBag size={11} />}
      {isWeb ? "Website" : "Tại quầy"}
    </span>
  );
}
