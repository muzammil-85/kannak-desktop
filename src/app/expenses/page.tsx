
"use client";

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/data';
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
import { format, parse, isWithinInterval, startOfDay } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EmptyState } from '@/components/ui/empty-state';

function AddExpenseDialog({ onExpenseAdded }: { onExpenseAdded: (newExpense: Expense) => void }) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<string[]>([]);

  const { toast } = useToast();

  useEffect(() => {
    async function fetchCategories() {
        try {
            const res = await fetch('/api/v1/expenses/categories');
            if(res.ok) {
                const data = await res.json();
                setExpenseCategories(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch categories", error);
        }
    }
    fetchCategories();
  }, []);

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
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [expenseCategories, setExpenseCategories] = useState<string[]>([]);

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

  const fetchExpenseCategories = useCallback(async () => {
    try {
      const response = await fetch('/api/v1/expenses/categories');
      if (!response.ok) {
        throw new Error('Failed to fetch expense categories');
      }
      const data = await response.json();
      setExpenseCategories(['all', ...data.data]);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
    fetchExpenseCategories();
  }, [fetchExpenses, fetchExpenseCategories]);

  const handleExpenseAdded = (newExpense: Expense) => {
    setExpenses(prevExpenses => [newExpense, ...prevExpenses]);
    if (!expenseCategories.includes(newExpense.category)) {
      setExpenseCategories(prev => [...prev, newExpense.category]);
    }
  };
  
  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      // Date filter
      if (dateRange?.from) {
        const expenseDate = parse(expense.date, 'dd/MM/yyyy', new Date());
        const toDate = dateRange.to || dateRange.from;
        if (!isWithinInterval(expenseDate, { start: startOfDay(dateRange.from), end: startOfDay(toDate) })) {
          return false;
        }
      }

      // Category filter
      if (categoryFilter !== 'all' && expense.category !== categoryFilter) {
        return false;
      }
      
      return true;
    });
  }, [expenses, dateRange, categoryFilter]);

  const clearFilters = () => {
    setDateRange(undefined);
    setCategoryFilter('all');
  };

  const hasActiveFilters = dateRange || categoryFilter !== 'all';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Expenses</CardTitle>
        <AddExpenseDialog onExpenseAdded={handleExpenseAdded} />
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-4 border rounded-lg bg-muted/50">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <Label>Filter by Date</Label>
                    <DateRangePicker date={dateRange} setDate={setDateRange} className="w-full" />
                </div>
                <div className="flex-1 md:flex-none md:w-56">
                    <Label>Filter by Category</Label>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent>
                            {expenseCategories.map(cat => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                {hasActiveFilters &&
                    <div className="flex items-end">
                        <Button variant="outline" onClick={clearFilters}>Clear</Button>
                    </div>
                }
            </div>
        </div>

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
            {filteredExpenses.length > 0 ? filteredExpenses.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell>{expense.date}</TableCell>
                <TableCell className="font-medium">{expense.description}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{expense.category}</Badge>
                </TableCell>
                <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={4}>
                  <EmptyState message="No expenses found for the selected filters." />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
