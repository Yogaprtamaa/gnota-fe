"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

type AuthContextType = {
  user: { email: string; role: string } | null;
  login: (email: string, role: string) => void;
  logout: () => void;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{ email: string; role: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize from localStorage on first mount (client-side hydration pattern)
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
  useEffect(() => {
    const stored = localStorage.getItem("gnota_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem("gnota_user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = (email: string, role: string) => {
    const userData = { email, role };
    setUser(userData);
    localStorage.setItem("gnota_user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("gnota_user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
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
