
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useSettings } from '@/context/settings-context';
import type { Item } from '@/types';

export default function AddItemPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { isTaxEnabled } = useSettings();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('');
  const [stock, setStock] = useState('');
  const [lowStockAlert, setLowStockAlert] = useState('');
  const [description, setDescription] = useState('');
  const [sgst, setSgst] = useState('');
  const [cgst, setCgst] = useState('');
  const [igst, setIgst] = useState('');

  const [existingCategories, setExistingCategories] = useState<string[]>([]);
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([]);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('/api/v1/items/categories');
        const data = await res.json();
        if (data.apiStatus && data.data) {
            setExistingCategories(data.data);
        } else {
            console.error("Failed to fetch categories:", data.errMsg);
        }
      } catch (error) {
        console.error("Failed to fetch categories", error);
      }
    }
    fetchCategories();
  }, []);

  const handleCategoryFocus = () => {
    setCategorySuggestions(existingCategories);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCategory(value);
    if (value) {
      setCategorySuggestions(existingCategories.filter(c => c.toLowerCase().includes(value.toLowerCase())));
    } else {
      setCategorySuggestions(existingCategories);
    }
  };

  const handleSelectCategory = (selectedCategory: string) => {
    setCategory(selectedCategory);
    setCategorySuggestions([]);
  };

  const handleSaveItem = async () => {
    if (!name || !category || !price || !unit || !stock) {
      toast({ variant: 'destructive', title: 'All fields are required.' });
      return;
    }
    if (parseFloat(price) < 0 || parseInt(stock, 10) < 0) {
        toast({ variant: 'destructive', title: 'Price and stock cannot be negative.' });
        return;
    }

    const itemData = {
      name,
      category,
      price: parseFloat(price),
      unit,
      stock: parseInt(stock, 10),
      lowStockAlert: lowStockAlert ? parseInt(lowStockAlert, 10) : undefined,
      description,
      sgst: sgst ? parseFloat(sgst) : undefined,
      cgst: cgst ? parseFloat(cgst) : undefined,
      igst: igst ? parseFloat(igst) : undefined,
    };

    try {
        const response = await fetch('/api/v1/items/create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(itemData),
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.errMsg || 'Failed to save item');
        }
      
      toast({ title: 'Item Saved', description: 'Your new item has been created successfully.' });
      router.push('/items');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({ variant: 'destructive', title: 'Error', description: errorMessage });
    }
  }

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <CardTitle>Add New Item</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="item-name">Item Name</Label>
                <Input id="item-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Portland Cement" />
            </div>
            <div className="grid gap-2 relative">
                <Label htmlFor="category">Category</Label>
                 <Input 
                    id="category" 
                    value={category} 
                    onChange={handleCategoryChange} 
                    onFocus={handleCategoryFocus}
                    onBlur={() => setTimeout(() => setCategorySuggestions([]), 150)}
                    placeholder="e.g., Building Materials" 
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
        <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="price">Sale Price</Label>
                <Input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" min="0" />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="unit">Unit</Label>
                <Input id="unit" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g., bag, pcs" />
            </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="stock">Initial Stock</Label>
                <Input id="stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" min="0" />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="low-stock-alert">Low Stock Alert</Label>
                <Input id="low-stock-alert" type="number" value={lowStockAlert} onChange={(e) => setLowStockAlert(e.target.value)} placeholder="e.g., 10" min="0" />
            </div>
        </div>
        {isTaxEnabled && (
          <div className="grid md:grid-cols-3 gap-4">
              <div className="grid gap-2">
                  <Label htmlFor="sgst">SGST (%)</Label>
                  <Input id="sgst" type="number" value={sgst} onChange={(e) => setSgst(e.target.value)} placeholder="e.g., 9" min="0" />
              </div>
              <div className="grid gap-2">
                  <Label htmlFor="cgst">CGST (%)</Label>
                  <Input id="cgst" type="number" value={cgst} onChange={(e) => setCgst(e.target.value)} placeholder="e.g., 9" min="0" />
              </div>
              <div className="grid gap-2">
                  <Label htmlFor="igst">IGST (%)</Label>
                  <Input id="igst" type="number" value={igst} onChange={(e) => setIgst(e.target.value)} placeholder="e.g., 18" min="0" />
              </div>
          </div>
        )}
        <div className="grid gap-2">
          <Label htmlFor="description">Description (Optional)</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add any notes or details about the item..."
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.push('/items')}>Cancel</Button>
        <Button onClick={handleSaveItem}>Save Item</Button>
      </CardFooter>
    </Card>
  );
}
