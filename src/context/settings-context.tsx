"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Settings {
  isTaxEnabled: boolean;
}

interface SettingsContextType extends Settings {
  setIsTaxEnabled: (enabled: boolean) => void;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [isTaxEnabled, setIsTaxEnabled] = useState(false); // Default to disabled

  const value = {
    isTaxEnabled,
    setIsTaxEnabled,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
