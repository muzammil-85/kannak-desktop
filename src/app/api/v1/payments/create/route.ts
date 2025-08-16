
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import type { Payment } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.partyName || !body.amount || !body.date || !body.type) {
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Missing required fields."
            }, { status: 400 });
        }
        
        if (parseFloat(body.amount) <= 0) {
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Amount must be positive."
            }, { status: 400 });
        }

        const newPaymentData: Omit<Payment, 'id'> = {
            partyName: body.partyName,
            amount: body.amount,
            type: body.type,
            date: body.date,
            description: body.description,
        };

        const docRef = await addDoc(collection(db, "payments"), newPaymentData);
        const newPayment = { id: docRef.id, ...newPaymentData };

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newPayment,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating payment:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred."
        }, { status: 500 });
    }
}
