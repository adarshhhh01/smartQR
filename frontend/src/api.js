import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const configuredPublicBase = import.meta.env.VITE_PUBLIC_BASE_URL?.trim();
const browserOrigin = window.location.origin;
const browserHost = window.location.hostname;
const isLocalhost = (value) => {
  try {
    return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(new URL(value).hostname);
  } catch {
    return false;
  }
};
const isPrivateLanHost = (host) =>
  /^192\.168\.\d+\.\d+$/.test(host) ||
  /^10\.\d+\.\d+\.\d+$/.test(host) ||
  /^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(host);

const rawApiUrl =
  isLocalhost(configuredApiUrl) && isPrivateLanHost(browserHost)
    ? configuredApiUrl.replace(/^(https?:\/\/)(localhost|127\.0\.0\.1|\[::1\])/, `$1${browserHost}`)
    : configuredApiUrl;

export const API_URL = rawApiUrl.replace(/\/+$/, "");

// A local development URL can be baked into a production Vite build. In that
// case, use the deployed site's actual origin for universal, QR, and NFC URLs.
const publicBase =
  configuredPublicBase && !(isLocalhost(configuredPublicBase) && !isLocalhost(browserOrigin))
    ? configuredPublicBase
    : browserOrigin;

export const PUBLIC_BASE = publicBase.replace(/\/+$/, "");

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("smartqr_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    if (error.response?.status === 401 && !requestUrl.includes("/auth/login")) {
      localStorage.removeItem("smartqr_token");
      if (window.location.pathname.startsWith("/admin") && window.location.pathname !== "/admin/login") {
        window.location.replace("/admin/login");
      }
    }
    return Promise.reject(error);
  }
);

export default api;
