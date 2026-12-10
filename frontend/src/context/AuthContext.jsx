import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("smartqr_token"));
  const [verifying, setVerifying] = useState(() => Boolean(localStorage.getItem("smartqr_token")));
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("smartqr_token");
    if (!stored) {
      setVerifying(false);
      setVerified(false);
      return;
    }
    let cancelled = false;
    api
      .get("/auth/me")
      .then(() => {
        if (!cancelled) {
          setToken(stored);
          setVerified(true);
        }
      })
      .catch(() => {
        localStorage.removeItem("smartqr_token");
        if (!cancelled) {
          setToken(null);
          setVerified(false);
        }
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
    setVerified(true);
  }

  function logout() {
    localStorage.removeItem("smartqr_token");
    setToken(null);
    setVerified(false);
  }

  return <AuthContext.Provider value={{ token, verifying, verified, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
