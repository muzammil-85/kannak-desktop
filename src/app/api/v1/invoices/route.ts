
import { NextResponse } from 'next/server';
import { invoices } from '@/lib/data';
import type { Invoice } from '@/types';
import { format } from 'date-fns';

export async function GET() {
  try {
    // In a real app, you'd fetch this from a database
    const data = invoices;
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: data,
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
            amount: body.items.reduce((acc: number, item: any) => acc + item.quantity * item.price, 0),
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
