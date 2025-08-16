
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


export const lowStockItems: Item[] = [];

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
