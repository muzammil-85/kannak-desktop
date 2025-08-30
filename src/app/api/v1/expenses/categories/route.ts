
import { NextResponse } from 'next/server';
import { expenses } from '@/lib/data';
import type { Expense } from '@/types';

export async function GET() {
  try {
    const categories = Array.from(new Set(expenses.map(e => e.category)));
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: categories,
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
