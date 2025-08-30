
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import type { Item } from '@/types';

export async function GET() {
  try {
    const items = await db.items.toArray();
    const categories = Array.from(new Set(items.map(i => i.category)));
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: categories,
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
