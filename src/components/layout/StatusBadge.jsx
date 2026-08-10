import Badge from "@/components/ui/Badge";

export default function StatusBadge({ status }) {
  const tone = status === "Hoàn thành" ? "mint" : status === "Đã hủy" ? "coral" : "gold";
  return <Badge tone={tone}>{status}</Badge>;
}
