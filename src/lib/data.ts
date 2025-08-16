
import type { Item, Party, Invoice, Purchase, Expense, Payment, Notification, SalesReturn, PurchaseReturn, ActivityLog } from '@/types';
import { subDays, format } from 'date-fns';

export const formatCurrency = (amount: number) => {
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `₹${formattedAmount}`;
};

export const formatDate = (date: Date | string) => {
  if (typeof date === 'string') {
    return date;
  }
  return format(date, 'dd/MM/yyyy');
};

const baseDate = new Date();

export const items: Item[] = [
  { id: '1', name: 'Premium Grade Cement', price: 450, unit: 'bag', stock: 150, category: 'Building Materials', sgst: 9, cgst: 9 },
  { id: '2', name: 'TMT Steel Bars (12mm)', price: 65, unit: 'kg', stock: 8, category: 'Building Materials', sgst: 9, cgst: 9 },
  { id: '3', name: 'River Sand', price: 2000, unit: 'ton', stock: 30, category: 'Building Materials', igst: 18 },
  { id: '4', name: 'LED Bulb (9W)', price: 120, unit: 'pcs', stock: 5, category: 'Electricals' },
  { id: '5', name: 'PVC Pipe (4 inch)', price: 350, unit: 'meter', stock: 80, category: 'Plumbing', igst: 12 },
  { id: '6', name: 'Emulsion Paint (White)', price: 1500, unit: 'liter', stock: 45, category: 'Paints' },
  { id: '7', name: 'Safety Helmet', price: 250, unit: 'pcs', stock: 9, category: 'Safety Gear'},
];

export const lowStockItems: Item[] = items.filter(item => item.stock < 10);

export const parties: Party[] = [
  { id: '1', name: 'ABC Constructions', type: 'customer', balance: 15000, phone: '9876543210', email: 'contact@abc.com' },
  { id: '2', name: 'Sree Ram Steels', type: 'supplier', balance: -25000, phone: '9123456789', email: 'sales@sreeram.com' },
  { id: '3', name: 'Prestige Plumbing', type: 'customer', balance: 5000, phone: '9988776655', email: 'prestige@plumbing.com' },
  { id: '4', name: 'Global Paints Inc.', type: 'supplier', balance: -8000, phone: '9876501234', email: 'globalpaints@gpi.com' },
];

export const invoices: Invoice[] = [
  { 
    id: '1', 
    invoiceNumber: 'INV-001', 
    customerId: '1', 
    customerName: 'ABC Constructions', 
    date: formatDate(subDays(baseDate, 2)), 
    amount: 7500, 
    status: 'Paid',
    items: [
      { itemId: '1', quantity: 10, price: 450, discount: 0, sgst: 0, cgst: 0, igst: 0 },
      { itemId: '3', quantity: 1, price: 2000, discount: 0, sgst: 0, cgst: 0, igst: 0 },
      { itemId: '5', quantity: 2, price: 500, discount: 0, sgst: 0, cgst: 0, igst: 0 },
    ],
    description: 'Urgent delivery for project site Alpha.'
  },
  { 
    id: '2', 
    invoiceNumber: 'INV-002', 
    customerId: '3',
    customerName: 'Prestige Plumbing', 
    date: formatDate(subDays(baseDate, 5)), 
    amount: 12000, 
    status: 'Unpaid',
    items: [
        { itemId: '5', quantity: 20, price: 350, discount: 0, sgst: 0, cgst: 0, igst: 0 },
        { itemId: '6', quantity: 2, price: 2500, discount: 0, sgst: 0, cgst: 0, igst: 0 },
    ],
    description: 'Standard order for new apartment complex.'
  },
  { 
    id: '3', 
    invoiceNumber: 'INV-003', 
    customerId: '1',
    customerName: 'ABC Constructions', 
    date: formatDate(subDays(baseDate, 10)), 
    amount: 5000, 
    status: 'Partial',
    items: [
        { itemId: '7', quantity: 20, price: 250, discount: 0, sgst: 0, cgst: 0, igst: 0 },
    ]
  },
];

export const salesReturns: SalesReturn[] = [
    {
        id: '1',
        returnNumber: 'SR-001',
        invoiceNumber: 'INV-001',
        customerId: '1',
        customerName: 'ABC Constructions',
        date: formatDate(subDays(baseDate, 1)),
        amount: 450,
        status: 'Refunded',
        items: [{ itemId: '1', quantity: 1, price: 450 }],
    }
];

export const purchases: Purchase[] = [
    { 
        id: '1', 
        purchaseNumber: 'PUR-001', 
        supplierName: 'Sree Ram Steels', 
        date: formatDate(subDays(baseDate, 3)), 
        amount: 13000, 
        status: 'Unpaid',
        items: [
            { itemId: '2', quantity: 200, price: 65, sgst: 0, cgst: 0, igst: 0 }
        ] 
    },
    { 
        id: '2', 
        purchaseNumber: 'PUR-002', 
        supplierName: 'Global Paints Inc.', 
        date: formatDate(subDays(baseDate, 7)), 
        amount: 7500, 
        status: 'Paid',
        items: [
            { itemId: '6', quantity: 5, price: 1500, sgst: 0, cgst: 0, igst: 0 }
        ]
    },
];

export const purchaseReturns: PurchaseReturn[] = [
    {
        id: '1',
        returnNumber: 'PR-001',
        purchaseNumber: 'PUR-001',
        supplierId: '2',
        supplierName: 'Sree Ram Steels',
        date: formatDate(subDays(baseDate, 2)),
        amount: 650,
        status: 'Returned',
        items: [{ itemId: '2', quantity: 10, price: 65 }],
    }
];


export const expenses: Expense[] = [
  { id: '1', date: formatDate(subDays(baseDate, 1)), description: 'Diesel for generator', category: 'Fuel', amount: 1200 },
  { id: '2', date: formatDate(subDays(baseDate, 2)), description: 'Team Lunch', category: 'Food', amount: 850 },
  { id: '3', date: formatDate(subDays(baseDate, 4)), description: 'Office stationery', category: 'Supplies', amount: 500 },
  { id: '4', date: formatDate(subDays(baseDate, 6)), description: 'Site transportation', category: 'Travel', amount: 2000 },
];

export const expenseCategories: string[] = Array.from(new Set(expenses.map(e => e.category)));

export const payments: Payment[] = [
    { id: '1', date: formatDate(subDays(baseDate, 2)), partyName: 'ABC Constructions', amount: 7500, type: 'in' },
    { id: '2', date: formatDate(subDays(baseDate, 7)), partyName: 'Global Paints Inc.', amount: 8000, type: 'out' },
    { id: '3', date: formatDate(subDays(baseDate, 10)), partyName: 'ABC Constructions', amount: 2500, type: 'in' },
];

export const notifications: Notification[] = [
    { id: '1', message: 'Invoice INV-002 is overdue.', read: false, date: baseDate },
    { id: '2', message: 'TMT Steel Bars stock is low.', read: false, date: subDays(baseDate, 1)},
    { id: '3', message: 'Payment of ₹8000 made to Global Paints Inc.', read: true, date: subDays(baseDate, 7)},
];

export const activityLogs: ActivityLog[] = [
    { id: '1', date: formatDate(subDays(baseDate, 1)), user: 'admin', action: 'Created Invoice', details: 'INV-003 for ABC Constructions' },
    { id: '2', date: formatDate(subDays(baseDate, 1)), user: 'employee1', action: 'Added Item', details: 'Safety Helmet' },
    { id: '3', date: formatDate(subDays(baseDate, 2)), user: 'admin', action: 'Logged In', details: 'Successful login' },
    { id: '4', date: formatDate(subDays(baseDate, 2)), user: 'employee1', action: 'Updated Purchase', details: 'PUR-002' },
    { id: '5', date: formatDate(subDays(baseDate, 3)), user: 'admin', action: 'Added New User', details: 'employee1' },
];
