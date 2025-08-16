
export type Item = {
  id: string;
  name: string;
  price: number;
  unit: string;
  stock: number;
  category: string;
  lowStockAlert?: number;
  description?: string;
  sgst?: number;
  cgst?: number;
  igst?: number;
};

export type Party = {
  id: string;
  name: string;
  type: 'customer' | 'supplier';
  balance: number;
  phone: string;
  email: string;
  address?: string;
};

export type InvoiceItem = {
  itemId: string;
  quantity: number;
  price: number;
  discount?: number;
  sgst?: number;
  cgst?: number;
  igst?: number;
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Unpaid' | 'Partial';
  items: InvoiceItem[];
  description?: string;
  amountPaid?: number;
};

export type SalesReturn = {
  id: string;
  returnNumber: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  amount: number;
  status: 'Refunded' | 'Pending';
  items: InvoiceItem[];
  description?: string;
};

export type PurchaseItem = {
  itemId: string;
  quantity: number;
  price: number;
  sgst?: number;
  cgst?: number;
  igst?: number;
};

export type Purchase = {
  id: string;
  purchaseNumber: string;
  supplierName: string;
  date: string;
  amount: number;
  status: 'Paid' | 'Unpaid' | 'Partial';
  items: PurchaseItem[];
  description?: string;
};

export type PurchaseReturn = {
  id: string;
  returnNumber: string;
  purchaseNumber: string;
  supplierId: string;
  supplierName: string;
  date: string;
  amount: number;
  status: 'Returned' | 'Pending';
  items: PurchaseItem[];
  description?: string;
};

export type Expense = {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
};

export type Payment = {
  id: string;
  date: string;
  partyName: string;
  amount: number;
  type: 'in' | 'out';
  description?: string;
};

export type Notification = {
  id: string;
  message: string;
  read: boolean;
  date: Date;
};

export type ActivityLog = {
    id: string;
    date: string;
    user: string;
    action: string;
    details: string;
};

export type SummaryData = {
  invoices: Invoice[];
  purchases: Purchase[];
  expenses: Expense[];
  parties: Party[];
  expenseCategories: string[];
  salesReturns: SalesReturn[];
  purchaseReturns: PurchaseReturn[];
  payments: Payment[];
};
