import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, setAuthFailHandler, unwrap } from "../lib/api";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const qc = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clear = useCallback(() => { setUser(null); qc.clear(); }, [qc]);

  useEffect(() => {
    setAuthFailHandler(clear);
    api.get("/auth/me").then((r) => setUser(unwrap(r).user)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, [clear]);

  const login = async (body) => { const u = unwrap(await api.post("/auth/login", body)).user; qc.clear(); setUser(u); return u; };
  const register = async (body) => { const u = unwrap(await api.post("/auth/register", body)).user; qc.clear(); setUser(u); return u; };
  const logout = async () => { try { await api.post("/auth/logout"); } catch {} clear(); };

  return <Ctx.Provider value={{ user, setUser, loading, login, register, logout, clearSession: clear }}>{children}</Ctx.Provider>;
}
