export type CurrencyCode = 'NGN' | 'USD' | 'GBP' | 'EUR' | 'GHS' | 'KES';

export type ThemeMode = 'light' | 'dark' | 'system';

export type CustomerSegment = 'VIP' | 'Regular' | 'Wholesale' | 'New';

export interface Customer {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  segment: CustomerSegment;
  notes: string;
  createdAt: string; // ISO date
}

export type ProductType = 'product' | 'service';

export interface Product {
  id: string;
  sku: string;
  name: string;
  type: ProductType;
  category: string;
  description: string;
  unitPrice: number;
  costPrice: number;
  stock: number; // Ignored for services
  reorderLevel: number;
  unit: string;
  updatedAt: string;
}

export type PaymentMethod = 'Transfer' | 'POS Card' | 'Cash' | 'USSD';

export type SaleStatus = 'Paid' | 'Pending' | 'Partial' | 'Refunded';

export interface LineItem {
  productId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  costPrice?: number;
}

export interface Sale {
  id: string;
  reference: string;
  customerId: string | null; // null = Walk-in customer
  customerName: string;
  items: LineItem[];
  subtotal: number;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  discountAmount: number;
  vatRate: number; // e.g., 7.5 or 0
  vatAmount: number;
  total: number;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  notes?: string;
  date: string; // ISO string
}

export type ExpenseCategory =
  | 'Supplies & Restock'
  | 'Rent & Utilities'
  | 'Power & Fuel'
  | 'Logistics & Delivery'
  | 'Staff & Payroll'
  | 'Marketing'
  | 'Software & Data'
  | 'Other';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  vendor: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  date: string; // ISO string
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: LineItem[];
  subtotal: number;
  discountAmount: number;
  vatRate: number;
  vatAmount: number;
  total: number;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  notes: string;
  paymentTerms: string;
}

export interface BusinessSettings {
  businessName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  rcNumber: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  logoDataUrl?: string;
  currency: CurrencyCode;
  defaultVatRate: number;
  lowStockAlerts: boolean;
  overdueInvoiceAlerts: boolean;
  dailySummaryDigest: boolean;
  ownerName: string;
  ownerRole: string;
  ownerEmail: string;
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  role: string;
  isDemo: boolean;
  signedInAt: string;
}

export interface ActivityEntry {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  type: 'sale' | 'customer' | 'inventory' | 'expense' | 'invoice' | 'system';
}

export interface BusinessDataset {
  customers: Customer[];
  products: Product[];
  sales: Sale[];
  expenses: Expense[];
  invoices: Invoice[];
  settings: BusinessSettings;
  activity: ActivityEntry[];
}

export type DateRangeKey = '7d' | '30d' | '90d' | '6m' | 'all';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  source?: 'gemini' | 'local-demo';
  timestamp: string;
}
