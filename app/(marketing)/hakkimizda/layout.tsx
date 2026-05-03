import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "Analistin İş Günü'nü neden ve nasıl yaptık? Misyonumuz, felsefemiz ve platformun ardındaki hikaye.",
  openGraph: {
    title: "Hakkımızda | Analistin İş Günü",
    description:
      "İş analisti adaylarına gerçek deneyim kazandırmak için kuruldu. Misyonumuz, felsefemiz ve ekibimiz.",
    url: "https://analistinisgunu.com/hakkimizda",
  },
};

export default function HakkimizdaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
