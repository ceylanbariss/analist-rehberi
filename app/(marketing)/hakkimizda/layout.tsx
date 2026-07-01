import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "Analist Rehberi'ni neden ve nasıl yaptık? Misyonumuz, felsefemiz ve platformun ardındaki hikaye.",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    title: "Hakkımızda | Analist Rehberi",
    description:
      "İş analisti adaylarına gerçek deneyim kazandırmak için kuruldu. Misyonumuz, felsefemiz ve ekibimiz.",
    url: "https://analistrehberi.com/hakkimizda",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Analist Rehberi - İş Analisti Simülasyon Platformu",
      },
    ],
  },
};

export default function HakkimizdaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
