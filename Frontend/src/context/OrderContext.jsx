import { createContext, useContext } from "react";
import api from "../api";
import { useAuth } from "./AuthContext";

const OrderContext = createContext();

export const useOrder = () => {
  return useContext(OrderContext);
};

export const OrderProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const createOrder = async (shippingInfo) => {
    if (!isAuthenticated) return { success: false, message: "Please log in." };

    try {
      const response = await api.post("/orders/create", { shippingInfo });
      return { success: true, order: response.data.data, message: "Order placed successfully!" };
    } catch (error) {
      console.error("Failed to create order", error);
      return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  };

  const getMyOrders = async () => {
    if (!isAuthenticated) return { success: false, message: "Please log in." };

    try {
      const response = await api.get("/orders/my-orders");
      return { success: true, orders: response.data.data };
    } catch (error) {
      console.error("Failed to fetch orders", error);
      return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  };

  // +++ NEW FUNCTIONS FOR ADMIN +++
  const getAllOrders = async () => {
    if (!isAuthenticated) return { success: false, message: "Please log in." };
    try {
        const response = await api.get("/orders/admin/all");
        return { success: true, orders: response.data.data };
    } catch (error) {
        console.error("Failed to fetch all orders", error);
        return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    if (!isAuthenticated) return { success: false, message: "Please log in." };
    try {
        const response = await api.patch(`/orders/admin/status/${orderId}`, { status });
        return { success: true, order: response.data.data, message: "Order status updated" };
    } catch (error) {
        console.error("Failed to update order status", error);
        return { success: false, message: error.response?.data?.message || "An error occurred" };
    }
  };

  const value = {
    createOrder,
    getMyOrders,
    // +++ EXPORT NEW FUNCTIONS +++
    getAllOrders,
    updateOrderStatus
  };

  return (
    <OrderContext.Provider value={value}>
        {children}
    </OrderContext.Provider>
  );
};