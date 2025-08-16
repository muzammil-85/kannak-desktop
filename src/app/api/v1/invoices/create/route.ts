
import { NextResponse } from 'next/server';
import { invoices, payments } from '@/lib/data';
import type { Invoice, Payment } from '@/types';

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
        
        const amountPaid = body.amountPaid || 0;
        const grandTotal = body.amount;

        let status: 'Paid' | 'Unpaid' | 'Partial';
        if (amountPaid >= grandTotal) {
            status = 'Paid';
        } else if (amountPaid > 0) {
            status = 'Partial';
        } else {
            status = 'Unpaid';
        }

        const newInvoice: Invoice = {
            id: (invoices.length + 1).toString(),
            ...body,
            status: status,
            amountPaid: amountPaid,
            description: body.description || '',
        };

        // In a real app, you would save this to a database
        invoices.push(newInvoice);

        // If a payment was made, create a payment record
        if (amountPaid > 0) {
            const newPayment: Payment = {
                id: (payments.length + 1).toString(),
                partyName: body.customerName,
                amount: amountPaid,
                type: 'in',
                date: body.date,
                description: `Payment for Invoice ${body.invoiceNumber}`,
            };
            payments.unshift(newPayment);
        }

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
