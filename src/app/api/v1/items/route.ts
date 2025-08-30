import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
    try {
        const stmt = db.prepare('SELECT * FROM items ORDER BY name ASC');
        const items = stmt.all();
        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 200,
            data: items,
            errMsg: ""
        });
    } catch (error: any) {
        console.error("Error fetching items:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred: " + error.message
        }, { status: 500 });
    }
}
