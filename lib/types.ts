export type CreditCard = {
    id: number;
    userId: number;
    cardName: string;
    expiryDate: string;
    cutoffDate: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};

export type RecurringEntry = {
    id: number;
    userId: number;
    type: "income" | "expense";
    category: string;
    amount: number;
    paymentMethod: "cash" | "credit_card";
    creditCardId: number | null;
    startDate: string;
    endDate: string | null;
    description: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};

export type Expense = {
    id: number;
    userId: number;
    amount: number;
    category: string;
    paymentMethod: "cash" | "credit_card";
    creditCardId: number | null;
    description: string | null;
    date: string;
    createdAt: string;
};

export const EXPENSE_CATEGORIES = [
    "Food & Dining",
    "Transportation",
    "Shopping",
    "Entertainment",
    "Bills & Utilities",
    "Healthcare",
    "Education",
    "Personal Care",
    "Travel",
    "Other",
] as const;

export const RECURRING_CATEGORIES = [
    "Salary",
    "Rent",
    "Loan",
    "Installment",
    "Subscription",
    "Insurance",
    "Other",
] as const;
