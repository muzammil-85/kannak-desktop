
import Dexie, { type EntityTable } from 'dexie';
import type { Invoice, Purchase, Expense, Payment, Item, Party, SalesReturn, PurchaseReturn, ActivityLog } from '@/types';
import { items as sampleItems, parties as sampleParties, invoices as sampleInvoices, purchases as samplePurchases, expenses as sampleExpenses, payments as samplePayments, salesReturns as sampleSalesReturns, purchaseReturns as samplePurchaseReturns } from './data';

class KanakDatabase extends Dexie {
  invoices!: EntityTable<Invoice, 'id'>;
  purchases!: EntityTable<Purchase, 'id'>;
  expenses!: EntityTable<Expense, 'id'>;
  payments!: EntityTable<Payment, 'id'>;
  items!: EntityTable<Item, 'id'>;
  parties!: EntityTable<Party, 'id'>;
  salesReturns!: EntityTable<SalesReturn, 'id'>;
  purchaseReturns!: EntityTable<PurchaseReturn, 'id'>;
  activityLogs!: EntityTable<ActivityLog, 'id'>;

  constructor() {
    super('kanakDB');
    this.version(1).stores({
      invoices: '++id, invoiceNumber, customerName, date, status',
      purchases: '++id, purchaseNumber, supplierName, date, status',
      expenses: '++id, date, category',
      payments: '++id, date, type, partyName',
      items: '++id, name, category',
      parties: '++id, name, type',
      salesReturns: '++id, returnNumber, date, status',
      purchaseReturns: '++id, returnNumber, date, status',
      activityLogs: '++id, date, user',
    });
  }
}

export const db = new KanakDatabase();

db.on('populate', async () => {
    await db.items.bulkAdd(sampleItems as Item[]);
    await db.parties.bulkAdd(sampleParties as Party[]);
    await db.invoices.bulkAdd(sampleInvoices as Invoice[]);
    await db.purchases.bulkAdd(samplePurchases as Purchase[]);
    await db.expenses.bulkAdd(sampleExpenses as Expense[]);
    await db.payments.bulkAdd(samplePayments as Payment[]);
    await db.salesReturns.bulkAdd(sampleSalesReturns as SalesReturn[]);
    await db.purchaseReturns.bulkAdd(samplePurchaseReturns as PurchaseReturn[]);
});
