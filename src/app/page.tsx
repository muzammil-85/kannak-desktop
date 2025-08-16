
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/data";
import { ArrowUpRight, DollarSign, PlusCircle, MinusCircle, ShoppingCart, TrendingUp, TrendingDown, ArrowLeftRight, BarChartHorizontal, CalendarClock } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useMemo, useState, useEffect } from "react";
import { parse, isWithinInterval, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { useLanguage } from "@/context/language-context";
import { translations, TranslationKey } from "@/lib/translations";
import { Invoice, Purchase, Expense, Payment, Item } from "@/types";
import { EmptyState } from "@/components/ui/empty-state";

export default function DashboardPage() {
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const { language, t } = useLanguage();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [lowStockItems, setLowStockItems] = useState<Item[]>([]);

  const quickActions = [
    { labelKey: "createInvoice" as TranslationKey, icon: PlusCircle, href: "/invoices/add" },
    { labelKey: "addExpense" as TranslationKey, icon: MinusCircle, href: "/expenses" },
    { labelKey: "addPurchase" as TranslationKey, icon: ShoppingCart, href: "/purchases/add"},
    { labelKey: "payments" as TranslationKey, icon: ArrowLeftRight, href: "/payments" },
  ];

  useEffect(() => {
    async function fetchData() {
        const [invoicesRes, purchasesRes, expensesRes, itemsRes, paymentsRes] = await Promise.all([
            fetch('/api/v1/invoices'),
            fetch('/api/v1/purchases'),
            fetch('/api/v1/expenses'),
            fetch('/api/v1/items'),
            fetch('/api/v1/payments')
        ]);
        const invoicesData = await invoicesRes.json();
        const purchasesData = await purchasesRes.json();
        const expensesData = await expensesRes.json();
        const itemsData = await itemsRes.json();
        const paymentsData = await paymentsRes.json();

        setInvoices(invoicesData.data || []);
        setPurchases(purchasesData.data || []);
        setExpenses(expensesData.data || []);
        setPayments(paymentsData.data || []);
        setLowStockItems((itemsData.data || []).filter((item: Item) => item.stock < (item.lowStockAlert || 10)));
        
        const combined = [
          ...(invoicesData.data || []).map((i: Invoice) => ({ ...i, type: 'Sale', party: i.customerName })),
          ...(purchasesData.data || []).map((p: Purchase) => ({ ...p, type: 'Purchase', party: p.supplierName })),
          ...(expensesData.data || []).map((e: Expense) => ({ ...e, type: 'Expense', party: e.description })),
        ];
        const sorted = combined
          .sort((a, b) => parse(b.date, 'dd/MM/yyyy', new Date()).getTime() - parse(a.date, 'dd/MM/yyyy', new Date()).getTime())
          .slice(0, 5);
        setRecentTransactions(sorted);
    }
    fetchData();
  }, []);

  const summaryStats = useMemo(() => {
    const now = new Date();
    const thisMonthStart = startOfMonth(now);
    const thisMonthEnd = endOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));
    
    const filterByDateRange = (items: any[], start: Date, end: Date) => {
        return items.filter(item => {
            const itemDate = parse(item.date, 'dd/MM/yyyy', new Date());
            return isWithinInterval(itemDate, { start, end });
        })
    }
    
    const calculateTotal = (items: any[]) => items.reduce((sum, item) => sum + item.amount, 0);

    const salesThisMonthItems = filterByDateRange(invoices, thisMonthStart, thisMonthEnd);
    const salesLastMonthItems = filterByDateRange(invoices, lastMonthStart, lastMonthEnd);
    const purchasesThisMonthItems = filterByDateRange(purchases, thisMonthStart, thisMonthEnd);
    const purchasesLastMonthItems = filterByDateRange(purchases, lastMonthStart, lastMonthEnd);
    const expensesThisMonthItems = filterByDateRange(expenses, thisMonthStart, thisMonthEnd);
    const expensesLastMonthItems = filterByDateRange(expenses, lastMonthStart, lastMonthEnd);
    const paymentsInThisMonthItems = filterByDateRange(payments.filter(p => p.type === 'in'), thisMonthStart, thisMonthEnd);
    const paymentsInLastMonthItems = filterByDateRange(payments.filter(p => p.type === 'in'), lastMonthStart, lastMonthEnd);

    const salesThisMonth = calculateTotal(salesThisMonthItems);
    const salesLastMonth = calculateTotal(salesLastMonthItems);
    const purchasesThisMonth = calculateTotal(purchasesThisMonthItems);
    const purchasesLastMonth = calculateTotal(purchasesLastMonthItems);
    const expensesThisMonth = calculateTotal(expensesThisMonthItems);
    const expensesLastMonth = calculateTotal(expensesLastMonthItems);
    const paymentsInThisMonth = calculateTotal(paymentsInThisMonthItems);
    const paymentsInLastMonth = calculateTotal(paymentsInLastMonthItems);

    const getChange = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return ((current - previous) / previous) * 100;
    };

    return [
      { titleKey: "thisMonthsSales" as TranslationKey, value: formatCurrency(salesThisMonth), icon: TrendingUp, color: "text-green-500", change: getChange(salesThisMonth, salesLastMonth) },
      { titleKey: "thisMonthsPurchases" as TranslationKey, value: formatCurrency(purchasesThisMonth), icon: TrendingDown, color: "text-red-500", change: getChange(purchasesThisMonth, purchasesLastMonth) },
      { titleKey: "thisMonthsExpenses" as TranslationKey, value: formatCurrency(expensesThisMonth), icon: ShoppingCart, color: "text-orange-500", change: getChange(expensesThisMonth, expensesLastMonth) },
      { titleKey: "thisMonthsPaymentsIn" as TranslationKey, value: formatCurrency(paymentsInThisMonth), icon: DollarSign, color: "text-blue-500", change: getChange(paymentsInThisMonth, paymentsInLastMonth) },
    ];
  }, [language, invoices, purchases, expenses, payments]);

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
