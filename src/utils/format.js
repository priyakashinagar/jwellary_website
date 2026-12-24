export const inr = n => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");

// Sized image URL. Works for Unsplash (w=) and Cloudinary (/upload/w_…/) URLs; others pass through.
export function imgUrl(url, w = 800) {
  if (!url) return "";
  if (url.includes("images.unsplash.com")) return `${url}${url.includes("?") ? "&" : "?"}w=${w}`;
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) return url.replace("/upload/", `/upload/w_${w},f_auto,q_auto/`);
  return url;
}

export const productImage = (p, w) => imgUrl(p?.images?.[0]?.url || p?.image, w);

export const discountOf = p =>
  p?.regularPrice > p?.sellingPrice ? Math.round(((p.regularPrice - p.sellingPrice) / p.regularPrice) * 100) : 0;

export const formatDate = (d, opts = { day: "numeric", month: "short", year: "numeric" }) =>
  d ? new Date(d).toLocaleDateString("en-IN", opts) : "";

export const formatDateTime = d =>
  d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "";

export const titleCase = s => String(s || "").replace(/(^|[\s-])\w/g, m => m.toUpperCase());

export const pluralize = (n, word, plural = `${word}s`) => `${n} ${n === 1 ? word : plural}`;

// "Gold weight" / "Silver weight" / "Metal weight" depending on material
export const weightLabel = material =>
  material === "gold" ? "Gold Weight" : material === "silver" ? "Silver Weight" : "Metal Weight";

export const stockStatus = stock =>
  stock <= 0 ? { key: "out", label: "Out of stock" }
  : stock <= 3 ? { key: "low", label: `Only ${stock} left` }
  : { key: "in", label: "In stock" };
