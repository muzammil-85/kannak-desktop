
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import type { Party } from '@/types';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type');

        const partiesCollection = collection(db, 'parties');
        let q;
        if (type) {
            q = query(partiesCollection, where('type', '==', type));
        } else {
            q = query(partiesCollection);
        }
        
        const partySnapshot = await getDocs(q);
        const parties: Party[] = partySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Party));

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 200,
            data: parties,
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
