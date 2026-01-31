"use client";

import { useCallback, useEffect, useState } from "react";
import { type CreditCard, EXPENSE_CATEGORIES, type Expense } from "@/lib/types";

export default function ExpenseList({
    expenses,
    onUpdate,
}: {
    expenses: Expense[];
    onUpdate: () => void;
}) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<Partial<Expense>>({});
    const [creditCards, setCreditCards] = useState<CreditCard[]>([]);

    const fetchCreditCards = useCallback(async () => {
        try {
            const response = await fetch("/api/credit-cards");
            const data = await response.json();
            setCreditCards(data);
        } catch (error) {
            console.error("Failed to fetch credit cards:", error);
        }
    }, []);

    useEffect(() => {
        fetchCreditCards();
    }, [fetchCreditCards]);

    const handleEdit = (expense: Expense) => {
        setEditingId(expense.id);
        setEditForm(expense);
    };

    const handleSave = async () => {
        if (!editingId) return;

        try {
            const response = await fetch("/api/expenses", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editForm),
            });

            if (response.ok) {
                setEditingId(null);
                setEditForm({});
                onUpdate();
            }
        } catch (error) {
            console.error("Failed to update expense:", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Delete this expense?")) return;

        try {
            const response = await fetch(`/api/expenses?id=${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                onUpdate();
            }
        } catch (error) {
            console.error("Failed to delete expense:", error);
        }
    };

    const formatCurrency = (amount: number) => {
        return `฿${amount.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString("th-TH", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    };

    const getCardName = (cardId: number | null) => {
        if (!cardId) return "-";
        const card = creditCards.find((c) => c.id === cardId);
        return card?.cardName || "-";
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-4">Recent Expenses</h2>

            {expenses.length === 0 ? (
                <p className="text-gray-500">No expenses yet</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b">
                                <th className="text-left py-2">Date</th>
                                <th className="text-left py-2">Category</th>
                                <th className="text-right py-2">Amount</th>
                                <th className="text-left py-2">Payment</th>
                                <th className="text-left py-2">Card</th>
                                <th className="text-left py-2">Description</th>
                                <th className="text-right py-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenses.map((expense) => (
                                <tr
                                    key={expense.id}
                                    className="border-b hover:bg-gray-50"
                                >
                                    {editingId === expense.id ? (
                                        <>
                                            <td className="py-2">
                                                <input
                                                    type="date"
                                                    value={editForm.date || ""}
                                                    onChange={(e) =>
                                                        setEditForm({
                                                            ...editForm,
                                                            date: e.target
                                                                .value,
                                                        })
                                                    }
                                                    className="w-full px-2 py-1 border rounded text-sm"
                                                />
                                            </td>
                                            <td className="py-2">
                                                <select
                                                    value={
                                                        editForm.category || ""
                                                    }
                                                    onChange={(e) =>
                                                        setEditForm({
                                                            ...editForm,
                                                            category:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="w-full px-2 py-1 border rounded text-sm"
                                                >
                                                    {EXPENSE_CATEGORIES.map(
                                                        (cat) => (
                                                            <option
                                                                key={cat}
                                                                value={cat}
                                                            >
                                                                {cat}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </td>
                                            <td className="py-2">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    value={
                                                        editForm.amount || ""
                                                    }
                                                    onChange={(e) =>
                                                        setEditForm({
                                                            ...editForm,
                                                            amount: Number.parseFloat(
                                                                e.target.value,
                                                            ),
                                                        })
                                                    }
                                                    className="w-full px-2 py-1 border rounded text-sm text-right"
                                                />
                                            </td>
                                            <td className="py-2">
                                                <select
                                                    value={
                                                        editForm.paymentMethod ||
                                                        "cash"
                                                    }
                                                    onChange={(e) =>
                                                        setEditForm({
                                                            ...editForm,
                                                            paymentMethod: e
                                                                .target.value as
                                                                | "cash"
                                                                | "credit_card",
                                                        })
                                                    }
                                                    className="w-full px-2 py-1 border rounded text-sm"
                                                >
                                                    <option value="cash">
                                                        Cash
                                                    </option>
                                                    <option value="credit_card">
                                                        Credit Card
                                                    </option>
                                                </select>
                                            </td>
                                            <td className="py-2">
                                                {editForm.paymentMethod ===
                                                "credit_card" ? (
                                                    <select
                                                        value={
                                                            editForm.creditCardId ||
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            setEditForm({
                                                                ...editForm,
                                                                creditCardId:
                                                                    Number(
                                                                        e.target
                                                                            .value,
                                                                    ),
                                                            })
                                                        }
                                                        className="w-full px-2 py-1 border rounded text-sm"
                                                    >
                                                        <option value="">
                                                            Select card
                                                        </option>
                                                        {creditCards.map(
                                                            (card) => (
                                                                <option
                                                                    key={
                                                                        card.id
                                                                    }
                                                                    value={
                                                                        card.id
                                                                    }
                                                                >
                                                                    {
                                                                        card.cardName
                                                                    }
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                ) : (
                                                    <span className="text-gray-400">
                                                        -
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-2">
                                                <input
                                                    type="text"
                                                    value={
                                                        editForm.description ||
                                                        ""
                                                    }
                                                    onChange={(e) =>
                                                        setEditForm({
                                                            ...editForm,
                                                            description:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="w-full px-2 py-1 border rounded text-sm"
                                                />
                                            </td>
                                            <td className="py-2 text-right">
                                                <button
                                                    type="button"
                                                    onClick={handleSave}
                                                    className="text-green-600 hover:text-green-800 text-sm mr-2"
                                                >
                                                    Save
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingId(null);
                                                        setEditForm({});
                                                    }}
                                                    className="text-gray-600 hover:text-gray-800 text-sm"
                                                >
                                                    Cancel
                                                </button>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="py-2">
                                                {formatDate(expense.date)}
                                            </td>
                                            <td className="py-2">
                                                {expense.category}
                                            </td>
                                            <td className="py-2 text-right font-medium">
                                                {formatCurrency(expense.amount)}
                                            </td>
                                            <td className="py-2 capitalize">
                                                {expense.paymentMethod.replace(
                                                    "_",
                                                    " ",
                                                )}
                                            </td>
                                            <td className="py-2">
                                                {getCardName(
                                                    expense.creditCardId,
                                                )}
                                            </td>
                                            <td className="py-2 text-gray-600">
                                                {expense.description || "-"}
                                            </td>
                                            <td className="py-2 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleEdit(expense)
                                                    }
                                                    className="text-blue-600 hover:text-blue-800 text-sm mr-2"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(expense.id)
                                                    }
                                                    className="text-red-600 hover:text-red-800 text-sm"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
