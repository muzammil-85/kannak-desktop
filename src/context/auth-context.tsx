
"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface AuthContextType {
  isAuthenticated: boolean;
  user: { username: string } | null;
  handleLogin: (username: string) => void;
  handleLogout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<{ username: string } | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const handleLogin = (username: string) => {
        setIsAuthenticated(true);
        setUser({ username });
    };
    
    const handleLogout = () => {
        setIsAuthenticated(false);
        setUser(null);
    }
    
    return (
        <AuthContext.Provider value={{ isAuthenticated, user, handleLogin, handleLogout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
