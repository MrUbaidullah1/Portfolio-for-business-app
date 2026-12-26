# BizFlow — Small Business Management & POS Platform

BizFlow is a responsive small business management, point-of-sale (POS), inventory, invoicing, and analytics web application designed for small and medium-sized businesses (SMEs), freelancers, and entrepreneurs — tailored with Nigerian Naira (`₦`) defaults and 7.5% VAT billing workflows.

> **Public Demo Mode:** This repository runs safely out of the box with fictional sample data (*Savannah Retail & Supply*, Lagos, Nigeria) stored strictly in the visitor's browser `localStorage`. No API keys, database credentials, or personal accounts are required to explore the live app.

---

## Live Demo

- **GitHub Pages URL (after enabling Pages):** `https://mrubaidullah1.github.io/Portfolio-for-business-app/`
- **Source Repository:** `https://github.com/MrUbaidullah1/Portfolio-for-business-app`

---

## The Problem Being Solved

Many independent retail shops, distributors, and service businesses still track daily operations across paper receipt books, chat threads, and disconnected spreadsheets. As a result, business owners often struggle to answer basic operational questions:

- How much net profit was actually earned after fuel, delivery, rent, and payroll?
- Which products are running dangerously low before a customer places an order?
- Which invoices are still unpaid or overdue?
- How much is currently tied up in physical stock?

BizFlow unifies customers, products, sales, expenses, invoices, and analytics into a single reactive workspace where every transaction immediately updates KPIs, charts, customer history, and stock levels.

---

## Key Features

- **Public Marketing Landing Page:** Clean responsive product overview featuring live chart previews grounded in the sample dataset, light/dark theme toggle, and one-click demo access.
- **Public Demonstration Auth:** Login, registration, and simulated password reset flows clearly distinguished from production authentication (zero passwords stored or transmitted).
- **Interactive Dashboard:** Real-time KPIs (revenue, sales count, customers, expenses, estimated profit), date-range filtering (`7D`, `30D`, `90D`, `All`), monthly revenue vs. expense charts, profit trend chart, top-selling products, low-stock watchlist, and activity feed.
- **Customer Management:** Full CRUD with form validation, segment filtering (`VIP`, `Wholesale`, `Regular`, `New`), search, lifetime spend tracking, and purchase history modals.
- **Products & Inventory:** Manage physical products and billable services, SKUs, categories, selling vs. cost price, retail inventory valuation, reorder warnings, and one-click `+10` restock actions.
- **Sales & POS Checkout:** Multi-item order builder with automatic stock enforcement, percentage or fixed discounts, optional 7.5% VAT calculation, payment methods (`Transfer`, `POS Card`, `Cash`, `USSD`), automatic stock deduction on checkout, and printable receipts.
- **Expense Management:** Categorized operating cost tracking with CRUD, vendor search, monthly revenue vs. expense comparisons, and net profit calculation.
- **Invoice Generator:** Sequential invoice numbers (`INV-YYYY-XXXX`), customer auto-fill, line items, discounts, VAT, bank transfer instructions, status tracking, and print-to-PDF A4 layout (`window.print()`).
- **Reports & Analytics:** Revenue and profit trends, expense breakdown by category, customer growth chart, product performance table, and formula-safe CSV exports for sales, expenses, and inventory.
- **Grounded Business Assistant:** Calls a secure server-side Gemini endpoint (`/api/assistant`) when deployed on a Node.js/full-stack host with `GEMINI_API_KEY`. On static hosts like GitHub Pages, it automatically provides clearly labelled **Local Demo Analysis** computed directly from the active workspace data.
- **Settings & Localization:** Customize business profile, logo upload (browser-stored, max 300 KB), currency (`NGN`, `USD`, `GBP`, `EUR`, `GHS`, `KES`), VAT rate, bank instructions, theme (`Light`, `Dark`, `System`), alert preferences, and one-click **Reset Demo Data**.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| Frontend | React 19, TypeScript, Vite 8 |
| Styling | Tailwind CSS v4 (`@custom-variant dark`), Plus Jakarta Sans & IBM Plex Mono |
| Routing | React Router (`HashRouter` for reliable GitHub Pages subpath refreshes) |
| Data Visualization | Recharts |
| Icons | Lucide React |
| Full-Stack Server (Optional) | Express 4, `tsx`, `@google/genai` (server-side proxy only) |
| Persistence (Demo Mode) | Browser `localStorage` with instant reset |
| CI/CD | GitHub Actions → GitHub Pages |

---

## Project Architecture

```text
├── .github/workflows/
│   └── deploy.yml          # Automated GitHub Pages build & deploy workflow
├── public/
│   ├── 404.html            # Base-path-safe fallback for GitHub Pages
│   └── favicon.svg         # Brand monogram icon
├── src/
│   ├── assets/images/      # Editorial photography bundled cleanly by Vite
│   ├── components/
│   │   ├── ui/             # Modal, ConfirmDialog, EmptyState, PageHeader, BrandMark, StatusText
│   │   ├── AuthLayout.tsx
│   │   └── ErrorBoundary.tsx
│   ├── context/            # AuthContext, DataContext, ThemeContext, ToastContext
│   ├── data/               # Fictional Nigerian SME demo seed data
│   ├── layouts/            # AppLayout (sidebar, mobile drawer, header, reset control)
│   ├── pages/              # Landing, Auth, Dashboard, Customers, Products, Sales, Expenses, Invoices, Reports, Assistant, Settings
│   ├── services/           # localStorage persistence & AI/local assistant client
│   ├── types/              # Shared TypeScript interfaces
│   ├── utils/              # Currency formatting, analytics engine, safe CSV exporter
│   ├── App.tsx             # Route definitions & providers
│   ├── index.css           # Tailwind v4 setup, theme tokens & print rules
│   └── main.tsx            # Application entrypoint
├── server.ts               # Optional Express server with secure /api/assistant proxy
├── vite.config.ts          # Relative/configurable base path & manual chunk splitting
├── .env.example            # Safe environment variable template
├── LICENSE                 # MIT License
└── README.md
```

---

## Local Installation

```bash
# 1. Clone the repository
git clone git@github.com:MrUbaidullah1/Portfolio-for-business-app.git
cd Portfolio-for-business-app

# 2. Install dependencies
npm install

# 3. Copy environment template (optional for static demo)
cp .env.example .env

# 4A. Run full-stack dev server (includes /api/assistant proxy if GEMINI_API_KEY is set)
npm run dev

# 4B. Or run frontend-only Vite dev server (demo mode with local insights fallback)
npm run dev:client
```

### Build & Type-Check

```bash
npm run lint    # TypeScript type-check (tsc --noEmit)
npm run build   # Production static build output to dist/
npm run preview # Preview the production build locally
```

---

## Environment Configuration

See `.env.example`:

- `GEMINI_API_KEY` — **Server-side only.** Read exclusively inside `server.ts` so secrets never enter client bundles. Never prefix with `VITE_`.
- `APP_URL` — Optional hosted application URL.
- `VITE_BASE_PATH` — Optional Vite base path (defaults to `./`). The GitHub Actions workflow automatically sets `VITE_BASE_PATH=/${{ github.event.repository.name }}/`.

---

## Deploying to GitHub Pages

1. Push this project to a GitHub repository with a `main` branch.
2. Open **Repository → Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push to `main` (or manually trigger the workflow under **Actions → Deploy BizFlow to GitHub Pages**).
5. Your public demo will be live at:
   `https://mrubaidullah1.github.io/Portfolio-for-business-app/`

### Important Limitation: Static Hosting vs. Backend Features

GitHub Pages serves **static frontend assets only** and cannot execute `server.ts` or hold private environment variables like `GEMINI_API_KEY`. On GitHub Pages:

- Every business management feature (Dashboard, POS, Inventory, Customers, Expenses, Invoices, Print/PDF, Reports, CSV Exports, Settings, Demo Reset) works **100% client-side** in the visitor's browser.
- The **Business Assistant** automatically falls back to clearly labelled **Local Demo Analysis** computed directly from the active workspace data.
- **No private credentials or production data** are exposed.

If you want to run the **live server-side Gemini AI Assistant** or connect a real multi-user database (Firebase / Supabase / PostgreSQL), deploy on a full-stack platform such as **Vercel** (with serverless `/api/assistant` route), **Render**, **Railway**, or **Google Cloud Run**.

---

## Known Limitations

- Public demo mode persists changes locally in each visitor's browser (`localStorage`), so records do not sync across devices or users.
- Demo authentication does not verify passwords or enforce server-side multi-tenant permissions.
- Printing/PDF export relies on the browser's built-in Print-to-PDF engine (`@media print` A4 stylesheet).
- Currency switching changes symbol/formatting rules directly over entered values rather than converting historical ledger amounts using live FX rates.

---

## Future Improvements

- Real production backend integration with Firebase Authentication + Firestore or Supabase (PostgreSQL + RLS).
- Multi-branch inventory transfers and role-based cashier/manager access.
- Barcode camera scanning on mobile devices.
- Direct WhatsApp / email invoice sharing and payment gateway webhooks (Paystack / Flutterwave).
- Automated end-to-end tests (Playwright) and unit tests (Vitest) for VAT, discount, and stock-deduction logic.

---

## Contributing & Contact

Contributions, bug reports, and feature suggestions are welcome via GitHub Issues and Pull Requests.

- **License:** [MIT](./LICENSE)
- **GitHub:** [@MrUbaidullah1](https://github.com/MrUbaidullah1)
- **Repository:** [Portfolio-for-business-app](https://github.com/MrUbaidullah1/Portfolio-for-business-app)
