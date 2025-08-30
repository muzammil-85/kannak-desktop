import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { URL } from 'url';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const type = url.searchParams.get('type');
        
        let stmt;
        if (type === 'customer' || type === 'supplier') {
            stmt = db.prepare('SELECT * FROM parties WHERE type = ? ORDER BY name ASC');
            const parties = stmt.all(type);
            return NextResponse.json({
                apiStatus: true,
                apiStatusCode: 200,
                data: parties,
                errMsg: ""
            });
        } else {
            stmt = db.prepare('SELECT * FROM parties ORDER BY name ASC');
            const parties = stmt.all();
            return NextResponse.json({
                apiStatus: true,
                apiStatusCode: 200,
                data: parties,
                errMsg: ""
            });
        }
    } catch (error: any) {
        console.error("Error fetching parties:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred: " + error.message
        }, { status: 500 });
    }
}
