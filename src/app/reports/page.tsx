
"use client";

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { invoices, purchases, expenses, formatCurrency, parties } from '@/lib/data';
import { FileDown, BarChart2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { DateRange } from 'react-day-picker';
import { parse } from 'date-fns';

const reportTabs = [
  { value: 'Sales', label: 'Sales' },
  { value: 'Purchases', label: 'Purchases' },
  { value: 'Expenses', label: 'Expenses' },
  { value: 'Daybook', label: 'Daybook' },
];

function ReportsContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('type') || 'Sales');
  
  // State for filters
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [customerFilter, setCustomerFilter] = useState('all');

  const customers = useMemo(() => parties.filter(p => p.type === 'customer'), []);

  useEffect(() => {
    const type = searchParams.get('type');
    if (type && reportTabs.some(tab => tab.value === type)) {
      setActiveTab(type);
    }
  }, [searchParams]);

  const filteredSales = useMemo(() => {
    return invoices.filter(invoice => {
        const invoiceDate = parse(invoice.date, 'dd/MM/yyyy', new Date());
        
        const dateFilterPassed = !dateRange || (dateRange.from && dateRange.to && invoiceDate >= dateRange.from && invoiceDate <= dateRange.to);
        const customerFilterPassed = customerFilter === 'all' || invoice.customerId === customerFilter;

        return dateFilterPassed && customerFilterPassed;
    });
  }, [invoices, dateRange, customerFilter]);


  const handleExport = () => {
    let csvContent = '';
    let fileName = `${activeTab.toLowerCase()}_report.csv`;
    
    if (activeTab === 'Sales') {
      csvContent = "Invoice #,Customer,Date,Amount\n" + 
                   filteredSales.map(i => `${i.invoiceNumber},"${i.customerName}",${i.date},${i.amount}`).join("\n");
    } else if (activeTab === 'Purchases') {
      csvContent = "Purchase #,Supplier,Date,Amount\n" +
                   purchases.map(p => `${p.purchaseNumber},"${p.supplierName}",${p.date},${p.amount}`).join("\n");
    } else if (activeTab === 'Expenses') {
      csvContent = "Date,Description,Category,Amount\n" +
                   expenses.map(e => `${e.date},"${e.description}","${e.category}",${e.amount}`).join("\n");
    } else {
        console.log("Export not implemented for this tab yet.");
        return;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const clearFilters = () => {
      setDateRange(undefined);
      setCustomerFilter('all');
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 gap-4">
        <TabsList>
          {reportTabs.map(tab => (
            <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>
          ))}
        </TabsList>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <FileDown className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={handleExport}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem disabled>Export as PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

       {activeTab === 'Sales' && (
        <Card className="mb-4">
            <CardHeader>
                <CardTitle className="text-base">Filters</CardTitle>
            </CardHeader>
            <CardContent>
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
                                {customers.map(customer => (
                                    <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex items-end">
                        <Button variant="outline" onClick={clearFilters}>Clear</Button>
                    </div>
                </div>
            </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
             <BarChart2 className="mr-2 h-5 w-5" />
            {activeTab} Report
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TabsContent value="Sales">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredSales.map((invoice) => (
                        <TableRow key={invoice.id}>
                            <TableCell>{invoice.invoiceNumber}</TableCell>
                            <TableCell>{invoice.customerName}</TableCell>
                            <TableCell>{invoice.date}</TableCell>
                            <TableCell className="text-right">{formatCurrency(invoice.amount)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </TabsContent>
          <TabsContent value="Purchases">
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Purchase #</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {purchases.map((purchase) => (
                        <TableRow key={purchase.id}>
                            <TableCell>{purchase.purchaseNumber}</TableCell>
                            <TableCell>{purchase.supplierName}</TableCell>
                            <TableCell>{purchase.date}</TableCell>
                            <TableCell className="text-right">{formatCurrency(purchase.amount)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </TabsContent>
          <TabsContent value="Expenses">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {expenses.map((expense) => (
                        <TableRow key={expense.id}>
                            <TableCell>{expense.date}</TableCell>
                            <TableCell>{expense.description}</TableCell>
                            <TableCell>{expense.category}</TableCell>
                            <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </TabsContent>
          <TabsContent value="Daybook">
            <p className="text-muted-foreground text-center py-8">Daybook transaction log will be shown here.</p>
          </TabsContent>
        </CardContent>
      </Card>
    </Tabs>
  );
}


export default function ReportsPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ReportsContent />
        </Suspense>
    )
}
