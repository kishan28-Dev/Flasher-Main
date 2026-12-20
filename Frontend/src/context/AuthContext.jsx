import { createContext, useState, useContext, useEffect } from "react";
import api from "../api";
import { useCart } from "./CartContext";
import { useWishlist } from "./WishlistContext";

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // To check initial auth status

  // Get the fetch/clear functions from the other contexts
  const { fetchCart, clearCart } = useCart();
  const { fetchWishlist, clearWishlist } = useWishlist();

  // This effect runs on initial app load to check for an existing session
  useEffect(() => {
    const checkUserStatus = async () => {
      try {
        const response = await api.get("/users/current-user");
        if (response.data.success) {
          setUser(response.data.data);
          setIsAuthenticated(true);
          // User is logged in, fetch their data in parallel
          await Promise.all([fetchCart(), fetchWishlist()]);
        }
      } catch (error) {
        // User is not logged in or token is invalid
        setUser(null);
        setIsAuthenticated(false);
        // Ensure any stale data is cleared
        clearCart();
        clearWishlist();
      } finally {
        setLoading(false);
      }
    };
    checkUserStatus();
  }, []); // Note: Empty dependency array means this runs only once on mount

  const login = async (credentials) => {
    const response = await api.post("/users/login", credentials);
    if (response.data.success) {
      setUser(response.data.data.user);
      setIsAuthenticated(true);
      // After successful login, fetch all user-specific data
      await Promise.all([fetchCart(), fetchWishlist()]);
    }
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post("/users/logout");
    } catch {
      // Even if the server call fails, log out on this device.
    }
    setUser(null);
    setIsAuthenticated(false);
    // After logout, clear all user-specific data
    clearCart();
    clearWishlist();
  };
  
  const register = async (formData) => {
    // FormData is used for multipart requests (i.e., with file uploads)
    const response = await api.post("/users/register", formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    // The server now logs the new user in straight away.
    if (response.data.success && response.data.data?.user) {
      setUser(response.data.data.user);
      setIsAuthenticated(true);
      await Promise.all([fetchCart(), fetchWishlist()]);
    }
    return response.data;
  }

  const updateAccountDetails = async (details) => {
    const response = await api.patch("/users/update-account", details);
    if (response.data.success) {
      setUser(response.data.data); // Update user state locally
    }
    return response.data;
  };

  const changePassword = async (passwords) => {
    const response = await api.post("/users/change-password", passwords);
    return response.data;
  };

  const updateAvatar = async (formData) => {
    const response = await api.patch("/users/avatar", formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (response.data.success) {
      setUser(response.data.data); // Update user state locally with new avatar
    }
    return response.data;
  };
  
  const value = {
    user,
    isAuthenticated,
    isAdmin: user?.role === "ADMIN",
    loading,
    login,
    register,
    logout,
    updateAccountDetails, // Expose new function
    changePassword,       // Expose new function
    updateAvatar,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};