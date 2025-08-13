
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { parties, items, formatCurrency } from '@/lib/data';
import { PlusCircle, Trash2, X } from 'lucide-react';

export default function AddInvoicePage() {
  const [customer, setCustomer] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [suggestions, setSuggestions] = useState<(typeof parties)>([]);
  const [invoiceDate, setInvoiceDate] = useState<Date | undefined>(new Date());
  const [invoiceItems, setInvoiceItems] = useState<{ itemId: string; quantity: number; price: number }[]>([]);

  const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomerName(value);
    setCustomer('');
    if (value.length > 0) {
      const filteredCustomers = parties.filter(p =>
        p.type === 'customer' && p.name.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filteredCustomers);
    } else {
      setSuggestions([]);
    }
  };

  const handleSelectCustomer = (selectedParty: typeof parties[0]) => {
    setCustomer(selectedParty.id);
    setCustomerName(selectedParty.name);
    setSuggestions([]);
  };

  const handleAddItem = () => {
    setInvoiceItems([...invoiceItems, { itemId: '', quantity: 1, price: 0 }]);
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...invoiceItems];
    const selectedItem = items.find(i => i.id === value);
    newItems[index] = {
      ...newItems[index],
      [field]: value,
      price: field === 'itemId' && selectedItem ? selectedItem.price : newItems[index].price,
    };
    setInvoiceItems(newItems);
  };
  
  const handleRemoveItem = (index: number) => {
    const newItems = invoiceItems.filter((_, i) => i !== index);
    setInvoiceItems(newItems);
  };

  const calculateTotal = () => {
    return invoiceItems.reduce((total, item) => total + (item.quantity * item.price), 0);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Invoice</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="grid gap-2 relative">
            <Label htmlFor="customer">Customer</Label>
            <Input
              id="customer"
              value={customerName}
              onChange={handleCustomerChange}
              placeholder="Type to search for a customer"
              autoComplete="off"
            />
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-card border rounded-md shadow-lg">
                <ul className="py-1">
                  {suggestions.map(c => (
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
            <DatePicker date={invoiceDate} setDate={setInvoiceDate} />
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="w-[100px]">Qty</TableHead>
                <TableHead className="w-[120px] text-right">Price</TableHead>
                <TableHead className="w-[120px] text-right">Total</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoiceItems.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Select onValueChange={(value) => handleItemChange(index, 'itemId', value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select an item" />
                        </SelectTrigger>
                        <SelectContent>
                            {items.map(i => (
                                <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input 
                      type="number" 
                      value={item.quantity} 
                      onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value, 10))}
                    />
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(item.quantity * item.price)}</TableCell>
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

        <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2">
                <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatCurrency(calculateTotal())}</span>
                </div>
                <div className="flex justify-between">
                    <span>Tax (GST 18%)</span>
                    <span>{formatCurrency(calculateTotal() * 0.18)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>{formatCurrency(calculateTotal() * 1.18)}</span>
                </div>
            </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Save Invoice</Button>
      </CardFooter>
    </Card>
  );
}
