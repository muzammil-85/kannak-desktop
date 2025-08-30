

"use client";

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { formatCurrency } from '@/lib/data';
import { FileDown, BarChart2, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Undo2, BookOpen, Scale } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import type { DateRange } from 'react-day-picker';
import { parse, startOfMonth, endOfMonth, subMonths, isWithinInterval, isBefore, startOfDay } from 'date-fns';
import type { Invoice, Purchase, Expense, Party, SalesReturn, PurchaseReturn, Payment, Item } from '@/types';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { db } from '@/lib/db';

const reportTabs = [
  { value: 'Sales', label: 'Sales' },
  { value: 'Purchases', label: 'Purchases' },
  { value: 'Expenses', label: 'Expenses' },
  { value: 'Daybook', label: 'Daybook' },
  { value: 'Cashbook', label: 'Cashbook' },
];

type SummaryData = {
    invoices: Invoice[];
    purchases: Purchase[];
    expenses: Expense[];
    parties: Party[];
    expenseCategories: string[];
    salesReturns: SalesReturn[];
    purchaseReturns: PurchaseReturn[];
    payments: Payment[];
    items: Item[];
};

function ReportsContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('type') || 'Sales');
  
  // Data state
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  
  // State for filters
  const [dateRange, setDateRange] = useState<DateRange | undefined>({ from: startOfMonth(new Date()), to: new Date()});
  const [customerFilter, setCustomerFilter] = useState('all');
  const [supplierFilter, setSupplierFilter] = useState('all');
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('all');
  const [daybookTypeFilter, setDaybookTypeFilter] = useState('all');
  const [cashbookPartyFilter, setCashbookPartyFilter] = useState('all');

  useEffect(() => {
    async function fetchData() {
        setLoading(true);
        try {
            const [
                invoices,
                purchases,
                expenses,
                parties,
                salesReturns,
                purchaseReturns,
                payments,
                items,
            ] = await Promise.all([
                db.invoices.toArray(),
                db.purchases.toArray(),
                db.expenses.toArray(),
                db.parties.toArray(),
                db.salesReturns.toArray(),
                db.purchaseReturns.toArray(),
                db.payments.toArray(),
                db.items.toArray(),
            ]);

            const expenseCategories = Array.from(new Set(expenses.map(e => e.category)));

            setSummaryData({
                invoices,
                purchases,
                expenses,
                parties,
                expenseCategories,
                salesReturns,
                purchaseReturns,
                payments,
                items,
            });
            
        } catch (error) {
            console.error("Failed to fetch reports data:", error);
            setSummaryData(null); // Set to null on error
        } finally {
            setLoading(false);
        }
    }
    fetchData();
  }, []);

  const invoices = useMemo(() => summaryData?.invoices || [], [summaryData]);
  const purchases = useMemo(() => summaryData?.purchases || [], [summaryData]);
  const expenses = useMemo(() => summaryData?.expenses || [], [summaryData]);
  const parties = useMemo(() => summaryData?.parties || [], [summaryData]);
  const expenseCategories = useMemo(() => ['all', ...(summaryData?.expenseCategories || [])], [summaryData]);
  const salesReturns = useMemo(() => summaryData?.salesReturns || [], [summaryData]);
  const purchaseReturns = useMemo(() => summaryData?.purchaseReturns || [], [summaryData]);
  const payments = useMemo(() => summaryData?.payments || [], [summaryData]);
  
  const customers = useMemo(() => {
    const uniqueCustomers = new Map();
    parties.filter(p => p.type === 'customer').forEach(p => {
        if (!uniqueCustomers.has(p.id)) {
            uniqueCustomers.set(p.id, p);
        }
    });
    return Array.from(uniqueCustomers.values());
  }, [parties]);
  
  const suppliers = useMemo(() => {
    const uniqueSuppliers = new Map();
    parties.filter(p => p.type === 'supplier').forEach(p => {
        if (!uniqueSuppliers.has(p.id)) {
            uniqueSuppliers.set(p.id, p);
        }
    });
    return Array.from(uniqueSuppliers.values());
  }, [parties]);


  useEffect(() => {
    const type = searchParams.get('type');
    if (type && reportTabs.some(tab => tab.value === type)) {
      setActiveTab(type);
    }
  }, [searchParams]);
  
  const monthlySummary = useMemo(() => {
    const now = new Date();
    const thisMonthStart = startOfMonth(now);
    const thisMonthEnd = endOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    const calculateTotal = (items: any[], startDate: Date, endDate: Date) => {
        return items.filter(item => {
            const itemDate = parse(item.date, 'dd/MM/yyyy', new Date());
            return isWithinInterval(itemDate, { start: startDate, end: endDate });
        }).reduce((sum, item) => sum + item.amount, 0);
    }

    return {
        salesThisMonth: calculateTotal(invoices, thisMonthStart, thisMonthEnd),
        salesLastMonth: calculateTotal(invoices, lastMonthStart, lastMonthEnd),
        purchasesThisMonth: calculateTotal(purchases, thisMonthStart, thisMonthEnd),
        purchasesLastMonth: calculateTotal(purchases, lastMonthStart, lastMonthEnd),
        expensesThisMonth: calculateTotal(expenses, thisMonthStart, thisMonthEnd),
        expensesLastMonth: calculateTotal(expenses, lastMonthStart, lastMonthEnd),
    }
  }, [invoices, purchases, expenses]);

  const filterByDate = (items: any[]) => {
    if (!dateRange?.from) return items;
    return items.filter(item => {
        const itemDate = parse(item.date, 'dd/MM/yyyy', new Date());
        // If only `from` is selected, treat it as a single day selection.
        const toDate = dateRange.to || dateRange.from;
        return isWithinInterval(itemDate, { start: startOfDay(dateRange.from as Date), end: startOfDay(toDate) });
    });
  }

  const filteredSales = useMemo(() => {
    let filtered = filterByDate(invoices);
    if (customerFilter !== 'all') {
        filtered = filtered.filter(invoice => invoice.customerId === customerFilter);
    }
    return filtered;
  }, [invoices, dateRange, customerFilter]);

  const filteredSalesReturns = useMemo(() => {
    let filtered = filterByDate(salesReturns);
    if (customerFilter !== 'all') {
        filtered = filtered.filter(sreturn => sreturn.customerId === customerFilter);
    }
    return filtered;
  }, [salesReturns, dateRange, customerFilter]);

  const filteredPurchases = useMemo(() => {
    let filtered = filterByDate(purchases);
    if (supplierFilter !== 'all') {
        filtered = filtered.filter(purchase => purchase.supplierName === suppliers.find(s => s.id === supplierFilter)?.name);
    }
    return filtered;
  }, [purchases, dateRange, supplierFilter, suppliers]);

  const filteredPurchaseReturns = useMemo(() => {
    let filtered = filterByDate(purchaseReturns);
    if (supplierFilter !== 'all') {
        filtered = filtered.filter(preturn => preturn.supplierId === supplierFilter);
    }
    return filtered;
  }, [purchaseReturns, dateRange, supplierFilter]);

  const filteredExpenses = useMemo(() => {
    let filtered = filterByDate(expenses);
    if (expenseCategoryFilter !== 'all') {
        filtered = filtered.filter(expense => expense.category === expenseCategoryFilter);
    }
    return filtered;
  }, [expenses, dateRange, expenseCategoryFilter]);
  
  const daybookTransactions = useMemo(() => {
      const sales = filterByDate(invoices).map(i => ({...i, type: 'Sale', doc: i.invoiceNumber, party: i.customerName}));
      const pur = filterByDate(purchases).map(p => ({...p, type: 'Purchase', doc: p.purchaseNumber, party: p.supplierName}));
      const exp = filterByDate(expenses).map(e => ({...e, type: 'Expense', doc: '', party: e.description}));
      
      let combined = [...sales, ...pur, ...exp];
      
      if (daybookTypeFilter !== 'all') {
          combined = combined.filter(tx => tx.type.toLowerCase() === daybookTypeFilter.toLowerCase());
      }
      
      return combined.sort((a,b) => parse(b.date, 'dd/MM/yyyy', new Date()).getTime() - parse(a.date, 'dd/MM/yyyy', new Date()).getTime());
  }, [invoices, purchases, expenses, dateRange, daybookTypeFilter]);

  const allCashTransactions = useMemo(() => {
    const paymentTxs = payments.map(p => ({
        id: `p-${p.id}`,
        date: p.date,
        partyName: p.partyName,
        description: p.description || 'Payment',
        cashIn: p.type === 'in' ? p.amount : 0,
        cashOut: p.type === 'out' ? p.amount : 0,
    }));
    const expenseTxs = expenses.map(e => ({
        id: `e-${e.id}`,
        date: e.date,
        partyName: e.category,
        description: e.description,
        cashIn: 0,
        cashOut: e.amount
    }));
    return [...paymentTxs, ...expenseTxs].sort((a,b) => parse(a.date, 'dd/MM/yyyy', new Date()).getTime() - parse(b.date, 'dd/MM/yyyy', new Date()).getTime());
  }, [payments, expenses]);
  
  const openingBalance = useMemo(() => {
      if (!dateRange?.from) return 0;
      const openingDate = startOfDay(dateRange.from);
      return allCashTransactions.reduce((acc, tx) => {
          if (isBefore(parse(tx.date, 'dd/MM/yyyy', new Date()), openingDate)) {
              return acc + tx.cashIn - tx.cashOut;
          }
          return acc;
      }, 0);
  }, [allCashTransactions, dateRange]);


  const cashbookTransactions = useMemo(() => {
    let filteredTxs = allCashTransactions.filter(tx => {
        if (!dateRange?.from) return true;
        const txDate = parse(tx.date, 'dd/MM/yyyy', new Date());
        const toDate = dateRange.to || dateRange.from;
        return isWithinInterval(txDate, { start: startOfDay(dateRange.from), end: startOfDay(toDate) });
    });

    if (cashbookPartyFilter !== 'all') {
        const party = parties.find(p => p.id === cashbookPartyFilter);
        filteredTxs = filteredTxs.filter(tx => {
            if (tx.id.startsWith('e-')) return true; // always include expenses
            return tx.partyName === party?.name;
        });
    }

    return filteredTxs;
  }, [allCashTransactions, dateRange, cashbookPartyFilter, parties]);

  const cashbookSummary = useMemo(() => {
    const summary = cashbookTransactions.reduce((acc, tx) => {
        acc.cashIn += tx.cashIn;
        acc.cashOut += tx.cashOut;
        return acc;
    }, { cashIn: 0, cashOut: 0 });

    const closingBalance = openingBalance + summary.cashIn - summary.cashOut;

    return { ...summary, openingBalance, closingBalance };
  }, [cashbookTransactions, openingBalance]);


  const handleExport = () => {
    let csvContent = '';
    let fileName = `${activeTab.toLowerCase()}_report.csv`;
    
    if (activeTab === 'Sales') {
      const salesCsv = "Sales Invoices\nInvoice #,Customer,Date,Amount\n" + 
                   filteredSales.map(i => `${i.invoiceNumber},"${i.customerName}",${i.date},${i.amount}`).join("\n");
      const returnsCsv = "\nSales Returns\nReturn #,Customer,Date,Amount\n" +
                   filteredSalesReturns.map(r => `${r.returnNumber},"${r.customerName}",${r.date},${r.amount}`).join("\n");
      csvContent = salesCsv + returnsCsv;
    } else if (activeTab === 'Purchases') {
      const purchasesCsv = "Purchases\nPurchase #,Supplier,Date,Amount\n" +
                   filteredPurchases.map(p => `${p.purchaseNumber},"${p.supplierName}",${p.date},${p.amount}`).join("\n");
      const returnsCsv = "\nPurchase Returns\nReturn #,Supplier,Date,Amount\n" +
                   filteredPurchaseReturns.map(r => `${r.returnNumber},"${r.supplierName}",${r.date},${r.amount}`).join("\n");
      csvContent = purchasesCsv + returnsCsv;
    } else if (activeTab === 'Expenses') {
      csvContent = "Date,Description,Category,Amount\n" +
                   filteredExpenses.map(e => `${e.date},"${e.description}","${e.category}",${e.amount}`).join("\n");
    } else if (activeTab === 'Daybook') {
       csvContent = "Date,Type,Doc #,Party/Description,Amount\n" +
                   daybookTransactions.map(t => `${t.date},${t.type},${t.doc},"${t.party}",${t.amount}`).join("\n");
    } else if (activeTab === 'Cashbook') {
        csvContent = "Date,Party,Description,Cash In,Cash Out,Balance\n";
        let runningBalance = cashbookSummary.openingBalance;
        csvContent += cashbookTransactions.map(tx => {
            runningBalance += tx.cashIn - tx.cashOut;
            return `${tx.date},"${tx.partyName}","${tx.description || ''}",${tx.cashIn},${tx.cashOut},${runningBalance}`;
        }).join("\n");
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
      setSupplierFilter('all');
      setExpenseCategoryFilter('all');
      setDaybookTypeFilter('all');
      setCashbookPartyFilter('all');
  }
  
  const hasActiveFilters = dateRange || customerFilter !== 'all' || supplierFilter !== 'all' || expenseCategoryFilter !== 'all' || daybookTypeFilter !== 'all' || cashbookPartyFilter !== 'all';
  
  const salesSummaryCards = [
    { title: "This Month's Sales", value: formatCurrency(monthlySummary.salesThisMonth), icon: TrendingUp },
    { title: "Last Month's Sales", value: formatCurrency(monthlySummary.salesLastMonth), icon: TrendingUp },
  ];

  const purchasesSummaryCards = [
    { title: "This Month's Purchases", value: formatCurrency(monthlySummary.purchasesThisMonth), icon: TrendingDown },
    { title: "Last Month's Purchases", value: formatCurrency(monthlySummary.purchasesLastMonth), icon: TrendingDown },
  ];
  
  const expensesSummaryCards = [
    { title: "This Month's Expenses", value: formatCurrency(monthlySummary.expensesThisMonth), icon: ShoppingCart },
    { title: "Last Month's Expenses", value: formatCurrency(monthlySummary.expensesLastMonth), icon: ShoppingCart },
  ];

  const SummaryCard = ({ title, value, icon: Icon }: {title: string, value: string, icon: React.ElementType}) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );

  if (loading) {
      return <LoadingSpinner text="Loading reports..." />;
  }

  if (!summaryData) {
      return <EmptyState message="Could not load reports data. Please try again later." />;
  }

  return (
    <div className="space-y-6">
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
                        {activeTab === 'Sales' && (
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
                        )}
                        {activeTab === 'Purchases' && (
                            <div className="flex-1 md:flex-none md:w-56">
                                <Label>Filter by Supplier</Label>
                                <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Suppliers" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Suppliers</SelectItem>
                                        {suppliers.map(supplier => (
                                            <SelectItem key={supplier.id} value={supplier.id}>{supplier.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        {activeTab === 'Expenses' && (
                            <div className="flex-1 md:flex-none md:w-56">
                                <Label>Filter by Category</Label>
                                <Select value={expenseCategoryFilter} onValueChange={setExpenseCategoryFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Categories" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {expenseCategories.map(cat => (
                                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        {activeTab === 'Daybook' && (
                            <div className="flex-1 md:flex-none md:w-56">
                                <Label>Filter by Type</Label>
                                <Select value={daybookTypeFilter} onValueChange={setDaybookTypeFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="Sale">Sale</SelectItem>
                                        <SelectItem value="Purchase">Purchase</SelectItem>
                                        <SelectItem value="Expense">Expense</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        {activeTab === 'Cashbook' && (
                            <div className="flex-1 md:flex-none md:w-56">
                                <Label>Filter by Party</Label>
                                <Select value={cashbookPartyFilter} onValueChange={setCashbookPartyFilter}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="All Parties" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Parties</SelectItem>
                                        {parties.map(party => (
                                            <SelectItem key={party.id} value={party.id}>{party.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                        {hasActiveFilters &&
                            <div className="flex items-end">
                                <Button variant="outline" onClick={clearFilters}>Clear</Button>
                            </div>
                        }
                    </div>
                </CardContent>
            </Card>

        <Card>
            <CardHeader>
            <CardTitle className="flex items-center">
                <BarChart2 className="mr-2 h-5 w-5" />
                {activeTab} Report
            </CardTitle>
            </CardHeader>
            <CardContent>
            <TabsContent value="Sales" className="space-y-4 !mt-0">
                <div className="grid gap-6 md:grid-cols-2">
                    {salesSummaryCards.map(stat => <SummaryCard key={stat.title} {...stat} />)}
                </div>
                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-medium my-4">Sales Invoices</h3>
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
                                {filteredSales.length > 0 ? filteredSales.map((invoice) => (
                                    <TableRow key={invoice.id}>
                                        <TableCell>
                                            <Link href={`/invoices/add?invoiceNumber=${invoice.invoiceNumber}`} className="text-primary hover:underline">
                                                {invoice.invoiceNumber}
                                            </Link>
                                        </TableCell>
                                        <TableCell>{invoice.customerName}</TableCell>
                                        <TableCell>{invoice.date}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(invoice.amount)}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={4}>
                                            <EmptyState message="No sales invoices found." />
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                     <div>
                        <h3 className="text-lg font-medium my-4">Sales Returns</h3>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Return #</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredSalesReturns.length > 0 ? filteredSalesReturns.map((sreturn) => (
                                    <TableRow key={sreturn.id}>
                                        <TableCell>
                                            <Link href={`/sales-returns/add?returnNumber=${sreturn.returnNumber}`} className="text-primary hover:underline">
                                                {sreturn.returnNumber}
                                            </Link>
                                        </TableCell>
                                        <TableCell>{sreturn.customerName}</TableCell>
                                        <TableCell>{sreturn.date}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(sreturn.amount)}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={4}>
                                            <EmptyState message="No sales returns found." />
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="Purchases" className="space-y-4 !mt-0">
                 <div className="grid gap-6 md:grid-cols-2">
                    {purchasesSummaryCards.map(stat => <SummaryCard key={stat.title} {...stat} />)}
                </div>
                <div>
                    <h3 className="text-lg font-medium my-4">Purchases</h3>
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
                            {filteredPurchases.length > 0 ? filteredPurchases.map((purchase) => (
                                <TableRow key={purchase.id}>
                                    <TableCell>
                                        <Link href={`/purchases/add?purchaseNumber=${purchase.purchaseNumber}`} className="text-primary hover:underline">
                                            {purchase.purchaseNumber}
                                        </Link>
                                    </TableCell>
                                    <TableCell>{purchase.supplierName}</TableCell>
                                    <TableCell>{purchase.date}</TableCell>
                                    <TableCell className="text-right">{formatCurrency(purchase.amount)}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={4}>
                                        <EmptyState message="No purchases found." />
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div>
                    <h3 className="text-lg font-medium my-4">Purchase Returns</h3>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Return #</TableHead>
                                <TableHead>Supplier</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredPurchaseReturns.length > 0 ? filteredPurchaseReturns.map((preturn) => (
                                <TableRow key={preturn.id}>
                                    <TableCell>
                                        <Link href={`/purchase-returns/add?returnNumber=${preturn.returnNumber}`} className="text-primary hover:underline">
                                            {preturn.returnNumber}
                                        </Link>
                                    </TableCell>
                                    <TableCell>{preturn.supplierName}</TableCell>
                                    <TableCell>{preturn.date}</TableCell>
                                    <TableCell className="text-right">{formatCurrency(preturn.amount)}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={4}>
                                        <EmptyState message="No purchase returns found." />
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </TabsContent>
            <TabsContent value="Expenses" className="space-y-4 !mt-0">
                <div className="grid gap-6 md:grid-cols-2">
                    {expensesSummaryCards.map(stat => <SummaryCard key={stat.title} {...stat} />)}
                </div>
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
                        {filteredExpenses.length > 0 ? filteredExpenses.map((expense) => (
                            <TableRow key={expense.id}>
                                <TableCell>{expense.date}</TableCell>
                                <TableCell>
                                    <Link href={`/expenses`} className="text-primary hover:underline">
                                        {expense.description}
                                    </Link>
                                </TableCell>
                                <TableCell>{expense.category}</TableCell>
                                <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={4}>
                                    <EmptyState message="No expenses found." />
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TabsContent>
            <TabsContent value="Daybook" className="!mt-0 space-y-4">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Doc #</TableHead>
                            <TableHead>Party/Description</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {daybookTransactions.length > 0 ? daybookTransactions.map((tx, index) => (
                            <TableRow key={index}>
                                <TableCell>{tx.date}</TableCell>
                                <TableCell>{tx.type}</TableCell>
                                <TableCell>
                                    {tx.type === 'Sale' ? (
                                        <Link href={`/invoices/add?invoiceNumber=${tx.doc}`} className="text-primary hover:underline">
                                            {tx.doc}
                                        </Link>
                                    ) : tx.type === 'Purchase' ? (
                                        <Link href={`/purchases/add?purchaseNumber=${tx.doc}`} className="text-primary hover:underline">
                                            {tx.doc}
                                        </Link>
                                    ) : (
                                        tx.doc
                                    )}
                                </TableCell>
                                <TableCell>{tx.party}</TableCell>
                                <TableCell className="text-right">{formatCurrency(tx.amount)}</TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={5}>
                                    <EmptyState message="No transactions found." />
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TabsContent>
            <TabsContent value="Cashbook" className="!mt-0 space-y-4">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="pb-2 flex flex-row items-center justify-between">
                            <CardTitle className="text-sm font-medium">Opening Balance</CardTitle>
                            <Scale className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${cashbookSummary.openingBalance >= 0 ? '' : 'text-red-600'}`}>
                                {formatCurrency(cashbookSummary.openingBalance)}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2 flex flex-row items-center justify-between">
                            <CardTitle className="text-sm font-medium">Total Cash In</CardTitle>
                            <TrendingUp className="h-5 w-5 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(cashbookSummary.cashIn)}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2 flex flex-row items-center justify-between">
                            <CardTitle className="text-sm font-medium">Total Cash Out</CardTitle>
                            <TrendingDown className="h-5 w-5 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(cashbookSummary.cashOut)}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2 flex flex-row items-center justify-between">
                            <CardTitle className="text-sm font-medium">Closing Balance</CardTitle>
                            <Scale className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${cashbookSummary.closingBalance >= 0 ? '' : 'text-red-600'}`}>
                                {formatCurrency(cashbookSummary.closingBalance)}
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Party/Category</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead className="text-right">Cash In</TableHead>
                            <TableHead className="text-right">Cash Out</TableHead>
                            <TableHead className="text-right">Balance</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {cashbookTransactions.length > 0 ? cashbookTransactions.map((tx, index) => {
                            const runningBalance = cashbookSummary.openingBalance + cashbookTransactions.slice(0, index + 1).reduce((acc, current) => acc + current.cashIn - current.cashOut, 0);
                            return (
                            <TableRow key={tx.id}>
                                <TableCell>{tx.date}</TableCell>
                                <TableCell>{tx.partyName}</TableCell>
                                <TableCell>{tx.description}</TableCell>
                                <TableCell className="text-right text-green-600 font-medium">
                                    {tx.cashIn > 0 ? formatCurrency(tx.cashIn) : '-'}
                                </TableCell>
                                <TableCell className="text-right text-red-600 font-medium">
                                    {tx.cashOut > 0 ? formatCurrency(tx.cashOut) : '-'}
                                </TableCell>
                                <TableCell className="text-right font-medium">
                                    {formatCurrency(runningBalance)}
                                </TableCell>
                            </TableRow>
                        )}) : (
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <EmptyState message="No cash transactions found." />
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                    <TableFooter>
                        <TableRow>
                            <TableCell colSpan={3} className="text-right font-bold">Total</TableCell>
                            <TableCell className="text-right font-bold text-green-600">{formatCurrency(cashbookSummary.cashIn)}</TableCell>
                            <TableCell className="text-right font-bold text-red-600">{formatCurrency(cashbookSummary.cashOut)}</TableCell>
                            <TableCell className="text-right font-bold">
                                {formatCurrency(cashbookSummary.closingBalance)}
                            </TableCell>
                        </TableRow>
                    </TableFooter>
                </Table>
            </TabsContent>
            </CardContent>
        </Card>
        </Tabs>
    </div>
  );
}


export default function ReportsPage() {
    return (
        <Suspense fallback={<LoadingSpinner text="Loading reports..." />}>
            <ReportsContent />
        </Suspense>
    )
}




    
