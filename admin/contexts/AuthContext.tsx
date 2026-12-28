"use client";

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { adminAPI, api, clearToken, getToken, LoginResponse, OrgInfo, OrgMembership, setToken, User } from "@/lib/api";

interface AuthCtx {
  user: User | null;
  org: OrgInfo | null;
  orgs: OrgMembership[];
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResponse>;
  switchOrg: (orgId: string) => Promise<LoginResponse>;
  createOrg: (name: string) => Promise<LoginResponse>;
  setPassword: (password: string, currentPassword?: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>({
  user: null,
  org: null,
  orgs: [],
  loading: true,
  login: async () => { throw new Error("AuthProvider not ready"); },
  switchOrg: async () => { throw new Error("AuthProvider not ready"); },
  createOrg: async () => { throw new Error("AuthProvider not ready"); },
  setPassword: async () => { throw new Error("AuthProvider not ready"); },
  logout: () => {},
});

export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [org, setOrg] = useState<OrgInfo | null>(null);
  const [orgs, setOrgs] = useState<OrgMembership[]>([]);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((session: LoginResponse) => {
    setToken(session.token);
    api.defaults.headers.common.Authorization = `Bearer ${session.token}`;
    setUser(session.user);
    setOrg(session.org);
    setOrgs(session.orgs || []);
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setOrg(null);
      setOrgs([]);
    };
    window.addEventListener("moorctl:session-expired", onExpired);
    return () => window.removeEventListener("moorctl:session-expired", onExpired);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await adminAPI.me();
        if (!cancelled) {
          setUser(res.data.user);
          setOrg(res.data.org);
          setOrgs(res.data.orgs || []);
        }
      } catch {
        // Only a definitive auth failure clears the stored token (the axios
        // interceptor handles 401); network blips keep the session for retry.
        if (!cancelled && !getToken()) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await adminAPI.login(email, password);
    applySession(res.data);
    return res.data;
  }, [applySession]);

  const switchOrg = useCallback(async (orgId: string) => {
    const res = await adminAPI.switchOrg(orgId);
    applySession(res.data);
    return res.data;
  }, [applySession]);

  const createOrg = useCallback(async (name: string) => {
    const res = await adminAPI.createOrg(name);
    applySession(res.data);
    return res.data;
  }, [applySession]);

  const setPassword = useCallback(async (password: string, currentPassword?: string) => {
    const res = await adminAPI.setPassword(password, currentPassword);
    setUser(res.data.user);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    delete api.defaults.headers.common.Authorization;
    setUser(null);
    setOrg(null);
    setOrgs([]);
  }, []);

  return (
    <Ctx.Provider value={{ user, org, orgs, loading, login, switchOrg, createOrg, setPassword, logout }}>
      {children}
    </Ctx.Provider>
  );
}
