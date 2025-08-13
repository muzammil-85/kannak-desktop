
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { salesReturns as allSalesReturns, formatCurrency } from '@/lib/data';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import type { SalesReturn } from '@/types';

export default function SalesReturnsPage() {
  const [salesReturns, setSalesReturns] = useState<SalesReturn[]>([]);

  useEffect(() => {
    setSalesReturns(allSalesReturns);
  }, []);

  const getStatusVariant = (status: SalesReturn['status']) => {
    switch (status) {
      case 'Refunded': return 'default';
      case 'Pending': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Sales Returns</CardTitle>
        <Button asChild>
          <Link href="/sales-returns/add">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Sales Return
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Return #</TableHead>
              <TableHead>Original Invoice #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {salesReturns.map((sreturn) => (
              <TableRow key={sreturn.id}>
                <TableCell className="font-medium">{sreturn.returnNumber}</TableCell>
                <TableCell>{sreturn.invoiceNumber}</TableCell>
                <TableCell>{sreturn.customerName}</TableCell>
                <TableCell>{sreturn.date}</TableCell>
                <TableCell className="text-right">{formatCurrency(sreturn.amount)}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={getStatusVariant(sreturn.status)}>{sreturn.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
