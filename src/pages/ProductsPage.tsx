import React, { useMemo, useState } from 'react';
import { Package, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusText } from '../components/ui/StatusText';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import type { Product, ProductType } from '../types';
import { getProductInventoryStats } from '../utils/analytics';
import { formatCurrency, formatNumber } from '../utils/format';

const EMPTY_FORM = {
  sku: '',
  name: '',
  type: 'product' as ProductType,
  category: 'Solar & Power',
  description: '',
  unitPrice: '',
  costPrice: '',
  stock: '10',
  reorderLevel: '5',
  unit: 'unit',
};

export function ProductsPage() {
  const { data, addProduct, updateProduct, restockProduct, deleteProduct } = useData();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'service'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const currency = data.settings.currency;
  const stats = useMemo(() => getProductInventoryStats(data.products), [data.products]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(data.products.map((p) => p.category))).sort()],
    [data.products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (stockFilter === 'low' && (p.type !== 'product' || p.stock > p.reorderLevel)) return false;
      if (stockFilter === 'service' && p.type !== 'service') return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [data.products, query, categoryFilter, stockFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      sku: p.sku,
      name: p.name,
      type: p.type,
      category: p.category,
      description: p.description,
      unitPrice: String(p.unitPrice),
      costPrice: String(p.costPrice),
      stock: String(p.stock),
      reorderLevel: String(p.reorderLevel),
      unit: p.unit,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(form.unitPrice);
    const cost = Number(form.costPrice || 0);
    const stock = Number(form.stock || 0);
    const reorder = Number(form.reorderLevel || 0);

    if (form.name.trim().length < 2) {
      setFormError('Item name is required.');
      return;
    }
    if (form.sku.trim().length < 2) {
      setFormError('SKU code is required.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError('Unit price must be greater than 0.');
      return;
    }
    if (!Number.isFinite(cost) || cost < 0) {
      setFormError('Cost price cannot be negative.');
      return;
    }
    if (form.type === 'product' && (!Number.isFinite(stock) || stock < 0)) {
      setFormError('Stock quantity must be 0 or greater.');
      return;
    }

    setFormError('');
    const payload = {
      sku: form.sku.trim().toUpperCase(),
      name: form.name.trim(),
      type: form.type,
      category: form.category.trim() || 'General',
      description: form.description.trim(),
      unitPrice: price,
      costPrice: cost,
      stock: form.type === 'service' ? 0 : Math.floor(stock),
      reorderLevel: form.type === 'service' ? 0 : Math.max(0, Math.floor(reorder)),
      unit: form.unit.trim() || (form.type === 'service' ? 'job' : 'unit'),
    };

    if (editing) {
      updateProduct(editing.id, payload);
      toast(`Updated ${payload.name}`, 'success');
    } else {
      addProduct(payload);
      toast(`Added ${payload.name}`, 'success');
    }
    setFormOpen(false);
  };

  const getStockLabel = (p: Product) => {
    if (p.type === 'service') return { label: 'Service', variant: 'info' as const };
    if (p.stock === 0) return { label: 'Out of Stock', variant: 'danger' as const };
    if (p.stock <= p.reorderLevel) return { label: 'Low Stock', variant: 'warning' as const };
    return { label: 'In Stock', variant: 'positive' as const };
  };

  return (
    <div>
      <PageHeader
        title="Products & inventory"
        description="Manage physical stock levels, reorder thresholds, pricing, and billable services."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Item
          </button>
        }
      />

      {/* Inventory Valuation Strip */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Retail inventory value
          </p>
          <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(stats.retailValue, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {formatNumber(stats.totalUnits)} units across {stats.physicalCount} SKUs
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Cost basis</p>
          <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(stats.costValue, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Potential margin: {formatCurrency(stats.potentialMargin, currency, { compact: true })}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Low / out of stock</p>
          <p
            className={`mt-1.5 font-mono text-xl font-semibold tabular-nums ${
              stats.lowStockCount + stats.outOfStockCount > 0
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {stats.lowStockCount + stats.outOfStockCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.outOfStockCount} out of stock · {stats.lowStockCount} low
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Billable services</p>
          <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {stats.serviceCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            No stock deduction on checkout
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, SKU, or category..."
            aria-label="Search inventory"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-sky-500 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All categories' : cat}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
            {[
              { key: 'all', label: 'All' },
              { key: 'low', label: 'Low Stock' },
              { key: 'service', label: 'Services' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStockFilter(tab.key as 'all' | 'low' | 'service')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  stockFilter === tab.key
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No items found"
          description="Try clearing your filters or add a new product or service to your catalog."
          actionLabel="Add Item"
          onAction={openCreate}
        />
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Item &amp; SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Unit price</th>
                  <th className="px-4 py-3 text-right">Cost</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((p) => {
                  const status = getStockLabel(p);
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-slate-900 dark:text-white">{p.name}</p>
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {p.sku}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {p.category}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        {formatCurrency(p.unitPrice, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatCurrency(p.costPrice, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {p.type === 'service' ? '—' : `${p.stock} ${p.unit}`}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusText label={status.label} variant={status.variant} />
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {p.type === 'product' && (
                            <button
                              type="button"
                              onClick={() => {
                                restockProduct(p.id, 10);
                                toast(`Restocked +10 ${p.name}`, 'success');
                              }}
                              className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40"
                            >
                              +10
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            aria-label={`Edit ${p.name}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(p)}
                            aria-label={`Delete ${p.name}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit catalog item' : 'Add product or service'}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-1">
            {(['product', 'service'] as ProductType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm({ ...form, type: t })}
                className={`rounded-md px-4 py-1.5 text-xs font-medium capitalize transition-colors ${
                  form.type === t
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t === 'product' ? 'Physical Product' : 'Service'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Item name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                SKU *
              </label>
              <input
                type="text"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="e.g. POS-TERM3"
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Unit label
              </label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="unit, box, job"
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Selling price ({currency}) *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Cost price ({currency})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={form.costPrice}
                onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            {form.type === 'product' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Current stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Reorder warning level
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.reorderLevel}
                    onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
            >
              {editing ? 'Save item' : 'Add to catalog'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteProduct(pendingDelete.id);
            toast(`Removed ${pendingDelete.name}`, 'info');
          }
        }}
        title="Delete catalog item?"
        message={`Remove ${pendingDelete?.name || 'this item'} from your catalog? Historical sales referencing this item will remain intact.`}
        confirmLabel="Delete item"
      />
    </div>
  );
}
