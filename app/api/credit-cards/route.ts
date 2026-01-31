import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { creditCards } from "@/lib/db/schema";

export async function GET() {
    try {
        const cards = await db
            .select()
            .from(creditCards)
            .where(eq(creditCards.isActive, true));
        return NextResponse.json(cards);
    } catch (error) {
        console.error("Failed to fetch credit cards:", error);
        return NextResponse.json(
            { error: "Failed to fetch credit cards" },
            { status: 500 },
        );
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { cardName, expiryDate, cutoffDate } = body;

        const [card] = await db
            .insert(creditCards)
            .values({
                cardName,
                expiryDate,
                cutoffDate,
                userId: 1,
            })
            .returning();

        return NextResponse.json(card);
    } catch (error) {
        console.error("Failed to create credit card:", error);
        return NextResponse.json(
            { error: "Failed to create credit card" },
            { status: 500 },
        );
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const { id, cardName, expiryDate, cutoffDate } = body;

        const [card] = await db
            .update(creditCards)
            .set({
                cardName,
                expiryDate,
                cutoffDate,
                updatedAt: new Date().toISOString(),
            })
            .where(eq(creditCards.id, id))
            .returning();

        return NextResponse.json(card);
    } catch (error) {
        console.error("Failed to update credit card:", error);
        return NextResponse.json(
            { error: "Failed to update credit card" },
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

        await db
            .update(creditCards)
            .set({ isActive: false })
            .where(eq(creditCards.id, Number(id)));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Failed to delete credit card:", error);
        return NextResponse.json(
            { error: "Failed to delete credit card" },
            { status: 500 },
        );
    }
}
