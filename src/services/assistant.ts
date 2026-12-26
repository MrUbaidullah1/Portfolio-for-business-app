import type { BusinessDataset } from '../types';
import {
  buildExpenseByCategory,
  buildMonthlySeries,
  buildTopProducts,
  computeKpis,
} from '../utils/analytics';
import { formatCurrency } from '../utils/format';

export interface AssistantReply {
  text: string;
  source: 'gemini' | 'local-demo';
}

function buildCompactSnapshot(data: BusinessDataset) {
  const kpis30 = computeKpis(data, '30d');
  const kpisAll = computeKpis(data, 'all');
  const topProducts = buildTopProducts(data.sales, 5);
  const topExpenses = buildExpenseByCategory(data.expenses).slice(0, 5);
  const monthly = buildMonthlySeries(data.sales, data.expenses, 6);

  return {
    businessName: data.settings.businessName,
    currency: data.settings.currency,
    last30Days: {
      revenue: kpis30.totalRevenue,
      salesCount: kpis30.totalSalesCount,
      expenses: kpis30.totalExpenses,
      estimatedProfit: kpis30.estimatedProfit,
      profitMarginPct: Number(kpis30.profitMargin.toFixed(1)),
      averageOrderValue: Math.round(kpis30.averageOrderValue),
    },
    allTime: {
      revenue: kpisAll.totalRevenue,
      salesCount: kpisAll.totalSalesCount,
      expenses: kpisAll.totalExpenses,
      estimatedProfit: kpisAll.estimatedProfit,
      customers: data.customers.length,
    },
    inventory: {
      retailValue: kpisAll.inventoryRetailValue,
      lowStockItems: kpisAll.lowStockProducts.map((p) => ({
        name: p.name,
        sku: p.sku,
        stock: p.stock,
        reorderLevel: p.reorderLevel,
      })),
    },
    invoices: {
      outstandingCount: kpisAll.outstandingInvoices.length,
      outstandingAmount: kpisAll.outstandingAmount,
      overdueCount: data.invoices.filter((i) => i.status === 'Overdue').length,
    },
    topProducts,
    topExpenses,
    monthlyTrend: monthly.map((m) => ({
      month: m.month,
      revenue: m.revenue,
      expenses: m.expenses,
      profit: m.profit,
    })),
  };
}

/**
 * Generates grounded, non-speculative local business insights directly from
 * live application data when no backend server is available (e.g. GitHub Pages).
 */
export function generateLocalInsights(prompt: string, data: BusinessDataset): string {
  const q = prompt.toLowerCase();
  const cur = data.settings.currency;
  const k30 = computeKpis(data, '30d');
  const kAll = computeKpis(data, 'all');
  const topProducts = buildTopProducts(data.sales, 3);
  const expCats = buildExpenseByCategory(data.expenses);
  const monthly = buildMonthlySeries(data.sales, data.expenses, 3);

  if (q.includes('stock') || q.includes('inventory') || q.includes('restock') || q.includes('low')) {
    if (kAll.lowStockProducts.length === 0) {
      return `Inventory check for ${data.settings.businessName}: All physical products are currently above their reorder levels. Total stock value at retail pricing is ${formatCurrency(kAll.inventoryRetailValue, cur)}.`;
    }
    const list = kAll.lowStockProducts
      .map((p) => `- ${p.name} (${p.sku}): ${p.stock} ${p.unit}(s) left · reorder threshold is ${p.reorderLevel}`)
      .join('\n');
    return `Restock priorities (${kAll.lowStockProducts.length} items at or below reorder threshold):\n${list}\n\nTotal current retail inventory value: ${formatCurrency(kAll.inventoryRetailValue, cur)}. Focus first on zero-stock items that interrupt active orders.`;
  }

  if (q.includes('expense') || q.includes('cost') || q.includes('spend')) {
    const topList = expCats
      .slice(0, 4)
      .map((c) => `- ${c.category}: ${formatCurrency(c.amount, cur)}`)
      .join('\n');
    const ratio = kAll.totalRevenue > 0 ? Math.round((kAll.totalExpenses / kAll.totalRevenue) * 100) : 0;
    return `Expense breakdown (all recorded periods):\n${topList}\n\nTotal expenses are ${formatCurrency(kAll.totalExpenses, cur)} (${ratio}% of ${formatCurrency(kAll.totalRevenue, cur)} total revenue). Reviewing recurring costs in your largest category usually offers the quickest margin improvement.`;
  }

  if (q.includes('invoice') || q.includes('overdue') || q.includes('unpaid') || q.includes('owe')) {
    const unpaid = data.invoices.filter((i) => i.status === 'Sent' || i.status === 'Overdue');
    if (unpaid.length === 0) {
      return 'Invoice status: There are currently no sent or overdue invoices awaiting collection.';
    }
    const lines = unpaid
      .map((i) => `- ${i.invoiceNumber} (${i.customerName}): ${formatCurrency(i.total, cur)} · ${i.status}`)
      .join('\n');
    return `Open receivables (${unpaid.length} invoices totaling ${formatCurrency(kAll.outstandingAmount, cur)}):\n${lines}\n\nFollowing up on overdue invoices first helps maintain working capital for restocking.`;
  }

  if (q.includes('product') || q.includes('top') || q.includes('best') || q.includes('sell')) {
    if (topProducts.length === 0) {
      return 'No recorded sales yet to rank top-selling products. Record a sale in Sales & POS to see performance trends.';
    }
    const lines = topProducts
      .map((p, idx) => `${idx + 1}. ${p.name}: ${formatCurrency(p.revenue, cur)} (${p.units} sold · ${p.sharePercent}% of revenue)`)
      .join('\n');
    return `Top-selling products by revenue:\n${lines}\n\nKeeping healthy stock levels on these leaders directly protects your core revenue stream.`;
  }

  if (q.includes('trend') || q.includes('month') || q.includes('revenue')) {
    const lines = monthly
      .map((m) => `- ${m.month}: Revenue ${formatCurrency(m.revenue, cur)} · Expenses ${formatCurrency(m.expenses, cur)} · Net ${formatCurrency(m.profit, cur)}`)
      .join('\n');
    return `Recent 3-month revenue and expense summary:\n${lines}\n\nOver the last 30 days specifically, you recorded ${k30.totalSalesCount} sales totaling ${formatCurrency(k30.totalRevenue, cur)} with an average order value of ${formatCurrency(k30.averageOrderValue, cur)}.`;
  }

  // Default executive summary
  const topProd = topProducts[0] ? `${topProducts[0].name} (${topProducts[0].sharePercent}% share)` : 'N/A';
  const topExp = expCats[0] ? `${expCats[0].category} (${formatCurrency(expCats[0].amount, cur)})` : 'N/A';
  return `Performance Summary for ${data.settings.businessName} (Local Demo Analysis):\n\n` +
    `- Last 30 days: ${formatCurrency(k30.totalRevenue, cur)} revenue across ${k30.totalSalesCount} sales, with ${formatCurrency(k30.totalExpenses, cur)} in recorded expenses (estimated net ${formatCurrency(k30.estimatedProfit, cur)}, ${k30.profitMargin.toFixed(1)}% margin).\n` +
    `- All recorded records: ${formatCurrency(kAll.totalRevenue, cur)} revenue, ${data.customers.length} customers, and ${formatCurrency(kAll.inventoryRetailValue, cur)} in retail inventory value.\n` +
    `- Leading product: ${topProd}.\n` +
    `- Largest expense category: ${topExp}.\n` +
    `- Action items: ${kAll.lowStockProducts.length} low/out-of-stock product(s) and ${kAll.outstandingInvoices.length} open invoice(s) totaling ${formatCurrency(kAll.outstandingAmount, cur)}.\n\n` +
    `Note: Connect a full-stack host (such as Vercel, Render, or Node.js) with GEMINI_API_KEY configured on the server to switch from Local Demo Analysis to live AI responses.`;
}

export async function askBusinessAssistant(
  question: string,
  data: BusinessDataset
): Promise<AssistantReply> {
  const snapshot = buildCompactSnapshot(data);

  // Attempt the secure server-side endpoint first.
  // On static hosts like GitHub Pages (404/405/network error), gracefully fall back
  // to clearly labelled deterministic local insights computed from current records.
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    const response = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, snapshot }),
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (response.ok) {
      const payload = (await response.json()) as { answer?: string; source?: string };
      if (payload?.answer && payload.source === 'gemini') {
        return { text: payload.answer, source: 'gemini' };
      }
    }
  } catch {
    // Expected on static hosting (GitHub Pages) or when offline.
  }

  return {
    text: generateLocalInsights(question, data),
    source: 'local-demo',
  };
}
