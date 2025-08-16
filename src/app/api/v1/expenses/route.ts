
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { Expense } from '@/types';

export async function GET() {
  try {
    const expensesCollection = collection(db, 'expenses');
    const expenseSnapshot = await getDocs(expensesCollection);
    const expenses: Expense[] = expenseSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: expenses,
        errMsg: "",
    });
  } catch (error) {
    console.error("Error fetching expenses:", error);
    // If the collection doesn't exist, it might throw an error.
    // Return an empty array to prevent the client from crashing.
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: [],
        errMsg: "Could not fetch expenses, returning empty list.",
    });
  }
}

