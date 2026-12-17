"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Role } from "@/types/domain";

const STORAGE_KEY = "gnota_user";

export type AuthUser = {
  email: string;
  role: Role;
};

type AuthSnapshot = {
  user: AuthUser | null;
  hydrated: boolean;
};

const VALID_ROLES: Role[] = ["administrator", "pengurus", "pelaksana"];

function normalizeRole(role: string | undefined): Role {
  if (role && (VALID_ROLES as string[]).includes(role)) {
    return role as Role;
  }
  return "administrator";
}

const SERVER_SNAPSHOT: AuthSnapshot = { user: null, hydrated: false };
let cachedRaw: string | null | undefined = undefined;
let cachedSnapshot: AuthSnapshot = { user: null, hydrated: true };
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}

function getSnapshot(): AuthSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedSnapshot;
  cachedRaw = raw;
  if (!raw) {
    cachedSnapshot = { user: null, hydrated: true };
    return cachedSnapshot;
  }
  try {
    const parsed = JSON.parse(raw) as { email?: string; role?: string };
    if (parsed.email) {
      cachedSnapshot = {
        user: { email: parsed.email, role: normalizeRole(parsed.role) },
        hydrated: true,
      };
      return cachedSnapshot;
    }
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  cachedSnapshot = { user: null, hydrated: true };
  return cachedSnapshot;
}

function getServerSnapshot(): AuthSnapshot {
  return SERVER_SNAPSHOT;
}

function notify() {
  listeners.forEach((listener) => listener());
}

type AuthContextType = {
  user: AuthUser | null;
  login: (email: string, role: Role) => void;
  logout: () => void;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const login = (email: string, role: Role) => {
    const userData: AuthUser = { email, role: normalizeRole(role) };
    const serialized = JSON.stringify(userData);
    cachedRaw = serialized;
    cachedSnapshot = { user: userData, hydrated: true };
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    }
    notify();
  };

  const logout = () => {
    cachedRaw = null;
    cachedSnapshot = { user: null, hydrated: true };
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    notify();
  };

  return (
    <AuthContext.Provider
      value={{
        user: snapshot.user,
        login,
        logout,
        isLoading: !snapshot.hydrated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
