
"use client";

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, expenseCategories as allCategories } from '@/lib/data';
import { PlusCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import type { Expense } from '@/types';
import { format } from 'date-fns';

function AddExpenseDialog({ onExpenseAdded }: { onExpenseAdded: (newExpense: Expense) => void }) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([]);
  const [expenseCategories, setExpenseCategories] = useState(allCategories);

  const { toast } = useToast();

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDescription = e.target.value;
    setDescription(newDescription);
  };
  
  const handleCategoryFocus = () => {
    setCategorySuggestions(expenseCategories);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCategory(value);
    if (value.length > 0) {
      const filtered = expenseCategories.filter(cat => cat.toLowerCase().includes(value.toLowerCase()));
      setCategorySuggestions(filtered);
    } else {
      setCategorySuggestions(expenseCategories);
    }
  }

  const handleSelectCategory = (selectedCategory: string) => {
    setCategory(selectedCategory);
    setCategorySuggestions([]);
  }

  const handleSave = async () => {
    if (!description || !category || !amount) {
      toast({ variant: 'destructive', title: 'All fields are required.' });
      return;
    }
    
    const expenseData = {
        description,
        category,
        amount: parseFloat(amount),
        date: format(new Date(), 'dd/MM/yyyy')
    };

    try {
        const response = await fetch('/api/v1/expenses/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(expenseData),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.errMsg || 'Failed to save expense.');
        }

        const newExpense = await response.json();
        onExpenseAdded(newExpense.data);

        if (!expenseCategories.find(c => c.toLowerCase() === category.toLowerCase())) {
            setExpenseCategories([...expenseCategories, category]);
        }

        toast({ title: 'Expense Saved', description: 'Your expense has been logged successfully.' });
        setOpen(false);
        setDescription('');
        setCategory('');
        setAmount('');

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        toast({ variant: 'destructive', title: 'Error', description: errorMessage });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Expense
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
          <DialogDescription>Log a new business expense.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">Description</Label>
            <Input id="description" value={description} onChange={handleDescriptionChange} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">Category</Label>
            <div className="col-span-3 relative">
                 <Input 
                    id="category" 
                    value={category} 
                    onChange={handleCategoryChange} 
                    onFocus={handleCategoryFocus}
                    onBlur={() => setTimeout(() => setCategorySuggestions([]), 150)}
                    placeholder="e.g., Fuel" 
                    autoComplete="off"
                 />
                 {categorySuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-card border rounded-md shadow-lg">
                        <ul className="py-1 max-h-40 overflow-y-auto">
                            {categorySuggestions.map((cat, index) => (
                                <li key={index}
                                    className="px-3 py-2 cursor-pointer hover:bg-accent"
                                    onClick={() => handleSelectCategory(cat)}
                                >
                                    {cat}
                                </li>
                            ))}
                        </ul>
                    </div>
                 )}
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="amount" className="text-right">Amount</Label>
            <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="col-span-3" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Expense</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const fetchExpenses = useCallback(async () => {
    try {
      const response = await fetch('/api/v1/expenses');
      if (!response.ok) {
        throw new Error('Failed to fetch expenses');
      }
      const data = await response.json();
      setExpenses(data.data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleExpenseAdded = (newExpense: Expense) => {
    setExpenses(prevExpenses => [newExpense, ...prevExpenses]);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Expenses</CardTitle>
        <AddExpenseDialog onExpenseAdded={handleExpenseAdded} />
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell>{expense.date}</TableCell>
                <TableCell className="font-medium">{expense.description}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{expense.category}</Badge>
                </TableCell>
                <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
