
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
} from 'lucide-react';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const navItems = [
  {
    href: '/',
    label: 'Dashboard',
    icon: Home,
  },
  {
    href: '/invoices',
    label: 'Sales',
    icon: FileText,
  },
  {
    href: '/sales-returns',
    label: 'Sales Return',
    icon: Undo2,
  },
  {
    href: '/purchases',
    label: 'Purchases',
    icon: ShoppingCart,
  },
  {
    href: '/purchase-returns',
    label: 'Purchase Return',
    icon: Undo2,
  },
  {
    href: '/expenses',
    label: 'Expenses',
    icon: Receipt,
  },
  {
    href: '/payments',
    label: 'Payments',
    icon: ArrowLeftRight,
  },
  {
    href: '/items',
    label: 'Items',
    icon: Boxes,
  },
  {
    href: '/parties',
    label: 'Parties',
    icon: Users,
  },
  {
    href: '/reports',
    label: 'Reports',
    icon: BarChart2,
  },
];

const adminNavItems = [
    {
        href: '/activity-log',
        label: 'Activity Log',
        icon: FileClock,
    }
]

export function SidebarNav({ user }: { user: { username: string } | null }) {
  const pathname = usePathname();
  const allNavItems = user?.username === 'admin' ? [...navItems, ...adminNavItems] : navItems;

  return (
    <SidebarMenu>
      {allNavItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname.startsWith(item.href) && (item.href !== '/' || pathname === '/')}
            tooltip={item.label}
          >
            <Link href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
