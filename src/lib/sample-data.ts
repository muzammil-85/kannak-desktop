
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

export const invoices: Invoice[] = [
    {
        id: 'inv-1',
        invoiceNumber: 'INV-001',
        customerId: '1',
        customerName: 'ABC Constructions',
        date: '25/07/2024',
        amount: 5500,
        status: 'Paid',
        amountPaid: 5500,
        items: [
            { itemId: '1', quantity: 10, price: 450 },
            { itemId: '5', quantity: 2, price: 500 }
        ],
        description: 'Cement and valves for site A.'
    },
    {
        id: 'inv-2',
        invoiceNumber: 'INV-002',
        customerId: '3',
        customerName: 'Prestige Plumbing',
        date: '28/07/2024',
        amount: 10000,
        status: 'Partial',
        amountPaid: 5000,
        items: [
            { itemId: '4', quantity: 40, price: 250 }
        ],
        description: '4-inch PVC pipes.'
    },
     {
        id: 'inv-3',
        invoiceNumber: 'INV-003',
        customerId: '1',
        customerName: 'ABC Constructions',
        date: '29/07/2024',
        amount: 2000,
        status: 'Unpaid',
        amountPaid: 0,
        items: [
            { itemId: '3', quantity: 1, price: 2000 }
        ],
        description: 'River sand for foundation work.'
    }
];
export const purchases: Purchase[] = [
    {
        id: 'pur-1',
        purchaseNumber: 'PUR-001',
        supplierName: 'Sree Ram Steels',
        date: '22/07/2024',
        amount: 65000,
        status: 'Paid',
        items: [
            { itemId: '2', quantity: 1000, price: 65 }
        ],
        description: 'TMT Steel bars bulk order.'
    },
    {
        id: 'pur-2',
        purchaseNumber: 'PUR-002',
        supplierName: 'Global Paints Inc.',
        date: '26/07/2024',
        amount: 15000,
        status: 'Unpaid',
        items: [
            { itemId: '6', quantity: 10, price: 1500 }
        ],
        description: 'White emulsion paint.'
    }
];
export const expenses: Expense[] = [
    { id: 'exp-1', date: '28/07/2024', description: 'Diesel for generator', category: 'Fuel', amount: 1200 },
    { id: 'exp-2', date: '29/07/2024', description: 'Team Lunch', category: 'Food', amount: 850 },
    { id: 'exp-3', date: '30/07/2024', description: 'Office Stationery', category: 'Supplies', amount: 500 },
];
export const payments: Payment[] = [
    { id: 'pay-1', date: '25/07/2024', partyName: 'ABC Constructions', amount: 5500, type: 'in', description: 'Payment for INV-001' },
    { id: 'pay-2', date: '28/07/2024', partyName: 'Prestige Plumbing', amount: 5000, type: 'in', description: 'Partial payment for INV-002' },
    { id: 'pay-3', date: '22/07/2024', partyName: 'Sree Ram Steels', amount: 65000, type: 'out', description: 'Payment for PUR-001' },
    { id: 'pay-4', date: '30/07/2024', partyName: 'ABC Constructions', amount: 2000, type: 'in', description: 'Advance payment' },
];
export const salesReturns: SalesReturn[] = [
    {
        id: 'sr-1',
        returnNumber: 'SR-001',
        invoiceNumber: 'INV-001',
        customerId: '1',
        customerName: 'ABC Constructions',
        date: '26/07/2024',
        amount: 450,
        status: 'Refunded',
        items: [
            { itemId: '1', quantity: 1, price: 450 }
        ],
        description: 'One bag of cement returned.'
    }
];
export const purchaseReturns: PurchaseReturn[] = [
    {
        id: 'pr-1',
        returnNumber: 'PR-001',
        purchaseNumber: 'PUR-002',
        supplierId: '4',
        supplierName: 'Global Paints Inc.',
        date: '27/07/2024',
        amount: 1500,
        status: 'Returned',
        items: [
            { itemId: '6', quantity: 1, price: 1500 }
        ],
        description: 'Damaged paint can returned.'
    }
];
