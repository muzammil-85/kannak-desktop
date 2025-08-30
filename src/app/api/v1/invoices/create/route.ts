
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import crypto from 'crypto';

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

        const newInvoiceId = crypto.randomUUID();

        const insertInvoice = db.prepare(`
            INSERT INTO invoices (id, invoiceNumber, customerId, customerName, date, amount, amountPaid, status, description, items)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const updatePartyBalance = db.prepare(`
            UPDATE parties SET balance = balance + ? WHERE id = ?
        `);
        
        const insertPayment = db.prepare(`
            INSERT INTO payments (id, partyName, amount, type, date, description)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        db.transaction(() => {
            insertInvoice.run(
                newInvoiceId,
                body.invoiceNumber,
                body.customerId,
                body.customerName,
                body.date,
                grandTotal,
                amountPaid,
                status,
                body.description || '',
                JSON.stringify(body.items)
            );
            
            // Update party balance
            const balanceChange = grandTotal - amountPaid;
            updatePartyBalance.run(balanceChange, body.customerId);

            // Record payment if any
            if (amountPaid > 0) {
                insertPayment.run(
                    crypto.randomUUID(),
                    body.customerName,
                    amountPaid,
                    'in',
                    body.date,
                    `Payment for Invoice ${body.invoiceNumber}`
                );
            }
        })();
        
        const stmt = db.prepare('SELECT * FROM invoices WHERE id = ?');
        const newInvoice = stmt.get(newInvoiceId);

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newInvoice,
            errMsg: ""
        }, { status: 201 });

    } catch (error: any) {
        console.error("Error creating invoice:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred: " + error.message
        }, { status: 500 });
    }
}
