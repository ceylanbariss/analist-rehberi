import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <a href="#icerik" className="site-skip">
        İçeriğe geç
      </a>
      <Navbar />
      <main id="icerik">{children}</main>
      <Footer />
    </div>
  );
}
