import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Analistin İş Günü | İş Analisti Simülasyon Platformu",
    template: "%s | Analistin İş Günü",
  },
  description:
    "Gerçek paydaşlarla, gerçek baskıyla, gerçek kararlarla iş analistinin bir gününü yaşa. AI destekli simülasyon platformu.",
  keywords: [
    "iş analisti simülasyonu",
    "iş analistinin bir günü",
    "BA günlük rutin",
    "iş analisti deneyim",
    "iş analisti vaka çalışması",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
