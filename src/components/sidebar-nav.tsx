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
    href: '/purchases',
    label: 'Purchases',
    icon: ShoppingCart,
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

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href}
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
