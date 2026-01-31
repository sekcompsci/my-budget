# Code Standards

## Code Style

### TypeScript

- **Strict mode enabled**: All type checking rules enforced
- **Explicit types**: Prefer explicit return types on functions
- **No `any`**: Use proper types or `unknown` when type is truly unknown
- **Interface vs Type**: Use `type` for data models (matches Drizzle schema)

```typescript
// Good
export type Expense = {
  id: number;
  amount: number;
  category: string;
};

// Avoid
export interface Expense {
  id: number;
  amount: number;
  category: string;
}
```

### React Components

- **Client components**: Always use `'use client'` directive at top of file
- **Functional components**: Use function declarations, not arrow functions
- **Props typing**: Define inline or as separate type

```typescript
'use client';

import { useState } from 'react';

type DashboardProps = {
  userId: number;
  onUpdate: () => void;
};

export default function Dashboard({ userId, onUpdate }: DashboardProps) {
  // Component logic
}
```

### Formatting (Biome)

- **Indentation**: 4 spaces (not tabs)
- **Quotes**: Single quotes for strings
- **Semicolons**: Required
- **Line length**: No strict limit, but keep readable
- **Trailing commas**: Allowed in multiline

```typescript
// Good
const config = {
    name: 'Income Tracker',
    version: '1.0.0',
    features: ['expenses', 'recurring', 'cards'],
};

// Bad (wrong indentation)
const config = {
  name: 'Income Tracker',
  version: '1.0.0',
};
```

### Import Organization

- **Auto-organized**: Biome automatically sorts imports
- **Path alias**: Use `@/` for workspace imports
- **Grouping order**: External packages → Internal modules → Types

```typescript
import { useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { expenses } from '@/lib/db/schema';
import type { Expense } from '@/lib/types';
```

## API Conventions

### Route Structure

- **Location**: `app/api/{resource}/route.ts`
- **Methods**: GET, POST, PUT, DELETE in same file
- **Naming**: Lowercase with hyphens (e.g., `credit-cards`)

### Request/Response Format

#### GET - List Resources

**Request:**
```
GET /api/expenses?year=2026&month=1
```

**Response (200):**
```json
[
  {
    "id": 1,
    "userId": 1,
    "amount": 150.50,
    "category": "Food & Dining",
    "paymentMethod": "cash",
    "creditCardId": null,
    "description": "Lunch",
    "date": "2026-01-15",
    "createdAt": "2026-01-15T10:30:00Z"
  }
]
```

#### POST - Create Resource

**Request:**
```json
POST /api/expenses
Content-Type: application/json

{
  "amount": 150.50,
  "category": "Food & Dining",
  "paymentMethod": "cash",
  "creditCardId": null,
  "description": "Lunch",
  "date": "2026-01-15"
}
```

**Response (200):**
```json
{
  "id": 1,
  "userId": 1,
  "amount": 150.50,
  "category": "Food & Dining",
  "paymentMethod": "cash",
  "creditCardId": null,
  "description": "Lunch",
  "date": "2026-01-15",
  "createdAt": "2026-01-15T10:30:00Z"
}
```

#### PUT - Update Resource

**Request:**
```json
PUT /api/expenses
Content-Type: application/json

{
  "id": 1,
  "amount": 175.00,
  "category": "Food & Dining",
  "paymentMethod": "credit_card",
  "creditCardId": 2,
  "description": "Lunch updated",
  "date": "2026-01-15"
}
```

**Response (200):**
```json
{
  "id": 1,
  "userId": 1,
  "amount": 175.00,
  "category": "Food & Dining",
  "paymentMethod": "credit_card",
  "creditCardId": 2,
  "description": "Lunch updated",
  "date": "2026-01-15",
  "createdAt": "2026-01-15T10:30:00Z"
}
```

#### DELETE - Remove Resource

**Request:**
```
DELETE /api/expenses?id=1
```

**Response (200):**
```json
{
  "success": true
}
```

### Error Responses

**Format:**
```json
{
  "error": "Failed to create expense"
}
```

**Status Codes:**
- `400`: Bad request (missing required fields)
- `404`: Resource not found
- `500`: Server error

**Example:**
```typescript
if (!id) {
    return NextResponse.json(
        { error: 'ID is required' },
        { status: 400 }
    );
}
```

### API Route Template

```typescript
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { tableName } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: Request) {
    try {
        const results = await db.select().from(tableName);
        return NextResponse.json(results);
    } catch (error) {
        console.error('Failed to fetch:', error);
        return NextResponse.json(
            { error: 'Failed to fetch' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const [result] = await db.insert(tableName)
            .values({ ...body, userId: 1 })
            .returning();
        return NextResponse.json(result);
    } catch (error) {
        console.error('Failed to create:', error);
        return NextResponse.json(
            { error: 'Failed to create' },
            { status: 500 }
        );
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, ...updates } = body;
        const [result] = await db.update(tableName)
            .set(updates)
            .where(eq(tableName.id, id))
            .returning();
        return NextResponse.json(result);
    } catch (error) {
        console.error('Failed to update:', error);
        return NextResponse.json(
            { error: 'Failed to update' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        
        if (!id) {
            return NextResponse.json(
                { error: 'ID is required' },
                { status: 400 }
            );
        }
        
        await db.delete(tableName).where(eq(tableName.id, Number(id)));
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to delete:', error);
        return NextResponse.json(
            { error: 'Failed to delete' },
            { status: 500 }
        );
    }
}
```

## Component Patterns

### State Management

```typescript
const [data, setData] = useState<DataType[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
```

### Data Fetching

```typescript
useEffect(() => {
    fetchData();
}, []);

const fetchData = async () => {
    setLoading(true);
    try {
        const res = await fetch('/api/endpoint');
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setData(data);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
        setLoading(false);
    }
};
```

### Form Handling

```typescript
const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    try {
        const res = await fetch('/api/endpoint', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
        });
        
        if (!res.ok) throw new Error('Failed to submit');
        
        // Reset form
        setFormData(initialState);
        
        // Trigger parent refresh
        onUpdate();
    } catch (err) {
        console.error('Submit error:', err);
    }
};
```

### Conditional Rendering

```typescript
if (loading) {
    return <div>Loading...</div>;
}

if (error) {
    return <div>Error: {error}</div>;
}

return <div>{/* Main content */}</div>;
```

## Database Patterns

### Schema Definition

```typescript
export const tableName = sqliteTable('table_name', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').notNull().default(1),
    name: text('name').notNull(),
    amount: real('amount').notNull(),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
});
```

### Query Patterns

```typescript
// Select all
const results = await db.select().from(tableName);

// Select with filter
const results = await db.select()
    .from(tableName)
    .where(eq(tableName.userId, 1));

// Insert
const [result] = await db.insert(tableName)
    .values({ name: 'Test', amount: 100 })
    .returning();

// Update
const [result] = await db.update(tableName)
    .set({ amount: 150 })
    .where(eq(tableName.id, 1))
    .returning();

// Delete
await db.delete(tableName).where(eq(tableName.id, 1));
```

## Naming Conventions

### Files
- **Components**: `PascalCase.tsx` (e.g., `Dashboard.tsx`)
- **API Routes**: `lowercase-hyphen/route.ts` (e.g., `credit-cards/route.ts`)
- **Utilities**: `camelCase.ts` (e.g., `schema.ts`, `types.ts`)
- **Config**: `kebab-case.ts` (e.g., `drizzle.config.ts`)

### Variables & Functions
- **Variables**: `camelCase` (e.g., `totalAmount`, `creditCards`)
- **Functions**: `camelCase` (e.g., `fetchData`, `handleSubmit`)
- **Components**: `PascalCase` (e.g., `Dashboard`, `ExpenseList`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `EXPENSE_CATEGORIES`)

### Database
- **Tables**: `snake_case` (e.g., `credit_cards`, `recurring_entries`)
- **Columns**: `snake_case` (e.g., `user_id`, `created_at`)
- **Enums**: `lowercase` (e.g., `'income'`, `'expense'`)

## Comments

### When to Comment
- Complex business logic (e.g., smart balance calculation)
- Non-obvious workarounds
- TODO items for future improvements

### When NOT to Comment
- Self-explanatory code
- Obvious variable names
- Standard patterns

```typescript
// Good: Explains complex logic
// Deduct only the difference to prevent double-counting installments
const adjustedAmount = expenseAmount - recurringAmount;

// Bad: States the obvious
// Set the amount to 100
const amount = 100;
```

## Testing (Future)

When tests are added:
- **Location**: `__tests__/` or `*.test.ts` next to source
- **Framework**: TBD (likely Vitest or Jest)
- **Coverage**: Focus on business logic and API routes
