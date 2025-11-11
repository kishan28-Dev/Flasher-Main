// File: src/api.js

import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

// --- ADD THIS INTERCEPTOR ---
api.interceptors.response.use(
  // If the response is successful, just return it
  (response) => response,
  // If the response has an error, handle it here
  (error) => {
    // Check if it's the specific, expected error on app load
    const isAuthCheckError =
      error.response?.status === 401 &&
      error.config.url.endsWith("/users/current-user");

    // If it is the silent auth check, we don't need to log it.
    // We just reject the promise so the AuthContext's `catch` block can handle it.
    if (isAuthCheckError) {
      return Promise.reject(error); // Reject silently
    }

    // For all other errors, we can log them or handle them as needed.
    // Rejecting the promise is the default behavior, which will show the error.
    console.error("An API error occurred:", error); // Optional: for debugging other errors
    return Promise.reject(error);
  }
);
// --- END OF INTERCEPTOR ---

export default api;