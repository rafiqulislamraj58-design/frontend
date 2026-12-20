export const money = (n) => `৳ ${Number(n || 0).toLocaleString("en-US")}`;

export const loc = (obj, lang) => {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return obj[lang] || obj[lang === "bn" ? "en" : "bn"] || "";
};

export const fmtDate = (d, lang) =>
  d ? new Date(d).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", { dateStyle: "medium", timeStyle: "short" }) : "";

export const effPrice = (v) => (v.discountPrice != null && v.discountPrice < v.price ? v.discountPrice : v.price);

export const activeVariants = (p) => (p.variants || []).filter((v) => v.isActive !== false);
export const minVariant = (p) => {
  const vs = activeVariants(p);
  return vs.length ? vs.reduce((a, b) => (effPrice(b) < effPrice(a) ? b : a)) : null;
};
export const allOut = (p) => activeVariants(p).every((v) => v.stock <= 0);

export const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;

export const STATUS = {
  pending: { color: "bg-yellow-100 text-yellow-800", bn: "অ্যাপ্রুভালের অপেক্ষায়", en: "Awaiting approval" },
  confirmed: { color: "bg-blue-100 text-blue-800", bn: "অ্যাপ্রুভড", en: "Approved" },
  processing: { color: "bg-purple-100 text-purple-800", bn: "প্রস্তুত হচ্ছে", en: "Processing" },
  shipped: { color: "bg-indigo-100 text-indigo-800", bn: "পথে আছে", en: "Shipped" },
  delivered: { color: "bg-green-100 text-green-800", bn: "ডেলিভারড", en: "Delivered" },
  cancelled: { color: "bg-red-100 text-red-800", bn: "বাতিল", en: "Cancelled" },
};
export const STATUS_ORDER = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
// Admin next steps (section 7 of the SRS)
export const NEXT_ACTIONS = {
  pending: ["approve", "reject"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};
