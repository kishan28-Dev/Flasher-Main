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

  const getAllProductsAdmin = async (page = 1) => {
    return await api.get(`/products?page=${page}&limit=50`); // Fetch more for admin view
  };

  const createProduct = async (formData) => {
    return await api.post("/products/create", formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  };

  const updateProduct = async (productId, data) => {
    return await api.patch(`/products/${productId}`, data);
  };
  
  const deleteProduct = async (productId) => {
    return await api.delete(`/products/${productId}`);
  };

  const getAllCategories = async () => {
    return await api.get("/categories/");
  };


  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    updateAccountDetails,
    changeCurrentPassword,
    updateUserAvatar,
    getAllUsers,
    // +++ EXPORT NEW ADMIN FUNCTIONS +++
    getAllProductsAdmin,
    createProduct,
    updateProduct,
    deleteProduct,
    getAllCategories,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};