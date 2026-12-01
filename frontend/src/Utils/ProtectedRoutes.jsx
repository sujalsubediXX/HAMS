import { useAuth } from "./AuthProvider";
import { Navigate } from "react-router-dom";

const ProtectedRoutes = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen grid place-items-center text-slate-600" role="status">Checking your session…</div>;
  }
  if (!user || user.role !== role) {
    return <Navigate to={role === "Admin" ? "/hams-admin" : "/login"} replace />;
  }

  return children;
};

export default ProtectedRoutes;
