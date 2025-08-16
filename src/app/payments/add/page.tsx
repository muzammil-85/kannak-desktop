
"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { Party } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';

function AddPaymentForm() {
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const paymentTypeParam = searchParams.get('type');

  const [paymentType, setPaymentType] = useState<'in' | 'out'>((paymentTypeParam === 'out' ? 'out' : 'in'));
  const [party, setParty] = useState('');
  const [partyName, setPartyName] = useState('');
  const [partySuggestions, setPartySuggestions] = useState<Party[]>([]);
  const [allParties, setAllParties] = useState<Party[]>([]);
  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState<Date | undefined>(new Date());
  const [description, setDescription] = useState('');
  
  useEffect(() => {
    async function fetchParties() {
        try {
            const res = await fetch('/api/v1/parties');
            if (res.ok) {
                const data = await res.json();
                setAllParties(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch parties", error);
        }
    }
    fetchParties();
  }, []);

  useEffect(() => {
    const type = searchParams.get('type');
    if (type === 'in' || type === 'out') {
      setPaymentType(type);
    }
  }, [searchParams]);

  const handlePaymentTypeChange = (value: 'in' | 'out') => {
    setPaymentType(value);
    setParty('');
    setPartyName('');
    setPartySuggestions([]);
  }

  const getPartyType = (): 'customer' | 'supplier' => {
    return paymentType === 'in' ? 'customer' : 'supplier';
  }

  const handlePartyFocus = () => {
    if (partyName.length === 0) {
        setPartySuggestions(allParties.filter(p => p.type === getPartyType()));
    }
  };

  const handlePartyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPartyName(value);
    setParty('');
    if (value.length > 0) {
      const filteredParties = allParties.filter(p =>
        p.type === getPartyType() && p.name.toLowerCase().includes(value.toLowerCase())
      );
      setPartySuggestions(filteredParties);
    } else {
      setPartySuggestions(allParties.filter(p => p.type === getPartyType()));
    }
  };

  const handleSelectParty = (selectedParty: Party) => {
    setParty(selectedParty.id);
    setPartyName(selectedParty.name);
    setPartySuggestions([]);
  };

  const handleSavePayment = async () => {
    if (!partyName) {
        toast({ variant: 'destructive', title: `Please select a party.` });
        return;
    }
    if (!amount || parseFloat(amount) <= 0) {
        toast({ variant: 'destructive', title: 'Please enter a valid amount.' });
        return;
    }

    const paymentData = {
        type: paymentType,
        partyName,
        amount: parseFloat(amount),
        date: paymentDate ? format(paymentDate, 'dd/MM/yyyy') : '',
        description,
    };
    
    try {
        const response = await fetch('/api/v1/payments/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.errMsg || 'Failed to save payment.');
        }

        toast({ title: 'Payment Saved', description: 'Your new payment has been recorded successfully.' });
        router.push('/payments');

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        toast({ variant: 'destructive', title: 'Error', description: errorMessage });
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <CardTitle>Add Payment</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-2">
            <Label>Payment Type</Label>
             <RadioGroup value={paymentType} onValueChange={(v) => handlePaymentTypeChange(v as 'in' | 'out')} className="flex gap-4">
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="in" id="in" />
                    <Label htmlFor="in">Payment In (Receipt)</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="out" id="out" />
                    <Label htmlFor="out">Payment Out (Payment)</Label>
                </div>
            </RadioGroup>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2 relative">
                <Label htmlFor="party">Party</Label>
                <Input
                id="party"
                value={partyName}
                onChange={handlePartyChange}
                onFocus={handlePartyFocus}
                onBlur={() => setTimeout(() => setPartySuggestions([]), 150)}
                placeholder={`Type to search for a ${getPartyType()}`}
                autoComplete="off"
                />
                {partySuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-card border rounded-md shadow-lg">
                    <ul className="py-1 max-h-48 overflow-y-auto">
                    {partySuggestions.map(p => (
                        <li
                        key={p.id}
                        className="px-3 py-2 cursor-pointer hover:bg-accent"
                        onClick={() => handleSelectParty(p)}
                        >
                        {p.name}
                        </li>
                    ))}
                    </ul>
                </div>
                )}
            </div>
            <div className="grid gap-2">
                <Label htmlFor="amount">Amount</Label>
                <Input id="amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" min="0" />
            </div>
        </div>
        <div className="grid gap-2">
            <Label htmlFor="payment-date">Payment Date</Label>
            <DatePicker date={paymentDate} setDate={setPaymentDate} />
        </div>
        <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g., Advance payment" />
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.push('/payments')}>Cancel</Button>
        <Button onClick={handleSavePayment}>Save Payment</Button>
      </CardFooter>
    </Card>
  );
}


export default function AddPaymentPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AddPaymentForm />
        </Suspense>
    )
}

    