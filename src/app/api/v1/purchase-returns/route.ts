
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { PurchaseReturn } from '@/types';

export async function GET() {
  try {
    const purchaseReturnsCollection = collection(db, 'purchaseReturns');
    const snapshot = await getDocs(purchaseReturnsCollection);
    const purchaseReturns: PurchaseReturn[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PurchaseReturn));
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: purchaseReturns,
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
