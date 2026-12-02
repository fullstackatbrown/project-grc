import type { Metadata } from "next";
import { Lato } from "next/font/google";
import "./globals.css";

const lato = Lato({
    weight: ["100", "300", "400", "700", "900"],
    style: ["normal", "italic"],
    subsets: ["latin"],
    variable: "--font-lato",
});

export const metadata: Metadata = {
    title: "GRC | Brown Global Research & Consulting",
    description: "Brown Global Research & Consulting",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className={`${lato.variable} h-full antialiased`}>
            <body className="min-h-full flex flex-col">
                {children}
            </body>
        </html>
    );
}
