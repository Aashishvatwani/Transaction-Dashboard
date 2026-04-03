import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SmoothScrolling from "@/components/providers/SmoothScrolling";
import Scene from "@/components/visuals/Scene";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-custom",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Obsidian Ledger | Personal Finance Dashboard",
  description:
    "Track income, expenses, and spending patterns with real-time analytics, category breakdowns, predictive cash-flow charts, and role-based access control.",
  keywords: [
    "finance dashboard", "personal finance", "expense tracker", "income tracker",
    "spending analytics", "budget dashboard", "fintech", "RBAC", "recharts",
  ],
  authors: [{ name: "Aashish Vatwani", url: "mailto:aashishvatwani6@gmail.com" }],
  creator: "Aashish Vatwani",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    title: "Obsidian Ledger | Personal Finance Dashboard",
    description:
      "A high-fidelity finance dashboard with income/expense tracking, predictive analytics, and role-based controls.",
    type: "website",
    locale: "en_US",
    siteName: "Obsidian Ledger",
  },
  twitter: {
    card: "summary_large_image",
    title: "Obsidian Ledger | Personal Finance Dashboard",
    description: "High-fidelity finance dashboard with real-time analytics and RBAC.",
    creator: "@aashishvatwani",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <meta name="theme-color" content="#02020a" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="dark" />
        <link rel="canonical" href="https://obsidian-ledger.vercel.app/" />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <Scene />
        <SmoothScrolling>
          {children}
        </SmoothScrolling>
      </body>
    </html>
  );
}
