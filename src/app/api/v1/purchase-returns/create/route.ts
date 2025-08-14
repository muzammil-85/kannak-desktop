
import { NextResponse } from 'next/server';
import { purchaseReturns } from '@/lib/data';
import type { PurchaseReturn } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.returnNumber || !body.purchaseNumber || !body.items || !body.date) {
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Missing required fields."
            }, { status: 400 });
        }

        const newPurchaseReturn: PurchaseReturn = {
            id: (purchaseReturns.length + 1).toString(),
            ...body,
            status: 'Pending', // Default status
            description: body.description || '',
        };

        // In a real app, you would save this to a database
        purchaseReturns.push(newPurchaseReturn);

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newPurchaseReturn,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating purchase return:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred."
        }, { status: 500 });
    }
}
