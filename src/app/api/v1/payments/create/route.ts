
import { NextResponse } from 'next/server';
import { payments } from '@/lib/data';
import type { Payment } from '@/types';
import { format } from 'date-fns';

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

        const newPayment: Payment = {
            id: (payments.length + 1).toString(),
            partyName: body.partyName,
            amount: body.amount,
            type: body.type,
            date: body.date,
            description: body.description,
        };

        // In a real app, you would save this to a database
        payments.unshift(newPayment);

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
