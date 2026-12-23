import type { Metadata } from "next";
import { HakkimizdaContent } from "@/components/marketing/HakkimizdaContent";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "Analist Rehberi neden var ve senaryolar nasıl kurgulanıyor?",
};

export default function HakkimizdaPage() {
  return <HakkimizdaContent />;
}
