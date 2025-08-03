import { createContext, useState, useContext, useEffect, useCallback } from "react";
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
  const [loading, setLoading] = useState(true);

  const { fetchCart, clearCart } = useCart();
  const { fetchWishlist, clearWishlist } = useWishlist();

  const checkUserStatus = useCallback(async () => {
      try {
        const response = await api.get("/users/current-user");
        if (response.data.success) {
          setUser(response.data.data);
          setIsAuthenticated(true);
          await Promise.all([fetchCart(), fetchWishlist()]);
        }
      } catch (error) {
        setUser(null);
        setIsAuthenticated(false);
        clearCart();
        clearWishlist();
      } finally {
        setLoading(false);
      }
  }, [fetchCart, fetchWishlist, clearCart, clearWishlist]);

  useEffect(() => {
    checkUserStatus();
  }, [checkUserStatus]);

  const login = async (credentials) => {
    const response = await api.post("/users/login", credentials);
    if (response.data.success) {
      setUser(response.data.data.user);
      setIsAuthenticated(true);
      await Promise.all([fetchCart(), fetchWishlist()]);
    }
    return response.data;
  };

  const logout = async () => {
    await api.post("/users/logout");
    setUser(null);
    setIsAuthenticated(false);
    clearCart();
    clearWishlist();
  };
  
  const register = async (formData) => {
    const response = await api.post("/users/register", formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  // +++ NEW FUNCTIONS FOR PROFILE PAGE +++
  const updateAccountDetails = async (data) => {
      const response = await api.patch("/users/update-account", data);
      if (response.data.success) {
          setUser(response.data.data); // Update user state
      }
      return response.data;
  };
  const changeCurrentPassword = async (data) => {
      return await api.post("/users/change-password", data);
  };
  const updateUserAvatar = async (formData) => {
      const response = await api.patch("/users/avatar", formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (response.data.success) {
          setUser(response.data.data);
      }
      return response.data;
  };
  
  // +++ NEW FUNCTION FOR ADMIN DASHBOARD +++
  const getAllUsers = async () => {
    return await api.get("/users/all-users");
  }

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    // +++ EXPORT NEW FUNCTIONS +++
    updateAccountDetails,
    changeCurrentPassword,
    updateUserAvatar,
    getAllUsers
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};