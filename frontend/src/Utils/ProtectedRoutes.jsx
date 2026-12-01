import { useAuth } from "./AuthProvider";
import { Navigate } from "react-router-dom";
import LoadingSpinner from "../Components/LoadingSpinner.jsx";

const ProtectedRoutes = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return <LoadingSpinner fullScreen label="Checking your secure session" />;
  }
  if (!user || user.role !== role) {
    return <Navigate to={role === "Admin" ? "/hams-admin" : "/login"} replace />;
  }

  return children;
};

export default ProtectedRoutes;
