import { and, desc, eq, gte, lte } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { expenses } from "@/lib/db/schema";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const year = searchParams.get("year");
        const month = searchParams.get("month");

        const query = db.select().from(expenses).orderBy(desc(expenses.date));

        if (year && month) {
            const startDate = `${year}-${month.padStart(2, "0")}-01`;
            const endDate = `${year}-${month.padStart(2, "0")}-31`;
            const results = await query.where(
                and(gte(expenses.date, startDate), lte(expenses.date, endDate)),
            );
            return NextResponse.json(results);
        }

        const results = await query;
        return NextResponse.json(results);
    } catch (error) {
        console.error("Failed to fetch expenses:", error);
        return NextResponse.json(
            { error: "Failed to fetch expenses" },
            { status: 500 },
        );
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            amount,
            category,
            paymentMethod,
            creditCardId,
            description,
            date,
        } = body;

        const [expense] = await db
            .insert(expenses)
            .values({
                amount,
                category,
                paymentMethod: paymentMethod || "cash",
                creditCardId: creditCardId || null,
                description,
                date,
                userId: 1,
            })
            .returning();

        return NextResponse.json(expense);
    } catch (error) {
        console.error("Failed to create expense:", error);
        return NextResponse.json(
            { error: "Failed to create expense" },
            { status: 500 },
        );
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const {
            id,
            amount,
            category,
            paymentMethod,
            creditCardId,
            description,
            date,
        } = body;

        const [expense] = await db
            .update(expenses)
            .set({
                amount,
                category,
                paymentMethod,
                creditCardId,
                description,
                date,
            })
            .where(eq(expenses.id, id))
            .returning();

        return NextResponse.json(expense);
    } catch (error) {
        console.error("Failed to update expense:", error);
        return NextResponse.json(
            { error: "Failed to update expense" },
            { status: 500 },
        );
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { error: "ID is required" },
                { status: 400 },
            );
        }

        await db.delete(expenses).where(eq(expenses.id, Number(id)));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Failed to delete expense:", error);
        return NextResponse.json(
            { error: "Failed to delete expense" },
            { status: 500 },
        );
    }
}
