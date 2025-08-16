
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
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

        const newItemData: Omit<Item, 'id'> = {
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

        const docRef = await addDoc(collection(db, "items"), newItemData);
        const newItem = { id: docRef.id, ...newItemData };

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
