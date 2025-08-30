
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/data';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import type { Invoice, Party } from '@/types';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { DateRange } from 'react-day-picker';
import { parse, isWithinInterval, startOfDay } from 'date-fns';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);

  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [customerFilter, setCustomerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [invoicesRes, customersRes] = await Promise.all([
          fetch('/api/v1/invoices'),
          fetch('/api/v1/parties?type=customer')
        ]);
        const invoicesData = await invoicesRes.json();
        const customersData = await customersRes.json();
        setInvoices(invoicesData.data);
        setCustomers(customersData.data);
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredInvoices = useMemo(() => {
    if (!invoices) return [];

    return invoices.filter(invoice => {
      // Date filter
      if (dateRange?.from) {
        const invoiceDate = parse(invoice.date, 'dd/MM/yyyy', new Date());
        const toDate = dateRange.to || dateRange.from;
        if (!isWithinInterval(invoiceDate, { start: startOfDay(dateRange.from), end: startOfDay(toDate) })) {
          return false;
        }
      }

      // Customer filter
      if (customerFilter !== 'all' && invoice.customerId !== customerFilter) {
        return false;
      }

      // Status filter
      if (statusFilter !== 'all' && invoice.status !== statusFilter) {
        return false;
      }

      return true;
    }).sort((a, b) => parse(b.date, 'dd/MM/yyyy', new Date()).getTime() - parse(a.date, 'dd/MM/yyyy', new Date()).getTime());
  }, [invoices, dateRange, customerFilter, statusFilter]);

  const clearFilters = () => {
    setDateRange(undefined);
    setCustomerFilter('all');
    setStatusFilter('all');
  };

  const getStatusVariant = (status: 'Paid' | 'Unpaid' | 'Partial') => {
    switch (status) {
      case 'Paid': return 'default';
      case 'Unpaid': return 'destructive';
      case 'Partial': return 'secondary';
      default: return 'outline';
    }
  };
  
  const hasActiveFilters = dateRange || customerFilter !== 'all' || statusFilter !== 'all';

  if (loading) {
    return <LoadingSpinner text="Loading invoices..." />;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Sales Invoices</CardTitle>
        <Button asChild>
          <Link href="/invoices/add">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Invoice
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-4 border rounded-lg bg-muted/50">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <Label>Filter by Date</Label>
                    <DateRangePicker date={dateRange} setDate={setDateRange} className="w-full" />
                </div>
                <div className="flex-1 md:flex-none md:w-56">
                    <Label>Filter by Customer</Label>
                    <Select value={customerFilter} onValueChange={setCustomerFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Customers" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Customers</SelectItem>
                            {(customers || []).map(customer => (
                                <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>
                            ))}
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

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInvoices && filteredInvoices.length > 0 ? filteredInvoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-medium">
                  <Link href={`/invoices/add?invoiceNumber=${invoice.invoiceNumber}`} className="text-primary hover:underline">
                    {invoice.invoiceNumber}
                  </Link>
                </TableCell>
                <TableCell>{invoice.customerName}</TableCell>
                <TableCell>{invoice.date}</TableCell>
                <TableCell className="text-right">{formatCurrency(invoice.amount)}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={getStatusVariant(invoice.status)}>{invoice.status}</Badge>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={5}>
                  <EmptyState message="No invoices found." />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
