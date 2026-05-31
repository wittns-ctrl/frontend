import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import type { User, UserRole } from "../types/user";
import { apiMe, type AuthUser } from "../lib/api/auth";
import { setAuthToken } from "../lib/api/client";
import { hydrateAllAppData } from "../lib/hydrateAppData";

const STORAGE_KEY = "studz-auth-session";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  teacherId: string | null;
  login: (user: User, token: string) => void;
  logout: () => void;
  hasRole: (role: UserRole | UserRole[]) => boolean;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function resolveTeacherId(user: AuthUser | null) {
  if (!user || user.role !== "teacher") return null;
  return user.catalogTeacherId ?? user.id;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [teacherId, setTeacherId] = useState<string | null>(null);

  const applySession = useCallback((nextUser: User | null, nextToken: string | null) => {
    setUser(nextUser);
    setToken(nextToken);
    setAuthToken(nextToken);
    setTeacherId(nextUser ? resolveTeacherId(nextUser as User & { catalogTeacherId?: string | null }) : null);
    if (nextUser && nextToken) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: nextUser, token: nextToken }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { user: User; token: string };
      setAuthToken(parsed.token);
      setToken(parsed.token);
      setUser(parsed.user);
      setTeacherId(resolveTeacherId(parsed.user as User & { catalogTeacherId?: string | null }));
      apiMe()
        .then((fresh) => {
          const tid = resolveTeacherId(fresh);
          applySession(fresh, parsed.token);
          if (fresh.emailVerified !== false) {
            void hydrateAllAppData(fresh, tid);
          }
        })
        .catch(() => {
          applySession(null, null);
        });
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [applySession]);

  const login = useCallback(
    (nextUser: User, nextToken: string) => {
      applySession(nextUser, nextToken);
      if (nextUser.emailVerified !== false) {
        void hydrateAllAppData(nextUser as AuthUser, resolveTeacherId(nextUser as AuthUser));
      }
    },
    [applySession],
  );

  const logout = useCallback(() => {
    applySession(null, null);
  }, [applySession]);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    const fresh = await apiMe();
    applySession(fresh, token);
  }, [token, applySession]);

  const hasRole = useCallback(
    (role: UserRole | UserRole[]) => {
      if (!user) return false;
      const roles = Array.isArray(role) ? role : [role];
      return roles.includes(user.role);
    },
    [user],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        teacherId,
        isAuthenticated: !!user && !!token,
        login,
        logout,
        hasRole,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
