
import type { Notification, ActivityLog, Item, Party, Invoice, Purchase, Expense, Payment, SalesReturn, PurchaseReturn } from '@/types';
import { subDays, format as formatDateFns } from 'date-fns';
import { formatDate } from '@/lib/utils';


export const formatCurrency = (amount: number) => {
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `₹${formattedAmount}`;
};

const baseDate = new Date();

export const items: Item[] = [
  { id: '1', name: 'Premium Grade Cement', price: 450, unit: 'bag', stock: 150, category: 'Building Materials', lowStockAlert: 20, sgst: 9, cgst: 9 },
  { id: '2', name: 'TMT Steel Bars (12mm)', price: 65, unit: 'kg', stock: 5000, category: 'Building Materials', lowStockAlert: 1000, sgst: 9, cgst: 9 },
  { id: '3', name: 'River Sand', price: 2000, unit: 'tonne', stock: 50, category: 'Building Materials', lowStockAlert: 10, sgst: 9, cgst: 9 },
  { id: '4', name: 'PVC Pipes (4 inch)', price: 250, unit: 'length', stock: 300, category: 'Plumbing', lowStockAlert: 50, sgst: 9, cgst: 9 },
  { id: '5', name: 'Gate Valve (1/2 inch)', price: 500, unit: 'pcs', stock: 8, category: 'Plumbing', lowStockAlert: 15, sgst: 9, cgst: 9 },
  { id: '6', name: 'Emulsion Paint (White)', price: 1500, unit: 'litre', stock: 80, category: 'Paints', lowStockAlert: 10, sgst: 9, cgst: 9 },
  { id: '7', name: 'Safety Helmet', price: 350, unit: 'pcs', stock: 5, category: 'Safety Gear', lowStockAlert: 5, sgst: 9, cgst: 9 },
];

export const parties: Party[] = [
  { id: '1', name: 'ABC Constructions', type: 'customer', balance: 15000, phone: '9876543210', email: 'contact@abc.com', address: '123 Construction Plaza, Calicut' },
  { id: '2', name: 'Sree Ram Steels', type: 'supplier', balance: -25000, phone: '9876543211', email: 'sales@sreeramsteels.com', address: '45 Steel Yard, Malappuram' },
  { id: '3', name: 'Prestige Plumbing', type: 'customer', balance: 7500, phone: '9876543212', email: 'info@prestigeplumbing.in', address: '789 Pipe Road, Kochi' },
  { id: '4', name: 'Global Paints Inc.', type: 'supplier', balance: -12000, phone: '9876543213', email: 'contact@globalpaints.com', address: 'Paint Tower, Bangalore' },
];

export const invoices: Invoice[] = [
  { id: '1', invoiceNumber: 'INV-001', customerId: '1', customerName: 'ABC Constructions', date: formatDate(subDays(baseDate, 2)), amount: 7500, status: 'Paid', items: [{ itemId: '1', quantity: 10, price: 450, discount: 0, sgst: 9, cgst: 9, igst: 0 }, { itemId: '3', quantity: 1, price: 2000, discount: 0, sgst: 9, cgst: 9, igst: 0 }, { itemId: '5', quantity: 2, price: 500, discount: 0, sgst: 9, cgst: 9, igst: 0 }] },
  { id: '2', invoiceNumber: 'INV-002', customerId: '3', customerName: 'Prestige Plumbing', date: formatDate(subDays(baseDate, 5)), amount: 2500, status: 'Unpaid', items: [{ itemId: '4', quantity: 10, price: 250, discount: 0, sgst: 9, cgst: 9, igst: 0 }] },
  { id: '3', invoiceNumber: 'INV-003', customerId: '1', customerName: 'ABC Constructions', date: formatDate(subDays(baseDate, 1)), amount: 5500, status: 'Partial', amountPaid: 2000, items: [{ itemId: '1', quantity: 10, price: 450, discount: 0, sgst: 9, cgst: 9, igst: 0 }, { itemId: '5', quantity: 2, price: 500, discount: 0, sgst: 9, cgst: 9, igst: 0 }] },
];
export const purchases: Purchase[] = [
    { id: '1', purchaseNumber: 'PUR-001', supplierName: 'Sree Ram Steels', date: formatDate(subDays(baseDate, 3)), amount: 13000, status: 'Unpaid', items: [{ itemId: '2', quantity: 200, price: 65, sgst: 9, cgst: 9, igst: 0 }] },
    { id: '2', purchaseNumber: 'PUR-002', supplierName: 'Global Paints Inc.', date: formatDate(subDays(baseDate, 6)), amount: 8000, status: 'Paid', items: [{ itemId: '6', quantity: 5, price: 1500, sgst: 9, cgst: 9, igst: 0 }] },
];
export const expenses: Expense[] = [
    { id: '1', date: formatDate(subDays(baseDate, 1)), description: 'Diesel for generator', category: 'Fuel', amount: 1200 },
    { id: '2', date: formatDate(subDays(baseDate, 4)), description: 'Lunch for staff', category: 'Food', amount: 850 },
];
export const payments: Payment[] = [
    { id: '1', date: formatDate(subDays(baseDate, 2)), partyName: 'ABC Constructions', amount: 7500, type: 'in', description: 'Payment for INV-001' },
    { id: '2', date: formatDate(subDays(baseDate, 6)), partyName: 'Global Paints Inc.', amount: 8000, type: 'out', description: 'Payment for PUR-002' },
    { id: '3', date: formatDate(subDays(baseDate, 1)), partyName: 'ABC Constructions', amount: 2000, type: 'in', description: 'Partial payment for INV-003' },
];
export const salesReturns: SalesReturn[] = [
    { id: '1', returnNumber: 'SR-001', invoiceNumber: 'INV-001', customerId: '1', customerName: 'ABC Constructions', date: formatDate(subDays(baseDate, 1)), amount: 450, status: 'Refunded', items: [{ itemId: '1', quantity: 1, price: 450 }] },
];
export const purchaseReturns: PurchaseReturn[] = [
    { id: '1', returnNumber: 'PR-001', purchaseNumber: 'PUR-001', supplierId: '2', supplierName: 'Sree Ram Steels', date: formatDate(subDays(baseDate, 0)), amount: 650, status: 'Returned', items: [{ itemId: '2', quantity: 10, price: 65 }] },
];

export const lowStockItems = [];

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
