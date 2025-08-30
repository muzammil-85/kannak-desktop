
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency } from '@/lib/data';
import { PlusCircle, TrendingUp, TrendingDown } from 'lucide-react';
import Link from 'next/link';
import type { Party, Payment } from '@/types';
import type { DateRange } from 'react-day-picker';
import { parse, isWithinInterval, startOfDay } from 'date-fns';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState('payment-in');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [customers, setCustomers] = useState<Party[]>([]);
  const [suppliers, setSuppliers] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);

  const [dateRangeIn, setDateRangeIn] = useState<DateRange | undefined>();
  const [customerFilter, setCustomerFilter] = useState('all');
  
  const [dateRangeOut, setDateRangeOut] = useState<DateRange | undefined>();
  const [supplierFilter, setSupplierFilter] = useState('all');
  
  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        try {
            const [paymentsRes, customersRes, suppliersRes] = await Promise.all([
                fetch('/api/v1/payments'),
                fetch('/api/v1/parties?type=customer'),
                fetch('/api/v1/parties?type=supplier')
            ]);
            const paymentsData = await paymentsRes.json();
            const customersData = await customersRes.json();
            const suppliersData = await suppliersRes.json();
            setPayments(paymentsData.data || []);
            setCustomers(customersData.data || []);
            setSuppliers(suppliersData.data || []);
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, []);

  const paymentsIn = useMemo(() => (payments || []).filter((p) => p.type === 'in'), [payments]);
  const paymentsOut = useMemo(() => (payments || []).filter((p) => p.type === 'out'), [payments]);

  const filteredPaymentsIn = useMemo(() => {
    if (!paymentsIn || !customers) return [];
    return paymentsIn.filter(payment => {
      // Date filter
      if (dateRangeIn?.from) {
        const paymentDate = parse(payment.date, 'dd/MM/yyyy', new Date());
        const toDate = dateRangeIn.to || dateRangeIn.from;
        if (!isWithinInterval(paymentDate, { start: startOfDay(dateRangeIn.from), end: startOfDay(toDate) })) {
          return false;
        }
      }

      // Customer filter
      if (customerFilter !== 'all' && payment.partyName !== customers.find(c => c.id === customerFilter)?.name) {
        return false;
      }
      
      return true;
    });
  }, [paymentsIn, dateRangeIn, customerFilter, customers]);

  const filteredPaymentsOut = useMemo(() => {
    if (!paymentsOut || !suppliers) return [];
    return paymentsOut.filter(payment => {
      // Date filter
      if (dateRangeOut?.from) {
        const paymentDate = parse(payment.date, 'dd/MM/yyyy', new Date());
        const toDate = dateRangeOut.to || dateRangeOut.from;
        if (!isWithinInterval(paymentDate, { start: startOfDay(dateRangeOut.from), end: startOfDay(toDate) })) {
          return false;
        }
      }

      // Supplier filter
      if (supplierFilter !== 'all' && payment.partyName !== suppliers.find(s => s.id === supplierFilter)?.name) {
        return false;
      }
      
      return true;
    });
  }, [paymentsOut, dateRangeOut, supplierFilter, suppliers]);
  
  const clearFiltersIn = () => {
    setDateRangeIn(undefined);
    setCustomerFilter('all');
  }

  const clearFiltersOut = () => {
    setDateRangeOut(undefined);
    setSupplierFilter('all');
  }

  const hasActiveFiltersIn = dateRangeIn || customerFilter !== 'all';
  const hasActiveFiltersOut = dateRangeOut || supplierFilter !== 'all';

  if(loading) {
    return <LoadingSpinner text="Loading payments..." />
  }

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
             <div className="mb-4 p-4 border rounded-lg bg-muted/50">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <Label>Filter by Date</Label>
                        <DateRangePicker date={dateRangeIn} setDate={setDateRangeIn} className="w-full" />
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
                    {hasActiveFiltersIn &&
                        <div className="flex items-end">
                            <Button variant="outline" onClick={clearFiltersIn}>Clear</Button>
                        </div>
                    }
                </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPaymentsIn.length > 0 ? filteredPaymentsIn.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.date}</TableCell>
                    <TableCell className="font-medium">{payment.partyName}</TableCell>
                    <TableCell className="text-right text-green-500">{formatCurrency(payment.amount)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <EmptyState message="No payments received in this period." />
                    </TableCell>
                  </TableRow>
                )}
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
            <div className="mb-4 p-4 border rounded-lg bg-muted/50">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <Label>Filter by Date</Label>
                        <DateRangePicker date={dateRangeOut} setDate={setDateRangeOut} className="w-full" />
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
                    {hasActiveFiltersOut &&
                        <div className="flex items-end">
                            <Button variant="outline" onClick={clearFiltersOut}>Clear</Button>
                        </div>
                    }
                </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPaymentsOut.length > 0 ? filteredPaymentsOut.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{payment.date}</TableCell>
                    <TableCell className="font-medium">{payment.partyName}</TableCell>
                    <TableCell className="text-right text-red-500">{formatCurrency(payment.amount)}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <EmptyState message="No payments made in this period." />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
