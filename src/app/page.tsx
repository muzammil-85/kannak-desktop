"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { lowStockItems, formatCurrency } from "@/lib/data";
import { ArrowUpRight, DollarSign, PlusCircle, MinusCircle, ShoppingCart, TrendingUp, TrendingDown } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";


const quickActions = [
  { label: "Create Invoice", icon: PlusCircle, href: "/invoices" },
  { label: "Add Expense", icon: MinusCircle, href: "/expenses" },
  { label: "Payment In", icon: TrendingUp, href: "/payments" },
  { label: "Payment Out", icon: TrendingDown, href: "/payments" },
];

const summaryStats = [
  { title: "Today's Sales", value: formatCurrency(1250.50), icon: TrendingUp, color: "text-green-500" },
  { title: "Today's Purchases", value: formatCurrency(600), icon: TrendingDown, color: "text-red-500" },
  { title: "Income", value: formatCurrency(850.50), icon: DollarSign, color: "text-blue-500" },
  { title: "Expenses", value: formatCurrency(420), icon: ShoppingCart, color: "text-orange-500" },
];

export default function DashboardPage() {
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
              <p className="text-xs text-muted-foreground">+2.1% from last month</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-1">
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
      </div>
    </div>
  );
}
