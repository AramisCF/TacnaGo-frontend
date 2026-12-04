import { Navigate, Outlet } from "react-router-dom";
export default function ProtectedRoute({ user, admin = false }) {
  if (!user) return <Navigate to="/login" replace />;
  if ((user.role === "admin") !== admin) return <Navigate to={admin ? "/" : "/admin"} replace />;
  return <Outlet />;
}
