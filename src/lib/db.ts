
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

// Helper function to remove 'id' from sample data objects for auto-incrementing tables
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
    // Check if data already exists to prevent re-population
    const partyCount = await this.parties.count();
    if (partyCount > 0) {
      console.log("Database already populated.");
      return;
    }
    
    console.log("Populating database with sample data...");
    await this.transaction('rw', this.tables, async () => {
        // Use bulkAdd for tables with auto-incrementing keys, and ensure IDs are removed from sample data
        await this.items.bulkAdd(sampleItems.map(withoutId));
        await this.parties.bulkAdd(sampleParties.map(withoutId));
        await this.invoices.bulkAdd(sampleInvoices.map(withoutId));
        await this.purchases.bulkAdd(samplePurchases.map(withoutId));
        await this.expenses.bulkAdd(sampleExpenses.map(withoutId));
        await this.payments.bulkAdd(samplePayments.map(withoutId));
        await this.salesReturns.bulkAdd(sampleSalesReturns.map(withoutId));
        await this.purchaseReturns.bulkAdd(samplePurchaseReturns.map(withoutId));
    });
     console.log("Database populated.");
  }
}

export const db = new KanakDatabase();
