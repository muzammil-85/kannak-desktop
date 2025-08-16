
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { Invoice, Purchase, Expense, Party, SalesReturn, PurchaseReturn, Payment } from '@/types';

export async function GET() {
  try {
    const [
        invoicesSnapshot,
        purchasesSnapshot,
        expensesSnapshot,
        partiesSnapshot,
        salesReturnsSnapshot,
        purchaseReturnsSnapshot,
        paymentsSnapshot
    ] = await Promise.all([
        getDocs(collection(db, 'invoices')),
        getDocs(collection(db, 'purchases')),
        getDocs(collection(db, 'expenses')),
        getDocs(collection(db, 'parties')),
        getDocs(collection(db, 'salesReturns')),
        getDocs(collection(db, 'purchaseReturns')),
        getDocs(collection(db, 'payments'))
    ]);

    const invoices = invoicesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Invoice));
    const purchases = purchasesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Purchase));
    const expenses = expensesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Expense));
    const parties = partiesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Party));
    const salesReturns = salesReturnsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SalesReturn));
    const purchaseReturns = purchaseReturnsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PurchaseReturn));
    const payments = paymentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment));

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
