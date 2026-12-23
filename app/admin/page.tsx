"use client";

import { useAdminAuth } from "@/components/admin/AdminGuard";
import { RecentScenarios } from "@/components/admin/dashboard/RecentScenarios";
import { StatCard } from "@/components/admin/dashboard/StatCard";
import { db } from "@/lib/firebase";
import type { AdminScenario } from "@/types/admin";
import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { Archive, BookOpen, Eye, FileText, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminDashboard() {
  const { user } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [stats, setStats] = useState({
    published: 0,
    draft: 0,
    review: 0,
    archived: 0,
  });
  const [recentScenarios, setRecentScenarios] = useState<AdminScenario[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const [publishedSnap, draftSnap, reviewSnap, archivedSnap, recentSnap] = await Promise.all([
          getDocs(query(collection(db, "scenarios"), where("status", "==", "published"))),
          getDocs(query(collection(db, "scenarios"), where("status", "==", "draft"))),
          getDocs(query(collection(db, "scenarios"), where("status", "==", "review"))),
          getDocs(query(collection(db, "scenarios"), where("status", "==", "archived"))),
          getDocs(query(collection(db, "scenarios"), orderBy("updatedAt", "desc"), limit(5))),
        ]);
        setStats({
          published: publishedSnap.size,
          draft: draftSnap.size,
          review: reviewSnap.size,
          archived: archivedSnap.size,
        });
        setRecentScenarios(
          recentSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as AdminScenario)
        );
      } catch {
        setFailed(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const displayName = user?.displayName ?? user?.email ?? "Admin";
  const today = new Date().toLocaleDateString("tr-TR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#1C2426]">
            Hoş geldin, {displayName.split(" ")[0]}
          </h1>
          <p className="mt-0.5 text-sm text-[#4B585A]">{today}</p>
        </div>
        <Link
          href="/admin/senaryolar/yeni"
          className="flex items-center gap-2 rounded bg-[#1C2426] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          <Plus size={16} />
          Yeni Senaryo
        </Link>
      </div>

      {failed && (
        <p className="rounded border border-[#A63A28] bg-white px-4 py-3 text-sm text-[#A63A28]">
          Veriler yüklenemedi. Bağlantını kontrol edip sayfayı yenile.
        </p>
      )}

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-md border border-[#CBD3D3] bg-white"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard icon={BookOpen} label="Yayındaki senaryo" value={stats.published} />
          <StatCard icon={FileText} label="Taslak senaryo" value={stats.draft} />
          <StatCard icon={Eye} label="İncelemede" value={stats.review} />
          <StatCard icon={Archive} label="Arşivde" value={stats.archived} />
        </div>
      )}

      {/* Recent */}
      {!loading && <RecentScenarios scenarios={recentScenarios} />}
    </div>
  );
}
