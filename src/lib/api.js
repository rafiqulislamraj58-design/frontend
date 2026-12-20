import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  withCredentials: true,
});

let onAuthFail = () => {};
export const setAuthFailHandler = (fn) => { onAuthFail = fn; };

let refreshing = null;
const SKIP = ["/auth/refresh", "/auth/login", "/auth/register"];

// One refresh at a time; all queued 401s wait for it, then retry once.
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    if (status === 401 && original && !original._retry && !SKIP.some((p) => original.url?.includes(p))) {
      original._retry = true;
      try {
        refreshing = refreshing || api.post("/auth/refresh").finally(() => { refreshing = null; });
        await refreshing;
        return api(original);
      } catch {
        onAuthFail();
      }
    }
    return Promise.reject(error);
  }
);

export const unwrap = (res) => res.data?.data;

// Friendly message for any failure
export function errorMessage(error, t) {
  if (!error.response) return t("err.network", "Network error. Check your connection and try again.");
  const s = error.response.status;
  if (s === 429) return t("err.rate", "Too many attempts. Please try again in a little while.");
  if (s >= 500) return error.response.data?.message && s === 503 ? error.response.data.message : t("err.server", "Something went wrong on our side. Please try again.");
  return error.response.data?.message || t("err.generic", "Something went wrong.");
}

export const fieldErrors = (error) => error?.response?.data?.details?.fieldErrors || {};
export const statusOf = (error) => error?.response?.status;
