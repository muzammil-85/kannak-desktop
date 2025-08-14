
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { lowStockItems, formatCurrency, invoices, purchases, expenses, payments } from "@/lib/data";
import { ArrowUpRight, DollarSign, PlusCircle, MinusCircle, ShoppingCart, TrendingUp, TrendingDown, ArrowLeftRight, BarChartHorizontal, CalendarClock } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useMemo, useState, useEffect } from "react";
import { parse, isWithinInterval, startOfMonth, endOfMonth, subMonths } from 'date-fns';


const quickActions = [
  { label: "Create Invoice", icon: PlusCircle, href: "/invoices/add" },
  { label: "Add Expense", icon: MinusCircle, href: "/expenses" },
  { label: "Add Purchase", icon: ShoppingCart, href: "/purchases/add"},
  { label: "Payments", icon: ArrowLeftRight, href: "/payments" },
];

export default function DashboardPage() {
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

  useEffect(() => {
    const combined = [
      ...invoices.map(i => ({ ...i, type: 'Sale', party: i.customerName })),
      ...purchases.map(p => ({ ...p, type: 'Purchase', party: p.supplierName })),
      ...expenses.map(e => ({ ...e, type: 'Expense', party: e.description })),
    ];
    const sorted = combined
      .sort((a, b) => parse(b.date, 'dd/MM/yyyy', new Date()).getTime() - parse(a.date, 'dd/MM/yyyy', new Date()).getTime())
      .slice(0, 5);
    setRecentTransactions(sorted);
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
      { title: "This Month's Sales", value: formatCurrency(salesThisMonth), icon: TrendingUp, color: "text-green-500", change: getChange(salesThisMonth, salesLastMonth) },
      { title: "This Month's Purchases", value: formatCurrency(purchasesThisMonth), icon: TrendingDown, color: "text-red-500", change: getChange(purchasesThisMonth, purchasesLastMonth) },
      { title: "This Month's Expenses", value: formatCurrency(expensesThisMonth), icon: ShoppingCart, color: "text-orange-500", change: getChange(expensesThisMonth, expensesLastMonth) },
      { title: "This Month's Payments In", value: formatCurrency(paymentsInThisMonth), icon: DollarSign, color: "text-blue-500", change: getChange(paymentsInThisMonth, paymentsInLastMonth) },
    ];
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action) => (
          <Button key={action.label} asChild size="lg" className="justify-start text-base font-semibold">
            <Link href={action.href}>
              <action.icon className="mr-2 h-5 w-5" />
              {action.label}
            </Link>
          </Button>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {summaryStats.map((stat) => (
          <Card key={stat.title} className="shadow-sm hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-headline">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.change >= 0 ? '+' : ''}{stat.change.toFixed(2)}% from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
                <CardTitle>Low Stock Items</CardTitle>
                <p className="text-sm text-muted-foreground">Items that are running low and need to be restocked.</p>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/items">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item Name</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockItems.map((item) => (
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
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
                <CardTitle>Recent Transactions</CardTitle>
                <p className="text-sm text-muted-foreground">A quick look at your latest financial activities.</p>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/reports?type=Daybook">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Party/Description</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTransactions.map((tx, index) => (
                  <TableRow key={index}>
                     <TableCell>{tx.date}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">{tx.type}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">{tx.party}</TableCell>
                    <TableCell className="text-right">{formatCurrency(tx.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
