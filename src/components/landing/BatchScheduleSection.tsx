"use client";

import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Users,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CLASS_CONFIG } from "@/data/classConfig";
import { FOLLOWUP_4_WEEKS, GRADUATION_CRITERIA } from "@/data/curriculum";
import type { CourseItem } from "@/data/courses";

interface BatchScheduleSectionProps {
  course: CourseItem;
  selectedPackageId: string;
  onSelectPackage: (pkgId: string) => void;
}

export function BatchScheduleSection({
  course,
  selectedPackageId,
  onSelectPackage,
}: BatchScheduleSectionProps) {
  const activePackages = course.packages.filter((p) => p.isActive);
  const confirmedCount = course.confirmedCount ?? 0;
  const pendingCount = course.pendingCount ?? 0;
  const seatTotal = course.seatTotal;
  const seatRemaining = course.seatRemaining ?? Math.max(0, seatTotal - confirmedCount);
  const filledPercent =
    seatTotal > 0 ? Math.round((confirmedCount / seatTotal) * 100) : 0;

  const handleChoosePackage = (pkgId: string) => {
    onSelectPackage(pkgId);
    const el = document.getElementById("daftar");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 space-y-16">
      {/* Crossed-out Pricing Packages */}
      {activePackages.length > 0 && (
        <div id="paket" className="scroll-mt-20 space-y-8">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              Pilih paket belajar yang paling pas
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Tersedia sesi praktik langsung bersama {CLASS_CONFIG.instructor.name}{" "}
              atau panduan PDF mandiri untuk belajar di waktu luang.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {activePackages.map((pkg) => {
              const isSelected = selectedPackageId === pkg.id;
              return (
                <div
                  key={pkg.id}
                  className={`flex flex-col justify-between rounded-2xl border p-6 sm:p-7 transition-colors ${
                    pkg.isRecommended || isSelected
                      ? "border-primary bg-card shadow-md ring-1 ring-primary/25"
                      : "border-border bg-card shadow-xs"
                  }`}
                >
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-heading text-xl font-bold text-foreground">
                        {pkg.name}
                      </h3>
                      {pkg.badge && (
                        <Badge
                          className={
                            pkg.isRecommended
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-secondary-foreground"
                          }
                        >
                          {pkg.badge}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {pkg.description}
                    </p>

                    <div className="border-y border-border py-4 font-mono tabular-nums">
                      <div className="flex flex-wrap items-baseline gap-3">
                        <span className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                          {pkg.promoPrice}
                        </span>
                        {pkg.originalPrice && (
                          <s className="text-base text-muted-foreground">
                            {pkg.originalPrice}
                          </s>
                        )}
                        {pkg.promoNote && (
                          <span className="text-xs font-bold text-primary">
                            {pkg.promoNote}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 font-sans text-xs text-muted-foreground">
                        {pkg.consumesSeat
                          ? `Termasuk kuota Zoom (${seatRemaining}/${seatTotal} kursi tersisa)`
                          : "Tidak mengurangi kuota 30 kursi ruang Zoom"}
                      </p>
                    </div>

                    <ul className="space-y-2.5">
                      {pkg.features.map((feat, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    type="button"
                    size="lg"
                    onClick={() => handleChoosePackage(pkg.id)}
                    className={`mt-7 h-11 w-full rounded-xl gap-2 text-sm font-bold active:scale-[0.98] ${
                      pkg.isRecommended
                        ? "bg-brand-cta text-white hover:bg-brand-cta-hover"
                        : "bg-foreground text-background hover:bg-foreground/90"
                    }`}
                  >
                    <span>{pkg.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Schedule & Mentor Details */}
      <div id="jadwal" className="scroll-mt-20 space-y-8">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            {course.name} dimulai {course.startDate} ({course.format})
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Peserta Zoom dibatasi per angkatan agar setiap orang punya ruang
            bertanya di sesi live dan mendapat umpan balik selama 4 minggu.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge className="bg-primary text-primary-foreground">
                {course.name}
              </Badge>
              <span className="font-mono text-xs font-semibold tabular-nums text-primary">
                {seatRemaining > 0
                  ? `Tersisa ${seatRemaining} dari ${seatTotal} kursi Zoom`
                  : `Kuota Zoom penuh (${seatTotal} kursi)`}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-muted/40 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Calendar className="h-4 w-4 text-primary" />
                  Tanggal Mulai
                </div>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {course.startDateFull}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/40 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Video className="h-4 w-4 text-primary" />
                  Format Kelas
                </div>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {course.platform}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/40 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Clock className="h-4 w-4 text-primary" />
                  Durasi Belajar
                </div>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {course.scheduleDetail}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/40 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  Biaya Promo
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-foreground tabular-nums">
                  {activePackages.length > 0
                    ? activePackages.map((p) => p.promoPrice).join(" / ")
                    : CLASS_CONFIG.feeLabel}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-muted-foreground">
                  Keterisian kuota Zoom {course.name}
                  {course.source === "database" ? " (langsung dari sistem)" : ""}
                </span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {confirmedCount}/{seatTotal} terkonfirmasi ({filledPercent}%)
                </span>
              </div>
              <Progress value={filledPercent} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {course.source === "database" && pendingCount > 0
                  ? `${pendingCount} pendaftar sedang menunggu konfirmasi. ${course.feeNote}`
                  : course.feeNote}
              </p>
            </div>

            {course.showInteractiveDemo && (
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
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="rounded-2xl border border-border bg-surface-ink p-6 text-slate-100 shadow-md space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground">
                  {CLASS_CONFIG.instructor.initials}
                </div>
                <div>
                  <p className="text-xs font-semibold text-teal-300">
                    Mentor Kelas
                  </p>
                  <h3 className="text-xl font-bold text-white">
                    {CLASS_CONFIG.instructor.name}
                  </h3>
                  <p className="text-xs text-slate-300">
                    {CLASS_CONFIG.instructor.role}
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                {CLASS_CONFIG.instructor.bio}
              </p>

              <ul className="space-y-2 border-t border-white/15 pt-4">
                {CLASS_CONFIG.instructor.highlights.map((hl, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-200"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            {course.showInteractiveDemo && (
              <div className="flex-1 rounded-2xl border border-border bg-card p-6 space-y-3">
                <h3 className="text-sm font-bold text-foreground">
                  Pendampingan 4 Minggu Setelah Sesi 6
                </h3>
                <div className="divide-y divide-border/70">
                  {FOLLOWUP_4_WEEKS.map((w) => (
                    <div
                      key={w.week}
                      className="py-2.5 first:pt-1 last:pb-0 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-foreground">
                          {w.week}
                        </span>
                        <span className="font-mono text-[11px] text-primary">
                          {w.milestone}
                        </span>
                      </div>
                      <p className="mt-0.5 text-muted-foreground">{w.target}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
