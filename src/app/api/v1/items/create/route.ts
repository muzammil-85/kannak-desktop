
import { NextResponse } from 'next/server';
import { items } from '@/lib/data';
import type { Item } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.name || !body.category || !body.price || !body.unit || !body.stock) {
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Missing required fields."
            }, { status: 400 });
        }

        const newItem: Item = {
            id: (items.length + 1).toString(),
            name: body.name,
            category: body.category,
            price: parseFloat(body.price),
            unit: body.unit,
            stock: parseInt(body.stock, 10),
            lowStockAlert: body.lowStockAlert ? parseInt(body.lowStockAlert, 10) : undefined,
            description: body.description || '',
            sgst: body.sgst,
            cgst: body.cgst,
            igst: body.igst,
        };

        // In a real app, you would save this to a database
        items.unshift(newItem);

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newItem,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating item:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred."
        }, { status: 500 });
    }
}
