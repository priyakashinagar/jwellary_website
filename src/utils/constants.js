export const SORT_OPTIONS = [
  ["featured", "Featured"],
  ["price_asc", "Price: Low to High"],
  ["price_desc", "Price: High to Low"],
  ["newest", "Newest First"],
  ["bestselling", "Best Selling"],
  ["popularity", "Popularity"]
];

export const PRICE_PRESETS = [
  { label: "Under ₹10,000", min: "", max: 10000 },
  { label: "₹10,000 – ₹50,000", min: 10000, max: 50000 },
  { label: "₹50,000 – ₹1,00,000", min: 50000, max: 100000 },
  { label: "Above ₹1,00,000", min: 100000, max: "" }
];

export const DISCOUNT_OPTIONS = [5, 10, 20];

export const PAGE_SIZE = 12;

export const ORDER_STATUS = {
  pending: { label: "Pending", tone: "warn" },
  confirmed: { label: "Confirmed", tone: "info" },
  processing: { label: "Processing", tone: "info" },
  packed: { label: "Packed", tone: "info" },
  shipped: { label: "Shipped", tone: "info" },
  out_for_delivery: { label: "Out for Delivery", tone: "info" },
  delivered: { label: "Delivered", tone: "ok" },
  cancelled: { label: "Cancelled", tone: "bad" },
  return_requested: { label: "Return Requested", tone: "warn" },
  returned: { label: "Returned", tone: "muted" },
  refunded: { label: "Refunded", tone: "muted" }
};

// The normal journey shown in the tracking timeline
export const ORDER_FLOW = ["pending", "confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered"];

export const CANCELLABLE = ["pending", "confirmed", "processing"];

export const PAYMENT_STATUS = {
  pending: "Payment pending", paid: "Paid", failed: "Payment failed", refunded: "Refunded", partially_refunded: "Partially refunded", cod: "Pay on delivery"
};

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal"
];
