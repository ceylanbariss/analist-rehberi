import { WindowLight } from "@/components/site/WindowLight";
import Link from "next/link";

export function HakkimizdaContent() {
  return (
    <div className="site-page">
      <WindowLight className="is-page" />
      <div className="site-wrap about">
        <h1 className="site-h1">Bir iş gününüzü anlatın</h1>
        <div className="about-text">
          <p>
            Bir arkadaşım mülakattan döndü. Kavramların hepsini biliyordu, ama bu soru gelince donup
            kalmıştı. Hazırlıksız olduğu için değil, o günü hiç yaşamadığı için.
          </p>
          <p>
            Analist Rehberi bu boşluk için var. İş analistliğini tanımlarla değil, günün kendisiyle
            öğreniyorsun: sabah gelen mail, birbirini suçlayan iki ekip, eksik bir rapor, öğleden
            sonra değişen plan ve akşam teslim etmen gereken bir çıktı.
          </p>
          <h2>Nasıl kurguladık?</h2>
          <p>
            Senaryolardaki her rapor ve tablo birbiriyle tutarlı. Bir mesajda geçen rakamı ilgili
            belgede bulursun, belgede gördüğün çelişkiyi de ilgili kişiye sorabilirsin. Cevap hiçbir
            yerde hazır yazmaz.
          </p>
          <p>
            Çoğu kararın tek doğrusu yok. Sonuç sayfası sana yalnızca puan vermez, seçtiğin yolun
            neye yol açtığını ve başka bir analistin aynı işi nasıl yazabileceğini de gösterir.
          </p>
          <h2>Önce soru, sonra gün</h2>
          <p>
            Mülakat sorularına hazırlanıyorsan kardeş sitemiz{" "}
            <a href="https://mulakatsorulari.com.tr" target="_blank" rel="noopener noreferrer">
              mulakatsorulari.com.tr
            </a>{" "}
            örnek soru ve cevapları topluyor. Orada bildiğini burada denersin.
          </p>
          <p>
            Bir hata gördüysen ya da senaryo önerin varsa{" "}
            <a href="mailto:merhaba@analistrehberi.com">merhaba@analistrehberi.com</a> adresine yaz.
          </p>
          <Link href="/simulasyon" className="site-btn mt-6">
            Bir senaryo seç
          </Link>
        </div>
      </div>
    </div>
  );
}
