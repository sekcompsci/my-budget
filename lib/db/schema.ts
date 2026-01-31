import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Credit Cards
export const creditCards = sqliteTable("credit_cards", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id").notNull().default(1),
    cardName: text("card_name").notNull(),
    expiryDate: text("expiry_date").notNull(), // MM/YY format
    cutoffDate: integer("cutoff_date").notNull(), // 1-31
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

// Recurring income/expenses (salary, rent, installments)
export const recurringEntries = sqliteTable("recurring_entries", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id").notNull().default(1),
    type: text("type", { enum: ["income", "expense"] }).notNull(),
    category: text("category").notNull(),
    amount: real("amount").notNull(),
    paymentMethod: text("payment_method", { enum: ["cash", "credit_card"] })
        .notNull()
        .default("cash"),
    creditCardId: integer("credit_card_id"),
    startDate: text("start_date").notNull(), // YYYY-MM-DD format
    endDate: text("end_date"), // YYYY-MM-DD format, nullable
    description: text("description"),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

// One-time expenses
export const expenses = sqliteTable("expenses", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id").notNull().default(1),
    amount: real("amount").notNull(),
    category: text("category").notNull(),
    paymentMethod: text("payment_method", { enum: ["cash", "credit_card"] })
        .notNull()
        .default("cash"),
    creditCardId: integer("credit_card_id"),
    description: text("description"),
    date: text("date").notNull(), // YYYY-MM-DD format
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
