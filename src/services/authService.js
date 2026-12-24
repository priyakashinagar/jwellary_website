import { http } from "./http";

// Response contract: { user } for profile / login / verify-otp, { items } for address lists, { address } for one address.

export const authService = {
  register: data => http("/auth/register", { method: "POST", body: data }),
  verifyOtp: (email, otp) => http("/auth/verify-otp", { method: "POST", body: { email, otp } }),
  resendOtp: email => http("/auth/resend-otp", { method: "POST", body: { email } }),
  login: (email, password) => http("/auth/login", { method: "POST", body: { email, password } }),
  logout: () => http("/auth/logout", { method: "POST" }),
  forgotPassword: email => http("/auth/forgot-password", { method: "POST", body: { email } }),
  resetPassword: (token, password) => http("/auth/reset-password", { method: "POST", body: { token, password } }),
  profile: () => http("/auth/profile").then(r => r.user),
  updateProfile: data => http("/auth/profile", { method: "PUT", body: data }).then(r => r.user),
  changePassword: (currentPassword, newPassword) => http("/auth/change-password", { method: "PUT", body: { currentPassword, newPassword } })
};

export const addressService = {
  list: () => http("/addresses").then(r => r.items),
  create: data => http("/addresses", { method: "POST", body: data }).then(r => r.address),
  update: (id, data) => http(`/addresses/${id}`, { method: "PUT", body: data }).then(r => r.address),
  remove: id => http(`/addresses/${id}`, { method: "DELETE" }),
  setDefault: id => http(`/addresses/${id}/default`, { method: "PUT" })
};
