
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
import type { Item, Invoice, InvoiceItem, Party } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { parse, format } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';
import { useSettings } from '@/context/settings-context';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

type InvoiceItemState = {
    itemId: string;
    name: string;
    quantity: number;
    price: number;
    discount: number;
    sgst: number;
    cgst: number;
    igst: number;
}

function AddInvoiceForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { isTaxEnabled } = useSettings();
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [customer, setCustomer] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerSuggestions, setCustomerSuggestions] = useState<Party[]>([]);
  const [invoiceDate, setInvoiceDate] = useState<Date | undefined>(new Date());
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItemState[]>([]);
  const [itemSuggestions, setItemSuggestions] = useState<{ [index: number]: Item[] }>({});
  const [latestInvoiceNum, setLatestInvoiceNum] = useState(0);
  const [description, setDescription] = useState('');
  const [roundOff, setRoundOff] = useState<number>(0);
  const [grandTotal, setGrandTotal] = useState<number>(0);
  const [amountPaid, setAmountPaid] = useState<string>('');

  const [parties, setParties] = useState<Party[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [existingInvoices, setExistingInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  // Refs for focus management
  const invoiceNumberRef = useRef<HTMLInputElement>(null);
  const customerInputRef = useRef<HTMLInputElement>(null);
  const datePickerRef = useRef<HTMLButtonElement>(null);
  const itemInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  
  const subTotal = invoiceItems.reduce((total, item) => {
    const itemTotal = (item.quantity * item.price) - item.discount;
    return total + itemTotal;
  }, 0);
  
  const taxTotal = isTaxEnabled ? invoiceItems.reduce((total, item) => {
      const itemTax = item.quantity * (item.sgst + item.cgst + item.igst);
      return total + itemTax;
  }, 0) : 0;

  const total = subTotal + taxTotal;
  
  useEffect(() => {
    const newGrandTotal = total + roundOff;
    setGrandTotal(newGrandTotal);
  }, [total, roundOff]);

  useEffect(() => {
    itemInputRefs.current = itemInputRefs.current.slice(0, invoiceItems.length);
  }, [invoiceItems]);
  
  const handleKeyDown = (e: React.KeyboardEvent, nextRef?: React.RefObject<HTMLElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      nextRef?.current?.focus();
    }
  };

  const updateInvoiceDetails = (invNumber: string) => {
    setInvoiceNumber(invNumber);
    const existingInvoice = existingInvoices.find(inv => inv.invoiceNumber.toLowerCase() === invNumber.toLowerCase());
    
    if (existingInvoice) {
        const customer = parties.find(p => p.id === existingInvoice.customerId);
        if (customer) {
            setCustomer(customer.id);
            setCustomerName(customer.name);
        }
        
        setInvoiceDate(parse(existingInvoice.date, 'dd/MM/yyyy', new Date()));
        setDescription(existingInvoice.description || '');

        const loadedItems = existingInvoice.items.map(item => {
            const itemDetails = items.find(i => i.id === item.itemId);
            return {
                itemId: item.itemId,
                name: itemDetails?.name || '',
                quantity: item.quantity,
                price: item.price,
                discount: item.discount || 0,
                sgst: item.sgst || 0,
                cgst: item.cgst || 0,
                igst: item.igst || 0,
            };
        });
        setInvoiceItems(loadedItems);
        setAmountPaid(existingInvoice.amountPaid?.toString() || '');
    } else {
        // Reset if no existing invoice is found
        setCustomer('');
        setCustomerName('');
        setInvoiceDate(new Date());
        setInvoiceItems([{ itemId: '', name: '', quantity: 1, price: 0, discount: 0, sgst: 0, cgst: 0, igst: 0 }]);
        setDescription('');
        setAmountPaid('');
    }
  }

  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        try {
            const [partiesRes, itemsRes, invoicesRes] = await Promise.all([
                fetch('/api/v1/parties?type=customer'),
                fetch('/api/v1/items'),
                fetch('/api/v1/invoices')
            ]);
            const partiesData = await partiesRes.json();
            const itemsData = await itemsRes.json();
            const invoicesData = await invoicesRes.json();
            
            setParties(partiesData.data);
            setItems(itemsData.data);
            setExistingInvoices(invoicesData.data);

            const invoiceNumberParam = searchParams.get('invoiceNumber');
        
            const latest = invoicesData.data.reduce((latest: number, inv: Invoice) => {
                const numMatch = inv.invoiceNumber.match(/\d+$/);
                if (numMatch) {
                    const num = parseInt(numMatch[0]);
                    return num > latest ? num : latest;
                }
                return latest;
            }, 0);
            setLatestInvoiceNum(latest);

            if (invoiceNumberParam) {
              updateInvoiceDetails(invoiceNumberParam);
            } else {
              const nextInvoiceNumber = `INV-${(latest + 1).toString().padStart(3, '0')}`;
              updateInvoiceDetails(nextInvoiceNumber);
            }
        } catch (error) {
            console.error("Failed to fetch data", error);
            toast({ variant: "destructive", title: "Failed to load data" });
        } finally {
            setLoading(false);
            invoiceNumberRef.current?.focus();
        }
    }
    fetchData();
  }, [searchParams]);

  const handleInvoiceNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newInvoiceNumber = e.target.value;
    const parts = newInvoiceNumber.split('-');
    if (parts.length === 2 && parts[0].toUpperCase() === 'INV' && !isNaN(parseInt(parts[1]))) {
        const num = parseInt(parts[1]);
        if (num > latestInvoiceNum + 1) {
            toast({
                variant: 'destructive',
                title: 'Invalid Invoice Number',
                description: `You cannot skip invoice numbers. The next available invoice number is INV-${(latestInvoiceNum + 1).toString().padStart(3, '0')}.`
            });
            return;
        }
    }
    updateInvoiceDetails(newInvoiceNumber);
  };
  
  const handleInvoiceNumberKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const parts = invoiceNumber.split('-');
      if (parts.length !== 2 || isNaN(parseInt(parts[1]))) return;
      
      let currentNum = parseInt(parts[1]);
      
      if (e.key === 'ArrowUp') {
          const nextNum = currentNum + 1;
          if (nextNum > latestInvoiceNum + 1) return;
          currentNum++;
      } else if (e.key === 'ArrowDown') {
          if (currentNum > 1) currentNum--;
      }
      
      const newInvoiceNumber = `${parts[0]}-${currentNum.toString().padStart(3, '0')}`;
      updateInvoiceDetails(newInvoiceNumber);
    } else {
      handleKeyDown(e, customerInputRef);
    }
  }

  const handleCustomerFocus = () => {
    if (customerName.length === 0) {
        setCustomerSuggestions(parties.filter(p => p.type === 'customer'));
    }
  };

  const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomerName(value);
    setCustomer('');
    if (value.length > 0) {
      const filteredCustomers = parties.filter(p =>
        p.type === 'customer' && p.name.toLowerCase().includes(value.toLowerCase())
      );
      setCustomerSuggestions(filteredCustomers);
    } else {
      setCustomerSuggestions(parties.filter(p => p.type === 'customer'));
    }
  };

  const handleSelectCustomer = (selectedParty: Party) => {
    setCustomer(selectedParty.id);
    setCustomerName(selectedParty.name);
    setCustomerSuggestions([]);
    datePickerRef.current?.focus();
  };

  const handleAddItem = () => {
    setInvoiceItems([...invoiceItems, { itemId: '', name: '', quantity: 1, price: 0, discount: 0, sgst: 0, cgst: 0, igst: 0 }]);
    setTimeout(() => {
        itemInputRefs.current[invoiceItems.length]?.focus();
    }, 0);
  };

  const handleItemFocus = (index: number) => {
    if (invoiceItems[index].name.length === 0) {
        setItemSuggestions({ ...itemSuggestions, [index]: items });
    }
  };

  const handleItemTextChange = (index: number, value: string) => {
    const newItems = [...invoiceItems];
    newItems[index].name = value;
    newItems[index].itemId = ''; // Reset itemId if text changes
    setInvoiceItems(newItems);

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
    const newItems = [...invoiceItems];
    newItems[index] = {
      ...newItems[index],
      itemId: selectedItem.id,
      name: selectedItem.name,
      price: selectedItem.price,
      sgst: selectedItem.sgst || 0,
      cgst: selectedItem.cgst || 0,
      igst: selectedItem.igst || 0,
    };
    setInvoiceItems(newItems);
    const newItemSuggestions = { ...itemSuggestions };
    delete newItemSuggestions[index];
    setItemSuggestions(newItemSuggestions);
    // Focus next input in the row (quantity)
    const form = (itemInputRefs.current[index]?.form);
    if(form) {
        const inputs = Array.from(form.elements) as HTMLInputElement[];
        const currentIndex = inputs.indexOf(itemInputRefs.current[index] as HTMLInputElement);
        inputs[currentIndex + 1]?.focus();
    }
  };
  
  const handleItemFieldChange = (index: number, field: keyof InvoiceItemState, value: string) => {
    const newItems = [...invoiceItems];
    const numValue = parseFloat(value) || 0;
    newItems[index] = { ...newItems[index], [field]: numValue >= 0 ? numValue : 0 };
    setInvoiceItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = invoiceItems.filter((_, i) => i !== index);
    setInvoiceItems(newItems);
  };

  const handleRoundOffChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    setRoundOff(value);
  };

  const handleGrandTotalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    setGrandTotal(value);
    const newRoundOff = value - total;
    setRoundOff(newRoundOff);
  };

  const handleSaveInvoice = async () => {
    if (!customer) {
        toast({ variant: 'destructive', title: 'Please select a customer.' });
        return;
    }
    if (invoiceItems.length === 0 || invoiceItems.some(item => !item.itemId || item.quantity <= 0)) {
        toast({ variant: 'destructive', title: 'Please add at least one valid item.' });
        return;
    }
    
    const finalAmountPaid = parseFloat(amountPaid) || 0;

    const invoiceData = {
        invoiceNumber,
        customerId: customer,
        customerName,
        date: invoiceDate ? format(invoiceDate, 'dd/MM/yyyy') : format(new Date(), 'dd/MM/yyyy'),
        items: invoiceItems.map(({ itemId, quantity, price, discount, sgst, cgst, igst }) => ({ itemId, quantity, price, discount, sgst, cgst, igst })),
        amount: grandTotal,
        amountPaid: finalAmountPaid,
        description,
    };
    
    try {
        const response = await fetch('/api/v1/invoices/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invoiceData)
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.errMsg || 'Failed to save invoice');
        }

        toast({ title: 'Invoice Saved', description: 'Your new invoice has been created successfully.' });
        router.push('/invoices');

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        toast({ variant: 'destructive', title: 'Error', description: errorMessage });
    }
  }

  if (loading) {
    return <LoadingSpinner text="Loading invoice form..." />;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <CardTitle>Create Invoice</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid md:grid-cols-3 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="invoice-number">Invoice #</Label>
                <Input 
                  id="invoice-number" 
                  ref={invoiceNumberRef}
                  value={invoiceNumber} 
                  onChange={handleInvoiceNumberChange} 
                  onKeyDown={handleInvoiceNumberKeyDown} 
                  placeholder="e.g. INV-004" 
                />
            </div>
          <div className="grid gap-2 relative">
            <Label htmlFor="customer">Customer</Label>
            <Input
              id="customer"
              ref={customerInputRef}
              value={customerName}
              onChange={handleCustomerChange}
              onFocus={handleCustomerFocus}
              onBlur={() => setTimeout(() => setCustomerSuggestions([]), 150)}
              onKeyDown={(e) => handleKeyDown(e, datePickerRef)}
              placeholder="Type to search for a customer"
              autoComplete="off"
            />
            {customerSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-card border rounded-md shadow-lg">
                <ul className="py-1">
                  {customerSuggestions.map(c => (
                    <li
                      key={c.id}
                      className="px-3 py-2 cursor-pointer hover:bg-accent"
                      onClick={() => handleSelectCustomer(c)}
                    >
                      {c.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="invoice-date">Invoice Date</Label>
            <DatePicker 
                date={invoiceDate} 
                setDate={setInvoiceDate}
                // @ts-ignore - ref prop is not available on DatePicker but we need it for focus management
                ref={datePickerRef}
            />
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
                  <TableHead className="w-[120px] text-right">Discount</TableHead>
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
                {invoiceItems.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="relative">
                      <Input
                        ref={el => itemInputRefs.current[index] = el}
                        placeholder="Type to search an item"
                        value={item.name}
                        onChange={(e) => handleItemTextChange(index, e.target.value)}
                        onFocus={() => handleItemFocus(index)}
                        onBlur={() => setTimeout(() => setItemSuggestions(prev => ({...prev, [index]: []})), 150)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && e.currentTarget.form) {
                                e.preventDefault();
                                const inputs = Array.from(e.currentTarget.form.elements) as HTMLInputElement[];
                                const currentIndex = inputs.indexOf(e.currentTarget);
                                inputs[currentIndex + 1]?.focus();
                            }
                        }}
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
                     <TableCell>
                      <Input
                          type="number"
                          value={item.discount}
                          onChange={(e) => handleItemFieldChange(index, 'discount', e.target.value)}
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
                    <TableCell className="text-right">{formatCurrency((item.quantity * item.price) - item.discount + (isTaxEnabled ? item.quantity * (item.sgst + item.cgst + item.igst) : 0))}</TableCell>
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
                ref={descriptionRef}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add any notes or additional details for the invoice..."
            />
        </div>

        <div className="flex justify-end">
          <div className="w-full max-w-sm space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(subTotal)}</span>
            </div>
             {isTaxEnabled && <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatCurrency(taxTotal)}</span>
            </div>}
            <div className="flex justify-between font-semibold text-lg border-t pt-2">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <div className="flex justify-between items-center">
              <Label htmlFor="round-off">Round Off</Label>
              <Input
                id="round-off"
                type="number"
                value={roundOff.toFixed(2)}
                onChange={handleRoundOffChange}
                className="h-8 w-24 text-right"
                placeholder="0.00"
              />
            </div>
            <div className="flex justify-between items-center text-lg border-t pt-2">
              <Label htmlFor="grand-total" className="font-bold">Grand Total</Label>
              <Input
                id="grand-total"
                type="number"
                value={grandTotal.toFixed(2)}
                onChange={handleGrandTotalChange}
                className="h-9 w-32 text-right font-bold text-lg"
                placeholder="0.00"
              />
            </div>
             <div className="flex justify-between items-center">
                <Label htmlFor="amount-paid">Amount Paid</Label>
                <Input
                    id="amount-paid"
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    className="h-9 w-32 text-right"
                    placeholder="0.00"
                />
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.push('/invoices')}>Cancel</Button>
        <Button onClick={handleSaveInvoice}>Save Invoice</Button>
      </CardFooter>
    </Card>
  );
}

export default function AddInvoicePage() {
    return (
        <Suspense fallback={<LoadingSpinner text="Loading..."/>}>
            <AddInvoiceForm />
        </Suspense>
    )
}
