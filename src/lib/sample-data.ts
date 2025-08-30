
import type { Item, Party, Invoice, Purchase, Expense, Payment, SalesReturn, PurchaseReturn } from '@/types';

export const items: Item[] = [
  { id: '1', name: 'Premium Grade Cement', price: 450, unit: 'bag', stock: 150, category: 'Building Materials', lowStockAlert: 20, sgst: 9, cgst: 9 },
  { id: '2', name: 'TMT Steel Bars (12mm)', price: 65, unit: 'kg', stock: 5000, category: 'Building Materials', lowStockAlert: 1000, sgst: 9, cgst: 9 },
  { id: '3', name: 'River Sand', price: 2000, unit: 'tonne', stock: 50, category: 'Building Materials', lowStockAlert: 10, sgst: 9, cgst: 9 },
  { id: '4', name: 'PVC Pipes (4 inch)', price: 250, unit: 'length', stock: 300, category: 'Plumbing', lowStockAlert: 50, sgst: 9, cgst: 9 },
  { id: '5', name: 'Gate Valve (1/2 inch)', price: 500, unit: 'pcs', stock: 100, category: 'Plumbing', lowStockAlert: 15, sgst: 9, cgst: 9 },
  { id: '6', name: 'Emulsion Paint (White)', price: 1500, unit: 'litre', stock: 80, category: 'Paints', lowStockAlert: 10, sgst: 9, cgst: 9 },
  { id: '7', name: 'Safety Helmet', price: 350, unit: 'pcs', stock: 50, category: 'Safety Gear', lowStockAlert: 5, sgst: 9, cgst: 9 },
];

export const parties: Party[] = [
  { id: '1', name: 'ABC Constructions', type: 'customer', balance: 15000, phone: '9876543210', email: 'contact@abc.com', address: '123 Construction Plaza, Calicut' },
  { id: '2', name: 'Sree Ram Steels', type: 'supplier', balance: -25000, phone: '9876543211', email: 'sales@sreeramsteels.com', address: '45 Steel Yard, Malappuram' },
  { id: '3', name: 'Prestige Plumbing', type: 'customer', balance: 7500, phone: '9876543212', email: 'info@prestigeplumbing.in', address: '789 Pipe Road, Kochi' },
  { id: '4', name: 'Global Paints Inc.', type: 'supplier', balance: -12000, phone: '9876543213', email: 'contact@globalpaints.com', address: 'Paint Tower, Bangalore' },
];

export const invoices: Invoice[] = [];
export const purchases: Purchase[] = [];
export const expenses: Expense[] = [];
export const payments: Payment[] = [];
export const salesReturns: SalesReturn[] = [];
export const purchaseReturns: PurchaseReturn[] = [];
