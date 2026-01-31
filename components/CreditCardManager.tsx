"use client";

import { useState } from "react";
import type { CreditCard } from "@/lib/types";

export default function CreditCardManager({
    creditCards,
    onUpdate,
}: {
    creditCards: CreditCard[];
    onUpdate: () => void;
}) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<Partial<CreditCard>>({});
    const [newCard, setNewCard] = useState({
        cardName: "",
        expiryDate: "",
        cutoffDate: "",
    });

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const response = await fetch("/api/credit-cards", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...newCard,
                    cutoffDate: Number.parseInt(newCard.cutoffDate, 10),
                }),
            });

            if (response.ok) {
                setNewCard({ cardName: "", expiryDate: "", cutoffDate: "" });
                setShowAddForm(false);
                onUpdate();
            }
        } catch (error) {
            console.error("Failed to add credit card:", error);
        }
    };

    const handleCutoffDateChange = (value: string) => {
        const num = Number.parseInt(value, 10);
        if (value === "" || (num >= 1 && num <= 31)) {
            setNewCard({ ...newCard, cutoffDate: value });
        }
    };

    const handleEditCutoffDateChange = (value: string) => {
        const num = Number.parseInt(value, 10);
        if (value === "" || (num >= 1 && num <= 31)) {
            setEditForm({ ...editForm, cutoffDate: num });
        }
    };

    const handleExpiryDateChange = (value: string) => {
        // Remove any non-digit characters except when user is deleting
        const digitsOnly = value.replace(/\D/g, "");

        // Allow empty or just deleting
        if (digitsOnly === "") {
            setNewCard({ ...newCard, expiryDate: "" });
            return;
        }

        // Validate month (01-12)
        if (digitsOnly.length >= 1) {
            const month = Number.parseInt(digitsOnly.slice(0, 2), 10);
            if (
                digitsOnly.length === 1 &&
                Number.parseInt(digitsOnly, 10) > 1
            ) {
                // If first digit is > 1, auto-prepend 0
                const formatted = `0${digitsOnly[0]}`;
                setNewCard({ ...newCard, expiryDate: formatted });
                return;
            }
            if (digitsOnly.length >= 2 && month > 12) {
                // Invalid month, don't update
                return;
            }
        }

        // Validate year (01-99)
        if (digitsOnly.length > 2) {
            const year = Number.parseInt(digitsOnly.slice(2, 4), 10);
            if (year === 0 || year > 99) {
                // Invalid year, don't update
                return;
            }
        }

        // Auto-format with slash
        let formatted = digitsOnly;
        if (digitsOnly.length >= 3) {
            formatted = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}`;
        }

        // Limit to MM/YY format (5 characters)
        if (formatted.length <= 5) {
            setNewCard({ ...newCard, expiryDate: formatted });
        }
    };

    const handleEditExpiryDateChange = (value: string) => {
        // Remove any non-digit characters except when user is deleting
        const digitsOnly = value.replace(/\D/g, "");

        // Allow empty or just deleting
        if (digitsOnly === "") {
            setEditForm({ ...editForm, expiryDate: "" });
            return;
        }

        // Validate month (01-12)
        if (digitsOnly.length >= 1) {
            const month = Number.parseInt(digitsOnly.slice(0, 2), 10);
            if (
                digitsOnly.length === 1 &&
                Number.parseInt(digitsOnly, 10) > 1
            ) {
                // If first digit is > 1, auto-prepend 0
                const formatted = `0${digitsOnly[0]}`;
                setEditForm({ ...editForm, expiryDate: formatted });
                return;
            }
            if (digitsOnly.length >= 2 && month > 12) {
                // Invalid month, don't update
                return;
            }
        }

        // Validate year (01-99)
        if (digitsOnly.length > 2) {
            const year = Number.parseInt(digitsOnly.slice(2, 4), 10);
            if (year === 0 || year > 99) {
                // Invalid year, don't update
                return;
            }
        }

        // Auto-format with slash
        let formatted = digitsOnly;
        if (digitsOnly.length >= 3) {
            formatted = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}`;
        }

        // Limit to MM/YY format (5 characters)
        if (formatted.length <= 5) {
            setEditForm({ ...editForm, expiryDate: formatted });
        }
    };

    const handleEdit = (card: CreditCard) => {
        setEditingId(card.id);
        setEditForm(card);
    };

    const handleSave = async () => {
        if (!editingId) return;

        try {
            const response = await fetch("/api/credit-cards", {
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
            console.error("Failed to update credit card:", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Delete this credit card?")) return;

        try {
            const response = await fetch(`/api/credit-cards?id=${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                onUpdate();
            }
        } catch (error) {
            console.error("Failed to delete credit card:", error);
        }
    };

    const getNextCutoffDate = (cutoffDay: number) => {
        const now = new Date();
        const currentDay = now.getDate();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        let nextMonth = currentMonth;
        let nextYear = currentYear;

        if (currentDay >= cutoffDay) {
            nextMonth += 1;
            if (nextMonth > 11) {
                nextMonth = 0;
                nextYear += 1;
            }
        }

        const nextDate = new Date(nextYear, nextMonth, cutoffDay);
        return nextDate.toLocaleDateString("th-TH", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Credit Cards</h2>
                <button
                    type="button"
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                >
                    {showAddForm ? "Cancel" : "Add Card"}
                </button>
            </div>

            {showAddForm && (
                <form
                    onSubmit={handleAdd}
                    className="mb-6 p-4 border rounded-lg bg-gray-50"
                >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label
                                htmlFor="cardName"
                                className="block text-sm font-medium mb-1"
                            >
                                Card Name
                            </label>
                            <input
                                id="cardName"
                                type="text"
                                value={newCard.cardName}
                                onChange={(e) =>
                                    setNewCard({
                                        ...newCard,
                                        cardName: e.target.value,
                                    })
                                }
                                className="w-full px-3 py-2 border rounded-md"
                                placeholder="e.g., Visa Platinum"
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="expiryDate"
                                className="block text-sm font-medium mb-1"
                            >
                                Expiry Date (MM/YY)
                            </label>
                            <input
                                id="expiryDate"
                                type="text"
                                value={newCard.expiryDate}
                                onChange={(e) =>
                                    handleExpiryDateChange(e.target.value)
                                }
                                className="w-full px-3 py-2 border rounded-md"
                                placeholder="MM/YY"
                                maxLength={5}
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="cutoffDate"
                                className="block text-sm font-medium mb-1"
                            >
                                Cut-off Date (1-31)
                            </label>
                            <input
                                id="cutoffDate"
                                type="number"
                                min="1"
                                max="31"
                                value={newCard.cutoffDate}
                                onChange={(e) =>
                                    handleCutoffDateChange(e.target.value)
                                }
                                className="w-full px-3 py-2 border rounded-md"
                                placeholder="Enter day 1-31"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Add Credit Card
                    </button>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {creditCards.map((card) => (
                    <div
                        key={card.id}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                        {editingId === card.id ? (
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    value={editForm.cardName}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            cardName: e.target.value,
                                        })
                                    }
                                    className="w-full px-2 py-1 border rounded text-sm"
                                />
                                <div>
                                    <input
                                        type="text"
                                        value={editForm.expiryDate}
                                        onChange={(e) =>
                                            handleEditExpiryDateChange(
                                                e.target.value,
                                            )
                                        }
                                        className="w-full px-2 py-1 border rounded text-sm"
                                        placeholder="MM/YY"
                                        maxLength={5}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Auto-formats as you type
                                    </p>
                                </div>
                                <input
                                    type="number"
                                    min="1"
                                    max="31"
                                    value={editForm.cutoffDate}
                                    onChange={(e) =>
                                        handleEditCutoffDateChange(
                                            e.target.value,
                                        )
                                    }
                                    className="w-full px-2 py-1 border rounded text-sm"
                                    placeholder="Day 1-31"
                                />
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={handleSave}
                                        className="flex-1 px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                                    >
                                        Save
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingId(null);
                                            setEditForm({});
                                        }}
                                        className="flex-1 px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <h3 className="font-semibold text-lg mb-2">
                                    {card.cardName}
                                </h3>
                                <div className="text-sm text-gray-600 space-y-1">
                                    <p>Expires: {card.expiryDate}</p>
                                    <p>Cut-off: Day {card.cutoffDate}</p>
                                    <p className="text-orange-600">
                                        Next:{" "}
                                        {getNextCutoffDate(card.cutoffDate)}
                                    </p>
                                </div>
                                <div className="mt-3 flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => handleEdit(card)}
                                        className="flex-1 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(card.id)}
                                        className="flex-1 px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>

            {creditCards.length === 0 && !showAddForm && (
                <p className="text-gray-500 text-center py-8">
                    No credit cards added yet
                </p>
            )}
        </div>
    );
}
