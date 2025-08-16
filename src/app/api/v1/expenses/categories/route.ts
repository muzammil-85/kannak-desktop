
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { Expense } from '@/types';

export async function GET() {
  try {
    const expensesCollection = collection(db, 'expenses');
    const expenseSnapshot = await getDocs(expensesCollection);
    const expenses: Expense[] = expenseSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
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
