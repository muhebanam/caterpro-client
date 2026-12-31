"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError, clearTokenCache, getAccessToken } from "./api";
import { authClient } from "./auth-client";
import type { Role, User } from "./types";

type SessionContextValue = {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const token = await getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await apiFetch<User>("/api/profile/me");
      setUser(response.data);
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        clearTokenCache();
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();

    const onUnauthorized = () => setUser(null);
    window.addEventListener("caterpro:unauthorized", onUnauthorized);
    return () => window.removeEventListener("caterpro:unauthorized", onUnauthorized);
  }, [load]);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // ignore network failures — local session is cleared regardless
    }
    clearTokenCache();
    setUser(null);
    router.push("/");
  }, [router]);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      loading,
      refresh: load,
      signOut,
      hasRole: (...roles) => Boolean(user && roles.includes(user.role)),
    }),
    [user, loading, load, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used inside SessionProvider");
  return context;
}
