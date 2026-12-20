// File: src/api.js
import axios from "axios";

// Empty in development: Vite forwards /api to the backend (see vite.config.js),
// so the browser sees one address and login cookies just work.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  withCredentials: true,
});

// When the access token expires (after 1 day), get a new one with the refresh token
// and try the request again, instead of acting as if the user logged out.
let refreshPromise = null;
const NO_RETRY = ["/users/login", "/users/register", "/users/refresh-token", "/users/logout"];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const url = original?.url || "";

    if (error.response?.status === 401 && original && !original._retried && !NO_RETRY.some((path) => url.endsWith(path))) {
      original._retried = true;
      refreshPromise ??= api.post("/users/refresh-token").finally(() => {
        refreshPromise = null;
      });
      try {
        await refreshPromise;
        return api(original);
      } catch {
        // Refresh failed: the user really is logged out. Fall through to the error below.
      }
    }

    // The silent "am I logged in?" check on page load is expected to fail for guests.
    const isAuthCheck = error.response?.status === 401 && url.endsWith("/users/current-user");
    if (!isAuthCheck) console.error("An API error occurred:", error.response?.data?.message || error.message);

    return Promise.reject(error);
  }
);

export default api;
