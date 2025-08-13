
"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { items, lowStockItems, formatCurrency } from '@/lib/data';
import { PlusCircle, FileDown, AlertTriangle, List } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import type { Item } from '@/types';

export default function ItemsPage() {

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

  return (
    <Tabs defaultValue="all-items">
      <div className="flex items-center justify-between mb-4">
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
        <div className="flex gap-2">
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
              <DropdownMenuItem onClick={() => handleExportCSV(items)}>Export as XLS</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <TabsContent value="all-items">
        <Card>
          <CardHeader>
            <CardTitle>All Items</CardTitle>
          </CardHeader>
          <CardContent>
            <ItemTable items={items} />
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="low-stock">
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Items</CardTitle>
          </CardHeader>
          <CardContent>
            <ItemTable items={lowStockItems} showStockBadge />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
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
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-medium">{item.name}</TableCell>
            <TableCell>{item.category}</TableCell>
            <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
            <TableCell className="text-right">
              {showStockBadge ? (
                <Badge variant="destructive">{item.stock} {item.unit}</Badge>
              ) : (
                `${item.stock} ${item.unit}`
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
