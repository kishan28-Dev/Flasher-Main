import { createContext, useState, useContext, useEffect } from "react";
import api from "../api";

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // To check initial auth status

  useEffect(() => {
    // This function runs on initial app load to check if a valid
    // cookie session exists.
    const checkUserStatus = async () => {
      try {
        const response = await api.get("/users/current-user");
        if (response.data.success) {
          setUser(response.data.data);
          setIsAuthenticated(true);
        }
      } catch (error) {
        // User is not logged in or token is invalid
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };
    checkUserStatus();
  }, []);

  const login = async (credentials) => {
    const response = await api.post("/users/login", credentials);
    if (response.data.success) {
      setUser(response.data.data.user);
      setIsAuthenticated(true);
    }
    return response.data;
  };
  
  const register = async (formData) => {
    // FormData is used for multipart requests (i.e., with file uploads)
    const response = await api.post("/users/register", formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  const logout = async () => {
    await api.post("/users/logout");
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
  };

  // Render children only after the initial loading check is complete
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};