import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PageHeader } from '../components/ui/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { createDemoDataset } from '../data/demoData';
import type { CurrencyCode, ThemeMode } from '../types';
import { CURRENCY_META, isValidEmail } from '../utils/format';

export function SettingsPage() {
  const { data, updateSettings, resetAllDemoData } = useData();
  const { updateProfileSession } = useAuth();
  const { mode, setMode } = useTheme();
  const { toast } = useToast();

  const [form, setForm] = useState(data.settings);
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.businessName.trim().length < 2) {
      setError('Business name is required.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setError('Enter a valid business email address.');
      return;
    }
    if (!isValidEmail(form.ownerEmail)) {
      setError('Enter a valid owner email address.');
      return;
    }
    setError('');
    updateSettings(form);
    updateProfileSession(form.ownerName, form.ownerEmail, form.ownerRole);
    toast('Business settings saved locally', 'success');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Please upload a PNG, JPEG, or WebP image.', 'error');
      return;
    }
    if (file.size > 300 * 1024) {
      toast('Logo must be under 300 KB for local demo storage.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Settings"
        description="Configure business details, default currency, theme, alerts, and safe demo reset."
      />

      <form onSubmit={handleSave} noValidate className="space-y-6">
        {/* Business Profile */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Business profile
          </h2>

          <div className="flex flex-wrap items-center gap-4">
            {form.logoDataUrl ? (
              <img
                src={form.logoDataUrl}
                alt="Business logo"
                className="h-14 w-14 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-sky-600 text-lg font-bold text-white">
                {form.businessName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="space-y-1">
              <label className="inline-block cursor-pointer rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
                Upload logo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {form.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, logoDataUrl: undefined }))}
                  className="ml-3 text-xs text-red-600 hover:underline"
                >
                  Remove
                </button>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400">
                PNG, JPG, or WebP up to 300 KB (stored in browser).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Business name *
              </label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Registration / RC number
              </label>
              <input
                type="text"
                value={form.rcNumber}
                onChange={(e) => setForm({ ...form, rcNumber: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Business email *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Phone number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Street address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                City &amp; country
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </section>

        {/* Currency, VAT & Invoice Bank Details */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Billing &amp; display preferences
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Currency
              </label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value as CurrencyCode })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_META[code].symbol} — {CURRENCY_META[code].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Default VAT (%)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                step="0.5"
                value={form.defaultVatRate}
                onChange={(e) =>
                  setForm({ ...form, defaultVatRate: Math.max(0, Number(e.target.value) || 0) })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Appearance theme
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as ThemeMode)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="light">Light</option>
                <option value="dark">Dark (Navy)</option>
                <option value="system">System default</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Bank name (demo)
              </label>
              <input
                type="text"
                value={form.bankName}
                onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Account name
              </label>
              <input
                type="text"
                value={form.accountName}
                onChange={(e) => setForm({ ...form, accountName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Account number (demo)
              </label>
              <input
                type="text"
                value={form.accountNumber}
                onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </section>

        {/* Owner Profile & Notifications */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Owner profile &amp; notifications
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Full name
              </label>
              <input
                type="text"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Role
              </label>
              <input
                type="text"
                value={form.ownerRole}
                onChange={(e) => setForm({ ...form, ownerRole: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email *
              </label>
              <input
                type="email"
                value={form.ownerEmail}
                onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2 text-sm text-slate-700 dark:text-slate-300">
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={form.lowStockAlerts}
                onChange={(e) => setForm({ ...form, lowStockAlerts: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-sky-600"
              />
              Show low-stock warnings on the dashboard overview
            </label>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={form.overdueInvoiceAlerts}
                onChange={(e) => setForm({ ...form, overdueInvoiceAlerts: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-sky-600"
              />
              Highlight overdue invoices inside receivables summaries
            </label>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={form.dailySummaryDigest}
                onChange={(e) => setForm({ ...form, dailySummaryDigest: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-sky-600"
              />
              Enable end-of-day summary reminder preference (demo)
            </label>
          </div>
        </section>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            Reset all demo data
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
          >
            <Save className="h-4 w-4" />
            Save settings
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAllDemoData();
          setForm(createDemoDataset().settings);
          toast('Demo data restored to defaults', 'success');
        }}
        title="Reset all demo data?"
        message="This clears your local changes and restores the default Nigerian SME sample business records."
        confirmLabel="Reset data"
      />
    </div>
  );
}
