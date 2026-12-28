// Đổi số sang chữ tiếng Việt để giọng đọc của loa không lẫn tiếng Anh, tiếng Trung
const DIGITS = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
const UNITS = ["", " nghìn", " triệu", " tỷ", " nghìn tỷ"];

// Đọc rời từng chữ số: dùng cho số xổ số
function readDigits(text) {
  return [...String(text).replace(/\D/g, "")].map((d) => DIGITS[d]).join(" ");
}

function readGroup(n, full) {
  const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, u = n % 10;
  const out = [];
  if (h || full) out.push(DIGITS[h], "trăm");
  if (t > 1) out.push(DIGITS[t], "mươi");
  else if (t === 1) out.push("mười");
  else if (u && (h || full)) out.push("linh");
  if (u === 1 && t > 1) out.push("mốt");
  else if (u === 5 && t > 0) out.push("lăm");
  else if (u === 4 && t > 1) out.push("tư");
  else if (u) out.push(DIGITS[u]);
  return out.join(" ");
}

function readNumber(value) {
  let n = Math.floor(Math.abs(Number(value)));
  if (!n) return "không";
  const groups = [];
  for (; n; n = Math.floor(n / 1000)) groups.push(n % 1000);
  return groups
    .map((g, i) => (g ? readGroup(g, i < groups.length - 1) + UNITS[i] : ""))
    .reverse()
    .filter(Boolean)
    .join(" ");
}

// Đổi các số tiền dạng "26.390 đ/lít" và tuổi vàng "9999" trong mọi chuỗi của kết quả
function speakMoney(value) {
  if (typeof value === "string") {
    return value
      .replace(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,00)?\s*đ(\/lượng|\/lít)?(?![\p{L}\d])/gu,
        (_, num, unit) => `${readNumber(num.replace(/\./g, ""))} đồng${unit ? " một " + unit.slice(1) : ""}`)
      .replace(/999\.9|9999/g, "bốn số chín");
  }
  if (Array.isArray(value)) return value.map(speakMoney);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, speakMoney(v)]));
  }
  return value;
}

module.exports = { readDigits, readNumber, speakMoney };
