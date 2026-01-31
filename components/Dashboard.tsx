"use client";

import { useEffect, useState } from "react";
import type { CreditCard, Expense, RecurringEntry } from "@/lib/types";
import AddExpenseForm from "./AddExpenseForm";
import CreditCardManager from "./CreditCardManager";
import ExpenseList from "./ExpenseList";
import MonthlyOverview from "./MonthlyOverview";
import RecurringEntriesManager from "./RecurringEntriesManager";

export default function Dashboard() {
    const [data, setData] = useState<{
        recurringEntries: RecurringEntry[];
        expenses: Expense[];
        creditCards: CreditCard[];
    }>({
        recurringEntries: [],
        expenses: [],
        creditCards: [],
    });
    const [loading, setLoading] = useState(true);
    const [isFetching, setIsFetching] = useState(false);

    const fetchData = async () => {
        if (isFetching) return;
        
        setIsFetching(true);
        setLoading(true);
        try {
            const [recurringRes, expensesRes, cardsRes] = await Promise.all([
                fetch("/api/recurring"),
                fetch("/api/expenses"),
                fetch("/api/credit-cards"),
            ]);

            const [recurringData, expensesData, cardsData] = await Promise.all([
                recurringRes.json(),
                expensesRes.json(),
                cardsRes.json(),
            ]);

            setData({
                recurringEntries: recurringData,
                expenses: expensesData,
                creditCards: cardsData,
            });
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
            setIsFetching(false);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                <header className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900">
                        My Budget
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Track your finances and forecast your monthly balance
                    </p>
                </header>

                <MonthlyOverview
                    recurringEntries={data.recurringEntries}
                    expenses={data.expenses}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AddExpenseForm
                        creditCards={data.creditCards}
                        onExpenseAdded={fetchData}
                    />
                    <CreditCardManager
                        creditCards={data.creditCards}
                        onUpdate={fetchData}
                    />
                </div>

                <ExpenseList expenses={data.expenses} onUpdate={fetchData} />

                <RecurringEntriesManager
                    recurringEntries={data.recurringEntries}
                    creditCards={data.creditCards}
                    onUpdate={fetchData}
                />
            </div>
        </div>
    );
}
