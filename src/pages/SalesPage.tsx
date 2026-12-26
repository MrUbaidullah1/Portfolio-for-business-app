import React, { useMemo, useState } from 'react';
import {
  Eye,
  Minus,
  Plus,
  Printer,
  Search,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusText } from '../components/ui/StatusText';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import type { DateRangeKey, LineItem, PaymentMethod, Sale, SaleStatus } from '../types';
import { isWithinRange } from '../utils/analytics';
import { formatCurrency, formatDate } from '../utils/format';

export function SalesPage() {
  const { data, addSale, updateSaleStatus, deleteSale } = useData();
  const { toast } = useToast();

  const [tab, setTab] = useState<'ledger' | 'pos'>('ledger');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | SaleStatus>('All');
  const [dateRange, setDateRange] = useState<DateRangeKey>('all');
  const [viewing, setViewing] = useState<Sale | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Sale | null>(null);

  // POS builder state
  const [customerId, setCustomerId] = useState<string>('');
  const [cart, setCart] = useState<LineItem[]>([]);
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState<string>('0');
  const [applyVat, setApplyVat] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transfer');
  const [paymentStatus, setPaymentStatus] = useState<SaleStatus>('Paid');
  const [notes, setNotes] = useState('');
  const [posSearch, setPosSearch] = useState('');

  const currency = data.settings.currency;
  const vatRate = applyVat ? data.settings.defaultVatRate : 0;

  const filteredSales = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...data.sales]
      .filter((s) => {
        if (!isWithinRange(s.date, dateRange)) return false;
        if (statusFilter !== 'All' && s.status !== statusFilter) return false;
        if (!q) return true;
        return (
          s.reference.toLowerCase().includes(q) ||
          s.customerName.toLowerCase().includes(q) ||
          s.paymentMethod.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [data.sales, query, statusFilter, dateRange]);

  const catalogMatches = useMemo(() => {
    const q = posSearch.trim().toLowerCase();
    return data.products.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [data.products, posSearch]);

  const subtotal = useMemo(
    () => cart.reduce((acc, it) => acc + it.quantity * it.unitPrice, 0),
    [cart]
  );
  const numericDiscount = Math.max(0, Number(discountValue) || 0);
  const discountAmount =
    discountType === 'percent'
      ? Math.min(subtotal, Math.round((subtotal * Math.min(100, numericDiscount)) / 100))
      : Math.min(subtotal, Math.round(numericDiscount));
  const taxable = Math.max(0, subtotal - discountAmount);
  const vatAmount = Math.round((taxable * vatRate) / 100);
  const total = taxable + vatAmount;

  const addToCart = (productId: string) => {
    const product = data.products.find((p) => p.id === productId);
    if (!product) return;
    if (product.type === 'product' && product.stock <= 0) {
      toast(`${product.name} is out of stock. Restock it first.`, 'error');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((it) => it.productId === product.id);
      if (existing) {
        if (product.type === 'product' && existing.quantity >= product.stock) {
          toast(`Only ${product.stock} ${product.unit}(s) available for ${product.name}`, 'error');
          return prev;
        }
        return prev.map((it) =>
          it.productId === product.id ? { ...it, quantity: it.quantity + 1 } : it
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          quantity: 1,
          unitPrice: product.unitPrice,
          costPrice: product.costPrice,
        },
      ];
    });
  };

  const updateCartQty = (productId: string | undefined, delta: number) => {
    setCart((prev) =>
      prev
        .map((it) => {
          if (it.productId !== productId) return it;
          const product = data.products.find((p) => p.id === productId);
          const next = it.quantity + delta;
          if (next <= 0) return null;
          if (product && product.type === 'product' && next > product.stock) {
            toast(`Maximum available stock is ${product.stock}`, 'error');
            return it;
          }
          return { ...it, quantity: next };
        })
        .filter((x): x is LineItem => x !== null)
    );
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast('Add at least one product or service to record a sale.', 'error');
      return;
    }
    const customer = data.customers.find((c) => c.id === customerId) || null;
    const created = addSale({
      customerId: customer?.id ?? null,
      customerName: customer?.name ?? 'Walk-in Customer',
      items: cart,
      subtotal,
      discountType,
      discountValue: numericDiscount,
      discountAmount,
      vatRate,
      vatAmount,
      total,
      amountPaid:
        paymentStatus === 'Paid'
          ? total
          : paymentStatus === 'Partial'
            ? Math.round(total * 0.5)
            : 0,
      paymentMethod,
      status: paymentStatus,
      notes: notes.trim(),
      date: new Date().toISOString(),
    });
    toast(`Sale recorded and stock updated (${formatCurrency(created.total, currency)})`, 'success');
    setCart([]);
    setCustomerId('');
    setDiscountValue('0');
    setNotes('');
    setTab('ledger');
  };

  return (
    <div>
      <PageHeader
        title="Sales & POS"
        description="Process multi-item sales with automatic stock deduction, discounts, and VAT."
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setTab('ledger')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'ledger'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Transaction history
            </button>
            <button
              type="button"
              onClick={() => setTab('pos')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === 'pos'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              New POS Sale
            </button>
          </div>
        }
      />

      {tab === 'pos' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Catalog Picker */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={posSearch}
                onChange={(e) => setPosSearch(e.target.value)}
                placeholder="Search products or services to add..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {catalogMatches.map((p) => {
                const outOfStock = p.type === 'product' && p.stock <= 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={outOfStock}
                    onClick={() => addToCart(p.id)}
                    className={`flex flex-col items-start rounded-lg border p-4 text-left transition-colors ${
                      outOfStock
                        ? 'cursor-not-allowed border-slate-200 dark:border-slate-800 opacity-50'
                        : 'border-slate-200 dark:border-slate-800 hover:border-sky-500 hover:bg-sky-50/40 dark:hover:bg-sky-950/20'
                    }`}
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {p.name}
                      </span>
                      <Plus className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {p.sku} ·{' '}
                      {p.type === 'service' ? 'Service' : `${p.stock} ${p.unit}(s) left`}
                    </p>
                    <p className="mt-3 font-mono text-sm font-semibold tabular-nums text-sky-700 dark:text-sky-400">
                      {formatCurrency(p.unitPrice, currency)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Checkout Panel */}
          <form
            onSubmit={handleCheckout}
            className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Order summary
              </h2>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Customer
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
                >
                  <option value="">Walk-in Customer</option>
                  {data.customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.company ? `(${c.company})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {cart.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Select products or services from the catalog to build this order.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800 max-h-64 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.productId || item.name} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatCurrency(item.unitPrice, currency)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, -1)}
                          aria-label="Decrease quantity"
                          className="rounded border border-slate-200 dark:border-slate-700 p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, 1)}
                          aria-label="Increase quantity"
                          className="rounded border border-slate-200 dark:border-slate-700 p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Discount + Payment controls */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Discount
                  </label>
                  <div className="mt-1 flex">
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
                      aria-label="Discount type"
                      className="rounded-l-lg border border-r-0 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option value="percent">%</option>
                      <option value="fixed">{currency}</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      className="w-full rounded-r-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Payment method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
                  >
                    <option value="Transfer">Transfer</option>
                    <option value="POS Card">POS Card</option>
                    <option value="Cash">Cash</option>
                    <option value="USSD">USSD</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Payment status
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as SaleStatus)}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Partial">Partial (50%)</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 pb-2 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={applyVat}
                    onChange={(e) => setApplyVat(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-sky-600"
                  />
                  Apply {data.settings.defaultVatRate}% VAT
                </label>
              </div>

              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional receipt note..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatCurrency(subtotal, currency)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">
                    -{formatCurrency(discountAmount, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>VAT ({vatRate}%)</span>
                <span className="font-mono tabular-nums">{formatCurrency(vatAmount, currency)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2 text-base font-semibold text-slate-900 dark:text-white">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatCurrency(total, currency)}</span>
              </div>
              <button
                type="submit"
                disabled={cart.length === 0}
                className="mt-3 w-full rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50 transition-colors"
              >
                Complete sale
              </button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search reference, customer, or method..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
                aria-label="Filter transactions by date"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <option value="all">All dates</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | SaleStatus)}
                aria-label="Filter transactions by status"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <option value="All">All statuses</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>
          </div>

          {filteredSales.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="No transactions found"
              description="Try another filter or open the POS builder to record a new sale."
              actionLabel="New POS Sale"
              onAction={() => setTab('pos')}
            />
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-6 py-3">Reference</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredSales.map((s) => (
                      <tr
                        key={s.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-6 py-3.5 whitespace-nowrap">
                          <p className="font-mono text-xs font-medium text-slate-900 dark:text-white">
                            {s.reference}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatDate(s.date, { includeTime: true })}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {s.customerName}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {s.paymentMethod}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <StatusText label={s.status} />
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white whitespace-nowrap">
                          {formatCurrency(s.total, currency)}
                        </td>
                        <td className="px-6 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            {s.status !== 'Paid' && s.status !== 'Refunded' && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateSaleStatus(s.id, 'Paid');
                                  toast(`${s.reference} marked Paid`, 'success');
                                }}
                                className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                              >
                                Mark Paid
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setViewing(s)}
                              aria-label={`View receipt ${s.reference}`}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-600 dark:hover:bg-slate-800"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(s)}
                              aria-label={`Delete ${s.reference}`}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Receipt Preview Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Receipt · ${viewing.reference}` : ''}
        maxWidth="lg"
      >
        {viewing && (
          <div className="print-surface space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="text-base font-semibold text-slate-900 dark:text-white">
                  {data.settings.businessName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {data.settings.address}, {data.settings.city}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{data.settings.phone}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                  {viewing.reference}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatDate(viewing.date, { includeTime: true })}
                </p>
                <div className="mt-1 flex justify-end">
                  <StatusText label={viewing.status} />
                </div>
              </div>
            </div>

            <div className="text-sm">
              <p className="text-xs text-slate-500 dark:text-slate-400">Customer</p>
              <p className="font-medium text-slate-900 dark:text-white">{viewing.customerName}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Payment method: {viewing.paymentMethod}
              </p>
            </div>

            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2 text-left">Item</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {viewing.items.map((it, idx) => (
                  <tr key={`${it.name}-${idx}`}>
                    <td className="py-2 text-slate-900 dark:text-white">{it.name}</td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {it.quantity}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(it.quantity * it.unitPrice, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(viewing.subtotal, currency)}
                </span>
              </div>
              {viewing.discountAmount > 0 && (
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">
                    -{formatCurrency(viewing.discountAmount, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>VAT ({viewing.vatRate}%)</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(viewing.vatAmount, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800 font-semibold text-slate-900 dark:text-white">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(viewing.total, currency)}
                </span>
              </div>
            </div>

            <div className="no-print flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
              >
                <Printer className="h-4 w-4" />
                Print receipt
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteSale(pendingDelete.id);
            toast(`Deleted transaction ${pendingDelete.reference}`, 'info');
          }
        }}
        title="Delete transaction?"
        message={`Remove ${pendingDelete?.reference || 'this sale'} from the ledger? Dashboard revenue totals will recalculate immediately.`}
        confirmLabel="Delete transaction"
      />
    </div>
  );
}
