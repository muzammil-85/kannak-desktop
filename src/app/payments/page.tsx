"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { payments, formatCurrency } from '@/lib/data';
import { PlusCircle, TrendingUp, TrendingDown } from 'lucide-react';
import Link from 'next/link';

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState('payment-in');
  const paymentsIn = payments.filter((p) => p.type === 'in');
  const paymentsOut = payments.filter((p) => p.type === 'out');

  return (
    <Tabs defaultValue="payment-in" value={activeTab} onValueChange={setActiveTab}>
      <div className="flex items-center justify-between mb-4">
        <TabsList>
          <TabsTrigger value="payment-in">
            <TrendingUp className="mr-2 h-4 w-4" />
            Payment In
          </TabsTrigger>
          <TabsTrigger value="payment-out">
            <TrendingDown className="mr-2 h-4 w-4" />
            Payment Out
          </TabsTrigger>
        </TabsList>
        <Button asChild>
          <Link href={`/payments/add?type=${activeTab === 'payment-in' ? 'in' : 'out'}`}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Payment
          </Link>
        </Button>
      </div>
      <TabsContent value="payment-in">
        <Card>
          <CardHeader>
            <CardTitle>Payments In</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentsIn.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.date}</TableCell>
                    <TableCell className="font-medium">{payment.partyName}</TableCell>
                    <TableCell className="text-right text-green-500">{formatCurrency(payment.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="payment-out">
        <Card>
          <CardHeader>
            <CardTitle>Payments Out</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentsOut.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.date}</TableCell>
                    <TableCell className="font-medium">{payment.partyName}</TableCell>
                    <TableCell className="text-right text-red-500">{formatCurrency(payment.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
