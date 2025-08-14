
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
import { AuthProvider } from '@/context/auth-context';

// export const metadata: Metadata = {
//   title: 'Kanak',
//   description: 'Billing and inventory management application',
// };

function AppLayout({
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>) {
    const { user, handleLogout } = useAuth();
  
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
                          <span>Settings</span>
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

const useAuth = () => {
    return React.useContext(AuthContext);
};
  
export const AuthContext = React.createContext<{
    user: { username: string } | null;
    handleLogin: (username: string) => void;
    handleLogout: () => void;
  }>(null!);

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, setUser] = React.useState<{ username: string } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  const handleLogin = (username: string) => {
    setIsAuthenticated(true);
    setUser({ username });
  };
  
  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Kanak</title>
        <meta name="description" content="Billing and inventory management application" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AuthContext.Provider value={{ user, handleLogin, handleLogout }}>
          {!isAuthenticated ? (
              <LoginDialog onLogin={handleLogin} />
          ) : (
             <AppLayout>{children}</AppLayout>
          )}
        </AuthContext.Provider>
        <Toaster />
      </body>
    </html>
  );
}
