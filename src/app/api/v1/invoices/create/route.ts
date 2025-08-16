
import { NextResponse } from 'next/server';
import { invoices } from '@/lib/data';
import type { Invoice } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.invoiceNumber || !body.customerId || !body.items || !body.date) {
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Missing required fields."
            }, { status: 400 });
        }

        const newInvoice: Invoice = {
            id: (invoices.length + 1).toString(),
            ...body,
            status: body.status || 'Unpaid',
            // The amount is now sent from the frontend, so no need to calculate it here.
            // amount: body.items.reduce((acc: number, item: any) => acc + item.quantity * item.price, 0),
            description: body.description || '',
        };

        // In a real app, you would save this to a database
        invoices.push(newInvoice);

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newInvoice,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating invoice:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred."
        }, { status: 500 });
    }
}
