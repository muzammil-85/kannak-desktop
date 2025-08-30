
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type');

        let filteredParties;
        if (type) {
            filteredParties = await db.parties.where('type').equals(type).toArray();
        } else {
            filteredParties = await db.parties.toArray();
        }

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 200,
            data: filteredParties,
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
