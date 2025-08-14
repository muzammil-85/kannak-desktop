
import { NextResponse } from 'next/server';
import { expenses } from '@/lib/data';
import type { Expense } from '@/types';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Basic validation
        if (!body.description || !body.category || !body.amount || !body.date) {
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

        // In a real app, you would save this to a database
        expenses.unshift(newExpense);

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newExpense,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating expense:", error);
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred."
        }, { status: 500 });
    }
}
