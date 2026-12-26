import React, { useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusText } from '../components/ui/StatusText';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import type { Customer, CustomerSegment } from '../types';
import { getCustomerSpendMap } from '../utils/analytics';
import { formatCurrency, formatDate, isValidEmail, isValidPhone } from '../utils/format';

const SEGMENTS: Array<'All' | CustomerSegment> = ['All', 'VIP', 'Wholesale', 'Regular', 'New'];

const EMPTY_FORM = {
  name: '',
  company: '',
  email: '',
  phone: '',
  city: 'Lagos',
  address: '',
  segment: 'Regular' as CustomerSegment,
  notes: '',
};

export function CustomersPage() {
  const { data, addCustomer, updateCustomer, deleteCustomer } = useData();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<'All' | CustomerSegment>('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Customer | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const currency = data.settings.currency;
  const spendMap = useMemo(() => getCustomerSpendMap(data.sales), [data.sales]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.customers.filter((c) => {
      if (segmentFilter !== 'All' && c.segment !== segmentFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.company || '').toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    });
  }, [data.customers, query, segmentFilter]);

  const customerOrders = useMemo(() => {
    if (!viewing) return [];
    return data.sales
      .filter((s) => s.customerId === viewing.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [viewing, data.sales]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setForm({
      name: customer.name,
      company: customer.company || '',
      email: customer.email,
      phone: customer.phone,
      city: customer.city,
      address: customer.address,
      segment: customer.segment,
      notes: customer.notes,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setFormError('Customer name is required (at least 2 characters).');
      return;
    }
    if (!isValidEmail(form.email)) {
      setFormError('Enter a valid email address.');
      return;
    }
    if (!isValidPhone(form.phone)) {
      setFormError('Enter a valid phone number (7–15 digits).');
      return;
    }
    setFormError('');
    if (editing) {
      updateCustomer(editing.id, {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      toast(`Updated ${form.name.trim()}`, 'success');
    } else {
      addCustomer({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      toast(`Added ${form.name.trim()} to directory`, 'success');
    }
    setFormOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        description={`${data.customers.length} accounts · View profiles, segments, and purchase histories.`}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </button>
        }
      />

      {/* Search & Segment Filter Toolbar */}
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, company, city, or phone..."
            aria-label="Search customers"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
          {SEGMENTS.map((seg) => (
            <button
              key={seg}
              type="button"
              onClick={() => setSegmentFilter(seg)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                segmentFilter === seg
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {seg}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching customers"
          description="Try adjusting your search or add a new customer account to start tracking purchases."
          actionLabel="Add Customer"
          onAction={openCreate}
        />
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Segment</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                  <th className="px-4 py-3 text-right">Lifetime spend</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((c) => {
                  const stats = spendMap.get(c.id);
                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <p className="font-medium text-slate-900 dark:text-white">{c.name}</p>
                        {c.company && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">{c.company}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-xs text-slate-700 dark:text-slate-300">{c.email}</p>
                        <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                          {c.phone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {c.city}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {c.segment}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {stats?.count ?? 0}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        {formatCurrency(stats?.spend ?? 0, currency)}
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewing(c)}
                            aria-label={`View ${c.name}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-600 dark:hover:bg-slate-800 dark:hover:text-sky-400 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(c)}
                            aria-label={`Edit ${c.name}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(c)}
                            aria-label={`Delete ${c.name}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition-colors"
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
        title={editing ? 'Edit customer' : 'Add new customer'}
        description="Save contact details, segment, and account notes."
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Full name *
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
                Company
              </label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Phone *
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+234 803 000 0000"
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                City
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Segment
              </label>
              <select
                value={form.segment}
                onChange={(e) => setForm({ ...form, segment: e.target.value as CustomerSegment })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
              >
                <option value="VIP">VIP</option>
                <option value="Wholesale">Wholesale</option>
                <option value="Regular">Regular</option>
                <option value="New">New</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Street address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Account notes
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
              {editing ? 'Save changes' : 'Create customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Profile & Purchase History Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name || ''}
        description={viewing ? `${viewing.segment} · ${viewing.city}` : undefined}
        maxWidth="2xl"
      >
        {viewing && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-b border-slate-200 dark:border-slate-800 pb-5 text-sm">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Company</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {viewing.company || 'Individual'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Lifetime spend</p>
                <p className="font-mono font-semibold tabular-nums text-sky-600 dark:text-sky-400">
                  {formatCurrency(spendMap.get(viewing.id)?.spend ?? 0, currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Email &amp; phone</p>
                <p className="text-slate-900 dark:text-white">{viewing.email}</p>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {viewing.phone}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Address</p>
                <p className="text-slate-900 dark:text-white">
                  {viewing.address || viewing.city}
                </p>
              </div>
            </div>

            {viewing.notes && (
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Notes</p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{viewing.notes}</p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Purchase history ({customerOrders.length})
              </h3>
              {customerOrders.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  No transactions linked to this customer yet.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {customerOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                      <div>
                        <p className="font-mono text-xs font-medium text-slate-900 dark:text-white">
                          {order.reference}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(order.date)} · {order.items.length} line item(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <StatusText label={order.status} />
                        <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                          {formatCurrency(order.total, currency)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteCustomer(pendingDelete.id);
            toast(`Deleted ${pendingDelete.name}`, 'info');
          }
        }}
        title="Delete customer?"
        message={`Remove ${pendingDelete?.name || 'this customer'} from your directory? Existing transaction receipts will keep the customer name for ledger accuracy.`}
        confirmLabel="Delete customer"
      />
    </div>
  );
}
