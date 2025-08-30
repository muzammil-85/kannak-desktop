
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [
        invoices,
        purchases,
        expenses,
        parties,
        salesReturns,
        purchaseReturns,
        payments,
        items
    ] = await Promise.all([
        db.invoices.toArray(),
        db.purchases.toArray(),
        db.expenses.toArray(),
        db.parties.toArray(),
        db.salesReturns.toArray(),
        db.purchaseReturns.toArray(),
        db.payments.toArray(),
        db.items.toArray(),
    ]);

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
    return NextResponse.json({
        apiStatus: false,
        apiStatusCode: 500,
        data: null,
        errMsg: "An internal server error occurred."
    }, { status: 500 });
  }
}
