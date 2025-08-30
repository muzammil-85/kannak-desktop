
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import type { Invoice, Payment } from '@/types';
import { format } from 'date-fns';

export async function POST(request: Request) {
    try {
        const body = await request.json();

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

        const newInvoiceData = {
            ...body,
            status: status,
            amountPaid: amountPaid,
            description: body.description || '',
        };
        
        const newInvoiceId = await db.invoices.add(newInvoiceData);
        const newInvoice = await db.invoices.get(newInvoiceId);

        // Update party balance
        const party = await db.parties.get(body.customerId);
        if (party) {
            const oldBalance = party.balance || 0;
            const newBalance = oldBalance + grandTotal - amountPaid;
            await db.parties.update(body.customerId, { balance: newBalance });
        }


        if (amountPaid > 0) {
            const newPayment: Omit<Payment, 'id'> = {
                partyName: body.customerName,
                amount: amountPaid,
                type: 'in',
                date: body.date,
                description: `Payment for Invoice ${body.invoiceNumber}`,
            };
            await db.payments.add(newPayment as Payment);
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
