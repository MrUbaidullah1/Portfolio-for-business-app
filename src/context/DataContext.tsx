import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loadDataset, resetDataset, saveDataset } from '../services/storage';
import type {
  ActivityEntry,
  BusinessDataset,
  BusinessSettings,
  Customer,
  Expense,
  Invoice,
  InvoiceStatus,
  Product,
  Sale,
  SaleStatus,
} from '../types';
import { generateId } from '../utils/format';

interface DataContextValue {
  data: BusinessDataset;
  addCustomer: (input: Omit<Customer, 'id' | 'createdAt'>) => Customer;
  updateCustomer: (id: string, patch: Partial<Omit<Customer, 'id'>>) => void;
  deleteCustomer: (id: string) => void;
  addProduct: (input: Omit<Product, 'id' | 'updatedAt'>) => Product;
  updateProduct: (id: string, patch: Partial<Omit<Product, 'id'>>) => void;
  restockProduct: (id: string, delta: number) => void;
  deleteProduct: (id: string) => void;
  addSale: (input: Omit<Sale, 'id' | 'reference'>) => Sale;
  updateSaleStatus: (id: string, status: SaleStatus) => void;
  deleteSale: (id: string) => void;
  addExpense: (input: Omit<Expense, 'id'>) => Expense;
  updateExpense: (id: string, patch: Partial<Omit<Expense, 'id'>>) => void;
  deleteExpense: (id: string) => void;
  addInvoice: (input: Omit<Invoice, 'id' | 'invoiceNumber'>) => Invoice;
  updateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  deleteInvoice: (id: string) => void;
  updateSettings: (patch: Partial<BusinessSettings>) => void;
  resetAllDemoData: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

function prependActivity(
  list: ActivityEntry[],
  type: ActivityEntry['type'],
  title: string,
  detail: string
): ActivityEntry[] {
  const entry: ActivityEntry = {
    id: generateId('act'),
    type,
    title,
    detail,
    timestamp: new Date().toISOString(),
  };
  return [entry, ...list].slice(0, 25);
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<BusinessDataset>(() => loadDataset());

  useEffect(() => {
    saveDataset(data);
  }, [data]);

  const addCustomer = useCallback((input: Omit<Customer, 'id' | 'createdAt'>): Customer => {
    const customer: Customer = {
      ...input,
      id: generateId('cust'),
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      customers: [customer, ...prev.customers],
      activity: prependActivity(
        prev.activity,
        'customer',
        'Customer added',
        `${customer.name}${customer.company ? ` (${customer.company})` : ''} added to directory.`
      ),
    }));
    return customer;
  }, []);

  const updateCustomer = useCallback((id: string, patch: Partial<Omit<Customer, 'id'>>) => {
    setData((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteCustomer = useCallback((id: string) => {
    setData((prev) => {
      const target = prev.customers.find((c) => c.id === id);
      return {
        ...prev,
        customers: prev.customers.filter((c) => c.id !== id),
        activity: target
          ? prependActivity(prev.activity, 'customer', 'Customer removed', `${target.name} was deleted from directory.`)
          : prev.activity,
      };
    });
  }, []);

  const addProduct = useCallback((input: Omit<Product, 'id' | 'updatedAt'>): Product => {
    const product: Product = {
      ...input,
      id: generateId('prod'),
      updatedAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      products: [product, ...prev.products],
      activity: prependActivity(
        prev.activity,
        'inventory',
        product.type === 'service' ? 'Service added' : 'Product added',
        `${product.name} (${product.sku}) added to catalog.`
      ),
    }));
    return product;
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Omit<Product, 'id'>>) => {
    setData((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    }));
  }, []);

  const restockProduct = useCallback((id: string, delta: number) => {
    setData((prev) => {
      const target = prev.products.find((p) => p.id === id);
      if (!target || target.type === 'service') return prev;
      const nextStock = Math.max(0, target.stock + delta);
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === id ? { ...p, stock: nextStock, updatedAt: new Date().toISOString() } : p
        ),
        activity: prependActivity(
          prev.activity,
          'inventory',
          'Stock updated',
          `${target.name} adjusted by ${delta >= 0 ? `+${delta}` : delta} (now ${nextStock} ${target.unit}).`
        ),
      };
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setData((prev) => {
      const target = prev.products.find((p) => p.id === id);
      return {
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        activity: target
          ? prependActivity(prev.activity, 'inventory', 'Catalog item removed', `${target.name} removed.`)
          : prev.activity,
      };
    });
  }, []);

  const addSale = useCallback(
    (input: Omit<Sale, 'id' | 'reference'>): Sale => {
      const nextSeq = 1007 + data.sales.length + 1;
      const year = new Date().getFullYear();
      const sale: Sale = {
        ...input,
        id: generateId('sale'),
        reference: `TXN-${year}-${nextSeq}`,
      };
      setData((prev) => {
        // Deduct physical inventory automatically when completing a sale
        const qtyByProduct = new Map<string, number>();
        for (const item of sale.items) {
          if (item.productId) {
            qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + item.quantity);
          }
        }
        const updatedProducts = prev.products.map((p) => {
          const deduct = qtyByProduct.get(p.id);
          if (!deduct || p.type === 'service') return p;
          return { ...p, stock: Math.max(0, p.stock - deduct), updatedAt: new Date().toISOString() };
        });

        const uniqueRef = `TXN-${year}-${1007 + prev.sales.length + 1}`;
        const savedSale = { ...sale, reference: uniqueRef };

        return {
          ...prev,
          products: updatedProducts,
          sales: [savedSale, ...prev.sales],
          activity: prependActivity(
            prev.activity,
            'sale',
            `Sale recorded · ${uniqueRef}`,
            `${savedSale.customerName} (${savedSale.items.length} item${savedSale.items.length === 1 ? '' : 's'}) · ${savedSale.status}.`
          ),
        };
      });
      return sale;
    },
    [data.sales.length]
  );

  const updateSaleStatus = useCallback((id: string, status: SaleStatus) => {
    setData((prev) => ({
      ...prev,
      sales: prev.sales.map((s) =>
        s.id === id
          ? {
              ...s,
              status,
              amountPaid: status === 'Paid' ? s.total : status === 'Refunded' ? 0 : s.amountPaid,
            }
          : s
      ),
    }));
  }, []);

  const deleteSale = useCallback((id: string) => {
    setData((prev) => {
      const target = prev.sales.find((s) => s.id === id);
      return {
        ...prev,
        sales: prev.sales.filter((s) => s.id !== id),
        activity: target
          ? prependActivity(prev.activity, 'sale', 'Transaction deleted', `${target.reference} removed from ledger.`)
          : prev.activity,
      };
    });
  }, []);

  const addExpense = useCallback((input: Omit<Expense, 'id'>): Expense => {
    const expense: Expense = {
      ...input,
      id: generateId('exp'),
    };
    setData((prev) => ({
      ...prev,
      expenses: [expense, ...prev.expenses],
      activity: prependActivity(
        prev.activity,
        'expense',
        'Expense recorded',
        `${expense.title} (${expense.category}).`
      ),
    }));
    return expense;
  }, []);

  const updateExpense = useCallback((id: string, patch: Partial<Omit<Expense, 'id'>>) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  }, []);

  const addInvoice = useCallback(
    (input: Omit<Invoice, 'id' | 'invoiceNumber'>): Invoice => {
      const year = new Date().getFullYear();
      const highest = data.invoices.reduce((max, inv) => {
        const match = inv.invoiceNumber.match(/(\d+)$/);
        const num = match ? Number(match[1]) : 0;
        return Math.max(max, num);
      }, 42);
      const invNum = `INV-${year}-${String(highest + 1).padStart(4, '0')}`;
      const invoice: Invoice = {
        ...input,
        id: generateId('inv'),
        invoiceNumber: invNum,
      };
      setData((prev) => {
        const prevMax = prev.invoices.reduce((max, inv) => {
          const m = inv.invoiceNumber.match(/(\d+)$/);
          return Math.max(max, m ? Number(m[1]) : 0);
        }, 42);
        const safeNum = `INV-${year}-${String(prevMax + 1).padStart(4, '0')}`;
        const saved = { ...invoice, invoiceNumber: safeNum };
        return {
          ...prev,
          invoices: [saved, ...prev.invoices],
          activity: prependActivity(
            prev.activity,
            'invoice',
            `Invoice created · ${safeNum}`,
            `Issued to ${saved.customerName} (${saved.status}).`
          ),
        };
      });
      return invoice;
    },
    [data.invoices]
  );

  const updateInvoiceStatus = useCallback((id: string, status: InvoiceStatus) => {
    setData((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => (inv.id === id ? { ...inv, status } : inv)),
    }));
  }, []);

  const deleteInvoice = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      invoices: prev.invoices.filter((inv) => inv.id !== id),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<BusinessSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      activity: prependActivity(prev.activity, 'system', 'Settings updated', 'Business profile and preferences saved.'),
    }));
  }, []);

  const resetAllDemoData = useCallback(() => {
    const fresh = resetDataset();
    setData(fresh);
  }, []);

  return (
    <DataContext.Provider
      value={{
        data,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addProduct,
        updateProduct,
        restockProduct,
        deleteProduct,
        addSale,
        updateSaleStatus,
        deleteSale,
        addExpense,
        updateExpense,
        deleteExpense,
        addInvoice,
        updateInvoiceStatus,
        deleteInvoice,
        updateSettings,
        resetAllDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
