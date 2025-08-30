
"use client";

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/data';
import { PlusCircle, FileDown, AlertTriangle, List, Search } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import type { Item } from '@/types';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function ItemsPage() {
  const [activeTab, setActiveTab] = useState('all-items');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const res = await fetch('/api/v1/items');
        const data = await res.json();
        setItems(data.data || []);
      } catch (error) {
        console.error("Failed to fetch items", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const categories = useMemo(() => {
    if (!items) return ['all'];
    return ['all', ...Array.from(new Set(items.map(i => i.category)))];
  }, [items]);
  
  const lowStockItems = useMemo(() => (items || []).filter(item => item.stock < (item.lowStockAlert || 10)), [items]);

  const filteredItems = useMemo(() => {
    if (!items) return [];
    const sourceItems = activeTab === 'all-items' ? items : lowStockItems;
    return sourceItems.filter(item => {
        const searchMatch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        const categoryMatch = categoryFilter === 'all' || item.category === categoryFilter;
        return searchMatch && categoryMatch;
    });
  }, [items, lowStockItems, searchQuery, categoryFilter, activeTab]);

  const handleExportCSV = (data: Item[]) => {
    const csvHeader = "Item Name,Category,Price,Stock,Unit\n";
    const csvRows = data.map(item => 
      `"${item.name}","${item.category}",${item.price},${item.stock},"${item.unit}"`
    ).join("\n");
    
    const csvContent = csvHeader + csvRows;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "items.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
  }

  const hasActiveFilters = searchQuery || categoryFilter !== 'all';

  if (loading) {
    return <LoadingSpinner text="Loading items..." />
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="w-full md:w-auto">
             <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                <TabsTrigger value="all-items">
                    <List className="mr-2 h-4 w-4" />
                    All Items
                </TabsTrigger>
                <TabsTrigger value="low-stock">
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Low Stock
                    <Badge className="ml-2">{lowStockItems.length}</Badge>
                </TabsTrigger>
                </TabsList>
            </Tabs>
          </div>
        <div className="w-full md:w-auto flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/items/add">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Item
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <FileDown className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExportCSV(filteredItems)}>Export as CSV</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      <div className="p-4 border rounded-lg bg-muted/50">
        <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
                <Label>Search by Item Name</Label>
                 <div className="relative">
                   <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="e.g. Premium Cement"
                        className="pl-8"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>
            <div className="flex-1 md:flex-none md:w-56">
                <Label>Filter by Category</Label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger>
                        <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                         {categories.map(cat => (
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


    <Card>
        <CardHeader>
            <CardTitle>{activeTab === 'all-items' ? 'All Items' : 'Low Stock Items'}</CardTitle>
        </CardHeader>
        <CardContent>
            <ItemTable items={filteredItems} showStockBadge={activeTab === 'low-stock'} />
        </CardContent>
    </Card>
    </div>
  );
}

function ItemTable({ items, showStockBadge = false }: { items: any[], showStockBadge?: boolean }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Item Name</TableHead>
          <TableHead>Category</TableHead>
          <TableHead className="text-right">Price</TableHead>
          <TableHead className="text-right">Stock</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items && items.length > 0 ? items.map((item) => (
          <TableRow key={`${item.id}-${item.name}`}>
            <TableCell className="font-medium">{item.name}</TableCell>
            <TableCell>{item.category}</TableCell>
            <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
            <TableCell className="text-right">
              {showStockBadge && item.stock < (item.lowStockAlert || 10) ? (
                <Badge variant="destructive">{item.stock} {item.unit}</Badge>
              ) : (
                `${item.stock} ${item.unit}`
              )}
            </TableCell>
          </TableRow>
        )) : (
            <TableRow>
                <TableCell colSpan={4}>
                    <EmptyState message="No items found for the selected filters." />
                </TableCell>
            </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
