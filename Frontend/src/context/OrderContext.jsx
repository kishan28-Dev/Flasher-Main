import { createContext, useContext, useCallback } from "react"; // Import useCallback
import api from "../api";
import { useAuth } from "./AuthContext";

const OrderContext = createContext();

export const useOrder = () => {
  return useContext(OrderContext);
};

export const OrderProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const createOrder = useCallback(async (shippingInfo) => {
    if (!isAuthenticated) return { success: false, message: "Please log in." };

    try {
      const response = await api.post("/orders/create", { shippingInfo });
      return { success: true, order: response.data.data, message: "Order placed successfully!" };
    } catch (error){
      console.error("Failed to create order", error);
      return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  }, [isAuthenticated]); // Memoize with isAuthenticated as a dependency

  const getMyOrders = useCallback(async () => {
    if (!isAuthenticated) return { success: false, message: "Please log in." };

    try {
      const response = await api.get("/orders/my-orders");
      return { success: true, orders: response.data.data };
    } catch (error) {
      console.error("Failed to fetch orders", error);
      return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  }, [isAuthenticated]); // Memoize with isAuthenticated as a dependency

  const cancelOrder = useCallback(async (orderId) => {
    try {
      const response = await api.post(`/orders/${orderId}/cancel`);
      return { success: true, order: response.data.data, message: "Order cancelled" };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  }, []);

  const value = {
    createOrder,
    getMyOrders,
    cancelOrder,
  };

  return (
    <OrderContext.Provider value={value}>
        {children}
    </OrderContext.Provider>
  );
};