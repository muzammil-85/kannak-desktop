
import Database from 'better-sqlite3';
import path from 'path';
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

const dbPath = process.env.NODE_ENV === 'development' 
  ? path.join(process.cwd(), 'kanak.db') 
  : '/tmp/kanak.db'; // Use a writable directory in production environments

export const db = new Database(dbPath, { verbose: console.log });

function initializeDb() {
    console.log("Dropping all tables to re-initialize database...");
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';").all();
    tables.forEach(table => {
        db.exec(`DROP TABLE IF EXISTS ${table.name}`);
    });
    console.log("All tables dropped.");

    console.log("Initializing database...");

    db.exec(`
        CREATE TABLE items (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            unit TEXT NOT NULL,
            stock INTEGER NOT NULL,
            category TEXT NOT NULL,
            lowStockAlert INTEGER,
            description TEXT,
            sgst REAL,
            cgst REAL,
            igst REAL
        );
        CREATE TABLE parties (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            balance REAL NOT NULL,
            phone TEXT NOT NULL,
            email TEXT,
            address TEXT
        );
        CREATE TABLE invoices (
            id TEXT PRIMARY KEY,
            invoiceNumber TEXT NOT NULL UNIQUE,
            customerId TEXT NOT NULL,
            customerName TEXT NOT NULL,
            date TEXT NOT NULL,
            amount REAL NOT NULL,
            amountPaid REAL,
            status TEXT NOT NULL,
            description TEXT,
            items TEXT NOT NULL -- Store as JSON
        );
        CREATE TABLE sales_returns (
            id TEXT PRIMARY KEY,
            returnNumber TEXT NOT NULL UNIQUE,
            invoiceNumber TEXT NOT NULL,
            customerId TEXT NOT NULL,
            customerName TEXT NOT NULL,
            date TEXT NOT NULL,
            amount REAL NOT NULL,
            status TEXT NOT NULL,
            description TEXT,
            items TEXT NOT NULL -- Store as JSON
        );
        CREATE TABLE purchases (
            id TEXT PRIMARY KEY,
            purchaseNumber TEXT NOT NULL UNIQUE,
            supplierName TEXT NOT NULL,
            date TEXT NOT NULL,
            amount REAL NOT NULL,
            status TEXT NOT NULL,
            description TEXT,
            items TEXT NOT NULL -- Store as JSON
        );
        CREATE TABLE purchase_returns (
            id TEXT PRIMARY KEY,
            returnNumber TEXT NOT NULL UNIQUE,
            purchaseNumber TEXT NOT NULL,
            supplierId TEXT NOT NULL,
            supplierName TEXT NOT NULL,
            date TEXT NOT NULL,
            amount REAL NOT NULL,
            status TEXT NOT NULL,
            description TEXT,
            items TEXT NOT NULL -- Store as JSON
        );
        CREATE TABLE expenses (
            id TEXT PRIMARY KEY,
            date TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            amount REAL NOT NULL
        );
        CREATE TABLE payments (
            id TEXT PRIMARY KEY,
            date TEXT NOT NULL,
            partyName TEXT NOT NULL,
            amount REAL NOT NULL,
            type TEXT NOT NULL,
            description TEXT
        );
        CREATE TABLE activity_logs (
            id TEXT PRIMARY KEY,
            date TEXT NOT NULL,
            user TEXT NOT NULL,
            action TEXT NOT NULL,
            details TEXT NOT NULL
        );
    `);
    
    // Populate with sample data
    const insertItem = db.prepare('INSERT OR REPLACE INTO items (id, name, price, unit, stock, category, lowStockAlert, description, sgst, cgst, igst) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    const insertParty = db.prepare('INSERT OR REPLACE INTO parties (id, name, type, balance, phone, email, address) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const insertInvoice = db.prepare('INSERT OR REPLACE INTO invoices (id, invoiceNumber, customerId, customerName, date, amount, amountPaid, status, description, items) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    const insertSalesReturn = db.prepare('INSERT OR REPLACE INTO sales_returns (id, returnNumber, invoiceNumber, customerId, customerName, date, amount, status, description, items) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    const insertPurchase = db.prepare('INSERT OR REPLACE INTO purchases (id, purchaseNumber, supplierName, date, amount, status, description, items) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    const insertPurchaseReturn = db.prepare('INSERT OR REPLACE INTO purchase_returns (id, returnNumber, purchaseNumber, supplierId, supplierName, date, amount, status, description, items) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    const insertExpense = db.prepare('INSERT OR REPLACE INTO expenses (id, date, description, category, amount) VALUES (?, ?, ?, ?, ?)');
    const insertPayment = db.prepare('INSERT OR REPLACE INTO payments (id, date, partyName, amount, type, description) VALUES (?, ?, ?, ?, ?, ?)');

    db.transaction(() => {
        sampleItems.forEach(item => insertItem.run(item.id, item.name, item.price, item.unit, item.stock, item.category, item.lowStockAlert, item.description, item.sgst, item.cgst, item.igst));
        sampleParties.forEach(party => insertParty.run(party.id, party.name, party.type, party.balance, party.phone, party.email, party.address));
        sampleInvoices.forEach(inv => insertInvoice.run(inv.id, inv.invoiceNumber, inv.customerId, inv.customerName, inv.date, inv.amount, inv.amountPaid, inv.status, inv.description, JSON.stringify(inv.items)));
        sampleSalesReturns.forEach(sr => insertSalesReturn.run(sr.id, sr.returnNumber, sr.invoiceNumber, sr.customerId, sr.customerName, sr.date, sr.amount, sr.status, sr.description, JSON.stringify(sr.items)));
        samplePurchases.forEach(pur => insertPurchase.run(pur.id, pur.purchaseNumber, pur.supplierName, pur.date, pur.amount, pur.status, pur.description, JSON.stringify(pur.items)));
        samplePurchaseReturns.forEach(pr => insertPurchaseReturn.run(pr.id, pr.returnNumber, pr.purchaseNumber, pr.supplierId, pr.supplierName, pr.date, pr.amount, pr.status, pr.description, JSON.stringify(pr.items)));
        sampleExpenses.forEach(exp => insertExpense.run(exp.id, exp.date, exp.description, exp.category, exp.amount));
        samplePayments.forEach(pay => insertPayment.run(pay.id, pay.date, pay.partyName, pay.amount, pay.type, pay.description));
    })();

    console.log("Database initialized and populated.");
}

initializeDb();
