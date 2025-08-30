
import { NextResponse } from 'next/server';
import { 
    invoices, 
    purchases, 
    expenses, 
    parties, 
    salesReturns, 
    purchaseReturns, 
    payments, 
    items 
} from '@/lib/data';
import type { Invoice, Purchase, Expense, Party, SalesReturn, PurchaseReturn, Payment, Item } from '@/types';

export async function GET() {
  try {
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
    return NextResponse.json({
        apiStatus: false,
        apiStatusCode: 500,
        data: null,
        errMsg: "An internal server error occurred."
    }, { status: 500 });
  }
}
