
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import type { Invoice, Purchase, Expense, Party, SalesReturn, PurchaseReturn, Payment, Item } from '@/types';

export async function GET() {
  try {
    const invoices = await db.invoices.toArray();
    const purchases = await db.purchases.toArray();
    const expenses = await db.expenses.toArray();
    const parties = await db.parties.toArray();
    const salesReturns = await db.salesReturns.toArray();
    const purchaseReturns = await db.purchaseReturns.toArray();
    const payments = await db.payments.toArray();
    const items = await db.items.toArray();

    const expenseCategories = Array.from(new Set(expenses.map(e => e.category)));

    const summaryData = {
        invoices,
        purchases,
        expenses,
        parties,
        expenseCategories,
        salesReturns,
        purchaseReturns,
        payments,
        items
    };
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: summaryData,
        errMsg: "",
    });
  } catch (error) {
    console.error("Error fetching summary data:", error);
    // Even on a catastrophic failure, return the correct structure to prevent client errors
    return NextResponse.json({
        apiStatus: false,
        apiStatusCode: 500,
        data: {
            invoices: [],
            purchases: [],
            expenses: [],
            parties: [],
            expenseCategories: [],
            salesReturns: [],
            purchaseReturns: [],
            payments: [],
            items: []
        },
        errMsg: "An internal server error occurred while fetching summary data."
    }, { status: 500 });
  }
}
