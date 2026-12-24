// Single entry point for all backend calls
export { addressService, authService } from "./authService";
export { catalogService } from "./catalogService";
export { contentService } from "./contentService";
export { API_URL, ApiError, apiUrl, http } from "./http";
export { cartService, couponService, orderService, paymentService, reviewService, wishlistService } from "./shopService";
