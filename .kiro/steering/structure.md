# Project Structure

## Directory Layout

```
├── app/                    # Next.js App Router
│   ├── api/               # API routes (REST endpoints)
│   │   ├── credit-cards/  # Credit card CRUD
│   │   ├── expenses/      # Expense CRUD
│   │   └── recurring/     # Recurring entries CRUD
│   ├── layout.tsx         # Root layout with metadata
│   ├── page.tsx           # Home page (renders Dashboard)
│   └── globals.css        # Global styles + Tailwind
├── components/            # React components
│   ├── Dashboard.tsx      # Main container (orchestrates all components)
│   ├── MonthlyOverview.tsx        # Balance calculation & health indicator
│   ├── AddExpenseForm.tsx         # Quick expense entry form
│   ├── ExpenseList.tsx            # Expense list with inline edit/delete
│   ├── RecurringEntriesManager.tsx # Manage recurring income/expenses
│   └── CreditCardManager.tsx      # Manage credit cards
├── lib/                   # Shared utilities
│   ├── db/
│   │   ├── index.ts       # Database connection (Drizzle client)
│   │   └── schema.ts      # Database schema (tables)
│   └── types.ts           # TypeScript types & constants
└── local.db               # SQLite database file (gitignored)
```

## Architecture Patterns

### API Routes
- All routes in `app/api/{resource}/route.ts`
- REST methods: GET, POST, PUT, DELETE
- See code-standards.md for detailed API conventions

### Components
- Client-side React components with `'use client'` directive
- State management via useState + useEffect
- Parent fetches data, passes to children via props
- Children trigger parent refetch via callbacks

### Database Layer
- Drizzle ORM schema in `lib/db/schema.ts`
- Tables: creditCards, recurringEntries, expenses, monthlySnapshots
- TypeScript types in `lib/types.ts` mirror schema
- Type-safe queries via Drizzle query builder

## Data Models

### Credit Cards
- Card name, expiry (MM/YY), cutoff date (1-31)
- Used for expense tracking and installment payments

### Recurring Entries
- Type: income or expense
- Payment method: cash or credit_card
- Start/end dates for time-limited entries
- Active status for enable/disable

### Expenses
- One-time transactions
- Payment method: cash or credit_card
- Date field for historical tracking

### Monthly Snapshots
- Historical balance tracking (future feature)
- Aggregated income, expenses, balance by month

## Smart Balance Logic

When calculating monthly balance:
1. Sum all recurring income
2. Sum all recurring expenses (including credit card installments)
3. For each expense on a credit card:
   - Check if there's a recurring entry on the same card
   - If yes, deduct only the difference (expense - recurring)
   - If no, deduct full expense amount
4. Calculate: Income - Fixed Expenses - Variable Expenses

This prevents double-counting installments already in fixed costs.
