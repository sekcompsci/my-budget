import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { recurringEntries } from "@/lib/db/schema";

export async function GET() {
    try {
        const entries = await db.select().from(recurringEntries);
        return NextResponse.json(entries);
    } catch (error) {
        console.error("Failed to fetch recurring entries:", error);
        return NextResponse.json(
            { error: "Failed to fetch recurring entries" },
            { status: 500 },
        );
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            type,
            category,
            amount,
            paymentMethod,
            creditCardId,
            startDate,
            endDate,
            description,
        } = body;

        const [entry] = await db
            .insert(recurringEntries)
            .values({
                type,
                category,
                amount,
                paymentMethod: paymentMethod || "cash",
                creditCardId: creditCardId || null,
                startDate,
                endDate: endDate || null,
                description,
                userId: 1,
            })
            .returning();

        return NextResponse.json(entry);
    } catch (error) {
        console.error("Failed to create recurring entry:", error);
        return NextResponse.json(
            { error: "Failed to create recurring entry" },
            { status: 500 },
        );
    }
}

export async function PUT(request: Request) {
    try {
        const body = await request.json();
        const {
            id,
            type,
            category,
            amount,
            paymentMethod,
            creditCardId,
            startDate,
            endDate,
            description,
            isActive,
        } = body;

        const updateData: Record<string, unknown> = {
            type,
            category,
            amount,
            paymentMethod,
            creditCardId,
            startDate,
            endDate,
            description,
            updatedAt: new Date().toISOString(),
        };

        if (isActive !== undefined) {
            updateData.isActive = isActive;
        }

        const [entry] = await db
            .update(recurringEntries)
            .set(updateData)
            .where(eq(recurringEntries.id, id))
            .returning();

        return NextResponse.json(entry);
    } catch (error) {
        console.error("Failed to update recurring entry:", error);
        return NextResponse.json(
            { error: "Failed to update recurring entry" },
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
            .delete(recurringEntries)
            .where(eq(recurringEntries.id, Number(id)));

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Failed to delete recurring entry:", error);
        return NextResponse.json(
            { error: "Failed to delete recurring entry" },
            { status: 500 },
        );
    }
}
