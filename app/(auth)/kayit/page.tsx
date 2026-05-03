"use client";

import { auth } from "@/lib/firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function KayitPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Şifre en az 6 karakter olmalıdır.");
      return;
    }
    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      const token = await credential.user.getIdToken();
      await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, displayName: name, email }),
      });
      router.push("/simulasyon");
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      console.error("Kayıt hatası:", code, err);
      if (code === "auth/email-already-in-use") {
        setError("Bu e-posta zaten kullanımda.");
      } else if (code === "auth/weak-password") {
        setError("Şifre en az 6 karakter olmalıdır.");
      } else if (code === "auth/invalid-email") {
        setError("Geçersiz e-posta adresi.");
      } else if (code === "auth/operation-not-allowed") {
        setError("E-posta/şifre girişi Firebase'de etkin değil.");
      } else {
        setError(`Kayıt oluşturulamadı. (${code ?? "bilinmeyen hata"})`);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-8 text-center">
        <Link
          href="/"
          className="font-serif text-2xl font-black italic tracking-tight text-primary"
        >
          Analistin İş Günü
        </Link>
        <p className="mt-1 text-sm text-on-surface-variant">Ücretsiz hesap oluştur</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border-soft bg-white p-8 shadow-sm"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-on-surface">Ad Soyad</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Adın Soyadın"
              required
              className="w-full rounded-lg border border-border-soft px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-on-surface">E-posta</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              required
              className="w-full rounded-lg border border-border-soft px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-on-surface">Şifre</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 6 karakter"
              required
              className="w-full rounded-lg border border-border-soft px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary"
            />
          </div>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Hesap oluşturuluyor..." : "Kayıt Ol"}
          </button>
        </div>
      </form>

      <p className="mt-4 text-center text-sm text-on-surface-variant">
        Zaten hesabın var mı?{" "}
        <Link href="/giris" className="font-medium text-primary hover:underline">
          Giriş Yap
        </Link>
      </p>
    </div>
  );
}
