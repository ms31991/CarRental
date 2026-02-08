import { createContext, useEffect, useMemo, useState } from "react";
import axios from "axios";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });
  const [role, setRole] = useState(
    (localStorage.getItem("role") || "").toLowerCase()
  );

  // ✅ axios: auto attach token
  useEffect(() => {
    const id = axios.interceptors.request.use((config) => {
      const t = localStorage.getItem("token");
      if (t) config.headers.Authorization = `Bearer ${t}`;
      return config;
    });

    return () => axios.interceptors.request.eject(id);
  }, []);

  const login = ({ token, user, role }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    // ✅ ruaje rolin gjithmonë
    const normalizedRole = (role || "user").toLowerCase();
    localStorage.setItem("role", normalizedRole);

    setToken(token);
    setUser(user);
    setRole(normalizedRole);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    setToken("");
    setUser(null);
    setRole("");
  };

  const value = useMemo(
    () => ({
      token,
      user,
      role,
      isLoggedIn: !!token,
      login,
      logout,
    }),
    [token, user, role]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
