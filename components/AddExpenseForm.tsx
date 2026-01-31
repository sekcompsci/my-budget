"use client";

import { useState } from "react";
import { type CreditCard, EXPENSE_CATEGORIES } from "@/lib/types";

export default function AddExpenseForm({
    creditCards,
    onExpenseAdded,
}: {
    creditCards: CreditCard[];
    onExpenseAdded: () => void;
}) {
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("");
    const [paymentMethod, setPaymentMethod] = useState<"cash" | "credit_card">(
        "cash",
    );
    const [creditCardId, setCreditCardId] = useState("");
    const [description, setDescription] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || !category) return;

        setIsSubmitting(true);
        try {
            const response = await fetch("/api/expenses", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    amount: Number.parseFloat(amount),
                    category,
                    paymentMethod,
                    creditCardId:
                        paymentMethod === "credit_card" && creditCardId
                            ? Number(creditCardId)
                            : null,
                    description: description || null,
                    date,
                }),
            });

            if (response.ok) {
                setAmount("");
                setCategory("");
                setPaymentMethod("cash");
                setCreditCardId("");
                setDescription("");
                setDate(new Date().toISOString().split("T")[0]);
                onExpenseAdded();
            }
        } catch (error) {
            console.error("Failed to add expense:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Escape") {
            setAmount("");
            setCategory("");
            setPaymentMethod("cash");
            setCreditCardId("");
            setDescription("");
            setDate(new Date().toISOString().split("T")[0]);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            onKeyDown={handleKeyDown}
            className="bg-white p-6 rounded-lg shadow-md"
        >
            <h2 className="text-xl font-semibold mb-4">Add Expense</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label
                        htmlFor="amount"
                        className="block text-sm font-medium mb-1"
                    >
                        Amount (฿)
                    </label>
                    <input
                        id="amount"
                        type="number"
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                        placeholder="0.00"
                        required
                    />
                </div>

                <div>
                    <label
                        htmlFor="category"
                        className="block text-sm font-medium mb-1"
                    >
                        Category
                    </label>
                    <select
                        id="category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                        required
                    >
                        <option value="">Select category</option>
                        {EXPENSE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label
                        htmlFor="paymentMethod"
                        className="block text-sm font-medium mb-1"
                    >
                        Payment Method
                    </label>
                    <select
                        id="paymentMethod"
                        value={paymentMethod}
                        onChange={(e) => {
                            setPaymentMethod(
                                e.target.value as "cash" | "credit_card",
                            );
                            if (e.target.value === "cash") setCreditCardId("");
                        }}
                        className="w-full px-3 py-2 border rounded-md"
                    >
                        <option value="cash">Cash</option>
                        <option value="credit_card">Credit Card</option>
                    </select>
                </div>

                {paymentMethod === "credit_card" && (
                    <div>
                        <label
                            htmlFor="creditCardId"
                            className="block text-sm font-medium mb-1"
                        >
                            Credit Card
                        </label>
                        <select
                            id="creditCardId"
                            value={creditCardId}
                            onChange={(e) => setCreditCardId(e.target.value)}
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
                        htmlFor="date"
                        className="block text-sm font-medium mb-1"
                    >
                        Date
                    </label>
                    <input
                        id="date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                        required
                    />
                </div>

                <div className="md:col-span-2">
                    <label
                        htmlFor="description"
                        className="block text-sm font-medium mb-1"
                    >
                        Description (optional)
                    </label>
                    <input
                        id="description"
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full px-3 py-2 border rounded-md"
                        placeholder="Optional notes"
                    />
                </div>
            </div>

            <div className="mt-4 flex gap-2">
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubmitting ? "Adding..." : "Add Expense"}
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setAmount("");
                        setCategory("");
                        setPaymentMethod("cash");
                        setCreditCardId("");
                        setDescription("");
                        setDate(new Date().toISOString().split("T")[0]);
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                    Clear
                </button>
            </div>

            <p className="text-xs text-gray-500 mt-2">
                Press Enter to submit, Escape to clear
            </p>
        </form>
    );
}
