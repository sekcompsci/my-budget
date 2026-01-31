# My Budget

A personal finance tracking web app to forecast monthly balance and manage income and expenses with smart credit card tracking.

## Features

### Core Features
- **Monthly Balance Forecast**: Enter salary and fixed costs to see projected remaining balance
- **Credit Card Management**: Add and manage credit cards with expiry dates and billing cut-off dates
- **Smart Balance Calculation**: Automatically prevents double-counting when credit card expenses include recurring installments
- **Recurring Entries**: Set up salary, rent, and loan payments with start/end dates that auto-carry forward
- **Expense Tracking**: Record individual expenses with payment method (cash or credit card)
- **Dashboard Overview**: Visual indicators for budget health (green/yellow/red)
- **Inline Editing**: Quick edit/delete for expenses and recurring entries

### Smart Credit Card Logic
When you have a recurring installment on a credit card (e.g., ฿1,000/month) and add an expense on the same card (e.g., ฿5,000 total payment), the system automatically deducts only the difference (฿4,000) from your balance. This prevents double-counting the installment that's already in your fixed expenses.

### Time-Saving Features
- Predefined category dropdowns
- Auto-focus on amount field
- Date defaults to today
- Keyboard shortcuts (Enter to submit, Escape to clear)
- Inline editing for quick corrections
- Optional description field

## Tech Stack

- **Frontend**: Next.js 16.1 + React 19.2 + TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: SQLite (via Drizzle ORM + better-sqlite3)
- **Code Quality**: Biome (linting & formatting)
- **Deployment**: Cloudflare Pages (ready)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Initialize the database:
```bash
npm run db:push
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Available Scripts

### Development
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server

### Database
- `npm run db:push` - Push schema changes to database
- `npm run db:generate` - Generate migration files
- `npm run db:studio` - Open Drizzle Studio (database GUI)

### Code Quality
- `npm run lint` - Check code with Biome
- `npm run format` - Format code with Biome

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── credit-cards/route.ts # Credit cards API
│   │   ├── recurring/route.ts    # Recurring entries API
│   │   └── expenses/route.ts     # Expenses API
│   └── page.tsx                  # Main page
├── components/
│   ├── Dashboard.tsx             # Main dashboard
│   ├── MonthlyOverview.tsx       # Balance overview with smart calculation
│   ├── AddExpenseForm.tsx        # Add expense form
│   ├── ExpenseList.tsx           # List of expenses with inline editing
│   ├── RecurringEntriesManager.tsx # Manage recurring entries
│   └── CreditCardManager.tsx     # Manage credit cards
├── lib/
│   ├── db/
│   │   ├── schema.ts             # Database schema
│   │   └── index.ts              # Database connection
│   └── types.ts                  # TypeScript types
└── drizzle.config.ts             # Drizzle configuration
```

## Usage Guide

### 1. Add Credit Cards (Optional)
If you use credit cards, add them first:
- Card name (e.g., "Visa Platinum")
- Expiry date (MM/YY format)
- Cut-off date (day of month, 1-31)

### 2. Set Up Recurring Entries
Add your monthly income and fixed expenses:
- **Income**: Salary with start date
- **Expenses**: Rent, loans, installments with start/end dates
- Select payment method (cash or credit card)
- For installments, select the credit card

### 3. Track Daily Expenses
Add expenses as they occur:
- Amount in Thai Baht (฿)
- Category from dropdown
- Payment method (cash or credit card)
- Optional description
- Date (defaults to today)

### 4. Monitor Your Balance
The dashboard shows:
- Total income
- Fixed expenses (from recurring entries)
- Variable expenses (from daily expenses)
- Projected balance with health indicator

## Data Model

### Credit Cards
- Card name, expiry date, cut-off date
- Used for tracking expenses and installments

### Recurring Entries
- Type (income/expense)
- Category, amount, description
- Payment method and credit card (optional)
- Start date and end date (optional)
- Active status

### Expenses
- Amount, category, description
- Payment method and credit card (optional)
- Date

### Monthly Snapshots
- Historical tracking (future feature)
- Total income, expenses, balance by month

## Future Enhancements

### Phase 2
- Historical month/year view with filtering
- Data visualization (charts and graphs)
- Export data to CSV/Excel
- Budget categories with spending limits
- Credit card spending reports by billing cycle
- Alerts for upcoming credit card cut-off dates

### Phase 3
- Multi-user support with authentication
- User accounts and profiles

### Phase 4
- Mobile responsive improvements
- Progressive Web App (PWA)

### Phase 5
- Bank account integration
- Automatic transaction import
- Receipt scanning

## Deployment to Cloudflare

Coming soon - instructions for deploying to Cloudflare Pages with D1 database.

## Documentation

- **REQUIREMENTS.md** - Full requirements and specifications

## License

Private project for personal use.
