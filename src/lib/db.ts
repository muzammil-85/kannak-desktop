
import Dexie, { type EntityTable } from 'dexie';
import type { Invoice, Purchase, Expense, Payment, Item, Party, SalesReturn, PurchaseReturn, ActivityLog } from '@/types';
import { 
    items as sampleItems, 
    parties as sampleParties, 
    invoices as sampleInvoices, 
    purchases as samplePurchases, 
    expenses as sampleExpenses, 
    payments as samplePayments, 
    salesReturns as sampleSalesReturns, 
    purchaseReturns as samplePurchaseReturns 
} from './sample-data';

// Helper function to remove 'id' from sample data objects
const withoutId = (item: any) => {
    const { id, ...rest } = item;
    return rest;
};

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
    this.version(4).stores({
      invoices: '++id, invoiceNumber, customerId, customerName, date, status',
      purchases: '++id, purchaseNumber, supplierName, date, status',
      expenses: '++id, date, category',
      payments: '++id, date, type, partyName',
      items: '++id, name, category',
      parties: '++id, name, type',
      salesReturns: '++id, returnNumber, customerId, date, status',
      purchaseReturns: '++id, returnNumber, supplierId, supplierName, date, status',
      activityLogs: '++id, date, user',
    });
  }

  async populate() {
    await this.transaction('rw', this.items, this.parties, this.invoices, this.purchases, this.expenses, this.payments, this.salesReturns, this.purchaseReturns, async () => {
        // Use map to remove the 'id' field before bulk-adding
        await this.items.bulkAdd(sampleItems.map(withoutId));
        await this.parties.bulkAdd(sampleParties.map(withoutId));
        await this.invoices.bulkAdd(sampleInvoices.map(withoutId));
        await this.purchases.bulkAdd(samplePurchases.map(withoutId));
        await this.expenses.bulkAdd(sampleExpenses.map(withoutId));
        await this.payments.bulkAdd(samplePayments.map(withoutId));
        await this.salesReturns.bulkAdd(sampleSalesReturns.map(withoutId));
        await this.purchaseReturns.bulkAdd(samplePurchaseReturns.map(withoutId));
    });
  }
}

export const db = new KanakDatabase();

db.on('ready', async () => {
  try {
    const itemCount = await db.items.count();
    if (itemCount === 0) {
      console.log("Database is empty, populating with sample data...");
      await db.populate();
    }
  } catch (error) {
    console.error("Failed to initialize and populate database:", error);
  }
});
