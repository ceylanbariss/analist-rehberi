import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "Analist Rehberi'ni neden ve nasıl yaptık? Misyonumuz, felsefemiz ve platformun ardındaki hikaye.",
  openGraph: {
    title: "Hakkımızda | Analist Rehberi",
    description:
      "İş analisti adaylarına gerçek deneyim kazandırmak için kuruldu. Misyonumuz, felsefemiz ve ekibimiz.",
    url: "https://analistrehberi.com/hakkimizda",
  },
};

export default function HakkimizdaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
