// Client-side validation (the backend validates again — never trust the browser)
export const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
export const isMobile = v => /^[6-9][0-9]{9}$/.test(String(v).replace(/\D/g, "").slice(-10));

/** Returns an error message, or "" when the password is strong enough. */
export function passwordError(pw) {
  if (!pw || pw.length < 8) return "Use at least 8 characters";
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return "Include at least one letter and one number";
  return "";
}

/** 0–4 strength score for the strength meter. */
export function passwordScore(pw = "") {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return s;
}
