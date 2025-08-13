"use client";

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { purchases, formatCurrency } from '@/lib/data';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';

export default function PurchasesPage() {
  const getStatusVariant = (status: 'Paid' | 'Unpaid' | 'Partial') => {
    switch (status) {
      case 'Paid': return 'default';
      case 'Unpaid': return 'destructive';
      case 'Partial': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Purchases</CardTitle>
        <Button asChild>
          <Link href="/purchases/add">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Purchase
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Purchase #</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {purchases.map((purchase) => (
              <TableRow key={purchase.id}>
                <TableCell className="font-medium">{purchase.purchaseNumber}</TableCell>
                <TableCell>{purchase.supplierName}</TableCell>
                <TableCell>{purchase.date}</TableCell>
                <TableCell className="text-right">{formatCurrency(purchase.amount)}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={getStatusVariant(purchase.status)}>{purchase.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
