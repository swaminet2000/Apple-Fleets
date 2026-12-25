import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Apple Travellers — Pan-India Travellers Management System",
  description:
    "Fleet, Pan-India Routes, Live Bus Tracking, Bookings, and Staff Management for Apple Travellers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#FFFFFF] text-[#1B3B3A] font-sans">
        {children}
      </body>
    </html>
  );
}
