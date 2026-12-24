import { apiUrl, http } from "./http";

// Response contract (backend phase implements these):
//   cart / wishlist → { items }   orders list → { items, total, page, pages }   single order → { order }
//   coupon validate → { code, discount, description }   payment create-order → { key, amount, currency, razorpayOrderId }
// Methods below unwrap single-resource responses so pages receive the object directly.

// Server-side cart & wishlist (logged-in customers)
export const cartService = {
  get: () => http("/cart"),
  add: ({ productId, qty, size, variant }) => http("/cart/add", { method: "POST", body: { productId, qty, size, variant } }),
  update: (itemId, qty) => http("/cart/update", { method: "PUT", body: { itemId, qty } }),
  remove: itemId => http("/cart/remove", { method: "DELETE", body: { itemId } }),
  clear: () => http("/cart/clear", { method: "DELETE" })
};

export const wishlistService = {
  get: () => http("/wishlist"),
  add: productId => http("/wishlist/add", { method: "POST", body: { productId } }),
  remove: productId => http("/wishlist/remove", { method: "DELETE", body: { productId } })
};

export const couponService = {
  // items: [{ productId, qty }] — the server works out eligibility and the discount amount
  validate: (code, items) => http("/coupons/validate", { method: "POST", body: { code, items } })
};

export const orderService = {
  // { items?, addressId, billingAddress, paymentMethod, couponCode, idempotencyKey }
  place: payload => http("/orders", { method: "POST", body: payload }).then(r => r.order),
  myOrders: query => http("/orders/my-orders", { query }),
  get: id => http(`/orders/${encodeURIComponent(id)}`).then(r => r.order),
  cancel: (id, reason) => http(`/orders/${encodeURIComponent(id)}/cancel`, { method: "PUT", body: { reason } }).then(r => r.order),
  requestReturn: (id, payload) => http(`/orders/${encodeURIComponent(id)}/return`, { method: "POST", body: payload }).then(r => r.order),
  track: (orderNumber, contact) => http(`/orders/track/${encodeURIComponent(orderNumber)}`, { query: { contact } }).then(r => r.order),
  invoiceUrl: id => apiUrl(`/orders/${encodeURIComponent(id)}/invoice`)
};

export const paymentService = {
  createOrder: orderId => http("/payment/create-order", { method: "POST", body: { orderId } }),
  verify: payload => http("/payment/verify", { method: "POST", body: payload }),
  // Lets the server record a cancelled / failed checkout attempt
  failed: payload => http("/payment/failed", { method: "POST", body: payload })
};

export const reviewService = {
  forProduct: id => http(`/reviews/${encodeURIComponent(id)}`),
  create: payload => http("/reviews", { method: "POST", body: payload })
};
