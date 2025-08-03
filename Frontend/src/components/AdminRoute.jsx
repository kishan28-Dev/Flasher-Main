import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import GenericPage from "../pages/GenericPage";

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-white">Authenticating...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (user?.role !== 'ADMIN') {
    return (
        <GenericPage title="403: Forbidden">
            <p>You do not have permission to access this page.</p>
        </GenericPage>
    );
  }

  return children;
};

export default AdminRoute;