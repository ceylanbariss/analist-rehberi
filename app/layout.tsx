import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/components/auth/AuthProvider";
import "@fontsource-variable/hanken-grotesk/index.css";
import "./globals.css";
import "./site.css";

const siteUrl = "https://analistrehberi.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Analist Rehberi | İş Analisti Simülasyon Platformu",
    template: "%s | Analist Rehberi",
  },
  description:
    "Tarayıcında geçen iş analisti simülasyonu: mesajları yanıtla, raporları oku, paydaşlarla yazış, analizini teslim et.",
  keywords: [
    "iş analisti simülasyonu",
    "iş analistinin bir günü",
    "BA günlük rutin",
    "iş analisti deneyim",
    "iş analisti vaka çalışması",
  ],
  authors: [{ name: "Barış Ceylan" }],
  creator: "Analist Rehberi",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: siteUrl,
    siteName: "Analist Rehberi",
    title: "Analist Rehberi | İş Analisti Simülasyon Platformu",
    description:
      "Mesajları yanıtla, raporları oku, paydaşlarla yazış, analizini teslim et ve notunu gör.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Analist Rehberi - İş Analisti Simülasyon Platformu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Analist Rehberi | İş Analisti Simülasyon Platformu",
    description:
      "Mesajları yanıtla, raporları oku, paydaşlarla yazış, analizini teslim et ve notunu gör.",
    creator: "@analistrehberi",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  verification: {
    google: "5VBSnb4HyrqVAR3iUg34pTn_lN5nXae4uzbxBzRE5GQ",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Analist Rehberi",
      description: "İş analisti adayları için iş günü simülasyonu.",
      inLanguage: "tr",
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Analist Rehberi",
      url: siteUrl,
      email: "merhaba@analistrehberi.com",
    },
    {
      "@type": "EducationalApplication",
      "@id": `${siteUrl}/#app`,
      name: "Analist Rehberi Simülasyonu",
      description: "İş analistinin bir iş gününü tarayıcıda yaşatan simülasyon.",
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
      <body className="font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
