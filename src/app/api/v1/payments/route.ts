
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { Payment } from '@/types';

export async function GET() {
  try {
    const paymentsCollection = collection(db, 'payments');
    const paymentSnapshot = await getDocs(paymentsCollection);
    const payments: Payment[] = paymentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment));
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: payments,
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
