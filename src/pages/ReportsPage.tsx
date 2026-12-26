import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '../components/ui/PageHeader';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import type { DateRangeKey } from '../types';
import {
  buildCustomerGrowthSeries,
  buildExpenseByCategory,
  buildMonthlySeries,
  buildTopProducts,
  computeKpis,
} from '../utils/analytics';
import { downloadCsv } from '../utils/csv';
import { formatCurrency, formatDate } from '../utils/format';

export function ReportsPage() {
  const { data } = useData();
  const { resolved } = useTheme();
  const { toast } = useToast();
  const [range, setRange] = useState<DateRangeKey>('all');

  const currency = data.settings.currency;
  const kpis = useMemo(() => computeKpis(data, range), [data, range]);
  const monthly = useMemo(
    () => buildMonthlySeries(data.sales, data.expenses, range === '90d' ? 3 : 6),
    [data.sales, data.expenses, range]
  );
  const expenseCats = useMemo(
    () => buildExpenseByCategory(kpis.filteredExpenses),
    [kpis.filteredExpenses]
  );
  const topProducts = useMemo(() => buildTopProducts(kpis.filteredSales, 8), [kpis.filteredSales]);
  const customerGrowth = useMemo(
    () => buildCustomerGrowthSeries(data.customers, 6),
    [data.customers]
  );

  const axisColor = resolved === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = resolved === 'dark' ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: resolved === 'dark' ? '#0f172a' : '#ffffff',
    borderColor: resolved === 'dark' ? '#334155' : '#e2e8f0',
    borderRadius: '8px',
    color: resolved === 'dark' ? '#f1f5f9' : '#0f172a',
    fontSize: '12px',
  };

  const exportSalesCsv = () => {
    downloadCsv(
      `bizflow-sales-${range}.csv`,
      ['Reference', 'Date', 'Customer', 'Method', 'Status', 'Subtotal', 'Discount', 'VAT', 'Total', 'Paid'],
      kpis.filteredSales.map((s) => [
        s.reference,
        formatDate(s.date),
        s.customerName,
        s.paymentMethod,
        s.status,
        s.subtotal,
        s.discountAmount,
        s.vatAmount,
        s.total,
        s.amountPaid,
      ])
    );
    toast('Sales report exported to CSV', 'success');
  };

  const exportExpensesCsv = () => {
    downloadCsv(
      `bizflow-expenses-${range}.csv`,
      ['Title', 'Category', 'Vendor', 'Date', 'Method', 'Amount'],
      kpis.filteredExpenses.map((e) => [
        e.title,
        e.category,
        e.vendor,
        formatDate(e.date),
        e.paymentMethod,
        e.amount,
      ])
    );
    toast('Expenses report exported to CSV', 'success');
  };

  const exportInventoryCsv = () => {
    downloadCsv(
      'bizflow-inventory.csv',
      ['SKU', 'Name', 'Type', 'Category', 'Unit Price', 'Cost Price', 'Stock', 'Reorder Level'],
      data.products.map((p) => [
        p.sku,
        p.name,
        p.type,
        p.category,
        p.unitPrice,
        p.costPrice,
        p.stock,
        p.reorderLevel,
      ])
    );
    toast('Inventory valuation exported to CSV', 'success');
  };

  return (
    <div>
      <PageHeader
        title="Reports & analytics"
        description="Explore revenue trends, expense breakdown, customer growth, and export spreadsheet-ready CSV files."
        actions={
          <>
            <select
              value={range}
              onChange={(e) => setRange(e.target.value as DateRangeKey)}
              aria-label="Filter reports by date range"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="6m">Last 6 months</option>
              <option value="all">All recorded dates</option>
            </select>
            <button
              type="button"
              onClick={exportSalesCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Sales CSV
            </button>
            <button
              type="button"
              onClick={exportExpensesCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Expenses CSV
            </button>
            <button
              type="button"
              onClick={exportInventoryCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Stock CSV
            </button>
          </>
        }
      />

      {/* Executive Summary Strip */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Period revenue</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(kpis.totalRevenue, currency, { compact: true })}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Period expenses</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(kpis.totalExpenses, currency, { compact: true })}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Net profit</p>
          <p
            className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${
              kpis.estimatedProfit >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatCurrency(kpis.estimatedProfit, currency, { compact: true })}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Operating margin</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-sky-600 dark:text-sky-400">
            {kpis.profitMargin.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Revenue &amp; profit trend
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 12 }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={68}
                  tickFormatter={(v) => formatCurrency(Number(v), currency, { compact: true })}
                  tick={{ fill: axisColor, fontSize: 12 }}
                />
                <Tooltip
                  formatter={(v, name) => [formatCurrency(Number(v ?? 0), currency), String(name ?? '')]}
                  contentStyle={tooltipStyle}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0284c7" fill="#0284c7" fillOpacity={0.14} strokeWidth={2} />
                <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#16a34a" fill="#16a34a" fillOpacity={0.12} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Expense analysis by category
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseCats} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => formatCurrency(Number(v), currency, { compact: true })}
                  tick={{ fill: axisColor, fontSize: 11 }}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  axisLine={false}
                  tickLine={false}
                  width={130}
                  tick={{ fill: axisColor, fontSize: 11 }}
                />
                <Tooltip
                  formatter={(v) => [formatCurrency(Number(v ?? 0), currency), 'Spent']}
                  contentStyle={tooltipStyle}
                />
                <Bar dataKey="amount" fill="#0284c7" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Customer growth
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={customerGrowth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 12 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="total" name="Total Customers" stroke="#0284c7" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 overflow-hidden">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Product performance
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2 text-left">Item</th>
                  <th className="py-2 text-right">Units</th>
                  <th className="py-2 text-right">Revenue</th>
                  <th className="py-2 text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {topProducts.map((row) => (
                  <tr key={row.name}>
                    <td className="py-2.5 pr-3 text-slate-900 dark:text-white truncate max-w-[200px]">
                      {row.name}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.units}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                      {formatCurrency(row.revenue, currency, { compact: true })}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {row.sharePercent}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
