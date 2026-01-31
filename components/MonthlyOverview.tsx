"use client";

import type { Expense, RecurringEntry } from "@/lib/types";

interface MonthlyOverviewProps {
    recurringEntries: RecurringEntry[];
    expenses: Expense[];
}

export default function MonthlyOverview({
    recurringEntries,
    expenses,
}: MonthlyOverviewProps) {
    const calculateBalance = () => {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;

        // Filter active recurring entries that apply to current month
        const activeRecurring = recurringEntries.filter((entry) => {
            if (!entry.isActive) return false;

            const startDate = new Date(entry.startDate);
            const startYear = startDate.getFullYear();
            const startMonth = startDate.getMonth() + 1;

            // Check if entry has started
            if (
                startYear > currentYear ||
                (startYear === currentYear && startMonth > currentMonth)
            ) {
                return false;
            }

            // Check if entry has ended
            if (entry.endDate) {
                const endDate = new Date(entry.endDate);
                const endYear = endDate.getFullYear();
                const endMonth = endDate.getMonth() + 1;

                if (
                    endYear < currentYear ||
                    (endYear === currentYear && endMonth < currentMonth)
                ) {
                    return false;
                }
            }

            return true;
        });

        // Calculate total income from recurring entries
        const totalIncome = activeRecurring
            .filter((entry) => entry.type === "income")
            .reduce((sum, entry) => sum + entry.amount, 0);

        // Calculate fixed expenses from recurring entries
        const totalFixedExpenses = activeRecurring
            .filter((entry) => entry.type === "expense")
            .reduce((sum, entry) => sum + entry.amount, 0);

        // Filter expenses for current month
        const currentMonthExpenses = expenses.filter((expense) => {
            const expenseDate = new Date(expense.date);
            return (
                expenseDate.getFullYear() === currentYear &&
                expenseDate.getMonth() + 1 === currentMonth
            );
        });

        // Smart credit card calculation
        // Group expenses by credit card
        const expensesByCard = new Map<number, number>();
        for (const expense of currentMonthExpenses) {
            if (expense.creditCardId) {
                const current = expensesByCard.get(expense.creditCardId) || 0;
                expensesByCard.set(
                    expense.creditCardId,
                    current + expense.amount,
                );
            }
        }

        // Calculate variable expenses with smart deduction
        let totalVariableExpenses = 0;

        // Add cash expenses
        totalVariableExpenses += currentMonthExpenses
            .filter((expense) => expense.paymentMethod === "cash")
            .reduce((sum, expense) => sum + expense.amount, 0);

        // Add credit card expenses with smart deduction
        for (const [cardId, totalExpense] of expensesByCard) {
            // Find recurring installment for this card
            const recurringInstallment = activeRecurring.find(
                (entry) =>
                    entry.type === "expense" &&
                    entry.paymentMethod === "credit_card" &&
                    entry.creditCardId === cardId,
            );

            if (recurringInstallment) {
                // Deduct only the difference (total expense - recurring installment)
                const difference = totalExpense - recurringInstallment.amount;
                totalVariableExpenses += Math.max(0, difference);
            } else {
                // No recurring installment, add full amount
                totalVariableExpenses += totalExpense;
            }
        }

        const balance =
            totalIncome - totalFixedExpenses - totalVariableExpenses;

        return {
            totalIncome,
            totalFixedExpenses,
            totalVariableExpenses,
            balance,
            balancePercentage:
                totalIncome > 0 ? (balance / totalIncome) * 100 : 0,
        };
    };

    const formatCurrency = (amount: number) => {
        return `฿${amount.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const getBalanceColor = (percentage: number) => {
        if (percentage > 30) return "text-green-600";
        if (percentage >= 0) return "text-yellow-600";
        return "text-red-600";
    };

    const getBalanceStatus = (percentage: number) => {
        if (percentage > 30) return "Healthy Budget";
        if (percentage >= 0) return "Caution";
        return "Over Budget";
    };

    const getBalanceBgColor = (percentage: number) => {
        if (percentage > 30) return "bg-green-50 border-green-200";
        if (percentage >= 0) return "bg-yellow-50 border-yellow-200";
        return "bg-red-50 border-red-200";
    };

    const stats = calculateBalance();

    return (
        <div
            className={`p-6 rounded-lg shadow-md border-2 ${getBalanceBgColor(stats.balancePercentage)}`}
        >
            <h2 className="text-2xl font-bold mb-6">Monthly Overview</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600 mb-1">Total Income</p>
                    <p className="text-2xl font-bold text-green-600">
                        {formatCurrency(stats.totalIncome)}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600 mb-1">Fixed Expenses</p>
                    <p className="text-2xl font-bold text-blue-600">
                        {formatCurrency(stats.totalFixedExpenses)}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600 mb-1">
                        Variable Expenses
                    </p>
                    <p className="text-2xl font-bold text-orange-600">
                        {formatCurrency(stats.totalVariableExpenses)}
                    </p>
                </div>

                <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-sm text-gray-600 mb-1">
                        Projected Balance
                    </p>
                    <p
                        className={`text-2xl font-bold ${getBalanceColor(stats.balancePercentage)}`}
                    >
                        {formatCurrency(stats.balance)}
                    </p>
                </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Budget Health</span>
                    <span
                        className={`text-sm font-bold ${getBalanceColor(stats.balancePercentage)}`}
                    >
                        {getBalanceStatus(stats.balancePercentage)}
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                        className={`h-4 rounded-full transition-all ${
                            stats.balancePercentage > 30
                                ? "bg-green-600"
                                : stats.balancePercentage >= 0
                                  ? "bg-yellow-600"
                                  : "bg-red-600"
                        }`}
                        style={{
                            width: `${Math.min(Math.max(stats.balancePercentage, 0), 100)}%`,
                        }}
                    />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                    {stats.balancePercentage.toFixed(1)}% of income remaining
                </p>
            </div>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                    <strong>Smart Calculation:</strong> Credit card expenses are
                    automatically adjusted to avoid double-counting recurring
                    installments.
                </p>
            </div>
        </div>
    );
}
