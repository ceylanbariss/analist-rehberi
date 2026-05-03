"use client";

import { useAdminAuth } from "@/components/admin/AdminGuard";
import { RecentScenarios } from "@/components/admin/dashboard/RecentScenarios";
import { StatCard } from "@/components/admin/dashboard/StatCard";
import { db } from "@/lib/firebase";
import type { AdminScenario } from "@/types/admin";
import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { BookOpen, FileText, Plus, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminDashboard() {
  const { user } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    published: 0,
    draft: 0,
    totalSessions: 0,
    weeklySessions: 0,
  });
  const [recentScenarios, setRecentScenarios] = useState<AdminScenario[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const [publishedSnap, draftSnap, recentSnap] = await Promise.all([
          getDocs(query(collection(db, "scenarios"), where("status", "==", "published"))),
          getDocs(query(collection(db, "scenarios"), where("status", "==", "draft"))),
          getDocs(query(collection(db, "scenarios"), orderBy("updatedAt", "desc"), limit(5))),
        ]);
        setStats({
          published: publishedSnap.size,
          draft: draftSnap.size,
          totalSessions: 0,
          weeklySessions: 0,
        });
        setRecentScenarios(
          recentSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as AdminScenario)
        );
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
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-newsreader text-2xl font-semibold text-[#1A1A1A]">
            Hoş geldin, {displayName.split(" ")[0]}
          </h1>
          <p className="mt-0.5 text-sm capitalize text-[#767676]">{today}</p>
        </div>
        <Link
          href="/admin/senaryolar/yeni"
          className="flex items-center gap-2 rounded-lg bg-[#C77B5C] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          <Plus size={16} />
          Yeni Senaryo
        </Link>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl border border-[#E8E2D4] bg-white"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard icon={BookOpen} label="Yayındaki senaryo" value={stats.published} />
          <StatCard icon={FileText} label="Taslak senaryo" value={stats.draft} />
          <StatCard icon={Users} label="Toplam oturum" value={stats.totalSessions} />
          <StatCard
            icon={TrendingUp}
            label="Bu hafta"
            value={stats.weeklySessions}
            description="yeni oturum"
          />
        </div>
      )}

      {/* Recent */}
      {!loading && <RecentScenarios scenarios={recentScenarios} />}
    </div>
  );
}
