
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const expenses = await db.expenses.toArray();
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
