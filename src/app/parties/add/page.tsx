
"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import type { Party } from '@/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

function AddPartyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const partyTypeParam = searchParams.get('type');
  const partyId = searchParams.get('id');
  const isEditing = !!partyId;
  const [loading, setLoading] = useState(isEditing);

  const [name, setName] = useState('');
  const [type, setType] = useState<'customer' | 'supplier'>(partyTypeParam === 'suppliers' ? 'supplier' : 'customer');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [balanceType, setBalanceType] = useState<'receivable' | 'payable'>('receivable');

  useEffect(() => {
    async function fetchParty() {
      if (isEditing && partyId) {
        setLoading(true);
        try {
          const res = await fetch(`/api/v1/parties/${partyId}`);
          if (!res.ok) throw new Error('Party not found');
          const data = await res.json();
          const party = data.data;
          if (party) {
            setName(party.name);
            setType(party.type);
            setPhone(party.phone);
            setEmail(party.email);
            setAddress(party.address || '');
            setOpeningBalance(Math.abs(party.balance).toString());
            setBalanceType(party.balance >= 0 ? 'receivable' : 'payable');
          }
        } catch (error) {
          toast({ variant: 'destructive', title: 'Failed to load party details.' });
          router.push('/parties');
        } finally {
          setLoading(false);
        }
      } else {
          const typeParam = searchParams.get('type');
          if (typeParam === 'customers') {
            setType('customer');
            setBalanceType('receivable');
          } else if (typeParam === 'suppliers') {
            setType('supplier');
            setBalanceType('payable');
          }
      }
    }
    fetchParty();
  }, [partyId, isEditing, searchParams, router, toast]);

  const handleSaveParty = async () => {
    if (!name || !phone) {
      toast({ variant: 'destructive', title: 'Name and phone are required.' });
      return;
    }
    
    let balance = 0;
    if (openingBalance) {
        balance = parseFloat(openingBalance);
        if ((type === 'customer' && balanceType === 'payable') || (type === 'supplier' && balanceType === 'receivable')) {
        }
        
        if (type === 'supplier' && balanceType === 'payable') {
             balance = -Math.abs(balance);
        } else if (type === 'customer' && balanceType === 'payable') {
             balance = -Math.abs(balance);
        } else if (type === 'supplier' && balanceType === 'receivable') {
            balance = Math.abs(balance);
        } else {
            balance = Math.abs(balance);
        }

    }

    const partyData: Omit<Party, 'id'> = {
        name,
        type,
        phone,
        email: email || '',
        address: address || '',
        balance
    };

    try {
        const url = isEditing && partyId ? `/api/v1/parties/${partyId}` : '/api/v1/parties/create';
        const method = isEditing ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(partyData)
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.errMsg || `Failed to ${isEditing ? 'update' : 'save'} party`);
        }

        toast({ title: `Party ${isEditing ? 'Updated' : 'Saved'}`, description: `The party has been ${isEditing ? 'updated' : 'created'} successfully.` });
        router.push('/parties');
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        toast({ variant: 'destructive', title: 'Error', description: errorMessage });
    }
  }

  if(loading) {
    return <LoadingSpinner text="Loading party..." />
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <CardTitle>{isEditing ? 'Edit Party' : 'Add New Party'}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-2">
            <Label>Party Type</Label>
            <RadioGroup value={type} onValueChange={(v) => setType(v as 'customer' | 'supplier')} className="flex gap-4">
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="customer" id="customer" />
                    <Label htmlFor="customer">Customer</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="supplier" id="supplier" />
                    <Label htmlFor="supplier">Supplier</Label>
                </div>
            </RadioGroup>
        </div>
        <div className="grid gap-2">
            <Label htmlFor="party-name">Party Name</Label>
            <Input id="party-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. John Doe" />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 9876543210" />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="email">Email Address (Optional)</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. name@example.com" />
            </div>
        </div>
        <div className="grid gap-2">
            <Label htmlFor="address">Address (Optional)</Label>
            <Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Enter party's full address" />
        </div>
        <div className="grid md:grid-cols-2 gap-4 items-end">
            <div className="grid gap-2">
                <Label htmlFor="opening-balance">Opening Balance (Optional)</Label>
                <Input id="opening-balance" type="number" value={openingBalance} onChange={(e) => setOpeningBalance(e.target.value)} placeholder="0.00" disabled={isEditing} />
            </div>
            <RadioGroup value={balanceType} onValueChange={(v) => setBalanceType(v as 'receivable' | 'payable')} className="flex gap-4 pb-2.5">
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="receivable" id="receivable" disabled={isEditing} />
                    <Label htmlFor="receivable">To Receive</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="payable" id="payable" disabled={isEditing}/>
                    <Label htmlFor="payable">To Pay</Label>
                </div>
            </RadioGroup>
        </div>
        {isEditing && <p className="text-sm text-muted-foreground">Note: Opening balance can only be set when creating a new party.</p>}
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.push('/parties')}>Cancel</Button>
        <Button onClick={handleSaveParty}>Save Party</Button>
      </CardFooter>
    </Card>
  );
}


export default function AddPartyPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AddPartyForm />
        </Suspense>
    )
}
