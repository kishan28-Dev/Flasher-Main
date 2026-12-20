import { createContext, useState, useContext } from "react";
import api from "../api";

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

const errorResult = (error) => ({
  success: false,
  message: error.response?.data?.message || "An error occurred",
});

export const CartProvider = ({ children }) => {
  // Shape from the server: { cart: { items: [...] }, cartTotalPrice, itemCount }
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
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
  };

  const clearCart = () => setCart(null);

  // Every cart call returns the full updated cart, so no second request is needed.
  const addToCart = async (productId, quantity = 1, size) => {
    try {
      const response = await api.post("/cart/", { productId, quantity, size });
      setCart(response.data.data);
      return { success: true, message: "Item added to cart!" };
    } catch (error) {
      return errorResult(error);
    }
  };

  const updateQuantity = async (productId, size, quantity) => {
    try {
      const response = await api.patch("/cart/item", { productId, size, quantity });
      setCart(response.data.data);
      return { success: true };
    } catch (error) {
      return errorResult(error);
    }
  };

  const removeFromCart = async (productId, size) => {
    try {
      const query = size ? `?size=${encodeURIComponent(size)}` : "";
      const response = await api.delete(`/cart/item/${productId}${query}`);
      setCart(response.data.data);
      return { success: true, message: "Item removed from cart." };
    } catch (error) {
      return errorResult(error);
    }
  };

  const value = {
    cart,
    // Counts pieces (2 shirts = 2), not just lines.
    cartItemCount: cart?.itemCount ?? cart?.cart?.items?.length ?? 0,
    loading,
    addToCart,
    updateQuantity,
    removeFromCart,
    fetchCart, // used by AuthContext
    clearCart, // used by AuthContext
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
