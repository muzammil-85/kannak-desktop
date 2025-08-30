
"use client";

import React from 'react';
import { Toaster } from '@/components/ui/toaster';
import { SidebarProvider, Sidebar, SidebarInset, SidebarContent, SidebarHeader, SidebarFooter } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/sidebar-nav';
import { AppHeader } from '@/components/app-header';
import { KanakLogo } from '@/components/kanak-logo';
import { Settings } from 'lucide-react';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import Link from 'next/link';
import { LoginDialog } from '@/components/login-dialog';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { LanguageProvider } from '@/context/language-context';
import { SettingsProvider } from '@/context/settings-context';
import { useLanguage } from '@/context/language-context';
import { LoadingSpinner } from '@/components/ui/loading-spinner';


function AppLayout({
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>) {
    const { user, handleLogout } = useAuth();
    const { t } = useLanguage();
  
    return (
      <SidebarProvider>
          <Sidebar>
          <SidebarHeader>
              <KanakLogo />
          </SidebarHeader>
          <SidebarContent>
              <SidebarNav user={user} />
          </SidebarContent>
          <SidebarFooter>
              <SidebarMenu>
              {user?.username === 'admin' && (
                  <SidebarMenuItem>
                      <SidebarMenuButton asChild>
                      <Link href="/settings">
                          <Settings />
                          <span>{t('settings')}</span>
                      </Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
              )}
              </SidebarMenu>
          </SidebarFooter>
          </Sidebar>
          <SidebarInset>
              <AppHeader onLogout={handleLogout} />
              <main className="p-4 sm:p-6">{children}</main>
              <Toaster />
          </SidebarInset>
      </SidebarProvider>
    )
}

function AuthLayer({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, handleLogin, isDbLoading } = useAuth();

    if (isDbLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <LoadingSpinner text="Initializing application..." />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <LoginDialog onLogin={handleLogin} />;
    }
    
    return <AppLayout>{children}</AppLayout>;
}

export function AppProviders({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SettingsProvider>
          <LanguageProvider>
            <AuthProvider>
                <AuthLayer>
                    {children}
                </AuthLayer>
            </AuthProvider>
          </LanguageProvider>
        </SettingsProvider>
    )
}
