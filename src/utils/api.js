import { clearAuth, getAccessToken, getStoredAuth, saveAuth } from "./auth";

export const API_BASE_URL = (process.env.REACT_APP_API_URL || "http://localhost:4000/api").replace(
  /\/$/,
  "",
);

let isRefreshing = false;
let refreshPromise = null;

async function attemptRefresh() {
  const stored = getStoredAuth();
  const refreshToken = stored?.session?.refreshToken;

  if (!refreshToken) return false;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) return false;

    const payload = await res.json();
    if (!payload?.data?.session?.accessToken) return false;

    // Merge new session while keeping existing profile data
    saveAuth({
      ...stored,
      ...payload.data,
      session: payload.data.session,
    });

    return true;
  } catch {
    return false;
  }
}

export async function apiRequest(path, options = {}) {
  // rawBody: send as-is (FormData, Blob, etc.) without JSON serialisation
  const { method = "GET", body, rawBody, auth = false } = options;
  const isFormData = body instanceof FormData || rawBody instanceof FormData;
  const effectiveBody = rawBody ?? body;

  const buildHeaders = () => {
    const headers = {};
    // Don't set Content-Type for FormData — let the browser add the multipart boundary
    if (!isFormData && effectiveBody !== undefined) headers["Content-Type"] = "application/json";
    if (auth) {
      const token = getAccessToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  };

  const serialiseBody = () => {
    if (!effectiveBody) return undefined;
    if (rawBody) return rawBody; // pass through unchanged (FormData / Blob)
    if (body instanceof FormData) return body;
    return JSON.stringify(body);
  };

  const doFetch = () =>
    fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: buildHeaders(),
      body: serialiseBody(),
    });

  let response = await doFetch();

  // Auto-refresh on 401 (expired token) — try once
  if (response.status === 401 && auth) {
    // Deduplicate concurrent refresh attempts
    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = attemptRefresh().finally(() => {
        isRefreshing = false;
        refreshPromise = null;
      });
    }

    const refreshed = await refreshPromise;

    if (refreshed) {
      // Retry original request with new token
      response = await doFetch();
    } else {
      // Refresh failed → clear session and redirect to login
      clearAuth();
      window.location.href = "/connexion";
      throw new Error("Session expirée. Redirection vers la connexion…");
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    const err = new Error(payload?.message || "Une erreur est survenue.");
    if (payload?.details) err.details = payload.details;
    throw err;
  }

  return payload;
}
