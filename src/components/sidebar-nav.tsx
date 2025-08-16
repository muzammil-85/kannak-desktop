
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  FileText,
  ShoppingCart,
  Receipt,
  ArrowLeftRight,
  Boxes,
  Users,
  BarChart2,
  Undo2,
  FileClock,
  Database,
} from 'lucide-react';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/language-context';
import { translations, TranslationKey } from '@/lib/translations';


const navItemKeys: { href: string; labelKey: TranslationKey; icon: React.ElementType }[] = [
  {
    href: '/',
    labelKey: 'dashboard',
    icon: Home,
  },
  {
    href: '/invoices',
    labelKey: 'sales',
    icon: FileText,
  },
  {
    href: '/sales-returns',
    labelKey: 'salesReturn',
    icon: Undo2,
  },
  {
    href: '/purchases',
    labelKey: 'purchases',
    icon: ShoppingCart,
  },
  {
    href: '/purchase-returns',
    labelKey: 'purchaseReturn',
    icon: Undo2,
  },
  {
    href: '/expenses',
    labelKey: 'expenses',
    icon: Receipt,
  },
  {
    href: '/payments',
    labelKey: 'payments',
    icon: ArrowLeftRight,
  },
  {
    href: '/items',
    labelKey: 'items',
    icon: Boxes,
  },
  {
    href: '/parties',
    labelKey: 'parties',
    icon: Users,
  },
  {
    href: '/reports',
    labelKey: 'reports',
    icon: BarChart2,
  },
];

const adminNavItemKeys: { href: string; labelKey: TranslationKey; icon: React.ElementType }[] = [
    {
        href: '/activity-log',
        labelKey: 'activityLog',
        icon: FileClock,
    },
    {
        href: '/migrate-data',
        labelKey: 'migrateData',
        icon: Database,
    }
]

export function SidebarNav({ user }: { user: { username: string } | null }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  
  const allNavItems = user?.username === 'admin' ? [...navItemKeys, ...adminNavItemKeys] : navItemKeys;

  return (
    <SidebarMenu>
      {allNavItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith(item.href) && (item.href !== '/' || pathname === '/')}
            tooltip={t(item.labelKey)}
          >
            <Link href={item.href}>
              <item.icon />
              <span>{t(item.labelKey)}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
