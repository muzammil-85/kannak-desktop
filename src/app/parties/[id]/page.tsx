
"use client";

import React from 'react';
import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { parties, invoices, purchases, payments, formatCurrency } from '@/lib/data';
import type { Party, Invoice, Purchase, Payment } from '@/types';
import { ArrowUpRight, TrendingUp, TrendingDown, FileDown } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';


type CombinedTransaction = (Invoice | Purchase | Payment) & { transactionType: 'Invoice' | 'Purchase' | 'Payment In' | 'Payment Out' };

export default function PartyTransactionsPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const party = parties.find(p => p.id === id);

  if (!party) {
    notFound();
  }
  
  const partyInvoices = invoices.filter(inv => inv.customerId === party.id);
  const partyPurchases = purchases.filter(pur => pur.supplierName === party.name);
  const partyPayments = payments.filter(pay => pay.partyName === party.name);

  const combinedTransactions: CombinedTransaction[] = [
    ...partyInvoices.map(inv => ({...inv, transactionType: 'Invoice' as const })),
    ...partyPurchases.map(pur => ({...pur, transactionType: 'Purchase' as const })),
    ...partyPayments.map(pay => ({...pay, transactionType: pay.type === 'in' ? 'Payment In' as const : 'Payment Out' as const })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getStatusVariant = (status: 'Paid' | 'Unpaid' | 'Partial') => {
    switch (status) {
      case 'Paid': return 'default';
      case 'Unpaid': return 'destructive';
      case 'Partial': return 'secondary';
      default: return 'outline';
    }
  };

  const handleExportCSV = (data: CombinedTransaction[]) => {
    const csvHeader = "Date,Type,Number,Amount,Status\n";
    const csvRows = data.map(tx => {
      const number = 'invoiceNumber' in tx ? tx.invoiceNumber : ('purchaseNumber' in tx ? tx.purchaseNumber : '');
      const status = 'status' in tx ? tx.status : '';
      return `${tx.date},${tx.transactionType},${number},${tx.amount},${status}`;
    }).join("\n");

    const csvContent = csvHeader + csvRows;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${party.name}-transactions.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-6">
        <Card>
            <CardHeader>
                <CardTitle>{party.name}</CardTitle>
                <CardDescription>
                    {party.type === 'customer' ? 'Customer' : 'Supplier'} | {party.phone} | {party.email}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                    Balance: {' '}
                     <span className={party.balance > 0 ? 'text-green-600' : 'text-red-600'}>
                        {formatCurrency(Math.abs(party.balance))} {party.balance > 0 ? 'Receivable' : 'Payable'}
                    </span>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Transactions</CardTitle>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                    <Button>
                        <FileDown className="mr-2 h-4 w-4" />
                        Export
                    </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleExportCSV(combinedTransactions)}>Export as CSV</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>#</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead className="text-center">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {combinedTransactions.map(tx => (
                            <TableRow key={`${tx.transactionType}-${tx.id}`}>
                                <TableCell>{tx.date}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className="capitalize">
                                        {tx.transactionType === 'Invoice' && <ArrowUpRight className="mr-1 h-3 w-3" />}
                                        {(tx.transactionType === 'Payment In' || tx.transactionType === 'Payment Out') && (
                                            tx.type === 'in' ? <TrendingUp className="mr-1 h-3 w-3 text-green-500" /> : <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                                        )}
                                        {tx.transactionType}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {'invoiceNumber' in tx && tx.invoiceNumber}
                                    {'purchaseNumber' in tx && tx.purchaseNumber}
                                </TableCell>
                                <TableCell className="text-right">
                                    <span className={tx.transactionType === 'Payment Out' || tx.transactionType === 'Purchase' ? 'text-red-500' : (tx.transactionType === 'Payment In' || tx.transactionType === 'Invoice' ? 'text-green-500' : '')}>
                                        {formatCurrency(tx.amount)}
                                    </span>
                                </TableCell>
                                <TableCell className="text-center">
                                    {'status' in tx && tx.status && <Badge variant={getStatusVariant(tx.status)}>{tx.status}</Badge>}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                 </Table>
            </CardContent>
        </Card>
    </div>
  );
}
