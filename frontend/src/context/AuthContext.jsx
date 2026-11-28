import { createContext, useContext, useState } from "react";
import api from "../api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("smartqr_token"));
  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("smartqr_token", data.token);
    setToken(data.token);
  }
  function logout() { localStorage.removeItem("smartqr_token"); setToken(null); }
  return <AuthContext.Provider value={{ token, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
