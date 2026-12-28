"use client";

import { useEffect, useState } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Users,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CLASS_CONFIG } from "@/data/classConfig";
import { FOLLOWUP_4_WEEKS, GRADUATION_CRITERIA } from "@/data/curriculum";
import { apiUrl } from "@/lib/api";

interface BatchQuotaState {
  seatTotal: number;
  confirmedCount: number;
  pendingCount: number;
  seatRemaining: number;
  source: "default" | "database" | "fallback";
}

const DEFAULT_QUOTA: BatchQuotaState = {
  seatTotal: CLASS_CONFIG.seatTotal,
  confirmedCount: Math.max(
    0,
    CLASS_CONFIG.seatTotal - CLASS_CONFIG.seatRemaining
  ),
  pendingCount: 0,
  seatRemaining: CLASS_CONFIG.seatRemaining,
  source: "default",
};

export function BatchScheduleSection() {
  const [quota, setQuota] = useState<BatchQuotaState>(DEFAULT_QUOTA);

  useEffect(() => {
    let active = true;

    async function loadQuota() {
      try {
        const res = await fetch(apiUrl("/batch-status"), { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          ok?: boolean;
          source?: "database" | "fallback";
          seatTotal?: number;
          confirmedCount?: number;
          pendingCount?: number;
          seatRemaining?: number;
        };
        if (!active || !data.ok || typeof data.seatTotal !== "number") return;
        setQuota({
          seatTotal: data.seatTotal,
          confirmedCount: data.confirmedCount ?? 0,
          pendingCount: data.pendingCount ?? 0,
          seatRemaining: data.seatRemaining ?? data.seatTotal,
          source: data.source ?? "fallback",
        });
      } catch {
        // Keep static default when offline
      }
    }

    loadQuota();
    const handleRefresh = () => {
      loadQuota();
    };
    window.addEventListener("kelas-ai-batch-updated", handleRefresh);
    return () => {
      active = false;
      window.removeEventListener("kelas-ai-batch-updated", handleRefresh);
    };
  }, []);

  const filledPercent =
    quota.seatTotal > 0
      ? Math.round((quota.confirmedCount / quota.seatTotal) * 100)
      : 0;

  return (
    <section id="jadwal" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="max-w-2xl space-y-2.5">
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
          Batch 1 dimulai {CLASS_CONFIG.startDate} ({CLASS_CONFIG.format})
        </h2>
        <p className="text-sm text-muted-foreground sm:text-base">
          Peserta dibatasi per angkatan agar setiap orang punya ruang bertanya
          di sesi live dan mendapat umpan balik selama 4 minggu setelah Sesi 6.
        </p>
      </div>

      <div className="mt-9 grid gap-6 lg:grid-cols-12">
        {/* Batch Details & Criteria */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge className="bg-primary text-primary-foreground">
              {CLASS_CONFIG.batchName}
            </Badge>
            <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
              {quota.seatRemaining > 0
                ? `Tersisa ${quota.seatRemaining} dari ${quota.seatTotal} kursi`
                : `Kuota Batch 1 penuh (${quota.seatTotal} kursi)`}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <Calendar className="h-4 w-4 text-primary" />
                Tanggal Mulai
              </div>
              <p className="mt-1 text-sm font-bold text-foreground">
                {CLASS_CONFIG.startDateFull}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <Video className="h-4 w-4 text-primary" />
                Format Kelas
              </div>
              <p className="mt-1 text-sm font-bold text-foreground">
                {CLASS_CONFIG.format} (Zoom / Meet)
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <Clock className="h-4 w-4 text-primary" />
                Durasi Belajar
              </div>
              <p className="mt-1 text-sm font-bold text-foreground">
                6 Sesi x 90 Menit
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <Users className="h-4 w-4 text-primary" />
                Biaya Kelas
              </div>
              <p className="mt-1 text-sm font-bold text-foreground">
                {CLASS_CONFIG.feeLabel}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">
                Keterisian kuota Batch 1
                {quota.source === "database" ? " (langsung dari sistem)" : ""}
              </span>
              <span className="font-mono font-semibold tabular-nums text-foreground">
                {quota.confirmedCount}/{quota.seatTotal} terkonfirmasi ({filledPercent}%)
              </span>
            </div>
            <Progress value={filledPercent} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {quota.source === "database" && quota.pendingCount > 0
                ? `${quota.pendingCount} pendaftar sedang menunggu konfirmasi. ${CLASS_CONFIG.feeNote}`
                : CLASS_CONFIG.feeNote}
            </p>
          </div>

          <div className="border-t border-border pt-5 space-y-3">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-bold text-foreground">
                5 Kriteria Lulus dan Sertifikat Penyelesaian
              </h3>
            </div>
            <ul className="space-y-2">
              {GRADUATION_CRITERIA.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Mentor & 4-Week Mentoring Plan */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-[#0c111d] p-6 text-slate-100 shadow-md space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold text-white">
                {CLASS_CONFIG.instructor.initials}
              </div>
              <div>
                <p className="text-xs font-semibold text-blue-300">
                  Mentor Kelas
                </p>
                <h3 className="text-xl font-bold text-white">
                  {CLASS_CONFIG.instructor.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {CLASS_CONFIG.instructor.role}
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              {CLASS_CONFIG.instructor.bio}
            </p>

            <ul className="space-y-2 border-t border-white/10 pt-4">
              {CLASS_CONFIG.instructor.highlights.map((hl, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-slate-200"
                >
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex-1 rounded-2xl border border-border bg-card p-6 space-y-3">
            <h3 className="text-sm font-bold text-foreground">
              Pendampingan 4 Minggu Setelah Sesi 6
            </h3>
            <div className="divide-y divide-border/70">
              {FOLLOWUP_4_WEEKS.map((w) => (
                <div key={w.week} className="py-2.5 first:pt-1 last:pb-0 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-foreground">{w.week}</span>
                    <span className="font-mono text-[11px] text-primary">
                      {w.milestone}
                    </span>
                  </div>
                  <p className="mt-0.5 text-muted-foreground">{w.target}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
