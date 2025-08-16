
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/data";
import { ArrowUpRight, DollarSign, PlusCircle, MinusCircle, ShoppingCart, TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useMemo, useState, useEffect } from "react";
import { useLanguage } from "@/context/language-context";
import { TranslationKey } from "@/lib/translations";
import type { Item } from "@/types";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface DashboardSummary {
  summaryStats: {
    titleKey: TranslationKey;
    value: string;
    icon: React.ElementType;
    color: string;
    change: number;
  }[];
  lowStockItems: Item[];
  recentTransactions: any[];
}

export default function DashboardPage() {
  const { t } = useLanguage();
  const [summaryData, setSummaryData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const quickActions = [
    { labelKey: "createInvoice" as TranslationKey, icon: PlusCircle, href: "/invoices/add" },
    { labelKey: "addExpense" as TranslationKey, icon: MinusCircle, href: "/expenses" },
    { labelKey: "addPurchase" as TranslationKey, icon: ShoppingCart, href: "/purchases/add"},
    { labelKey: "payments" as TranslationKey, icon: ArrowLeftRight, href: "/payments" },
  ];

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const res = await fetch('/api/v1/dashboard/summary');
        if (!res.ok) {
            console.error("Failed to fetch dashboard data, API returned an error status.", res.status);
            setSummaryData(null); // Clear data on error
            return; 
        }
        const data = await res.json();
        
        // Map icon string names to component references
        const statsWithIcons = data.data.summaryStats.map((stat: any) => {
            const iconMap: {[key: string]: React.ElementType} = {
                TrendingUp, TrendingDown, ShoppingCart, DollarSign
            };
            return {...stat, icon: iconMap[stat.icon] };
        });

        setSummaryData({ ...data.data, summaryStats: statsWithIcons });

      } catch (error) {
        console.error("Failed to fetch dashboard data.", error);
        setSummaryData(null);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }
  
  if (!summaryData) {
      return (
          <div className="flex items-center justify-center h-96">
              <EmptyState message="Could not load dashboard data. Please try again later." />
          </div>
      )
  }
  
  const { summaryStats, lowStockItems, recentTransactions } = summaryData;

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action) => (
          <Button key={action.labelKey} asChild size="lg" className="justify-start text-base font-semibold">
            <Link href={action.href}>
              <action.icon className="mr-2 h-5 w-5" />
              {t(action.labelKey)}
            </Link>
          </Button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {summaryStats.map((stat) => (
          <Card key={stat.titleKey} className="shadow-sm hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t(stat.titleKey)}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-headline">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.change >= 0 ? '+' : ''}{stat.change.toFixed(2)}% {t('fromLastMonth')}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
                <CardTitle>{t('lowStockItems')}</CardTitle>
                <p className="text-sm text-muted-foreground">{t('lowStockItemsDescription')}</p>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/items">
                {t('viewAll')}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('itemName')}</TableHead>
                  <TableHead className="text-right">{t('stock')}</TableHead>
                  <TableHead className="text-right">{t('price')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockItems.length > 0 ? lowStockItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm text-muted-foreground">{item.category}</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="destructive">{item.stock} {item.unit}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <EmptyState message="All items are well stocked." />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
                <CardTitle>{t('recentTransactions')}</CardTitle>
                <p className="text-sm text-muted-foreground">{t('recentTransactionsDescription')}</p>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/reports?type=Daybook">
                {t('viewAll')}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('date')}</TableHead>
                  <TableHead>{t('type')}</TableHead>
                  <TableHead>{t('partyOrDescription')}</TableHead>
                  <TableHead className="text-right">{t('amount')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTransactions.length > 0 ? recentTransactions.map((tx, index) => (
                  <TableRow key={index}>
                     <TableCell>{tx.date}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">{tx.type}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">{tx.party}</TableCell>
                    <TableCell className="text-right">{formatCurrency(tx.amount)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <EmptyState message="No recent transactions found." />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
