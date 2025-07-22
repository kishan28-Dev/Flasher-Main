import { createContext, useState, useContext, useEffect } from "react";
import api from "../api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext();

export const useWishlist = () => {
  return useContext(WishlistContext);
};

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchWishlist = async () => {
      if (isAuthenticated) {
        setLoading(true);
        try {
          const response = await api.get("/wishlist/");
          setWishlist(response.data.data.items || []);
        } catch (error) {
          console.error("Failed to fetch wishlist", error);
          setWishlist([]);
        } finally {
          setLoading(false);
        }
      } else {
        setWishlist([]);
        setLoading(false);
      }
    };
    fetchWishlist();
  }, [isAuthenticated]);

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) return { success: false, message: "Please log in." };

    try {
      const response = await api.post("/wishlist/toggle", { productId });
      setWishlist(response.data.data.items);
      const isProductInWishlist = response.data.data.items.some(
        (item) => item.product._id === productId
      );
      return { success: true, added: isProductInWishlist };
    } catch (error) {
      console.error("Failed to toggle wishlist item", error);
      return {
        success: false,
        message: error.response?.data?.message || "An error occurred",
      };
    }
  };

  const isItemInWishlist = (productId) => {
    return wishlist.some((item) => item.product?._id === productId);
  };

  const value = {
    wishlist,
    wishlistItemCount: wishlist.length,
    loading,
    toggleWishlist,
    isItemInWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};