
"use client";

import { createContext, useContext } from 'react';

export interface AuthContextType {
  user: { username: string } | null;
  handleLogin: (username: string) => void;
  handleLogout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
