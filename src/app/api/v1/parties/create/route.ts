
import { NextResponse } from 'next/server';
import { parties } from '@/lib/data';
import type { Party } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.name || !body.type || !body.phone) {
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Missing required fields: name, type, and phone are required."
            }, { status: 400 });
        }
        
        const balance = body.balance || 0;

        const newParty: Party = {
            id: (parties.length + 1).toString(),
            name: body.name,
            type: body.type,
            phone: body.phone,
            email: body.email || '',
            address: body.address || '',
            balance: balance,
        };

        // In a real app, you would save this to a database
        parties.unshift(newParty);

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
