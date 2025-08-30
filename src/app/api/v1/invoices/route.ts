import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
    try {
        const stmt = db.prepare('SELECT * FROM invoices ORDER BY date DESC');
        const invoices = stmt.all();
        
        const parsedInvoices = invoices.map((invoice: any) => ({
            ...invoice,
            items: JSON.parse(invoice.items)
        }));

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 200,
            data: parsedInvoices,
            errMsg: ""
        });
    } catch (error: any) {
        console.error("Error fetching invoices:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred: " + error.message
        }, { status: 500 });
    }
}
