
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import type { Purchase } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.purchaseNumber || !body.supplierName || !body.items || !body.date) {
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Missing required fields."
            }, { status: 400 });
        }

        const newPurchaseData: Omit<Purchase, 'id'> = {
            ...body,
            status: body.status || 'Unpaid',
            description: body.description || '',
        };

        const docRef = await addDoc(collection(db, "purchases"), newPurchaseData);
        const newPurchase = { id: docRef.id, ...newPurchaseData };

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newPurchase,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating purchase:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred."
        }, { status: 500 });
    }
}
