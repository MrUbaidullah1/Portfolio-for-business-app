import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  FileText,
  Layers,
  Menu,
  Moon,
  Receipt,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import heroWorkspace from '../assets/images/hero_commerce_workspace_1798273851056.jpg';
import { BrandMark } from '../components/ui/BrandMark';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import { buildMonthlySeries, computeKpis } from '../utils/analytics';
import { formatCurrency } from '../utils/format';

export function LandingPage() {
  const { signInDemo, isAuthenticated } = useAuth();
  const { data } = useData();
  const { resolved, toggle } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const previewSeries = useMemo(
    () => buildMonthlySeries(data.sales, data.expenses, 6),
    [data.sales, data.expenses]
  );
  const previewKpis = useMemo(() => computeKpis(data, 'all'), [data]);

  const handleLaunchDemo = () => {
    if (!isAuthenticated) {
      signInDemo();
    }
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Strict 3-zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0" aria-label="BizFlow home">
            <BrandMark />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#features"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#benefits"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Benefits
            </a>
            <a
              href="#workflow"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How it works
            </a>
            <a
              href="#preview"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Preview
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleLaunchDemo}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-3">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Features
            </a>
            <a
              href="#benefits"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Benefits
            </a>
            <a
              href="#workflow"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              How it works
            </a>
            <a
              href="#preview"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Preview
            </a>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <button
                type="button"
                onClick={handleLaunchDemo}
                className="flex-1 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-medium text-white"
              >
                Launch Live Demo
              </button>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Login
              </Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero Split Section */}
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-sky-600 dark:text-sky-400">
                Built for Nigerian SMEs, retail shops &amp; service teams
              </p>
              <h1 className="mt-4 text-balance text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-slate-900 dark:text-white">
                Run sales, stock, and invoices from one steady ledger.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                BizFlow replaces scattered spreadsheets and paper receipt books with a fast POS
                workspace, Naira-first billing, low-stock warnings, expense tracking, and printable
                A4 invoices — ready to explore immediately in safe public demo mode.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleLaunchDemo}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Launch Live Demo
                  <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-lg px-3 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Sign in to workspace
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>No sign-up required for demo</span>
                <span aria-hidden="true">·</span>
                <span>Fictional business data</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={toggle}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  {resolved === 'dark' ? (
                    <>
                      <Sun className="h-3.5 w-3.5" /> Light theme
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" /> Dark theme
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                {!imgFailed ? (
                  <img
                    src={heroWorkspace}
                    alt="Modern Nigerian retail showroom counter using BizFlow on a tablet"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-slate-900 p-8 text-center text-white">
                    <BarChart3 className="h-10 w-10 text-sky-400" />
                    <p className="mt-3 text-lg font-semibold">BizFlow Retail &amp; POS Workspace</p>
                    <p className="mt-1 text-sm text-slate-300">
                      Track daily sales, stock thresholds, and customer invoices in one view.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column full-width proof strip below hero split */}
          <div className="mt-12 grid grid-cols-1 gap-6 border-t border-slate-200 dark:border-slate-800 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                ₦ Naira-first currency
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Defaults to NGN with instant switching to USD, GBP, EUR, GHS, or KES.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                7.5% VAT &amp; discounts
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Automatic subtotal, percentage or fixed discount, and tax calculation.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Stock-synced checkout
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Every completed sale updates product stock and flags low-stock thresholds.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Safe public demo
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Persists locally in your browser with one-click reset and zero private data.
              </p>
            </div>
          </div>
        </section>

        {/* Features Asymmetric Bento Grid */}
        <section
          id="features"
          className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Every core workflow an independent business uses daily
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Focused tools wired to the same live dataset so revenue, stock levels, invoices,
                and profit estimates never drift out of sync.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7">
                <Receipt className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  Point of Sale &amp; Transaction Ledger
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Build multi-item orders for registered customers or walk-in buyers, apply
                  percentage or fixed discounts, track Transfer, POS Card, Cash, or USSD payments,
                  and deduct physical stock automatically when recording a sale.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7">
                <Layers className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  Inventory &amp; Reorder Alerts
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Manage physical products and billable services with SKUs, cost vs. retail
                  valuation, categories, and one-click restock actions.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7">
                <Users className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  Customer Directory &amp; History
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Segment VIP, Wholesale, Regular, and New accounts while viewing lifetime spend,
                  contact notes, and complete purchase history.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7">
                <Wallet className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  Expense Tracking &amp; Margins
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Log fuel, payroll, rent, freight, and restock deposits by category and compare
                  them directly against monthly revenue.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7">
                <FileText className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  Printable A4 Invoices
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Generate sequential invoice numbers with customer billing details, bank payment
                  instructions, tax breakdowns, and clean print-to-PDF formatting.
                </p>
              </div>

              <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7">
                <BarChart3 className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  Reports, Analytics &amp; Safe CSV Exports
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Filter revenue trends, expense categories, customer growth, and product
                  performance across custom date windows. Export sanitized CSV sheets ready for
                  accountants and spreadsheet reviews.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7">
                <Sparkles className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  Grounded Business Assistant
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Supports a secure server-side Gemini proxy on full-stack hosts and clearly
                  labelled local analysis on static deployments like GitHub Pages.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits + How It Works */}
        <section id="benefits" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Clarity on cash flow without accounting jargon
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Most small shops know what came in today but struggle to see true net profit after
                diesel, delivery fees, supplier deposits, and unpaid invoices.
              </p>
              <dl className="mt-8 space-y-5 border-t border-slate-200 dark:border-slate-800 pt-6">
                <div>
                  <dt className="text-sm font-semibold text-slate-900 dark:text-white">
                    Single source of truth
                  </dt>
                  <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Recording a sale updates the dashboard KPIs, monthly trend charts, customer
                    lifetime spend, and available inventory count immediately.
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-slate-900 dark:text-white">
                    Zero credential exposure
                  </dt>
                  <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Static builds contain zero API keys or private tokens. Visitors test safely in
                    an isolated local browser workspace.
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-slate-900 dark:text-white">
                    Desktop counter to mobile phone
                  </dt>
                  <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Responsive layout with keyboard-accessible dialogs, light and dark themes, and
                    tabular numerals across every financial table.
                  </dd>
                </div>
              </dl>
            </div>

            <div id="workflow" className="lg:col-span-7">
              <h3 className="text-sm font-semibold text-sky-600 dark:text-sky-400">
                How it works
              </h3>
              <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                <div className="py-6">
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                    01. Launch the workspace and review your store profile
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Enter the pre-loaded Nigerian SME demo store with realistic products, services,
                    customers, sales, expenses, and invoices. Adjust currency, VAT rate, or bank
                    details anytime in Settings.
                  </p>
                </div>
                <div className="py-6">
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                    02. Ring up sales, track stock, and log operating costs
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Use Sales &amp; POS to process orders with automatic stock deduction and payment
                    status tracking. Record fuel, logistics, payroll, or rent under Expenses.
                  </p>
                </div>
                <div className="py-6">
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                    03. Send invoices, inspect reports, and export CSV ledgers
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Convert pending orders into printable A4 invoices, monitor monthly profit trends
                    on the analytics page, and download clean CSV summaries for bookkeeping.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Product Dashboard Preview */}
        <section
          id="preview"
          className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Live dashboard preview
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Driven directly by the fictional {data.settings.businessName} demonstration
                  dataset.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLaunchDemo}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-900 dark:text-white hover:border-sky-500 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                Open interactive workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-6 border-b border-slate-200 dark:border-slate-800 pb-6 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Recorded Revenue
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatCurrency(previewKpis.totalRevenue, data.settings.currency, {
                      compact: true,
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Recorded Expenses
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatCurrency(previewKpis.totalExpenses, data.settings.currency, {
                      compact: true,
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Estimated Net Profit
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(previewKpis.estimatedProfit, data.settings.currency, {
                      compact: true,
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Retail Stock Value
                  </p>
                  <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatCurrency(previewKpis.inventoryRetailValue, data.settings.currency, {
                      compact: true,
                    })}
                  </p>
                </div>
              </div>

              <div className="mt-6 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={previewSeries} barGap={6}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={resolved === 'dark' ? '#1e293b' : '#e2e8f0'}
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: resolved === 'dark' ? '#94a3b8' : '#64748b', fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      width={68}
                      tickFormatter={(v) =>
                        formatCurrency(Number(v), data.settings.currency, { compact: true })
                      }
                      tick={{ fill: resolved === 'dark' ? '#94a3b8' : '#64748b', fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(val, name) => [
                        formatCurrency(Number(val ?? 0), data.settings.currency),
                        String(name ?? ''),
                      ]}
                      contentStyle={{
                        backgroundColor: resolved === 'dark' ? '#0f172a' : '#ffffff',
                        borderColor: resolved === 'dark' ? '#334155' : '#e2e8f0',
                        borderRadius: '8px',
                        color: resolved === 'dark' ? '#f1f5f9' : '#0f172a',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="revenue" name="Revenue" fill="#0284c7" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-900 px-6 py-14 text-center text-white sm:px-12">
            <ShieldCheck className="mx-auto h-7 w-7 text-sky-400" />
            <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight">
              Test every sales, inventory, and invoice workflow in seconds
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              All changes made in the public demo stay safely inside your browser storage and can be
              reset anytime without touching production systems.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleLaunchDemo}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
              >
                Launch Live Demo
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/register"
                className="rounded-lg border border-slate-700 px-6 py-3 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
              >
                Create Demo Workspace
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1.5">
            <BrandMark size="sm" />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Portfolio demonstration software · Fictional sample data · MIT License
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-400">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white">
              Features
            </a>
            <a href="#workflow" className="hover:text-slate-900 dark:hover:text-white">
              How it works
            </a>
            <Link to="/login" className="hover:text-slate-900 dark:hover:text-white">
              Login
            </Link>
            <Link to="/register" className="hover:text-slate-900 dark:hover:text-white">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
