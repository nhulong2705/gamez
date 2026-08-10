import Badge from "@/components/ui/Badge";
import { getPaymentInfo } from "@/lib/debt";

export default function PaymentBadge({ order }) {
  const info = getPaymentInfo(order);
  return <Badge tone={info.tone}>{info.label}</Badge>;
}
