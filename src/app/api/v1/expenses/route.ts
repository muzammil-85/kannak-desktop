
import { NextResponse } from 'next/server';
import { expenses } from '@/lib/data';
import type { Expense } from '@/types';

export async function GET() {
  try {
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: expenses,
        errMsg: "",
    });
  } catch (error) {
    console.error("Error fetching expenses:", error);
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: [],
        errMsg: "Could not fetch expenses, returning empty list.",
    });
  }
}
