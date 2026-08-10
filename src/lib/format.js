// Formatting helpers — ported verbatim from the original artifact.
export const fmtVND = (n) =>
  (Number(n) || 0).toLocaleString("vi-VN", { maximumFractionDigits: 0 }) + "₫";

export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

const VI_ONES = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];

function readThreeDigitsVN(num, forceHundred) {
  const hundred = Math.floor(num / 100);
  const ten = Math.floor((num % 100) / 10);
  const unit = num % 10;
  let str = "";
  if (hundred > 0 || forceHundred) {
    str += VI_ONES[hundred] + " trăm ";
    if (ten === 0 && unit > 0) str += "lẻ ";
  }
  if (ten > 1) {
    str += "mươi ".replace("mươi", VI_ONES[ten] + " mươi") + " ";
    if (unit === 1) str += "mốt ";
    else if (unit === 5) str += "lăm ";
    else if (unit > 0) str += VI_ONES[unit] + " ";
  } else if (ten === 1) {
    str += "mười ";
    if (unit === 5) str += "lăm ";
    else if (unit > 0) str += VI_ONES[unit] + " ";
  } else if (unit > 0) {
    str += VI_ONES[unit] + " ";
  }
  return str.trim();
}

export function numberToVietnameseWords(num) {
  num = Math.round(Number(num) || 0);
  if (num === 0) return "Không đồng";
  const units = ["", "nghìn", "triệu", "tỷ"];
  const groups = [];
  let n = num;
  while (n > 0) {
    groups.push(n % 1000);
    n = Math.floor(n / 1000);
  }
  let str = "";
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] === 0) continue;
    str += readThreeDigitsVN(groups[i], i < groups.length - 1) + " " + units[i] + " ";
  }
  str = str.replace(/\s+/g, " ").trim();
  return str.charAt(0).toUpperCase() + str.slice(1) + " đồng";
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const todayISO = () => new Date().toISOString();
export const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};
export const isSameDay = (iso, d2) => new Date(iso).toDateString() === d2.toDateString();
