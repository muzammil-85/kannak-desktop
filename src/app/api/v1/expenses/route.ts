
import { NextResponse } from 'next/server';
import { expenses } from '@/lib/data';

export async function GET() {
  try {
    const data = expenses;
    
    return NextResponse.json({
        apiStatus: true,
        apiStatusCode: 200,
        data: data,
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
