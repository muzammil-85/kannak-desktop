
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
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

        const newExpenseData: Omit<Expense, 'id'> = { ...body };
        const docRef = await addDoc(collection(db, "expenses"), newExpenseData);
        const newExpense = { id: docRef.id, ...newExpenseData };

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
