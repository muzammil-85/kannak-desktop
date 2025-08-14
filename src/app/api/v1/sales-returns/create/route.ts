
import { NextResponse } from 'next/server';
import { salesReturns } from '@/lib/data';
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

        const newSalesReturn: SalesReturn = {
            id: (salesReturns.length + 1).toString(),
            ...body,
            status: 'Pending', // Default status
            description: body.description || '',
        };

        // In a real app, you would save this to a database
        salesReturns.push(newSalesReturn);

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
