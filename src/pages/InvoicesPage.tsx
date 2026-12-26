import React, { useMemo, useState } from 'react';
import { Eye, FileText, Plus, Printer, Search, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusText } from '../components/ui/StatusText';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import type { Invoice, InvoiceStatus, LineItem } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

export function InvoicesPage() {
  const { data, addInvoice, updateInvoiceStatus, deleteInvoice } = useData();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [preview, setPreview] = useState<Invoice | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Invoice | null>(null);

  // Form state
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [items, setItems] = useState<LineItem[]>([
    { name: '', quantity: 1, unitPrice: 0 },
  ]);
  const [discountAmount, setDiscountAmount] = useState('0');
  const [applyVat, setApplyVat] = useState(true);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });
  const [paymentTerms, setPaymentTerms] = useState('Net 14 Days');
  const [status, setStatus] = useState<InvoiceStatus>('Sent');
  const [notes, setNotes] = useState(
    'Thank you for your business. Kindly quote the invoice number on your transfer narration.'
  );
  const [formError, setFormError] = useState('');

  const currency = data.settings.currency;
  const vatRate = applyVat ? data.settings.defaultVatRate : 0;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...data.invoices]
      .filter((inv) => {
        if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
        if (!q) return true;
        return (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.customerName.toLowerCase().includes(q) ||
          inv.customerEmail.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
  }, [data.invoices, query, statusFilter]);

  const subtotal = items.reduce((acc, it) => acc + it.quantity * it.unitPrice, 0);
  const discountNum = Math.min(subtotal, Math.max(0, Number(discountAmount) || 0));
  const vatAmount = Math.round(((subtotal - discountNum) * vatRate) / 100);
  const total = subtotal - discountNum + vatAmount;

  const handlePickCustomer = (id: string) => {
    setCustomerId(id);
    const c = data.customers.find((x) => x.id === id);
    if (c) {
      setCustomerName(c.name);
      setCustomerEmail(c.email);
      setCustomerPhone(c.phone);
      setCustomerAddress(`${c.address ? `${c.address}, ` : ''}${c.city}`);
    }
  };

  const handleAddCatalogItem = (productId: string) => {
    const p = data.products.find((x) => x.id === productId);
    if (!p) return;
    setItems((prev) => {
      const cleaned = prev.filter((it) => it.name.trim() !== '' || it.unitPrice > 0);
      return [...cleaned, { productId: p.id, name: p.name, quantity: 1, unitPrice: p.unitPrice }];
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((it) => it.name.trim() && it.quantity > 0 && it.unitPrice > 0);
    if (customerName.trim().length < 2) {
      setFormError('Select or enter a customer name.');
      return;
    }
    if (validItems.length === 0) {
      setFormError('Add at least one line item with a name, quantity, and unit price.');
      return;
    }
    setFormError('');
    const created = addInvoice({
      customerId: customerId || null,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      items: validItems,
      subtotal,
      discountAmount: discountNum,
      vatRate,
      vatAmount,
      total,
      status,
      issueDate: new Date().toISOString(),
      dueDate: new Date(`${dueDate}T12:00:00`).toISOString(),
      notes: notes.trim(),
      paymentTerms,
    });
    toast(`Created invoice ${created.invoiceNumber}`, 'success');
    setCreateOpen(false);
    setCustomerId('');
    setCustomerName('');
    setCustomerEmail('');
    setCustomerPhone('');
    setCustomerAddress('');
    setItems([{ name: '', quantity: 1, unitPrice: 0 }]);
    setDiscountAmount('0');
    setPreview(created);
  };

  return (
    <div>
      <PageHeader
        title="Invoices"
        description="Generate sequential invoices with automatic VAT, discounts, and printable A4 PDF layouts."
        actions={
          <button
            type="button"
            onClick={() => {
              setFormError('');
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            New Invoice
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search invoice number or customer..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="inline-flex flex-wrap rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
          {(['All', 'Paid', 'Sent', 'Overdue', 'Draft'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === s
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No invoices found"
          description="Create your first invoice to bill a client and export a print-ready PDF."
          actionLabel="New Invoice"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Invoice #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Issue / Due</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-medium text-slate-900 dark:text-white">
                        {inv.customerName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {inv.customerEmail || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                      <p>{formatDate(inv.issueDate)}</p>
                      <p>Due {formatDate(inv.dueDate)}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <StatusText label={inv.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {formatCurrency(inv.total, currency)}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {inv.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => {
                              updateInvoiceStatus(inv.id, 'Paid');
                              toast(`${inv.invoiceNumber} marked Paid`, 'success');
                            }}
                            className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setPreview(inv)}
                          aria-label={`Preview ${inv.invoiceNumber}`}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-600 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(inv)}
                          aria-label={`Delete ${inv.invoiceNumber}`}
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

      {/* Create Invoice Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create invoice"
        description="Invoice numbers are assigned sequentially and include your business bank details."
        maxWidth="2xl"
      >
        <form onSubmit={handleCreate} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Load existing customer
              </label>
              <select
                value={customerId}
                onChange={(e) => handlePickCustomer(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="">Custom customer...</option>
                {data.customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.company ? `(${c.company})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Billing name *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Customer email
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Customer phone
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Billing address
            </label>
            <input
              type="text"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          {/* Line items */}
          <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Line items
              </span>
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) handleAddCatalogItem(e.target.value);
                }}
                aria-label="Insert catalog item"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200"
              >
                <option value="">+ Add from catalog...</option>
                {data.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatCurrency(p.unitPrice, currency)})
                  </option>
                ))}
              </select>
            </div>

            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Item description"
                  value={it.name}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row))
                    )
                  }
                  className="col-span-6 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  min="1"
                  value={it.quantity}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, quantity: Math.max(1, Number(e.target.value) || 1) } : row
                      )
                    )
                  }
                  className="col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Price"
                  value={it.unitPrice}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, unitPrice: Math.max(0, Number(e.target.value) || 0) } : row
                      )
                    )
                  }
                  className="col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) =>
                      prev.length === 1 ? [{ name: '', quantity: 1, unitPrice: 0 }] : prev.filter((_, i) => i !== idx)
                    )
                  }
                  aria-label="Remove line item"
                  className="col-span-1 flex justify-center rounded-md p-1.5 text-slate-400 hover:text-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setItems((prev) => [...prev, { name: '', quantity: 1, unitPrice: 0 }])}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              + Add blank line
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Discount ({currency})
              </label>
              <input
                type="number"
                min="0"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Due date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Terms
              </label>
              <input
                type="text"
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Paid">Paid</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={applyVat}
              onChange={(e) => setApplyVat(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-sky-600"
            />
            Include {data.settings.defaultVatRate}% VAT
          </label>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Payment instructions or notes"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="font-mono text-sm tabular-nums text-slate-900 dark:text-white">
              Total: <span className="font-semibold">{formatCurrency(total, currency)}</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
              >
                Generate invoice
              </button>
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {formError}
            </p>
          )}
        </form>
      </Modal>

      {/* Printable A4 Invoice Preview Modal */}
      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview ? `Invoice Preview · ${preview.invoiceNumber}` : ''}
        maxWidth="3xl"
      >
        {preview && (
          <div className="print-surface space-y-6 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
              <div>
                <p className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {data.settings.businessName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {data.settings.tagline}
                </p>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                  {data.settings.address}, {data.settings.city}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {data.settings.email} · {data.settings.phone}
                </p>
                {data.settings.rcNumber && (
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {data.settings.rcNumber}
                  </p>
                )}
              </div>
              <div className="sm:text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  Invoice
                </p>
                <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                  {preview.invoiceNumber}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Issued: {formatDate(preview.issueDate)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Due: {formatDate(preview.dueDate)} · {preview.paymentTerms}
                </p>
                <div className="mt-2 flex sm:justify-end">
                  <StatusText label={preview.status} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Billed to</p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {preview.customerName}
                </p>
                {preview.customerAddress && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {preview.customerAddress}
                  </p>
                )}
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {[preview.customerEmail, preview.customerPhone].filter(Boolean).join(' · ')}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Payment details
                </p>
                <p className="mt-1 text-xs font-medium text-slate-900 dark:text-white">
                  {data.settings.bankName}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {data.settings.accountName}
                </p>
                <p className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-200">
                  Account: {data.settings.accountNumber}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-y border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 px-3 text-left">Description</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {preview.items.map((it, idx) => (
                    <tr key={`${it.name}-${idx}`}>
                      <td className="py-3 px-3 text-slate-900 dark:text-white">{it.name}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {it.quantity}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {formatCurrency(it.unitPrice, currency)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                        {formatCurrency(it.quantity * it.unitPrice, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between border-t border-slate-200 dark:border-slate-800 pt-5">
              <p className="max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {preview.notes}
              </p>
              <div className="w-full sm:w-64 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(preview.subtotal, currency)}
                  </span>
                </div>
                {preview.discountAmount > 0 && (
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">
                      -{formatCurrency(preview.discountAmount, currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>VAT ({preview.vatRate}%)</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(preview.vatAmount, currency)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-2 text-base font-bold text-slate-900 dark:text-white">
                  <span>Amount Due</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(preview.total, currency)}
                  </span>
                </div>
              </div>
            </div>

            <div className="no-print flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
              >
                <Printer className="h-4 w-4" />
                Print / Save as PDF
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
            deleteInvoice(pendingDelete.id);
            toast(`Deleted ${pendingDelete.invoiceNumber}`, 'info');
          }
        }}
        title="Delete invoice?"
        message={`Remove ${pendingDelete?.invoiceNumber || 'this invoice'} from history?`}
        confirmLabel="Delete invoice"
      />
    </div>
  );
}
