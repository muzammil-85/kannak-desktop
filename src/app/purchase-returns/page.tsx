
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/data';
import { PlusCircle } from 'lucide-react';
import Link from 'next/link';
import type { PurchaseReturn, Party } from '@/types';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { DateRange } from 'react-day-picker';
import { parse, isWithinInterval, startOfDay } from 'date-fns';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';


export default function PurchaseReturnsPage() {
  const [purchaseReturns, setPurchaseReturns] = useState<PurchaseReturn[]>([]);
  const [suppliers, setSuppliers] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);

  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [returnsRes, suppliersRes] = await Promise.all([
          fetch('/api/v1/purchase-returns'),
          fetch('/api/v1/parties?type=supplier'),
        ]);
        const returnsData = await returnsRes.json();
        const suppliersData = await suppliersRes.json();
        setPurchaseReturns(returnsData.data || []);
        setSuppliers(suppliersData.data || []);
      } catch (error) {
        console.error("Failed to fetch data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredPurchaseReturns = useMemo(() => {
    if (!purchaseReturns || !suppliers) return [];
    return purchaseReturns.filter(preturn => {
      // Date filter
      if (dateRange?.from) {
        const returnDate = parse(preturn.date, 'dd/MM/yyyy', new Date());
        const toDate = dateRange.to || dateRange.from;
        if (!isWithinInterval(returnDate, { start: startOfDay(dateRange.from), end: startOfDay(toDate) })) {
          return false;
        }
      }

      // Supplier filter
      if (supplierFilter !== 'all' && preturn.supplierId !== supplierFilter) {
        return false;
      }

      // Status filter
      if (statusFilter !== 'all' && preturn.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [purchaseReturns, suppliers, dateRange, supplierFilter, statusFilter]);
  
  const clearFilters = () => {
    setDateRange(undefined);
    setSupplierFilter('all');
    setStatusFilter('all');
  };

  const getStatusVariant = (status: PurchaseReturn['status']) => {
    switch (status) {
      case 'Returned': return 'default';
      case 'Pending': return 'secondary';
      default: return 'outline';
    }
  };
  
  const hasActiveFilters = dateRange || supplierFilter !== 'all' || statusFilter !== 'all';

  if (loading) {
    return <LoadingSpinner text="Loading purchase returns..." />
  }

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
         <div className="mb-4 p-4 border rounded-lg bg-muted/50">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <Label>Filter by Date</Label>
                    <DateRangePicker date={dateRange} setDate={setDateRange} className="w-full" />
                </div>
                <div className="flex-1 md:flex-none md:w-56">
                    <Label>Filter by Supplier</Label>
                    <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Suppliers" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Suppliers</SelectItem>
                            {(suppliers || []).map(supplier => (
                                <SelectItem key={supplier.id} value={supplier.id}>{supplier.name}</SelectItem>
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
                            <SelectItem value="Returned">Returned</SelectItem>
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
              <TableHead>Original Purchase #</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPurchaseReturns.length > 0 ? filteredPurchaseReturns.map((preturn) => (
              <TableRow key={preturn.id}>
                <TableCell className="font-medium">
                  <Link href={`/purchase-returns/add?returnNumber=${preturn.returnNumber}`} className="text-primary hover:underline">
                    {preturn.returnNumber}
                  </Link>
                </TableCell>
                <TableCell>{preturn.purchaseNumber}</TableCell>
                <TableCell>{preturn.supplierName}</TableCell>
                <TableCell>{preturn.date}</TableCell>
                <TableCell className="text-right">{formatCurrency(preturn.amount)}</TableCell>
                <TableCell className="text-center">
                  <Badge variant={getStatusVariant(preturn.status)}>{preturn.status}</Badge>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={6}>
                  <EmptyState message="No purchase returns found." />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
