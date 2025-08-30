
import { NextResponse } from 'next/server';
import { purchases } from '@/lib/data';
import type { Purchase } from '@/types';

export async function GET() {
  try {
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
