// Backend URL. Empty in development: Vite proxies /api to the backend (see vite.config.js).
export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const toQuery = query => {
  if (!query) return "";
  const qs = new URLSearchParams(
    Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length))
      .map(([k, v]) => [k, Array.isArray(v) ? v.join(",") : String(v)])
  ).toString();
  return qs ? `?${qs}` : "";
};

// JSON request to the backend. Auth uses an httpOnly cookie, so credentials are always sent.
export async function http(path, { method = "GET", body, query, signal } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}/api${path}${toQuery(query)}`, {
      method,
      signal,
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError("Can't reach the server. Please check your internet connection and try again.", 0);
  }
  // A misconfigured host can answer /api with the HTML app shell — never hand that to the UI as data
  if (!res.headers.get("content-type")?.includes("application/json")) {
    throw new ApiError("Our store is temporarily unavailable. Please try again in a few minutes.", res.status || 503);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || `Something went wrong (${res.status})`, res.status, data);
  return data;
}

export const apiUrl = path => `${API_URL}/api${path}`;
