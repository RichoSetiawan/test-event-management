"use client";

import { useState, useEffect, createContext, useContext, ReactNode } from "react";

interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  city: string;
  role: string;
  token?: string;
  assignedCity?: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (data: any) => Promise<boolean>;
  logout: () => void;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isSyao: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: async () => false,
  register: async () => false,
  logout: () => {},
  isAdmin: false,
  isSuperAdmin: false,
  isSyao: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("hajj_user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  async function login(username: string, password: string) {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (data.success) {
      setUser(data.data);
      localStorage.setItem("hajj_user", JSON.stringify(data.data));
      return true;
    }
    return false;
  }

  async function register(regData: any) {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(regData),
    });
    const data = await res.json();
    if (data.success) {
      setUser(data.data);
      localStorage.setItem("hajj_user", JSON.stringify(data.data));
      return true;
    }
    return false;
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("hajj_user");
  }

  return (
    <AuthContext.Provider value={{
      user,
      login,
      register,
      logout,
      isAdmin: user?.role === "ADMIN" || user?.role === "SUPER_ADMIN",
      isSuperAdmin: user?.role === "SUPER_ADMIN",
      isSyao: user?.role === "SYAO",
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
