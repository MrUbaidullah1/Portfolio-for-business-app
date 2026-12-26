import { createDemoDataset } from '../data/demoData';
import type { AuthSession, BusinessDataset, ThemeMode } from '../types';

const DATA_KEY = 'bizflow_demo_dataset_v1';
const SESSION_KEY = 'bizflow_demo_session_v1';
const THEME_KEY = 'bizflow_theme';

export function loadDataset(): BusinessDataset {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (!raw) {
      const seed = createDemoDataset();
      saveDataset(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<BusinessDataset>;
    const seed = createDemoDataset();
    return {
      customers: Array.isArray(parsed.customers) ? parsed.customers : seed.customers,
      products: Array.isArray(parsed.products) ? parsed.products : seed.products,
      sales: Array.isArray(parsed.sales) ? parsed.sales : seed.sales,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : seed.expenses,
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : seed.invoices,
      settings: parsed.settings ? { ...seed.settings, ...parsed.settings } : seed.settings,
      activity: Array.isArray(parsed.activity) ? parsed.activity : seed.activity,
    };
  } catch {
    return createDemoDataset();
  }
}

export function saveDataset(data: BusinessDataset): boolean {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function resetDataset(): BusinessDataset {
  const fresh = createDemoDataset();
  saveDataset(fresh);
  return fresh;
}

export function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed || typeof parsed.email !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function loadTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
    return 'system';
  } catch {
    return 'system';
  }
}

export function saveTheme(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // Ignore
  }
}
