
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/data';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import type { SalesReturn, Party } from '@/types';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { DateRange } from 'react-day-picker';
import { parse, isWithinInterval, startOfDay } from 'date-fns';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function SalesReturnsPage() {
  const [salesReturns, setSalesReturns] = useState<SalesReturn[]>([]);
  const [customers, setCustomers] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);

  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [customerFilter, setCustomerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  
  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        try {
            const [returnsRes, customersRes] = await Promise.all([
                fetch('/api/v1/sales-returns'),
                fetch('/api/v1/parties?type=customer')
            ]);
            const returnsData = await returnsRes.json();
            const customersData = await customersRes.json();
            setSalesReturns(returnsData.data || []);
            setCustomers(customersData.data || []);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, []);

  const filteredSalesReturns = useMemo(() => {
    if (!salesReturns || !customers) return [];
    return salesReturns.filter(sreturn => {
      // Date filter
      if (dateRange?.from) {
        const returnDate = parse(sreturn.date, 'dd/MM/yyyy', new Date());
        const toDate = dateRange.to || dateRange.from;
        if (!isWithinInterval(returnDate, { start: startOfDay(dateRange.from), end: startOfDay(toDate) })) {
          return false;
        }
      }

      // Customer filter
      if (customerFilter !== 'all' && sreturn.customerId !== customerFilter) {
        return false;
      }

      // Status filter
      if (statusFilter !== 'all' && sreturn.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [salesReturns, customers, dateRange, customerFilter, statusFilter]);

  const clearFilters = () => {
    setDateRange(undefined);
    setCustomerFilter('all');
    setStatusFilter('all');
  };

  const getStatusVariant = (status: SalesReturn['status']) => {
    switch (status) {
      case 'Refunded': return 'default';
      case 'Pending': return 'secondary';
      default: return 'outline';
    }
  };
  
  const hasActiveFilters = dateRange || customerFilter !== 'all' || statusFilter !== 'all';

  if (loading) {
    return <LoadingSpinner text="Loading sales returns..." />
  }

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
                            <SelectItem value="Refunded">Refunded</SelectItem>
                            <SelectItem value="Pending">Pending</SelectItem>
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
              <TableHead>Return #</TableHead>
              <TableHead>Original Invoice #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSalesReturns.length > 0 ? filteredSalesReturns.map((sreturn) => (
              <TableRow key={sreturn.id}>
                <TableCell className="font-medium">
                   <Link href={`/sales-returns/add?returnNumber=${sreturn.returnNumber}`} className="text-primary hover:underline">
                    {sreturn.returnNumber}
                  </Link>
                </TableCell>
                <TableCell>{sreturn.invoiceNumber}</TableCell>
                <TableCell>{sreturn.customerName}</TableCell>
                <TableCell>{sreturn.date}</TableCell>
                <TableCell className="text-right">{formatCurrency(sreturn.amount)}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={getStatusVariant(sreturn.status)}>{sreturn.status}</Badge>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={6}>
                  <EmptyState message="No sales returns found." />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
