
"use client";

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/data';
import type { Party, Invoice, Purchase, Payment, SalesReturn, PurchaseReturn } from '@/types';
import { ArrowLeft, ArrowUpRight, TrendingUp, TrendingDown, FileDown, Edit } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import type { DateRange } from 'react-day-picker';
import { parse, isWithinInterval, startOfDay } from 'date-fns';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

type CombinedTransaction = (Invoice | Purchase | Payment | SalesReturn | PurchaseReturn) & { transactionType: 'Invoice' | 'Purchase' | 'Payment In' | 'Payment Out' | 'Sales Return' | 'Purchase Return' };

export default function PartyTransactionsPage() {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  
  const [party, setParty] = useState<Party | null>(null);
  const [partyInvoices, setPartyInvoices] = useState<Invoice[]>([]);
  const [partySalesReturns, setPartySalesReturns] = useState<SalesReturn[]>([]);
  const [partyPurchases, setPartyPurchases] = useState<Purchase[]>([]);
  const [partyPurchaseReturns, setPartyPurchaseReturns] = useState<PurchaseReturn[]>([]);
  const [partyPayments, setPartyPayments] = useState<Payment[]>([]);

  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [loading, setLoading] = useState(true);

  const getDebitCredit = useCallback((tx: CombinedTransaction) => {
    let debit = 0;
    let credit = 0;

    if (party?.type === 'customer') {
        if (tx.transactionType === 'Invoice') debit = tx.amount;
        if (tx.transactionType === 'Payment In') credit = tx.amount;
        if (tx.transactionType === 'Sales Return') credit = tx.amount;
    } else if (party?.type === 'supplier') { // supplier
        if (tx.transactionType === 'Purchase') credit = tx.amount;
        if (tx.transactionType === 'Payment Out') debit = tx.amount;
        if (tx.transactionType === 'Purchase Return') debit = tx.amount;
    }

    return { debit, credit };
  }, [party]);


  const combinedTransactions: CombinedTransaction[] = useMemo(() => [
    ...partyInvoices.map(inv => ({...inv, transactionType: 'Invoice' as const })),
    ...partySalesReturns.map(sr => ({...sr, transactionType: 'Sales Return' as const })),
    ...partyPurchases.map(pur => ({...pur, transactionType: 'Purchase' as const })),
    ...partyPurchaseReturns.map(pr => ({...pr, transactionType: 'Purchase Return' as const })),
    ...partyPayments.map(pay => ({...pay, transactionType: pay.type === 'in' ? 'Payment In' as const : 'Payment Out' as const })),
  ].sort((a, b) => parse(b.date, 'dd/MM/yyyy', new Date()).getTime() - parse(a.date, 'dd/MM/yyyy', new Date()).getTime()), [partyInvoices, partyPurchases, partyPayments, partySalesReturns, partyPurchaseReturns]);

  const filteredTransactions = useMemo(() => {
    return combinedTransactions.filter(tx => {
      const txDate = parse(tx.date, 'dd/MM/yyyy', new Date());
      const dateFilterPassed = !dateRange?.from || (isWithinInterval(txDate, { start: startOfDay(dateRange.from), end: startOfDay(dateRange.to || dateRange.from) }));
      const typeFilterPassed = typeFilter === 'all' || tx.transactionType === typeFilter;
      const statusFilterPassed = statusFilter === 'all' || ('status' in tx && tx.status === statusFilter) || (statusFilter === 'N/A' && !('status' in tx));

      return dateFilterPassed && typeFilterPassed && statusFilterPassed;
    });
  }, [combinedTransactions, dateRange, typeFilter, statusFilter]);
  
  const totals = useMemo(() => {
    return filteredTransactions.reduce((acc, tx) => {
        const {debit, credit} = getDebitCredit(tx);
        acc.debit += debit;
        acc.credit += credit;
        return acc;
    }, { debit: 0, credit: 0 });
  }, [filteredTransactions, getDebitCredit]);

  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        if (!id) return;

        try {
            // Fetch everything in parallel
            const [
                partyRes, 
                invoicesRes, 
                purchasesRes, 
                paymentsRes,
                salesReturnsRes,
                purchaseReturnsRes
            ] = await Promise.all([
                fetch(`/api/v1/parties/${id}`),
                fetch('/api/v1/invoices'),
                fetch('/api/v1/purchases'),
                fetch('/api/v1/payments'),
                fetch('/api/v1/sales-returns'),
                fetch('/api/v1/purchase-returns'),
            ]);

            const partyData = await partyRes.json();
            const currentParty = partyData.data;
            
            if (!currentParty) {
                setParty(null);
                return;
            }
            setParty(currentParty);

            const invoicesData = await invoicesRes.json();
            const purchasesData = await purchasesRes.json();
            const paymentsData = await paymentsRes.json();
            const salesReturnsData = await salesReturnsRes.json();
            const purchaseReturnsData = await purchaseReturnsRes.json();

            // Filter data for the specific party
            setPartyInvoices(invoicesData.data.filter((inv: Invoice) => inv.customerId === id));
            setPartySalesReturns(salesReturnsData.data.filter((sr: SalesReturn) => sr.customerId === id));
            setPartyPurchases(purchasesData.data.filter((pur: Purchase) => pur.supplierName === currentParty.name));
            setPartyPurchaseReturns(purchaseReturnsData.data.filter((pr: PurchaseReturn) => pr.supplierName === currentParty.name));
            setPartyPayments(paymentsData.data.filter((pay: Payment) => pay.partyName === currentParty.name));

        } catch (error) {
            console.error("Failed to fetch party data:", error);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return <LoadingSpinner text="Loading party details..." />;
  }
  
  if (!party) {
    return <EmptyState message="Party not found." />;
  }

  const getStatusVariant = (status: 'Paid' | 'Unpaid' | 'Partial' | 'Refunded' | 'Pending' | 'Returned') => {
    switch (status) {
      case 'Paid':
      case 'Refunded':
      case 'Returned':
        return 'default';
      case 'Unpaid': return 'destructive';
      case 'Partial':
      case 'Pending':
        return 'secondary';
      default: return 'outline';
    }
  };

  const handleExportCSV = (data: CombinedTransaction[]) => {
    const csvHeader = "Date,Type,Number,Status,Debit,Credit\n";
    const csvRows = data.map(tx => {
      const number = 'invoiceNumber' in tx ? tx.invoiceNumber : ('purchaseNumber' in tx ? tx.purchaseNumber : ('returnNumber' in tx ? tx.returnNumber : ''));
      const status = 'status' in tx ? tx.status : 'N/A';
      const { debit, credit } = getDebitCredit(tx);
      return `${tx.date},"${tx.transactionType}","${number}","${status}",${debit},${credit}`;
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
  
  const clearFilters = () => {
    setDateRange(undefined);
    setTypeFilter('all');
    setStatusFilter('all');
  }

  const hasActiveFilters = dateRange || typeFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="grid gap-6">
        <Card>
            <CardHeader className="flex flex-row items-start justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                  <ArrowLeft className="h-6 w-6" />
                </Button>
                <div>
                  <CardTitle>{party.name}</CardTitle>
                  <CardDescription>
                      {party.type === 'customer' ? 'Customer' : 'Supplier'} | {party.phone} | {party.email}
                  </CardDescription>
                </div>
              </div>
              <Button asChild variant="outline">
                <Link href={`/parties/add?id=${id}`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                    Balance: {' '}
                     <span className={party.balance >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {formatCurrency(Math.abs(party.balance))} {party.balance >= 0 ? 'Receivable' : 'Payable'}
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
                    <DropdownMenuItem onClick={() => handleExportCSV(filteredTransactions)}>Export as CSV</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col md:flex-row gap-4 mb-4 p-4 border rounded-lg bg-muted/50">
                    <div className="flex-1">
                        <Label>Filter by Date</Label>
                        <DateRangePicker date={dateRange} setDate={setDateRange} className="w-full" />
                    </div>
                    <div className="flex-1 md:flex-none md:w-48">
                        <Label>Filter by Type</Label>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Types" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="Invoice">Invoice</SelectItem>
                                <SelectItem value="Sales Return">Sales Return</SelectItem>
                                <SelectItem value="Purchase">Purchase</SelectItem>
                                <SelectItem value="Purchase Return">Purchase Return</SelectItem>
                                <SelectItem value="Payment In">Payment In</SelectItem>
                                <SelectItem value="Payment Out">Payment Out</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="flex-1 md:flex-none md:w-48">
                        <Label>Filter by Status</Label>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="Paid">Paid</SelectItem>
                                <SelectItem value="Unpaid">Unpaid</SelectItem>
                                <SelectItem value="Partial">Partial</SelectItem>
                                <SelectItem value="Refunded">Refunded</SelectItem>
                                <SelectItem value="Pending">Pending</SelectItem>
                                <SelectItem value="Returned">Returned</SelectItem>
                                <SelectItem value="N/A">N/A</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    {hasActiveFilters &&
                        <div className="flex items-end">
                            <Button variant="outline" onClick={clearFilters}>Clear</Button>
                        </div>
                    }
                </div>

                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>#</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Debit</TableHead>
                            <TableHead className="text-right">Credit</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTransactions.length > 0 ? filteredTransactions.map(tx => {
                            const { debit, credit } = getDebitCredit(tx);
                            return (
                            <TableRow key={`${tx.transactionType}-${tx.id}`}>
                                <TableCell>{tx.date}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className="capitalize">
                                        {tx.transactionType === 'Invoice' && <ArrowUpRight className="mr-1 h-3 w-3" />}
                                        {(tx.transactionType === 'Payment In' || tx.transactionType === 'Payment Out') && (
                                            'type' in tx && tx.type === 'in' ? <TrendingUp className="mr-1 h-3 w-3 text-green-500" /> : <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                                        )}
                                        {tx.transactionType}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {'invoiceNumber' in tx && tx.invoiceNumber}
                                    {'purchaseNumber' in tx && tx.purchaseNumber}
                                    {'returnNumber' in tx && tx.returnNumber}
                                </TableCell>
                                <TableCell>
                                    {'status' in tx && tx.status && <Badge variant={getStatusVariant(tx.status)}>{tx.status}</Badge>}
                                </TableCell>
                                <TableCell className="text-right">
                                    {debit > 0 ? formatCurrency(debit) : '-'}
                                </TableCell>
                                <TableCell className="text-right">
                                    {credit > 0 ? formatCurrency(credit) : '-'}
                                </TableCell>
                            </TableRow>
                        )}) : (
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <EmptyState message="No transactions found." />
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                    <TableFooter>
                        <TableRow>
                            <TableCell colSpan={4} className="text-right font-bold">Total</TableCell>
                            <TableCell className="text-right font-bold">{formatCurrency(totals.debit)}</TableCell>
                            <TableCell className="text-right font-bold">{formatCurrency(totals.credit)}</TableCell>
                        </TableRow>
                    </TableFooter>
                 </Table>
            </CardContent>
        </Card>
    </div>
  );
}
