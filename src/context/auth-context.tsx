
"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '@/lib/db';

export interface AuthContextType {
  isAuthenticated: boolean;
  user: { username: string } | null;
  isDbLoading: boolean;
  handleLogin: (username: string) => void;
  handleLogout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<{ username: string } | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isDbLoading, setIsDbLoading] = useState(true);

    useEffect(() => {
        const checkDb = async () => {
            try {
                await db.open();
                const itemCount = await db.items.count();
                if (itemCount === 0) {
                    await db.populate();
                }
            } catch (error) {
                console.error("Failed to initialize database:", error);
            } finally {
                setIsDbLoading(false);
            }
        };
        checkDb();
    }, []);

    const handleLogin = (username: string) => {
        setIsAuthenticated(true);
        setUser({ username });
    };
    
    const handleLogout = () => {
        setIsAuthenticated(false);
        setUser(null);
    }
    
    return (
        <AuthContext.Provider value={{ isAuthenticated, user, isDbLoading, handleLogin, handleLogout }}>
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
