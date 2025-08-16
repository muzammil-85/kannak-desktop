
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import type { Party } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        if (!body.name || !body.type || !body.phone) {
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Missing required fields: name, type, and phone are required."
            }, { status: 400 });
        }
        
        const balance = body.balance || 0;

        const newPartyData: Omit<Party, 'id'> = {
            name: body.name,
            type: body.type,
            phone: body.phone,
            email: body.email || '',
            address: body.address || '',
            balance: balance,
        };

        const docRef = await addDoc(collection(db, "parties"), newPartyData);
        const newParty = { id: docRef.id, ...newPartyData };

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newParty,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating party:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred."
        }, { status: 500 });
    }
}
