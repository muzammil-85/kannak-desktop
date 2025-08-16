
"use client";

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import { formatCurrency } from '@/lib/data';
import { PlusCircle, X, ArrowLeft } from 'lucide-react';
import type { Item, Purchase, PurchaseItem, Party } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { parse, format } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';
import { useSettings } from '@/context/settings-context';

type PurchaseItemState = {
    itemId: string;
    name: string;
    quantity: number;
    price: number;
    sgst: number;
    cgst: number;
    igst: number;
}

function AddPurchaseForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { isTaxEnabled } = useSettings();
  const [purchaseNumber, setPurchaseNumber] = useState('');
  const [party, setParty] = useState('');
  const [partyName, setPartyName] = useState('');
  const [partySuggestions, setPartySuggestions] = useState<Party[]>([]);
  const [purchaseDate, setPurchaseDate] = useState<Date | undefined>(new Date());
  const [purchaseItems, setPurchaseItems] = useState<PurchaseItemState[]>([{ itemId: '', name: '', quantity: 1, price: 0, sgst: 0, cgst: 0, igst: 0 }]);
  const [itemSuggestions, setItemSuggestions] = useState<{ [index: number]: Item[] }>({});
  const [latestPurchaseNum, setLatestPurchaseNum] = useState(0);
  const [description, setDescription] = useState('');
  const [parties, setParties] = useState<Party[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [existingPurchases, setExistingPurchases] = useState<Purchase[]>([]);

  const updatePurchaseDetails = (purNumber: string) => {
    setPurchaseNumber(purNumber);
    const existingPurchase = existingPurchases.find(pur => pur.purchaseNumber.toLowerCase() === purNumber.toLowerCase());
    
    if (existingPurchase) {
        const supplier = parties.find(p => p.name === existingPurchase.supplierName && p.type === 'supplier');
        if (supplier) {
            setParty(supplier.id);
            setPartyName(supplier.name);
        }
        
        setPurchaseDate(parse(existingPurchase.date, 'dd/MM/yyyy', new Date()));
        setDescription(existingPurchase.description || '');

        const loadedItems = existingPurchase.items.map(item => {
            const itemDetails = items.find(i => i.id === item.itemId);
            return {
                itemId: item.itemId,
                name: itemDetails?.name || '',
                quantity: item.quantity,
                price: item.price,
                sgst: item.sgst || 0,
                cgst: item.cgst || 0,
                igst: item.igst || 0,
            };
        });
        setPurchaseItems(loadedItems);
    } else {
        setParty('');
        setPartyName('');
        setPurchaseDate(new Date());
        setPurchaseItems([{ itemId: '', name: '', quantity: 1, price: 0, sgst: 0, cgst: 0, igst: 0 }]);
        setDescription('');
    }
  }

  useEffect(() => {
    async function fetchData() {
        const [partiesRes, itemsRes, purchasesRes] = await Promise.all([
            fetch('/api/v1/parties?type=supplier'),
            fetch('/api/v1/items'),
            fetch('/api/v1/purchases')
        ]);
        const partiesData = await partiesRes.json();
        const itemsData = await itemsRes.json();
        const purchasesData = await purchasesRes.json();

        setParties(partiesData.data);
        setItems(itemsData.data);
        setExistingPurchases(purchasesData.data);

        const purchaseNumberParam = searchParams.get('purchaseNumber');

        const latest = purchasesData.data.reduce((latest: number, pur: Purchase) => {
            const numMatch = pur.purchaseNumber.match(/\d+$/);
            if (numMatch) {
              const num = parseInt(numMatch[0]);
              return num > latest ? num : latest;
            }
            return latest;
        }, 0);
        setLatestPurchaseNum(latest);

        if (purchaseNumberParam) {
          updatePurchaseDetails(purchaseNumberParam);
        } else {
          const nextPurchaseNumber = `PUR-${(latest + 1).toString().padStart(3, '0')}`;
          updatePurchaseDetails(nextPurchaseNumber);
        }
    }
    fetchData();
  }, [searchParams]);

  const handlePurchaseNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updatePurchaseDetails(e.target.value);
  };
  
  const handlePurchaseNumberKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    
    e.preventDefault();
    const parts = purchaseNumber.split('-');
    if (parts.length !== 2 || isNaN(parseInt(parts[1]))) return;
    
    let currentNum = parseInt(parts[1]);
    
    if (e.key === 'ArrowUp') {
        const nextNum = currentNum + 1;
        if (nextNum > latestPurchaseNum + 1) return;
        currentNum++;
    } else if (e.key === 'ArrowDown') {
        if (currentNum > 1) currentNum--;
    }
    
    const newPurchaseNumber = `${parts[0]}-${currentNum.toString().padStart(3, '0')}`;
    updatePurchaseDetails(newPurchaseNumber);
  }

  const handlePartyFocus = () => {
    if (partyName.length === 0) {
        setPartySuggestions(parties.filter(p => p.type === 'supplier'));
    }
  };

  const handlePartyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPartyName(value);
    setParty('');
    if (value.length > 0) {
      const filteredSuppliers = parties.filter(p =>
        p.type === 'supplier' && p.name.toLowerCase().includes(value.toLowerCase())
      );
      setPartySuggestions(filteredSuppliers);
    } else {
      setPartySuggestions(parties.filter(p => p.type === 'supplier'));
    }
  };

  const handleSelectParty = (selectedParty: Party) => {
    setParty(selectedParty.id);
    setPartyName(selectedParty.name);
    setPartySuggestions([]);
  };

  const handleAddItem = () => {
    setPurchaseItems([...purchaseItems, { itemId: '', name: '', quantity: 1, price: 0, sgst: 0, cgst: 0, igst: 0 }]);
  };

  const handleItemFocus = (index: number) => {
    if (purchaseItems[index].name.length === 0) {
        setItemSuggestions({ ...itemSuggestions, [index]: items });
    }
  };

  const handleItemTextChange = (index: number, value: string) => {
    const newItems = [...purchaseItems];
    newItems[index].name = value;
    newItems[index].itemId = ''; // Reset itemId if text changes
    setPurchaseItems(newItems);

    if (value.length > 0) {
      const filteredItems = items.filter(i =>
        i.name.toLowerCase().includes(value.toLowerCase())
      );
      setItemSuggestions({ ...itemSuggestions, [index]: filteredItems });
    } else {
      setItemSuggestions({ ...itemSuggestions, [index]: items });
    }
  };

  const handleSelectItem = (index: number, selectedItem: Item) => {
    const newItems = [...purchaseItems];
    newItems[index] = {
      ...newItems[index],
      itemId: selectedItem.id,
      name: selectedItem.name,
      price: selectedItem.price,
      sgst: selectedItem.sgst || 0,
      cgst: selectedItem.cgst || 0,
      igst: selectedItem.igst || 0,
    };
    setPurchaseItems(newItems);
    const newItemSuggestions = { ...itemSuggestions };
    delete newItemSuggestions[index];
    setItemSuggestions(newItemSuggestions);
  };
  
  const handleItemFieldChange = (index: number, field: keyof PurchaseItemState, value: string) => {
    const newItems = [...purchaseItems];
    const numValue = parseFloat(value) || 0;
    newItems[index] = { ...newItems[index], [field]: numValue >= 0 ? numValue : 0 };
    setPurchaseItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = purchaseItems.filter((_, i) => i !== index);
    setPurchaseItems(newItems);
  };

  const calculateTotal = () => {
    return purchaseItems.reduce((total, item) => total + (item.quantity * item.price) + (isTaxEnabled ? (item.sgst + item.cgst + item.igst) : 0), 0);
  };

  const handleSavePurchase = async () => {
    if (!party) {
        toast({ variant: 'destructive', title: 'Please select a party.' });
        return;
    }
    if (purchaseItems.length === 0 || purchaseItems.some(item => !item.itemId || item.quantity <= 0)) {
        toast({ variant: 'destructive', title: 'Please add at least one valid item.' });
        return;
    }
    
    const purchaseData = {
        purchaseNumber,
        supplierName: partyName,
        date: purchaseDate ? format(purchaseDate, 'dd/MM/yyyy') : format(new Date(), 'dd/MM/yyyy'),
        items: purchaseItems.map(({ itemId, quantity, price, sgst, cgst, igst }) => ({ itemId, quantity, price, sgst, cgst, igst })),
        amount: calculateTotal(),
        description,
    };

    try {
        const response = await fetch('/api/v1/purchases/create', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(purchaseData),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.errMsg || 'Failed to save purchase.');
        }

        toast({ title: 'Purchase Saved', description: 'Your new purchase has been created successfully.' });
        router.push('/purchases');

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        toast({ variant: 'destructive', title: 'Error', description: errorMessage });
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <CardTitle>Create Purchase</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid md:grid-cols-3 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="purchase-number">Purchase #</Label>
                <Input id="purchase-number" value={purchaseNumber} onChange={handlePurchaseNumberChange} onKeyDown={handlePurchaseNumberKeyDown} placeholder="e.g. PUR-003" />
            </div>
          <div className="grid gap-2 relative">
            <Label htmlFor="party">Party</Label>
            <Input
              id="party"
              value={partyName}
              onChange={handlePartyChange}
              onFocus={handlePartyFocus}
              onBlur={() => setTimeout(() => setPartySuggestions([]), 150)}
              placeholder="Type to search for a supplier"
              autoComplete="off"
            />
            {partySuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-card border rounded-md shadow-lg">
                <ul className="py-1">
                  {partySuggestions.map(s => (
                    <li
                      key={s.id}
                      className="px-3 py-2 cursor-pointer hover:bg-accent"
                      onClick={() => handleSelectParty(s)}
                    >
                      {s.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="purchase-date">Purchase Date</Label>
            <DatePicker date={purchaseDate} setDate={setPurchaseDate} />
          </div>
        </div>

        <div>
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold">Items</h3>
                <Button variant="outline" size="sm" onClick={handleAddItem}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Item
                </Button>
            </div>
          <div className="overflow-visible">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">Item</TableHead>
                  <TableHead className="w-[100px]">Qty</TableHead>
                  <TableHead className="w-[120px] text-right">Price</TableHead>
                  {isTaxEnabled && <>
                    <TableHead className="w-[120px] text-right">SGST</TableHead>
                    <TableHead className="w-[120px] text-right">CGST</TableHead>
                    <TableHead className="w-[120px] text-right">IGST</TableHead>
                  </>}
                  <TableHead className="w-[120px] text-right">Total</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {purchaseItems.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="relative">
                      <Input
                        placeholder="Type to search an item"
                        value={item.name}
                        onChange={(e) => handleItemTextChange(index, e.target.value)}
                        onFocus={() => handleItemFocus(index)}
                        onBlur={() => setTimeout(() => setItemSuggestions(prev => ({...prev, [index]: []})), 150)}
                        autoComplete="off"
                      />
                      {itemSuggestions[index] && itemSuggestions[index].length > 0 && (
                         <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-card border rounded-md shadow-lg">
                           <ul className="py-1 max-h-48 overflow-y-auto">
                             {itemSuggestions[index].map(i => (
                               <li
                                 key={i.id}
                                 className="px-3 py-2 cursor-pointer hover:bg-accent"
                                 onClick={() => handleSelectItem(index, i)}
                               >
                                 {i.name}
                               </li>
                             ))}
                           </ul>
                         </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Input 
                        type="number" 
                        min="0"
                        value={item.quantity} 
                        onChange={(e) => handleItemFieldChange(index, 'quantity', e.target.value)}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                          type="number"
                          value={item.price}
                          onChange={(e) => handleItemFieldChange(index, 'price', e.target.value)}
                          className="text-right"
                          min="0"
                      />
                    </TableCell>
                     {isTaxEnabled && <>
                      <TableCell>
                      <Input
                          type="number"
                          value={item.sgst}
                          onChange={(e) => handleItemFieldChange(index, 'sgst', e.target.value)}
                          className="text-right"
                          min="0"
                      />
                    </TableCell>
                     <TableCell>
                      <Input
                          type="number"
                          value={item.cgst}
                          onChange={(e) => handleItemFieldChange(index, 'cgst', e.target.value)}
                          className="text-right"
                          min="0"
                      />
                    </TableCell>
                     <TableCell>
                      <Input
                          type="number"
                          value={item.igst}
                          onChange={(e) => handleItemFieldChange(index, 'igst', e.target.value)}
                          className="text-right"
                          min="0"
                      />
                    </TableCell>
                     </>}
                    <TableCell className="text-right">{formatCurrency((item.quantity * item.price) + (isTaxEnabled ? (item.sgst + item.cgst + item.igst) : 0))}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(index)}>
                          <X className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="grid gap-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add any notes or additional details for the purchase..."
            />
        </div>

        <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>{formatCurrency(calculateTotal())}</span>
                </div>
            </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.push('/purchases')}>Cancel</Button>
        <Button onClick={handleSavePurchase}>Save Purchase</Button>
      </CardFooter>
    </Card>
  );
}

export default function AddPurchasePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AddPurchaseForm />
        </Suspense>
    )
}

    