
import { NextResponse } from 'next/server';
import { purchases } from '@/lib/data';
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

        const newPurchase: Purchase = {
            id: (purchases.length + 1).toString(),
            ...body,
            status: body.status || 'Unpaid',
            amount: body.items.reduce((acc: number, item: any) => acc + (item.quantity * item.price) + (item.sgst || 0) + (item.cgst || 0) + (item.igst || 0), 0),
            description: body.description || '',
        };

        // In a real app, you would save this to a database
        purchases.push(newPurchase);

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
