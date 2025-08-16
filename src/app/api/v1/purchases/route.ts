
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { Purchase } from '@/types';

export async function GET() {
  try {
    const purchasesCollection = collection(db, 'purchases');
    const purchaseSnapshot = await getDocs(purchasesCollection);
    const purchases: Purchase[] = purchaseSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Purchase));
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: purchases,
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
