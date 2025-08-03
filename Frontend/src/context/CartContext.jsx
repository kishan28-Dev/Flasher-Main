import { createContext, useState, useContext, useCallback } from "react";
import api from "../api";

const CartContext = createContext();

export const useCart = () => {
  return useContext(CartContext);
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  // Wrap this in useCallback with an empty dependency array
  // because it doesn't depend on any props or state.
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
  }, []); // <-- Empty dependency array

  const clearCart = () => {
    setCart(null);
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      await api.post("/cart/", { productId, quantity });
      // Refetch the cart to get the most up-to-date state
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
    try {
      await api.delete(`/cart/item/${productId}`);
      await fetchCart();
      return { success: true, message: "Item removed from cart." };
    } catch (error) {
      console.error("Failed to remove item from cart", error);
      return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  };

  // +++ NEW FUNCTION +++
  const updateCartItemQuantity = async (productId, quantity) => {
    try {
        await api.patch('/cart/item', { productId, quantity });
        await fetchCart();
        return { success: true, message: "Cart updated." };
    } catch (error) {
        console.error("Failed to update cart item quantity", error);
        return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  };

  const value = {
    cart,
    cartItemCount: cart?.cart?.items?.length || 0,
    loading,
    addToCart,
    removeFromCart,
    updateCartItemQuantity, // +++ EXPORT NEW FUNCTION +++
    fetchCart, 
    clearCart, 
  };

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
};