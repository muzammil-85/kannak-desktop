
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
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

        const newExpenseData: Omit<Expense, 'id'> = { ...body };
        
        console.log("Attempting to add document to Firestore...");
        const docRef = await addDoc(collection(db, "expenses"), newExpenseData);
        console.log("Document successfully written with ID:", docRef.id);

        const newExpense = { id: docRef.id, ...newExpenseData };

        return NextResponse.json({
            apiStatus: true,
            apiStatusCode: 201,
            data: newExpense,
            errMsg: ""
        }, { status: 201 });

    } catch (error) {
        console.error("Error creating expense in API route:", error);
        // Check if it's a Firestore-specific error
        if (error instanceof Error && 'code' in error) {
             console.error("Firestore error code:", (error as any).code);
        }
        return NextResponse.json({
            apiStatus: false,
            apiStatusCode: 500,
            data: null,
            errMsg: "An internal server error occurred while creating the expense."
        }, { status: 500 });
    }
}
