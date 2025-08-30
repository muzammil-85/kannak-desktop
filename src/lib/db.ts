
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
    this.version(2).stores({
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
        // Remove 'id' property from sample data to allow Dexie to auto-increment
        await this.items.bulkAdd(sampleItems.map(({id, ...rest}) => rest));
        await this.parties.bulkAdd(sampleParties.map(({id, ...rest}) => rest));
        
        // The following depend on the above, so they are not populated initially.
        // await this.invoices.bulkPut(sampleInvoices);
        // await this.purchases.bulkPut(samplePurchases);
        // await this.expenses.bulkPut(sampleExpenses);
        // await this.payments.bulkPut(samplePayments);
        // await this.salesReturns.bulkPut(sampleSalesReturns);
        // await this.purchaseReturns.bulkPut(samplePurchaseReturns);
    });
  }
}

export const db = new KanakDatabase();

db.on('ready', async () => {
  const itemCount = await db.items.count();
  if (itemCount === 0) {
    console.log("Database is empty, populating with sample data...");
    await db.populate();
  }
});
