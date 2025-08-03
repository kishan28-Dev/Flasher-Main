import { createContext, useState, useContext, useCallback } from "react";
import api from "../api";

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  // This ensures fetchCart is a stable function
  const fetchCart = useCallback(async () => {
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
  }, []); // Empty array means it's created only once.

  // This is also a stable function because it has no dependencies
  const clearCart = useCallback(() => {
    setCart(null);
  }, []);

  // For these, we depend on fetchCart, which is now stable.
  const addToCart = useCallback(async (productId, quantity = 1) => {
    try {
      await api.post("/cart/", { productId, quantity });
      await fetchCart();
      return { success: true, message: "Item added to cart!" };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  }, [fetchCart]);

  const removeFromCart = useCallback(async (productId) => {
    try {
      await api.delete(`/cart/item/${productId}`);
      await fetchCart();
      return { success: true, message: "Item removed from cart." };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  }, [fetchCart]);

  const updateCartItemQuantity = useCallback(async (productId, quantity) => {
    try {
        await api.patch('/cart/item', { productId, quantity });
        await fetchCart();
        return { success: true, message: "Cart updated." };
    } catch (error) {
        return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  }, [fetchCart]);

  const value = {
    cart,
    cartItemCount: cart?.cart?.items?.length || 0,
    loading,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    fetchCart,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
};