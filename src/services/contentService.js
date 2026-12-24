import { http } from "./http";

export const contentService = {
  settings: () => http("/settings"),
  banners: placement => http("/banners", { query: { placement } }),
  featuredReviews: () => http("/reviews", { query: { featured: 1 } }),
  checkPincode: pincode => http(`/shipping/check/${encodeURIComponent(pincode)}`),
  contact: payload => http("/contact", { method: "POST", body: payload }),
  subscribe: email => http("/newsletter", { method: "POST", body: { email } })
};
