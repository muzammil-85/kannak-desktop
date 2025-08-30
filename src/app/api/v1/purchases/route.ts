
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const purchases = await db.purchases.toArray();
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: purchases,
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
