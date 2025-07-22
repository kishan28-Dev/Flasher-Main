import { createContext, useState, useContext, useEffect } from "react";
import api from "../api";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null); // Will hold { cart: { items: [] }, cartTotalPrice: 0 }
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  const fetchCart = async () => {
    if (isAuthenticated) {
      setLoading(true);
      try {
        const response = await api.get("/cart/");
        setCart(response.data.data);
      } catch (error) {
        console.error("Failed to fetch cart", error);
        setCart(null);
      } finally {
        setLoading(false);
      }
    } else {
      setCart(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [isAuthenticated]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) return { success: false, message: "Please log in." };
    try {
      await api.post("/cart/", { productId, quantity });
      // Refetch the cart to get the most up-to-date state including total price
      await fetchCart();
      return { success: true, message: "Item added to cart!" };
    } catch (error) {
      console.error("Failed to add item to cart", error);
      return {
        success: false,
        message: error.response?.data?.message || "An error occurred",
      };
    }
  };

  const removeFromCart = async (productId) => {
    if (!isAuthenticated) return { success: false, message: "Please log in." };
    try {
      await api.delete(`/cart/item/${productId}`);
      await fetchCart();
      return { success: true, message: "Item removed from cart." };
    } catch (error) {
      console.error("Failed to remove item from cart", error);
      return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  };

  const value = {
    cart,
    cartItemCount: cart?.cart?.items?.length || 0,
    loading,
    addToCart,
    removeFromCart,
    fetchCart, // Expose fetchCart for manual refetching
  };

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
};