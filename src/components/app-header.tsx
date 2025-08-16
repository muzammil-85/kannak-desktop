
'use client';

import * as React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Bell,
  CircleUser,
  LogOut,
  Settings,
} from 'lucide-react';

import {
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { notifications } from '@/lib/data';
import { formatDate } from '@/lib/utils';
import { Badge } from './ui/badge';
import { useLanguage } from '@/context/language-context';
import { translations, TranslationKey } from '@/lib/translations';
import { Switch } from './ui/switch';
import { Label } from './ui/label';

const getPageTitle = (pathname: string, t: (key: TranslationKey) => string) => {
    if (pathname === '/') return t('dashboard');
    
    const routeKey = pathname.split('/')[1];
    const keyMap: { [key: string]: TranslationKey } = {
        'invoices': 'sales',
        'sales-returns': 'salesReturn',
        'purchases': 'purchases',
        'purchase-returns': 'purchaseReturn',
        'expenses': 'expenses',
        'payments': 'payments',
        'items': 'items',
        'parties': 'parties',
        'reports': 'reports',
        'settings': 'settings',
        'activity-log': 'activityLog',
        'about': 'about',
        'contact': 'contact',
        'privacy': 'privacyPolicy'
    };

    const translationKey = keyMap[routeKey];
    return translationKey ? t(translationKey) : routeKey.charAt(0).toUpperCase() + routeKey.slice(1);
}

export function AppHeader({ onLogout }: { onLogout: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'english' ? 'malayalam' : 'english');
  }

  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <header className="flex h-16 items-center gap-4 border-b bg-card px-4 md:px-6 sticky top-0 z-30">
      <SidebarTrigger className="md:hidden" />
      <div className="flex-1">
        <h1 className="text-lg font-semibold md:text-3xl font-headline">{getPageTitle(pathname, t)}</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center space-x-2">
            <Label htmlFor="language-toggle" className={language === 'english' ? 'font-bold' : ''}>E</Label>
            <Switch
                id="language-toggle"
                checked={language === 'malayalam'}
                onCheckedChange={toggleLanguage}
            />
            <Label htmlFor="language-toggle" className={language === 'malayalam' ? 'font-bold' : ''}>മ</Label>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 justify-center p-0">{unreadNotifications}</Badge>}
              <span className="sr-only">Toggle notifications</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80">
            <div className="p-4">
              <h4 className="font-medium font-headline">{t('notifications')}</h4>
            </div>
            <div className="grid gap-2 p-2">
              {notifications.map(n => (
                <div key={n.id} className="grid grid-cols-[25px_1fr] items-start pb-4 last:pb-0">
                  <span className="flex h-2 w-2 translate-y-1 rounded-full bg-primary" />
                  <div className="grid gap-1">
                    <p className="text-sm">{n.message}</p>
                    <p className="text-sm text-muted-foreground">{formatDate(n.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar>
                <AvatarImage src="https://placehold.co/40x40.png" data-ai-hint="person avatar" />
                <AvatarFallback>KA</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{t('myAccount')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push('/settings')}>
              <Settings className="mr-2 h-4 w-4" />
              <span>{t('settings')}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>{t('logout')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

    