import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "My Budget - Personal Finance Tracker",
    description: "Track your finances and forecast your monthly balance",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="antialiased">{children}</body>
        </html>
    );
}
