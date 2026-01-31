"use client";

import { useState } from "react";
import {
    type CreditCard,
    RECURRING_CATEGORIES,
    type RecurringEntry,
} from "@/lib/types";

export default function RecurringEntriesManager({
    recurringEntries,
    creditCards,
    onUpdate,
}: {
    recurringEntries: RecurringEntry[];
    creditCards: CreditCard[];
    onUpdate: () => void;
}) {
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<Partial<RecurringEntry>>({});
    const [showAddForm, setShowAddForm] = useState(false);
    const [newEntry, setNewEntry] = useState({
        type: "income" as "income" | "expense",
        category: "",
        amount: "",
        paymentMethod: "cash" as "cash" | "credit_card",
        creditCardId: "",
        startDate: new Date().toISOString().split("T")[0],
        endDate: "",
        description: "",
    });

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const response = await fetch("/api/recurring", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...newEntry,
                    amount: Number.parseFloat(newEntry.amount),
                    creditCardId:
                        newEntry.paymentMethod === "credit_card" &&
                        newEntry.creditCardId
                            ? Number(newEntry.creditCardId)
                            : null,
                    endDate: newEntry.endDate || null,
                }),
            });

            if (response.ok) {
                setNewEntry({
                    type: "income",
                    category: "",
                    amount: "",
                    paymentMethod: "cash",
                    creditCardId: "",
                    startDate: new Date().toISOString().split("T")[0],
                    endDate: "",
                    description: "",
                });
                setShowAddForm(false);
                onUpdate();
            }
        } catch (error) {
            console.error("Failed to add recurring entry:", error);
        }
    };

    const handleEdit = (entry: RecurringEntry) => {
        setEditingId(entry.id);
        setEditForm(entry);
    };

    const handleSave = async () => {
        if (!editingId) return;

        try {
            const response = await fetch("/api/recurring", {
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
            console.error("Failed to update recurring entry:", error);
        }
    };

    const handleToggleActive = async (entry: RecurringEntry) => {
        try {
            const response = await fetch("/api/recurring", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...entry, isActive: !entry.isActive }),
            });

            if (response.ok) {
                onUpdate();
            }
        } catch (error) {
            console.error("Failed to toggle recurring entry:", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Delete this recurring entry?")) return;

        try {
            const response = await fetch(`/api/recurring?id=${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                onUpdate();
            }
        } catch (error) {
            console.error("Failed to delete recurring entry:", error);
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

    const getRemainingMonths = (endDate: string | null) => {
        if (!endDate) return null;
        const end = new Date(endDate);
        const now = new Date();
        const months =
            (end.getFullYear() - now.getFullYear()) * 12 +
            (end.getMonth() - now.getMonth());
        return months > 0 ? `${months} months remaining` : "Expired";
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Recurring Entries</h2>
                <button
                    type="button"
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                    {showAddForm ? "Cancel" : "Add Entry"}
                </button>
            </div>

            {showAddForm && (
                <form
                    onSubmit={handleAdd}
                    className="mb-6 p-4 border rounded-lg bg-gray-50"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label
                                htmlFor="type"
                                className="block text-sm font-medium mb-1"
                            >
                                Type
                            </label>
                            <select
                                id="type"
                                value={newEntry.type}
                                onChange={(e) =>
                                    setNewEntry({
                                        ...newEntry,
                                        type: e.target.value as
                                            | "income"
                                            | "expense",
                                    })
                                }
                                className="w-full px-3 py-2 border rounded-md"
                            >
                                <option value="income">Income</option>
                                <option value="expense">Expense</option>
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="recurringCategory"
                                className="block text-sm font-medium mb-1"
                            >
                                Category
                            </label>
                            <select
                                id="recurringCategory"
                                value={newEntry.category}
                                onChange={(e) =>
                                    setNewEntry({
                                        ...newEntry,
                                        category: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 border rounded-md"
                                required
                            >
                                <option value="">Select category</option>
                                {RECURRING_CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="recurringAmount"
                                className="block text-sm font-medium mb-1"
                            >
                                Amount (฿)
                            </label>
                            <input
                                id="recurringAmount"
                                type="number"
                                step="0.01"
                                value={newEntry.amount}
                                onChange={(e) =>
                                    setNewEntry({
                                        ...newEntry,
                                        amount: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 border rounded-md"
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="recurringPaymentMethod"
                                className="block text-sm font-medium mb-1"
                            >
                                Payment Method
                            </label>
                            <select
                                id="recurringPaymentMethod"
                                value={newEntry.paymentMethod}
                                onChange={(e) => {
                                    setNewEntry({
                                        ...newEntry,
                                        paymentMethod: e.target.value as
                                            | "cash"
                                            | "credit_card",
                                        creditCardId: "",
                                    });
                                }}
                                className="w-full px-3 py-2 border rounded-md"
                            >
                                <option value="cash">Cash</option>
                                <option value="credit_card">Credit Card</option>
                            </select>
                        </div>

                        {newEntry.paymentMethod === "credit_card" && (
                            <div>
                                <label
                                    htmlFor="recurringCreditCardId"
                                    className="block text-sm font-medium mb-1"
                                >
                                    Credit Card
                                </label>
                                <select
                                    id="recurringCreditCardId"
                                    value={newEntry.creditCardId}
                                    onChange={(e) =>
                                        setNewEntry({
                                            ...newEntry,
                                            creditCardId: e.target.value,
                                        })
                                    }
                                    className="w-full px-3 py-2 border rounded-md"
                                    required
                                >
                                    <option value="">Select card</option>
                                    {creditCards.map((card) => (
                                        <option key={card.id} value={card.id}>
                                            {card.cardName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="startDate"
                                className="block text-sm font-medium mb-1"
                            >
                                Start Date
                            </label>
                            <input
                                id="startDate"
                                type="date"
                                value={newEntry.startDate}
                                onChange={(e) =>
                                    setNewEntry({
                                        ...newEntry,
                                        startDate: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 border rounded-md"
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="endDate"
                                className="block text-sm font-medium mb-1"
                            >
                                End Date (optional)
                            </label>
                            <input
                                id="endDate"
                                type="date"
                                value={newEntry.endDate}
                                onChange={(e) =>
                                    setNewEntry({
                                        ...newEntry,
                                        endDate: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 border rounded-md"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label
                                htmlFor="recurringDescription"
                                className="block text-sm font-medium mb-1"
                            >
                                Description (optional)
                            </label>
                            <input
                                id="recurringDescription"
                                type="text"
                                value={newEntry.description}
                                onChange={(e) =>
                                    setNewEntry({
                                        ...newEntry,
                                        description: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 border rounded-md"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Add Recurring Entry
                    </button>
                </form>
            )}

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b">
                            <th className="text-left py-2">Type</th>
                            <th className="text-left py-2">Category</th>
                            <th className="text-right py-2">Amount</th>
                            <th className="text-left py-2">Payment</th>
                            <th className="text-left py-2">Card</th>
                            <th className="text-left py-2">Period</th>
                            <th className="text-left py-2">Status</th>
                            <th className="text-right py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recurringEntries.map((entry) => (
                            <tr
                                key={entry.id}
                                className={`border-b hover:bg-gray-50 ${!entry.isActive ? "opacity-50" : ""}`}
                            >
                                {editingId === entry.id ? (
                                    <>
                                        <td className="py-2">
                                            <select
                                                value={editForm.type}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        type: e.target.value as
                                                            | "income"
                                                            | "expense",
                                                    })
                                                }
                                                className="w-full px-2 py-1 border rounded text-sm"
                                            >
                                                <option value="income">
                                                    Income
                                                </option>
                                                <option value="expense">
                                                    Expense
                                                </option>
                                            </select>
                                        </td>
                                        <td className="py-2">
                                            <select
                                                value={editForm.category}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        category:
                                                            e.target.value,
                                                    })
                                                }
                                                className="w-full px-2 py-1 border rounded text-sm"
                                            >
                                                {RECURRING_CATEGORIES.map(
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
                                                value={editForm.amount}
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
                                                value={editForm.paymentMethod}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        paymentMethod: e.target
                                                            .value as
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
                                                    {creditCards.map((card) => (
                                                        <option
                                                            key={card.id}
                                                            value={card.id}
                                                        >
                                                            {card.cardName}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <span className="text-gray-400">
                                                    -
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-2">
                                            <div className="flex flex-col gap-1">
                                                <input
                                                    type="date"
                                                    value={editForm.startDate}
                                                    onChange={(e) =>
                                                        setEditForm({
                                                            ...editForm,
                                                            startDate:
                                                                e.target.value,
                                                        })
                                                    }
                                                    className="w-full px-2 py-1 border rounded text-xs"
                                                />
                                                <input
                                                    type="date"
                                                    value={
                                                        editForm.endDate || ""
                                                    }
                                                    onChange={(e) =>
                                                        setEditForm({
                                                            ...editForm,
                                                            endDate:
                                                                e.target
                                                                    .value ||
                                                                null,
                                                        })
                                                    }
                                                    className="w-full px-2 py-1 border rounded text-xs"
                                                    placeholder="No end"
                                                />
                                            </div>
                                        </td>
                                        <td className="py-2">
                                            <span
                                                className={`px-2 py-1 rounded text-xs ${editForm.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
                                            >
                                                {editForm.isActive
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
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
                                        <td className="py-2 capitalize">
                                            {entry.type}
                                        </td>
                                        <td className="py-2">
                                            {entry.category}
                                        </td>
                                        <td className="py-2 text-right font-medium">
                                            {formatCurrency(entry.amount)}
                                        </td>
                                        <td className="py-2 capitalize">
                                            {entry.paymentMethod.replace(
                                                "_",
                                                " ",
                                            )}
                                        </td>
                                        <td className="py-2">
                                            {getCardName(entry.creditCardId)}
                                        </td>
                                        <td className="py-2 text-sm">
                                            <div>
                                                {formatDate(entry.startDate)}
                                            </div>
                                            {entry.endDate && (
                                                <div className="text-xs text-gray-500">
                                                    to{" "}
                                                    {formatDate(entry.endDate)}
                                                    <div className="text-orange-600">
                                                        {getRemainingMonths(
                                                            entry.endDate,
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                        <td className="py-2">
                                            <span
                                                className={`px-2 py-1 rounded text-xs ${entry.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}
                                            >
                                                {entry.isActive
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>
                                        <td className="py-2 text-right">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleEdit(entry)
                                                }
                                                className="text-blue-600 hover:text-blue-800 text-sm mr-2"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleToggleActive(entry)
                                                }
                                                className="text-yellow-600 hover:text-yellow-800 text-sm mr-2"
                                            >
                                                {entry.isActive
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(entry.id)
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
        </div>
    );
}
