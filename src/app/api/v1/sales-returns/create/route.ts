
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import type { SalesReturn } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.returnNumber || !body.invoiceNumber || !body.items || !body.date) {
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Missing required fields."
            }, { status: 400 });
        }

        const newSalesReturnData: Omit<SalesReturn, 'id'> = {
            ...body,
            status: 'Pending', // Default status
            description: body.description || '',
        };

        const docRef = await addDoc(collection(db, "salesReturns"), newSalesReturnData);
        const newSalesReturn = { id: docRef.id, ...newSalesReturnData };


        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newSalesReturn,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating sales return:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred."
        }, { status: 500 });
    }
}
