
"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import { formatCurrency } from '@/lib/data';
import { ArrowLeft } from 'lucide-react';
import type { Item, Purchase, PurchaseReturn, PurchaseItem } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, parse } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';
import { useSettings } from '@/context/settings-context';

type ReturnedItemState = PurchaseItem & { name: string; maxQuantity: number };

function AddPurchaseReturnForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { isTaxEnabled } = useSettings();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [existingPurchaseReturns, setExistingPurchaseReturns] = useState<PurchaseReturn[]>([]);
  const [returnNumber, setReturnNumber] = useState('');
  const [purchaseId, setPurchaseId] = useState<string>('');
  const [returnDate, setReturnDate] = useState<Date | undefined>(new Date());
  const [returnedItems, setReturnedItems] = useState<ReturnedItemState[]>([]);
  const [description, setDescription] = useState('');
  
  useEffect(() => {
    async function fetchData() {
        try {
            const [purchasesRes, itemsRes, returnsRes] = await Promise.all([
                fetch('/api/v1/purchases'),
                fetch('/api/v1/items'),
                fetch('/api/v1/purchase-returns')
            ]);

            if (!purchasesRes.ok || !itemsRes.ok || !returnsRes.ok) {
                throw new Error('Failed to fetch initial data');
            }
            const purchasesData = await purchasesRes.json();
            const itemsData = await itemsRes.json();
            const returnsData = await returnsRes.json();

            setPurchases(purchasesData.data);
            setItems(itemsData.data);
            setExistingPurchaseReturns(returnsData.data);
        } catch (error) {
            console.error(error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch required data.' });
        }
    }
    fetchData();
  }, [toast]);

  useEffect(() => {
    if (purchases.length === 0 || items.length === 0) return;

    const returnNumberParam = searchParams.get('returnNumber');
    const existingReturn = existingPurchaseReturns.find(pr => pr.returnNumber === returnNumberParam);
    
    if(existingReturn && purchases.length > 0) {
        setReturnNumber(existingReturn.returnNumber);
        const originalPurchase = purchases.find(pur => pur.purchaseNumber === existingReturn.purchaseNumber);
        if(originalPurchase) {
            setPurchaseId(originalPurchase.id);
            handleInvoiceChange(originalPurchase.id, existingReturn.items);
            setDescription(existingReturn.description || '');
        }
    } else {
        const latest = existingPurchaseReturns.reduce((latest, sr) => {
            const numMatch = sr.returnNumber.match(/\d+$/);
            if(numMatch) {
              const num = parseInt(numMatch[0]);
              return num > latest ? num : latest;
            }
            return latest;
        }, 0);
        const nextReturnNumber = `PR-${(latest + 1).toString().padStart(3, '0')}`;
        setReturnNumber(nextReturnNumber);
    }
  }, [searchParams, purchases, items, existingPurchaseReturns]);

  const handleInvoiceChange = (selectedPurchaseId: string, prefilledItems:PurchaseItem[] = []) => {
    setPurchaseId(selectedPurchaseId);
    const purchase = purchases.find(pur => pur.id === selectedPurchaseId);
    if (purchase) {
        const itemsWithMaxQty: ReturnedItemState[] = purchase.items.map(item => {
            const itemDetails = items.find(i => i.id === item.itemId);
            const returnedItem = prefilledItems.find(pi => pi.itemId === item.itemId);
            return {
                itemId: item.itemId,
                name: itemDetails?.name || 'Unknown Item',
                quantity: returnedItem ? returnedItem.quantity : 0, 
                price: item.price,
                maxQuantity: item.quantity,
                sgst: item.sgst || 0,
                cgst: item.cgst || 0,
                igst: item.igst || 0,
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
    return returnedItems.reduce((total, item) => total + (item.quantity * (item.price + (isTaxEnabled ? ((item.sgst || 0) + (item.cgst || 0) + (item.igst || 0)) : 0))), 0);
  };

  const handleSaveReturn = async () => {
    const selectedPurchase = purchases.find(pur => pur.id === purchaseId);
    if (!selectedPurchase) {
        toast({ variant: 'destructive', title: 'Please select a purchase.' });
        return;
    }
    if (returnedItems.length === 0 || returnedItems.every(item => item.quantity === 0)) {
        toast({ variant: 'destructive', title: 'Please enter a quantity for at least one returned item.' });
        return;
    }
    
    const returnData = {
        returnNumber,
        purchaseNumber: selectedPurchase.purchaseNumber,
        supplierId: selectedPurchase.id, // Assuming purchase object has supplierId
        supplierName: selectedPurchase.supplierName,
        date: returnDate ? format(returnDate, 'dd/MM/yyyy') : '',
        amount: calculateTotal(),
        items: returnedItems.filter(item => item.quantity > 0).map(({ itemId, quantity, price, sgst, cgst, igst }) => ({ itemId, quantity, price, sgst, cgst, igst })),
        description,
    };

    try {
        const response = await fetch('/api/v1/purchase-returns/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(returnData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.errMsg || 'Failed to save purchase return.');
        }
        
        toast({ title: 'Purchase Return Saved', description: 'Your new purchase return has been created successfully.' });
        router.push('/purchase-returns');
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        toast({ variant: 'destructive', title: 'Error', description: errorMessage });
    }
  }
  
  const selectedPurchaseDetails = purchases.find(pur => pur.id === purchaseId);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <CardTitle>Create Purchase Return</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid md:grid-cols-3 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="return-number">Return #</Label>
                <Input id="return-number" value={returnNumber} readOnly disabled />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="purchase-select">Select Purchase to Return</Label>
                 <Select value={purchaseId} onValueChange={(value) => handleInvoiceChange(value)}>
                    <SelectTrigger id="purchase-select">
                        <SelectValue placeholder="Select a purchase" />
                    </SelectTrigger>
                    <SelectContent>
                        {purchases.map(pur => (
                            <SelectItem key={pur.id} value={pur.id}>
                                {pur.purchaseNumber} - {pur.supplierName}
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
        
        {selectedPurchaseDetails && (
            <div className="text-sm text-muted-foreground">
                <p><strong>Supplier:</strong> {selectedPurchaseDetails.supplierName}</p>
                <p><strong>Purchase Date:</strong> {selectedPurchaseDetails.date}</p>
            </div>
        )}

        {returnedItems.length > 0 && (
            <div>
                <h3 className="font-semibold mb-2">Items to Return</h3>
                <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="w-[150px]">Return Qty</TableHead>
                    <TableHead className="w-[120px] text-right">Price</TableHead>
                    {isTaxEnabled && <>
                      <TableHead className="w-[120px] text-right">SGST</TableHead>
                      <TableHead className="w-[120px] text-right">CGST</TableHead>
                      <TableHead className="w-[120px] text-right">IGST</TableHead>
                    </>}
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
                        {isTaxEnabled && <>
                          <TableCell className="text-right">{formatCurrency(item.sgst || 0)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.cgst || 0)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(item.igst || 0)}</TableCell>
                        </>}
                        <TableCell className="text-right">{formatCurrency(item.quantity * (item.price + (isTaxEnabled ? ((item.sgst||0) + (item.cgst||0) + (item.igst||0)) : 0)))}</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
            </div>
        )}

        <div className="grid gap-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add any notes for the return..."
            />
        </div>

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
        <Button variant="outline" onClick={() => router.push('/purchase-returns')}>Cancel</Button>
        <Button onClick={handleSaveReturn}>Save Return</Button>
      </CardFooter>
    </Card>
  );
}


export default function AddPurchaseReturnPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AddPurchaseReturnForm />
        </Suspense>
    )
}

    