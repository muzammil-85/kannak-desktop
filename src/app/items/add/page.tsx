
"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { items } from '@/lib/data';
import { ArrowLeft } from 'lucide-react';

export default function AddItemPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('');
  const [stock, setStock] = useState('');
  const [lowStockAlert, setLowStockAlert] = useState('');

  const [existingCategories, setExistingCategories] = useState([...new Set(items.map(item => item.category))]);
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([]);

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

  const handleSaveItem = () => {
    if (!name || !category || !price || !unit || !stock) {
      toast({ variant: 'destructive', title: 'All fields are required.' });
      return;
    }
    if (parseFloat(price) < 0 || parseInt(stock, 10) < 0) {
        toast({ variant: 'destructive', title: 'Price and stock cannot be negative.' });
        return;
    }

    if (!existingCategories.find(c => c.toLowerCase() === category.toLowerCase())) {
        setExistingCategories([...existingCategories, category]);
    }

    // Logic to save the item would go here.
    // For now, we'll just show a success message and redirect.
    
    toast({ title: 'Item Saved', description: 'Your new item has been created successfully.' });
    router.push('/items');
  }

  return (
    <Card className="max-w-2xl mx-auto">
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
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.push('/items')}>Cancel</Button>
        <Button onClick={handleSaveItem}>Save Item</Button>
      </CardFooter>
    </Card>
  );
}
