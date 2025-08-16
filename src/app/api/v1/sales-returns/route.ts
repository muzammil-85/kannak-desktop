
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { SalesReturn } from '@/types';

export async function GET() {
  try {
    const salesReturnsCollection = collection(db, 'salesReturns');
    const snapshot = await getDocs(salesReturnsCollection);
    const salesReturns: SalesReturn[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SalesReturn));
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: salesReturns,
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
