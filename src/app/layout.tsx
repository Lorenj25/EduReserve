import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EduReserve - School Facility & Equipment Booking System",
  description: "A comprehensive booking system for school facilities and equipment with real-time availability tracking.",
  keywords: ["EduReserve", "School", "Facility Booking", "Equipment Booking", "Education", "Next.js", "TypeScript"],
  authors: [{ name: "EduReserve Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            classNames: {
              toast: 'backdrop-blur-xl bg-slate-900/95 border border-white/20 text-white shadow-2xl',
              title: 'text-white font-semibold',
              description: 'text-white/80',
              actionButton: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600',
              cancelButton: 'bg-white/10 text-white border-white/20 hover:bg-white/20',
              closeButton: 'text-white/60 hover:text-white',
            },
          }}
        />
      </body>
    </html>
  );
}
