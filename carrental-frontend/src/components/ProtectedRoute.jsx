import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "./AuthContext";
export const ProtectedRoute = ({ children, roles }) => {
  const { isLoggedIn, role } = useContext(AuthContext);

  if (!isLoggedIn) return <Navigate to="/login" replace />;

  if (roles && roles.length > 0) {
    const ok = roles.map(r => r.toLowerCase()).includes((role || "").toLowerCase());
    if (!ok) return <Navigate to="/" replace />;
  }

  return children;
};
