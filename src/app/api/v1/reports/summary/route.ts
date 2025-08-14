
import { NextResponse } from 'next/server';
import { invoices } from '@/lib/data';
import { purchases } from '@/lib/data';
import { expenses } from '@/lib/data';
import { parties } from '@/lib/data';
import { items } from '@/lib/data';
import { salesReturns } from '@/lib/data';
import { purchaseReturns } from '@/lib/data';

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
