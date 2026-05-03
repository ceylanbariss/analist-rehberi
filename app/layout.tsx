import type { Metadata } from "next";
import { Newsreader, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/components/auth/AuthProvider";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const siteUrl = "https://analistinisgunu.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
  authors: [{ name: "Barış Ceylan" }],
  creator: "Analistin İş Günü",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: siteUrl,
    siteName: "Analistin İş Günü",
    title: "Analistin İş Günü | İş Analisti Simülasyon Platformu",
    description:
      "Gerçek paydaşlarla, gerçek baskıyla, gerçek kararlarla iş analistinin bir gününü yaşa.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Analistin İş Günü | İş Analisti Simülasyon Platformu",
    description:
      "Gerçek paydaşlarla, gerçek baskıyla, gerçek kararlarla iş analistinin bir gününü yaşa.",
    creator: "@analistinisgunu",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Analistin İş Günü",
      description: "İş analisti adayları için AI destekli simülasyon platformu.",
      inLanguage: "tr",
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Analistin İş Günü",
      url: siteUrl,
      email: "merhaba@analistinisgunu.com",
    },
    {
      "@type": "EducationalApplication",
      "@id": `${siteUrl}/#app`,
      name: "Analistin İş Günü Simülasyonu",
      description:
        "Gerçek paydaşlarla, gerçek baskıyla iş analisti rolünü simüle eden interaktif platform.",
      url: `${siteUrl}/simulasyon`,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
      educationalLevel: "Professional",
      teaches: "İş Analizi, Paydaş Yönetimi, Gereksinim Analizi",
      inLanguage: "tr",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${newsreader.variable} ${inter.variable} font-sans antialiased`}>
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
