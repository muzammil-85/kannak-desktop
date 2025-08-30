
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import type { Invoice, Purchase, Expense, Party, SalesReturn, PurchaseReturn, Payment, Item } from '@/types';

export async function GET() {
  try {
    const results = await Promise.allSettled([
        db.invoices.toArray(),
        db.purchases.toArray(),
        db.expenses.toArray(),
        db.parties.toArray(),
        db.salesReturns.toArray(),
        db.purchaseReturns.toArray(),
        db.payments.toArray(),
        db.items.toArray(),
    ]);

    const invoices: Invoice[] = results[0].status === 'fulfilled' ? results[0].value : [];
    const purchases: Purchase[] = results[1].status === 'fulfilled' ? results[1].value : [];
    const expenses: Expense[] = results[2].status === 'fulfilled' ? results[2].value : [];
    const parties: Party[] = results[3].status === 'fulfilled' ? results[3].value : [];
    const salesReturns: SalesReturn[] = results[4].status === 'fulfilled' ? results[4].value : [];
    const purchaseReturns: PurchaseReturn[] = results[5].status === 'fulfilled' ? results[5].value : [];
    const payments: Payment[] = results[6].status === 'fulfilled' ? results[6].value : [];
    const items: Item[] = results[7].status === 'fulfilled' ? results[7].value : [];

    results.forEach((result, index) => {
        if (result.status === 'rejected') {
            console.error(`Error fetching data for table at index ${index}:`, result.reason);
        }
    });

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
        errMsg: "An internal server error occurred."
    }, { status: 500 });
  }
}
