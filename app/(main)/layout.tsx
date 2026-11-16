import type { Metadata } from "next";
import { Lato } from "next/font/google";
import "../globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const lato = Lato({
    weight: ["100", "300", "400", "700", "900"],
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
                <Navbar />
                {children}
                <Footer />
            </body>
        </html>
    );
}
