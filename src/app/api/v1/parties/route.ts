
import { NextResponse } from 'next/server';
import { parties } from '@/lib/data';
import type { Party } from '@/types';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const type = searchParams.get('type');

        let filteredParties: Party[] = parties;

        if (type) {
            filteredParties = parties.filter(p => p.type === type);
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

