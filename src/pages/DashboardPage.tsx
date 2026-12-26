import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusText } from '../components/ui/StatusText';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import type { DateRangeKey } from '../types';
import {
  buildMonthlySeries,
  buildTopProducts,
  computeKpis,
} from '../utils/analytics';
import { formatCurrency, formatDate, formatNumber } from '../utils/format';

const RANGE_OPTIONS: Array<{ key: DateRangeKey; label: string }> = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: 'all', label: 'All' },
];

export function DashboardPage() {
  const { data, restockProduct } = useData();
  const { resolved } = useTheme();
  const { toast } = useToast();
  const [range, setRange] = useState<DateRangeKey>('all');

  const currency = data.settings.currency;
  const kpis = useMemo(() => computeKpis(data, range), [data, range]);
  const monthlySeries = useMemo(
    () => buildMonthlySeries(data.sales, data.expenses, 6),
    [data.sales, data.expenses]
  );
  const topProducts = useMemo(() => buildTopProducts(kpis.filteredSales, 5), [kpis.filteredSales]);

  const recentSales = useMemo(
    () => [...kpis.filteredSales].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6),
    [kpis.filteredSales]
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

  return (
    <div>
      <PageHeader
        title="Business overview"
        description={`Live metrics calculated from ${data.settings.businessName} records.`}
        actions={
          <>
            <div
              role="group"
              aria-label="Date range filter"
              className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1"
            >
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setRange(opt.key)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    range === opt.key
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <Link
              to="/app/sales"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              New Sale
            </Link>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total revenue</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(kpis.totalRevenue, currency, { compact: true })}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Collected: {formatCurrency(kpis.collectedRevenue, currency, { compact: true })}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total sales</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatNumber(kpis.totalSalesCount)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Avg order: {formatCurrency(kpis.averageOrderValue, currency, { compact: true })}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total customers</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatNumber(data.customers.length)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {kpis.newCustomersInRange} added in period
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total expenses</p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(kpis.totalExpenses, currency, { compact: true })}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {kpis.filteredExpenses.length} entries recorded
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Estimated profit</p>
          <p
            className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
              kpis.estimatedProfit >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {formatCurrency(kpis.estimatedProfit, currency, { compact: true })}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {kpis.profitMargin.toFixed(1)}% operating margin
          </p>
        </div>
      </div>

      {/* Low Stock Alert Banner */}
      {data.settings.lowStockAlerts && kpis.lowStockProducts.length > 0 && (
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                {kpis.lowStockProducts.length} product
                {kpis.lowStockProducts.length === 1 ? '' : 's'} at or below reorder threshold
              </p>
              <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                {kpis.lowStockProducts.map((p) => `${p.name} (${p.stock})`).join(' · ')}
              </p>
            </div>
          </div>
          <Link
            to="/app/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:underline whitespace-nowrap shrink-0"
          >
            Manage stock
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Charts Row */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Monthly revenue vs. expenses
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                6-month operating comparison ({currency})
              </p>
            </div>
            <Link
              to="/app/reports"
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
            >
              Full reports
            </Link>
          </div>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: axisColor, fontSize: 12 }}
                />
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
                <Bar dataKey="revenue" name="Revenue" fill="#0284c7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Sales performance trend
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monthly net profit trajectory
            </p>
          </div>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeries}>
                <defs>
                  <linearGradient id="bizflowProfitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: axisColor, fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={68}
                  tickFormatter={(v) => formatCurrency(Number(v), currency, { compact: true })}
                  tick={{ fill: axisColor, fontSize: 12 }}
                />
                <Tooltip
                  formatter={(v) => [formatCurrency(Number(v ?? 0), currency), 'Estimated Profit']}
                  contentStyle={tooltipStyle}
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  stroke="#0284c7"
                  strokeWidth={2}
                  fill="url(#bizflowProfitGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Data Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Transactions */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent transactions
            </h2>
            <Link
              to="/app/sales"
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
            >
              View ledger
            </Link>
          </div>
          {recentSales.length === 0 ? (
            <div className="p-8 text-center">
              <ShoppingCart className="mx-auto h-6 w-6 text-slate-400" />
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                No sales recorded in the selected date window.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Reference</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {recentSales.map((sale) => (
                    <tr
                      key={sale.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-3 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {sale.reference}
                        <span className="block font-sans text-[11px] text-slate-400">
                          {formatDate(sale.date)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {sale.customerName}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusText label={sale.status} />
                      </td>
                      <td className="px-6 py-3 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        {formatCurrency(sale.total, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Top Products & Low Stock */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Top-selling items
            </h2>
            {topProducts.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                Record sales to populate product rankings.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {topProducts.map((item) => (
                  <div key={item.name}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                        {item.name}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                        {formatCurrency(item.revenue, currency, { compact: true })}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-sky-600 dark:bg-sky-400"
                          style={{ width: `${Math.max(4, item.sharePercent)}%` }}
                        />
                      </div>
                      <span className="w-16 text-right text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {item.units} sold · {item.sharePercent}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Low-stock watchlist
            </h2>
            {kpis.lowStockProducts.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                All physical products are currently stocked above reorder thresholds.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                {kpis.lowStockProducts.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {p.stock} left · min {p.reorderLevel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        restockProduct(p.id, 10);
                        toast(`Added 10 units to ${p.name}`, 'success');
                      }}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/50 transition-colors whitespace-nowrap shrink-0"
                    >
                      +10 Stock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Recent activity
        </h2>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {data.activity.slice(0, 6).map((act) => (
            <div
              key={act.id}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {act.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{act.detail}</p>
              </div>
              <span className="text-xs text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                {formatDate(act.timestamp, { includeTime: true })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
