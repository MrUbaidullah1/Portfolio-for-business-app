import type {
  BusinessDataset,
  DateRangeKey,
  Expense,
  Product,
  Sale,
} from '../types';

export function getRangeStartDate(range: DateRangeKey): Date | null {
  if (range === 'all') return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const daysMap: Record<Exclude<DateRangeKey, 'all'>, number> = {
    '7d': 7,
    '30d': 30,
    '90d': 90,
    '6m': 180,
  };
  now.setDate(now.getDate() - daysMap[range]);
  return now;
}

export function isWithinRange(iso: string, range: DateRangeKey): boolean {
  const start = getRangeStartDate(range);
  if (!start) return true;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  return d >= start;
}

export function computeKpis(data: BusinessDataset, range: DateRangeKey) {
  const filteredSales = data.sales.filter(
    (s) => s.status !== 'Refunded' && isWithinRange(s.date, range)
  );
  const filteredExpenses = data.expenses.filter((e) => isWithinRange(e.date, range));

  const totalRevenue = filteredSales.reduce((acc, s) => acc + s.total, 0);
  const collectedRevenue = filteredSales.reduce((acc, s) => acc + s.amountPaid, 0);
  const totalSalesCount = filteredSales.length;
  const totalExpenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
  const estimatedProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (estimatedProfit / totalRevenue) * 100 : 0;
  const averageOrderValue = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;

  const lowStockProducts = data.products.filter(
    (p) => p.type === 'product' && p.stock <= p.reorderLevel
  );
  const inventoryRetailValue = data.products
    .filter((p) => p.type === 'product')
    .reduce((acc, p) => acc + p.stock * p.unitPrice, 0);
  const inventoryCostValue = data.products
    .filter((p) => p.type === 'product')
    .reduce((acc, p) => acc + p.stock * p.costPrice, 0);

  const outstandingInvoices = data.invoices.filter(
    (inv) => inv.status === 'Sent' || inv.status === 'Overdue'
  );
  const outstandingAmount = outstandingInvoices.reduce((acc, inv) => acc + inv.total, 0);

  const newCustomersInRange = data.customers.filter((c) => isWithinRange(c.createdAt, range)).length;

  return {
    totalRevenue,
    collectedRevenue,
    totalSalesCount,
    totalExpenses,
    estimatedProfit,
    profitMargin,
    averageOrderValue,
    lowStockProducts,
    inventoryRetailValue,
    inventoryCostValue,
    outstandingInvoices,
    outstandingAmount,
    newCustomersInRange,
    filteredSales,
    filteredExpenses,
  };
}

export interface MonthlyPoint {
  month: string;
  key: string;
  revenue: number;
  expenses: number;
  profit: number;
  orders: number;
}

export function buildMonthlySeries(
  sales: Sale[],
  expenses: Expense[],
  monthsBack = 6
): MonthlyPoint[] {
  const now = new Date();
  const points: MonthlyPoint[] = [];
  const map = new Map<string, MonthlyPoint>();

  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    const pt: MonthlyPoint = {
      month: label,
      key,
      revenue: 0,
      expenses: 0,
      profit: 0,
      orders: 0,
    };
    points.push(pt);
    map.set(key, pt);
  }

  for (const s of sales) {
    if (s.status === 'Refunded') continue;
    const d = new Date(s.date);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const pt = map.get(key);
    if (pt) {
      pt.revenue += s.total;
      pt.orders += 1;
    }
  }

  for (const e of expenses) {
    const d = new Date(e.date);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const pt = map.get(key);
    if (pt) {
      pt.expenses += e.amount;
    }
  }

  for (const pt of points) {
    pt.profit = pt.revenue - pt.expenses;
  }

  return points;
}

export interface ProductPerformanceRow {
  name: string;
  units: number;
  revenue: number;
  sharePercent: number;
}

export function buildTopProducts(sales: Sale[], limit = 6): ProductPerformanceRow[] {
  const agg = new Map<string, { name: string; units: number; revenue: number }>();
  let totalRev = 0;

  for (const sale of sales) {
    if (sale.status === 'Refunded') continue;
    for (const item of sale.items) {
      const lineRev = item.quantity * item.unitPrice;
      totalRev += lineRev;
      const existing = agg.get(item.name);
      if (existing) {
        existing.units += item.quantity;
        existing.revenue += lineRev;
      } else {
        agg.set(item.name, { name: item.name, units: item.quantity, revenue: lineRev });
      }
    }
  }

  return Array.from(agg.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit)
    .map((row) => ({
      ...row,
      sharePercent: totalRev > 0 ? Math.round((row.revenue / totalRev) * 100) : 0,
    }));
}

export function buildExpenseByCategory(expenses: Expense[]) {
  const map = new Map<string, number>();
  for (const e of expenses) {
    map.set(e.category, (map.get(e.category) || 0) + e.amount);
  }
  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function buildCustomerGrowthSeries(
  customers: BusinessDataset['customers'],
  monthsBack = 6
) {
  const now = new Date();
  const points: Array<{ month: string; key: string; total: number; added: number }> = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const total = customers.filter((c) => new Date(c.createdAt) <= end).length;
    const added = customers.filter((c) => {
      const cd = new Date(c.createdAt);
      return cd >= start && cd <= end;
    }).length;
    points.push({
      month: start.toLocaleDateString('en-US', { month: 'short' }),
      key: `${start.getFullYear()}-${start.getMonth() + 1}`,
      total,
      added,
    });
  }
  return points;
}

export function getCustomerSpendMap(sales: Sale[]): Map<string, { spend: number; count: number; lastDate: string }> {
  const map = new Map<string, { spend: number; count: number; lastDate: string }>();
  for (const sale of sales) {
    if (!sale.customerId || sale.status === 'Refunded') continue;
    const prev = map.get(sale.customerId);
    if (!prev) {
      map.set(sale.customerId, { spend: sale.total, count: 1, lastDate: sale.date });
    } else {
      map.set(sale.customerId, {
        spend: prev.spend + sale.total,
        count: prev.count + 1,
        lastDate: new Date(sale.date) > new Date(prev.lastDate) ? sale.date : prev.lastDate,
      });
    }
  }
  return map;
}

export function getProductInventoryStats(products: Product[]) {
  const physical = products.filter((p) => p.type === 'product');
  const services = products.filter((p) => p.type === 'service');
  const totalUnits = physical.reduce((acc, p) => acc + p.stock, 0);
  const retailValue = physical.reduce((acc, p) => acc + p.stock * p.unitPrice, 0);
  const costValue = physical.reduce((acc, p) => acc + p.stock * p.costPrice, 0);
  const lowStockCount = physical.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel).length;
  const outOfStockCount = physical.filter((p) => p.stock === 0).length;
  return {
    physicalCount: physical.length,
    serviceCount: services.length,
    totalUnits,
    retailValue,
    costValue,
    potentialMargin: retailValue - costValue,
    lowStockCount,
    outOfStockCount,
  };
}
