import type { LevelKey } from "@/lib/simulation/types";

export interface LevelInfo {
  id: "stajyer" | "mid-level" | "senior";
  key: LevelKey;
  label: string;
  who: string;
  task: string;
  coach: string;
  pressure: string;
}

export const LEVEL_INFO: LevelInfo[] = [
  {
    id: "stajyer",
    key: "stajyer",
    label: "Stajyer",
    who: "Mesleği merak ediyorsan ya da ilk stajına hazırlanıyorsan",
    task: "Gün ilerledikçe açılan karar soruları. Her cevabın ardından nedenini okursun.",
    coach: "Sınırsız",
    pressure: "Var, sakin tempoda",
  },
  {
    id: "mid-level",
    key: "mid",
    label: "Mid-Level",
    who: "Kavramları biliyor, pratiğini görmek istiyorsan",
    task: "Paydaşlardan ve belgelerden topladığın bilgiyle yazdığın kısa rapor.",
    coach: "5 soru",
    pressure: "Var, saat işlerken",
  },
  {
    id: "senior",
    key: "senior",
    label: "Senior",
    who: "Çatışan talepleri yönetmeye alışkınsan",
    task: "Bölüm bölüm hazırladığın BRD (iş gereksinimleri dokümanı).",
    coach: "2 soru",
    pressure: "Var, üstüne kapsam talepleri",
  },
];

export const levelInfo = (id: string) => LEVEL_INFO.find((l) => l.id === id);

const SECTORS: Record<string, string> = {
  FİNTECH: "Fintech",
  "E-TİCARET": "E-ticaret",
  SAĞLIK: "Sağlık",
  "SAĞLIK TECH": "Sağlık teknolojisi",
  ÜRETİM: "Üretim",
  LOJİSTİK: "Lojistik",
  EĞİTİM: "Eğitim",
};
export const sectorName = (s: string) =>
  SECTORS[s] ?? s.charAt(0).toLocaleUpperCase("tr") + s.slice(1).toLocaleLowerCase("tr");
