
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import type { Invoice, Purchase, Expense, Payment, Item } from '@/types';
import { formatCurrency } from '@/lib/data';
import { parse, isWithinInterval, startOfMonth, endOfMonth, subMonths } from 'date-fns';

export async function GET() {
  try {
    const [
      invoicesSnapshot,
      purchasesSnapshot,
      expensesSnapshot,
      paymentsSnapshot,
      itemsSnapshot,
    ] = await Promise.all([
      getDocs(collection(db, 'invoices')),
      getDocs(collection(db, 'purchases')),
      getDocs(collection(db, 'expenses')),
      getDocs(collection(db, 'payments')),
      getDocs(collection(db, 'items')),
    ]);

    const invoices: Invoice[] = invoicesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Invoice));
    const purchases: Purchase[] = purchasesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Purchase));
    const expenses: Expense[] = expensesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
    const payments: Payment[] = paymentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment));
    const items: Item[] = itemsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Item));

    // Summary Stats Calculation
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

    const salesThisMonth = calculateTotal(filterByDateRange(invoices, thisMonthStart, thisMonthEnd));
    const salesLastMonth = calculateTotal(filterByDateRange(invoices, lastMonthStart, lastMonthEnd));
    const purchasesThisMonth = calculateTotal(filterByDateRange(purchases, thisMonthStart, thisMonthEnd));
    const purchasesLastMonth = calculateTotal(filterByDateRange(purchases, lastMonthStart, lastMonthEnd));
    const expensesThisMonth = calculateTotal(filterByDateRange(expenses, thisMonthStart, thisMonthEnd));
    const expensesLastMonth = calculateTotal(filterByDateRange(expenses, lastMonthStart, lastMonthEnd));
    const paymentsInThisMonth = calculateTotal(filterByDateRange(payments.filter(p => p.type === 'in'), thisMonthStart, thisMonthEnd));
    const paymentsInLastMonth = calculateTotal(filterByDateRange(payments.filter(p => p.type === 'in'), lastMonthStart, lastMonthEnd));

    const getChange = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return ((current - previous) / previous) * 100;
    };

    const summaryStats = [
      { titleKey: "thisMonthsSales", value: formatCurrency(salesThisMonth), icon: 'TrendingUp', color: "text-green-500", change: getChange(salesThisMonth, salesLastMonth) },
      { titleKey: "thisMonthsPurchases", value: formatCurrency(purchasesThisMonth), icon: 'TrendingDown', color: "text-red-500", change: getChange(purchasesThisMonth, purchasesLastMonth) },
      { titleKey: "thisMonthsExpenses", value: formatCurrency(expensesThisMonth), icon: 'ShoppingCart', color: "text-orange-500", change: getChange(expensesThisMonth, expensesLastMonth) },
      { titleKey: "thisMonthsPaymentsIn", value: formatCurrency(paymentsInThisMonth), icon: 'DollarSign', color: "text-blue-500", change: getChange(paymentsInThisMonth, paymentsInLastMonth) },
    ];
    
    // Low Stock Items
    const lowStockItems = items.filter(item => item.stock < (item.lowStockAlert || 10));

    // Recent Transactions
    const combined = [
        ...invoices.map((i: Invoice) => ({ ...i, type: 'Sale', party: i.customerName })),
        ...purchases.map((p: Purchase) => ({ ...p, type: 'Purchase', party: p.supplierName })),
        ...expenses.map((e: Expense) => ({ ...e, type: 'Expense', party: e.description })),
    ];
    const recentTransactions = combined
      .sort((a, b) => parse(b.date, 'dd/MM/yyyy', new Date()).getTime() - parse(a.date, 'dd/MM/yyyy', new Date()).getTime())
      .slice(0, 5);

    const dashboardData = {
        summaryStats,
        lowStockItems,
        recentTransactions
    };
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: dashboardData,
        errMsg: "",
    });

  } catch (error) {
    console.error("Error fetching dashboard summary:", error);
    return NextResponse.json({
        apiStatus: false,
        apiStatusCode: 500,
        data: null,
        errMsg: "An internal server error occurred."
    }, { status: 500 });
  }
}
