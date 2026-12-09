import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("smartqr_token"));
  const [verifying, setVerifying] = useState(() => Boolean(localStorage.getItem("smartqr_token")));

  useEffect(() => {
    const stored = localStorage.getItem("smartqr_token");
    if (!stored) {
      setVerifying(false);
      return;
    }
    let cancelled = false;
    api
      .get("/auth/me")
      .then(() => {
        if (!cancelled) setToken(stored);
      })
      .catch(() => {
        localStorage.removeItem("smartqr_token");
        if (!cancelled) setToken(null);
      })
      .finally(() => {
        if (!cancelled) setVerifying(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("smartqr_token", data.token);
    setToken(data.token);
  }

  function logout() {
    localStorage.removeItem("smartqr_token");
    setToken(null);
  }

  return <AuthContext.Provider value={{ token, verifying, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
