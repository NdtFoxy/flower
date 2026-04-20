"use client";
import { createContext, useContext } from "react";
import { useSession, signOut } from "@/lib/auth-client";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Better Auth handles the session caching and persistence automatically
  const { data: session, isPending, refetch } = useSession();

  async function logout() {
    await signOut();
    window.location.href = "/";
  }

  return (
    <AuthContext.Provider value={{ 
      user: session?.user || null, 
      loading: isPending, 
      logout, 
      refetch 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
