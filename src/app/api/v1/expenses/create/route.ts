
import { NextResponse } from 'next/server';
import { expenses } from '@/lib/data';
import type { Expense } from '@/types';

export async function POST(request: Request) {
    console.log("Received request to create expense...");
    try {
        const body = await request.json();
        console.log("Request body:", body);

        // Basic validation
        if (!body.description || !body.category || !body.amount || !body.date) {
            console.error("Validation failed: Missing required fields.");
            return NextResponse.json({
                apiStatus: false,
                apiStatusCode: 400,
                data: null,
                errMsg: "Missing required fields."
            }, { status: 400 });
        }
        
        const newExpense: Expense = {
          id: (expenses.length + 1).toString(),
          ...body,
        };

        expenses.push(newExpense);

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newExpense,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating expense in API route:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred while creating the expense."
        }, { status: 500 });
    }
}
