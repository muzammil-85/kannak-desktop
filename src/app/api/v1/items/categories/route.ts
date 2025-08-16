
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import type { Item } from '@/types';

export async function GET() {
  try {
    const itemsCollection = collection(db, 'items');
    const itemSnapshot = await getDocs(itemsCollection);
    const items: Item[] = itemSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Item));
    const categories = Array.from(new Set(items.map(i => i.category)));
    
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
