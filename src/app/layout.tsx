
"use client";

import * as React from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider, Sidebar, SidebarInset, SidebarContent, SidebarHeader, SidebarFooter } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/toaster';
import { SidebarNav } from '@/components/sidebar-nav';
import { AppHeader } from '@/components/app-header';
import { KanakLogo } from '@/components/kanak-logo';
import { Settings, FileText } from 'lucide-react';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import Link from 'next/link';
import { LoginDialog } from '@/components/login-dialog';
import { AuthContext, AuthProvider } from '@/context/auth-context';
import { LanguageProvider, useLanguage } from '@/context/language-context';
import { SettingsProvider } from '@/context/settings-context';

function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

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
          </SidebarInset>
      </SidebarProvider>
    )
}

function AuthConsumer({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, handleLogin } = useAuth();
    return !isAuthenticated ? <LoginDialog onLogin={handleLogin} /> : <AppLayout>{children}</AppLayout>;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Kanak</title>
        <meta name="description" content="Billing and inventory management application" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Manjari:wght@400;700&display=swap" rel="stylesheet" />

      </head>
      <body className="font-body antialiased">
        <SettingsProvider>
          <LanguageProvider>
            <AuthProvider>
                <AuthConsumer>
                    {children}
                </AuthConsumer>
            </AuthProvider>
          </LanguageProvider>
        </SettingsProvider>
        <Toaster />
      </body>
    </html>
  );
}
