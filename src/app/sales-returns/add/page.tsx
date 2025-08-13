
"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import { parties, items, invoices, formatCurrency, salesReturns as existingSalesReturns } from '@/lib/data';
import { PlusCircle, X, ArrowLeft } from 'lucide-react';
import type { Item, Invoice } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

function AddSalesReturnForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [returnNumber, setReturnNumber] = useState('');
  const [invoiceId, setInvoiceId] = useState<string>('');
  const [returnDate, setReturnDate] = useState<Date | undefined>(new Date());
  const [returnedItems, setReturnedItems] = useState<{ itemId: string; name: string; quantity: number; price: number; maxQuantity: number }[]>([]);
  
  useEffect(() => {
    const returnNumberParam = searchParams.get('returnNumber');
    const existingReturn = existingSalesReturns.find(sr => sr.returnNumber === returnNumberParam);
    
    if (existingReturn) {
        setReturnNumber(existingReturn.returnNumber);
        const originalInvoice = invoices.find(inv => inv.invoiceNumber === existingReturn.invoiceNumber);
        if(originalInvoice) {
            setInvoiceId(originalInvoice.id);
            handleInvoiceChange(originalInvoice.id, existingReturn.items.map(i => ({...i, name: items.find(item => item.id === i.itemId)?.name || ''})));
        }

    } else {
        const latest = existingSalesReturns.reduce((latest, sr) => {
            const num = parseInt(sr.returnNumber.split('-')[1]);
            return num > latest ? num : latest;
        }, 0);
        const nextReturnNumber = `SR-${(latest + 1).toString().padStart(3, '0')}`;
        setReturnNumber(nextReturnNumber);
    }
  }, [searchParams]);

  const handleInvoiceChange = (selectedInvoiceId: string, prefilledItems:any[] = []) => {
    setInvoiceId(selectedInvoiceId);
    const invoice = invoices.find(inv => inv.id === selectedInvoiceId);
    if (invoice) {
        const itemsWithMaxQty = invoice.items.map(item => {
            const itemDetails = items.find(i => i.id === item.itemId);
            const returnedItem = prefilledItems.find(pi => pi.itemId === item.itemId);

            return {
                itemId: item.itemId,
                name: itemDetails?.name || 'Unknown Item',
                quantity: returnedItem ? returnedItem.quantity : 0, 
                price: item.price,
                maxQuantity: item.quantity
            };
        });
        setReturnedItems(itemsWithMaxQty);
    } else {
        setReturnedItems([]);
    }
  };
  
  const handleItemQuantityChange = (index: number, value: string) => {
    const newItems = [...returnedItems];
    const quantity = parseInt(value, 10) || 0;
    if (quantity >= 0 && quantity <= newItems[index].maxQuantity) {
        newItems[index].quantity = quantity;
        setReturnedItems(newItems);
    }
  }

  const calculateTotal = () => {
    return returnedItems.reduce((total, item) => total + (item.quantity * item.price), 0);
  };

  const handleSaveReturn = () => {
    const selectedInvoice = invoices.find(inv => inv.id === invoiceId);
    if (!selectedInvoice) {
        toast({ variant: 'destructive', title: 'Please select an invoice.' });
        return;
    }
    if (returnedItems.length === 0 || returnedItems.every(item => item.quantity === 0)) {
        toast({ variant: 'destructive', title: 'Please enter a quantity for at least one returned item.' });
        return;
    }
    
    // Logic to save the sales return would go here.
    toast({ title: 'Sales Return Saved', description: 'Your new sales return has been created successfully.' });
    router.push('/sales-returns');
  }
  
  const selectedInvoiceDetails = invoices.find(inv => inv.id === invoiceId);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <CardTitle>Create Sales Return</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid md:grid-cols-3 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="return-number">Return #</Label>
                <Input id="return-number" value={returnNumber} readOnly disabled />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="invoice-select">Select Invoice to Return</Label>
                 <Select value={invoiceId} onValueChange={handleInvoiceChange}>
                    <SelectTrigger id="invoice-select">
                        <SelectValue placeholder="Select an invoice" />
                    </SelectTrigger>
                    <SelectContent>
                        {invoices.map(inv => (
                            <SelectItem key={inv.id} value={inv.id}>
                                {inv.invoiceNumber} - {inv.customerName}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          <div className="grid gap-2">
            <Label htmlFor="return-date">Return Date</Label>
            <DatePicker date={returnDate} setDate={setReturnDate} />
          </div>
        </div>
        
        {selectedInvoiceDetails && (
            <div className="text-sm text-muted-foreground">
                <p><strong>Customer:</strong> {selectedInvoiceDetails.customerName}</p>
                <p><strong>Invoice Date:</strong> {selectedInvoiceDetails.date}</p>
            </div>
        )}

        {returnedItems.length > 0 && (
            <div>
                <h3 className="font-semibold mb-2">Items to Return</h3>
                <div className="overflow-visible">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="w-[150px]">Return Qty</TableHead>
                    <TableHead className="w-[120px] text-right">Price</TableHead>
                    <TableHead className="w-[120px] text-right">Total</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {returnedItems.map((item, index) => (
                    <TableRow key={index}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>
                        <Input 
                            type="number"
                            min="0"
                            max={item.maxQuantity}
                            value={item.quantity} 
                            onChange={(e) => handleItemQuantityChange(index, e.target.value)}
                            placeholder={`Max: ${item.maxQuantity}`}
                        />
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.quantity * item.price)}</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
            </div>
        )}

        <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between font-bold text-lg">
                    <span>Total Return Amount</span>
                    <span>{formatCurrency(calculateTotal())}</span>
                </div>
            </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.push('/sales-returns')}>Cancel</Button>
        <Button onClick={handleSaveReturn}>Save Return</Button>
      </CardFooter>
    </Card>
  );
}

export default function AddSalesReturnPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AddSalesReturnForm />
        </Suspense>
    )
}
