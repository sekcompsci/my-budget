# My Budget - Requirements Document

## Project Overview

A personal finance tracking web application to forecast monthly balance and manage income and expenses.

## MVP Scope

Focus on essential features only for the initial release.

---

## Core Functionality

### 1. Monthly Balance Forecast
- User enters monthly salary (income) in Thai Baht (฿)
- User enters fixed costs (rent, loan payments, installments) in Thai Baht (฿)
- System calculates projected remaining balance for current month
- Formula: `Balance = Salary - Fixed Costs - Variable Expenses`
- All amounts displayed with Thai Baht currency symbol (฿)
- Smart credit card calculation:
  - If expense uses same credit card as recurring entry (e.g., installment)
  - Only deduct the difference from projected balance
  - Example: Recurring installment ฿1,000 on UOB Premier + Expense ฿5,000 on UOB Premier = Deduct only ฿4,000
  - This prevents double-counting when total credit card payment includes the installment

### 2. Expense Tracking
- User can manually add individual expenses in Thai Baht (฿)
- User can edit existing expenses (amount, category, payment method, credit card, description, date)
- User can delete expenses
- Each expense includes:
  - Amount (Thai Baht)
  - Category (dropdown selection from predefined list)
  - Payment Method (dropdown: Cash or Credit Card)
  - Credit Card (dropdown: if payment method is Credit Card)
  - Description (optional)
  - Date (defaults to today)
- Expenses are recorded throughout the month
- Time-saving features:
  - Predefined categories minimize typing errors
  - Payment method dropdown for quick selection
  - Credit card selector appears only when Credit Card is selected
  - Date auto-fills to current date
  - Description is optional (skip if not needed)
  - Quick add form stays on same page (no navigation)
  - Inline editing for quick corrections

### 3. Recurring Entries
- Salary, rent, and loan payments are typically the same each month
- User should NOT need to re-enter these values every month
- System auto-carries forward recurring entries
- User can edit recurring entries (amount, category, payment method, credit card, description, start date, end date)
- User can activate/deactivate recurring entries
- User can delete recurring entries
- Each recurring entry includes:
  - Payment method (Cash or Credit Card)
  - Credit card selection (if payment method is Credit Card)
  - Start Date (when this recurring entry begins)
  - End Date (optional - when this recurring entry stops)
- Changes to recurring entries apply to current and future months
- System automatically:
  - Starts applying recurring entry from Start Date
  - Stops applying recurring entry after End Date (if specified)
  - Useful for time-limited installments or temporary expenses

### 4. Credit Card Management
- User can add and manage credit cards
- Each credit card includes:
  - Card Name (e.g., "Visa Platinum", "Mastercard Gold")
  - Expiry Date (MM/YY format with smart validation)
    - Auto-formats as you type (e.g., type "1225" → becomes "12/25")
    - Month validation: 01-12 only (rejects 00, 13+)
    - Year validation: 01-99 only (rejects 00)
    - Auto-prepends "0" for single-digit months 2-9 (type "2" → becomes "02")
    - Backspace works naturally (can delete "/" and all characters)
  - Cut-off Date (day of month, 1-31)
    - Manual number input with validation
    - Only accepts values 1-31
    - Rejects invalid input immediately
- Credit cards can be selected when recording expenses
- System can track expenses by credit card
- Cut-off date helps track billing cycles
- Smart balance calculation:
  - When adding expense on same credit card as recurring entry
  - System automatically deducts only the difference
  - Prevents double-counting of installment payments
  - Example: ฿1,000 recurring installment + ฿5,000 total payment = ฿4,000 deducted from balance

### 4. Historical View
- User can view income and expense history from past months
- User can view income and expense history from past years
- Ability to browse and review historical data
- Filter expenses by credit card

---

## Input Validation & UX Enhancements

### Credit Card Expiry Date
- **Auto-Formatting**: Automatically adds "/" after month digits
  - User types: "1225" → System displays: "12/25"
- **Smart Month Input**: 
  - Typing "2" → Auto-prepends to "02"
  - Typing "12" → Stays as "12"
  - Typing "13" → Rejected (invalid month)
- **Month Validation**: Only accepts 01-12
  - Rejects: 00, 13, 14, 15, etc.
- **Year Validation**: Only accepts 01-99
  - Rejects: 00
  - Accepts: 01-99
- **Natural Editing**: Backspace works normally
  - Can delete "/" character
  - Can delete all characters
  - Example: "12/25" → backspace → "12/2" → backspace → "12"

### Credit Card Cut-off Date
- **Input Type**: Manual number entry
- **Range Validation**: Only accepts 1-31
  - Rejects: 0, 32, 33, negative numbers
- **Real-time Validation**: Invalid input rejected immediately
- **HTML5 + JavaScript**: Dual validation for reliability

### Expense Amount
- **Format**: Decimal number with 2 decimal places
- **Currency**: Thai Baht (฿)
- **Validation**: Must be positive number

### Date Fields
- **Format**: DD/MM/YYYY (Thai standard)
- **Default**: Current date
- **Input**: Calendar picker for easy selection

---

## User Experience

### Single User (MVP)
- Application designed for single user initially
- Architecture should support multi-user expansion in the future

### Interface Type
- Form-based interface (simple and functional)
- No complex visualizations required for MVP

### Dashboard Requirements
- Display current month's projected balance
- Show recent expenses list with edit/delete actions
- Quick "Add Expense" button for easy access
- Visual indicator for budget health:
  - Green: Healthy budget (>30% remaining)
  - Yellow: Caution (0-30% remaining)
  - Red: Over budget (negative balance)
- Time-saving features:
  - Inline expense form (no modal/popup needed)
  - Form clears after submission for quick consecutive entries
  - Recent expenses visible while adding new ones
  - Keyboard shortcuts: Enter to submit, Escape to clear
  - Click on expense to edit inline
  - Quick delete button on each expense
- Credit card management section:
  - View all registered credit cards
  - Add/edit credit card details with smart validation
  - Expiry date auto-formats as you type (MM/YY)
  - Cut-off date validates 1-31 range
  - See upcoming cut-off dates
  - Edit and delete cards inline
- Recurring entries management:
  - View all recurring entries
  - Edit amounts and details inline (including start/end dates)
  - Activate/deactivate entries
  - Delete entries
  - Visual indicator for entries with end dates (e.g., "3 months remaining")

---

## Technical Stack

### Framework & Language
- **Frontend**: Next.js with React
- **Language**: JavaScript/TypeScript
- **Styling**: Tailwind CSS

### Database
- **Current**: SQLite with Drizzle ORM
- **Future**: PostgreSQL (migration planned)
- **ORM**: Drizzle ORM (for database abstraction and easy migration)

### Deployment
- **Platform**: Cloudflare Pages
- **Database**: Cloudflare D1 (SQLite-based, serverless)

---

## Data Model

### Credit Cards
- ID
- User ID (for future multi-user support)
- Card Name (e.g., "Visa Platinum", "Mastercard Gold")
- Expiry Date (MM/YY format)
  - Validation: Month 01-12, Year 01-99
  - Auto-formatting: Adds "/" automatically after month
  - Smart input: Auto-prepends "0" for months 2-9
  - User-friendly: Backspace works naturally
- Cut-off Date (day of month, 1-31)
  - Validation: Only accepts integers 1-31
  - Input type: Manual number entry
- Active status
- Created/Updated timestamps

### Recurring Entries
- ID
- User ID (for future multi-user support)
- Type (income/expense)
- Category (salary, rent, loan, installment, etc.)
- Amount
- Payment Method (cash/credit_card)
- Credit Card ID (foreign key, nullable)
- Start Date (date when recurring entry begins)
- End Date (optional - date when recurring entry stops, nullable)
- Description (optional)
- Active status
- Created/Updated timestamps
- Note: When type is "expense" and payment method is "credit_card", this represents a recurring installment payment
- System logic:
  - Only apply recurring entry to months between Start Date and End Date
  - If End Date is null, recurring entry continues indefinitely
  - Useful for installment plans with fixed duration (e.g., 12-month phone payment)

### Expenses
- ID
- User ID
- Amount
- Category
- Payment Method (cash/credit_card)
- Credit Card ID (foreign key, nullable)
- Description (optional)
- Date
- Created timestamp
- Note: When payment method is "credit_card", system checks for recurring entries on same card and deducts only the difference from balance

### Monthly Snapshots (for historical tracking)
- ID
- User ID
- Year
- Month
- Total Income
- Total Fixed Expenses
- Total Variable Expenses
- Balance
- Created timestamp
- Calculation Logic:
  - For each credit card with recurring entries (installments)
  - Sum all expenses on that card for the month
  - Subtract recurring entry amount for that card
  - Add the difference to variable expenses
  - This prevents double-counting installments already in fixed expenses

---

## Future Enhancements (Post-MVP)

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
- Data privacy and security

### Phase 4
- Mobile responsive improvements
- Progressive Web App (PWA)
- Offline support

### Phase 5
- Bank account integration (API)
- Automatic transaction import
- Receipt scanning and OCR

---

## Non-Functional Requirements

### Performance
- Fast page load times (<2 seconds)
- Responsive UI interactions
- Optimized for Cloudflare edge network

### Localization
- Currency: Thai Baht (฿)
- Number format: Thai locale (e.g., 1,000.00)
- Date format: DD/MM/YYYY (Thai standard)

### Security
- Prepared for future authentication implementation
- Data validation on all inputs
- SQL injection prevention (via ORM)

### Scalability
- Database schema supports multiple users
- Architecture allows for future feature additions
- Easy migration from SQLite to PostgreSQL

### Maintainability
- Clean code structure
- TypeScript for type safety
- Component-based architecture
- Clear separation of concerns (API routes, components, database)

---

## Success Criteria

### MVP Success Metrics
1. User can set up recurring income and expenses
2. User can add daily expenses in <30 seconds
3. User can edit/delete expenses and recurring entries easily
4. Dashboard shows accurate balance calculation
5. No need to re-enter recurring entries each month
6. Application runs smoothly on Cloudflare
7. Credit card expenses correctly calculate difference from recurring installments
8. No double-counting of installment payments in balance

### User Experience Goals
- Simple and intuitive interface
- Minimal clicks to add an expense
- Clear visual feedback on budget status
- Fast and responsive

---

## Out of Scope (MVP)

- User authentication/login
- Multiple user accounts
- Bank integrations
- Mobile app (native)
- Advanced reporting and analytics
- Budget recommendations/AI features
- Shared accounts (family/team)
- Notifications and reminders

---

## Development Notes

### Database Migration Strategy
- Start with SQLite for simplicity
- Use Drizzle ORM for database abstraction
- Migration to PostgreSQL requires:
  - Update connection configuration
  - Run schema migration
  - Minimal code changes (thanks to ORM)

### Deployment Strategy
- Local development: SQLite (better-sqlite3)
- Production: Cloudflare D1 (SQLite-compatible)
- Future: Option to use Neon/Supabase (PostgreSQL)

---

## Timeline Estimate

- **MVP Development**: Completed ✅
- **Testing & Refinement**: 1-2 weeks
- **Cloudflare Deployment**: 1 week
- **Phase 2 Features**: 2-4 weeks

---

## Questions & Decisions Log

### Decided
- ✅ Tech Stack: Next.js + Drizzle + D1
- ✅ Single user for MVP
- ✅ Form-based interface
- ✅ Manual data entry (no bank integration)
- ✅ SQLite for development, D1 for production

### To Be Decided
- [x] Specific categories for expenses (predefined dropdown)
- [ ] Date range for historical view
- [ ] Export format preferences
- [ ] Authentication method for multi-user (Phase 3)

### Predefined Expense Categories
- Food & Dining
- Transportation
- Shopping
- Entertainment
- Bills & Utilities
- Healthcare
- Education
- Personal Care
- Travel
- Other

### Quick Entry Optimizations
- Amount field: Auto-focus on page load
- Category dropdown: Most frequently used categories appear first
- Payment Method dropdown: Cash or Credit Card selection
- Credit Card dropdown: Appears only when Credit Card is selected
- Date field: Defaults to today, calendar picker for past dates
- Description: Optional, can be skipped entirely
- Submit: Enter key submits form
- Clear: Escape key clears form
- Validation: Real-time feedback (no waiting for submit)

### Payment Methods
- Cash
- Credit Card (with card selection)

---

## Contact & Feedback

Document maintained by: [Sirawit Moonrinta]
Last updated: January 31, 2026
Version: 1.0 (MVP)
