
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
    try {
        const stmt = db.prepare("SELECT DISTINCT category FROM items WHERE category IS NOT NULL AND category != '' ORDER BY category ASC");
        const categories = stmt.all().map((row: any) => row.category);
        
        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 200,
            data: categories,
            errMsg: ""
        });
    } catch (error: any) {
        console.error("Error fetching item categories:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred: " + error.message
        }, { status: 500 });
    }
}
