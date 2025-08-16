
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, getDoc, runTransaction } from 'firebase/firestore';
import type { Invoice, Payment } from '@/types';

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
        delete newInvoiceData.id;

        const newInvoiceRef = await addDoc(collection(db, "invoices"), newInvoiceData);

        const newInvoice = { id: newInvoiceRef.id, ...newInvoiceData };

        // Update party balance
        const partyRef = doc(db, 'parties', body.customerId);
        await runTransaction(db, async (transaction) => {
            const partyDoc = await transaction.get(partyRef);
            if (!partyDoc.exists()) {
                throw "Party not found!";
            }
            const oldBalance = partyDoc.data().balance || 0;
            const newBalance = oldBalance + grandTotal - amountPaid;
            transaction.update(partyRef, { balance: newBalance });
        });

        if (amountPaid > 0) {
            const newPayment: Omit<Payment, 'id'> = {
                partyName: body.customerName,
                amount: amountPaid,
                type: 'in',
                date: body.date,
                description: `Payment for Invoice ${body.invoiceNumber}`,
            };
            await addDoc(collection(db, "payments"), newPayment);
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
