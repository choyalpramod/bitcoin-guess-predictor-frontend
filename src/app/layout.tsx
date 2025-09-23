import type {Metadata} from "next";
import {Geist, Geist_Mono} from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BTC Up/Down Game",
  description: "A Bitcoin price prediction game",
};

import QueryProvider from "@/Components/Providers/QueryProvider";
import React from "react";

export default function RootLayout({
                                     children,
                                   }: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
    <body suppressHydrationWarning>
    <div className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <QueryProvider>{children}</QueryProvider>
    </div>
    </body>
    </html>
  );
}
