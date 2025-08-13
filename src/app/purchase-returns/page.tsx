"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { purchaseReturns, formatCurrency } from '@/lib/data';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import type { PurchaseReturn } from '@/types';

export default function PurchaseReturnsPage() {
  const getStatusVariant = (status: PurchaseReturn['status']) => {
    switch (status) {
      case 'Returned': return 'default';
      case 'Pending': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Purchase Returns</CardTitle>
        <Button asChild>
          <Link href="/purchase-returns/add">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Purchase Return
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Return #</TableHead>
              <TableHead>Original Purchase #</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {purchaseReturns.map((preturn) => (
              <TableRow key={preturn.id}>
                <TableCell className="font-medium">{preturn.returnNumber}</TableCell>
                <TableCell>{preturn.purchaseNumber}</TableCell>
                <TableCell>{preturn.supplierName}</TableCell>
                <TableCell>{preturn.date}</TableCell>
                <TableCell className="text-right">{formatCurrency(preturn.amount)}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={getStatusVariant(preturn.status)}>{preturn.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
