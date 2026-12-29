"use client";

import {
  ArrowRight,
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  MessageCircle,
  Users,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { buildWhatsAppUrl, CLASS_CONFIG } from "@/data/classConfig";
import { FOLLOWUP_4_WEEKS, GRADUATION_CRITERIA } from "@/data/curriculum";
import type { CourseItem } from "@/data/courses";
import { assetUrl } from "@/lib/api";

interface BatchScheduleSectionProps {
  course: CourseItem;
  selectedPackageId: string;
  onSelectPackage: (pkgId: string) => void;
}

const VALUE_STACK_ITEMS = [
  {
    title: "1 Sesi Live Intensif (120 Menit)",
    desc: "Teori singkat & praktek langsung notulensi AI bersama Kang Aris",
  },
  {
    title: "Ebook PDF Panduan & 11 Template Prompt",
    desc: "Siap salin untuk rapat dan dokumen kerja harian",
  },
  {
    title: "Akses Portal Belajar Mandiri",
    desc: "6 tahap materi, 30 soal kuis, simulator & sertifikat",
  },
  {
    title: "Grup WA Komunitas",
    desc: "Info Zoom, materi & diskusi bersama Kang Aris",
  },
  {
    title: "Dual Jalur HP & Laptop",
    desc: "Jalur A gratis tanpa install atau Jalur B AI Agent opsional",
  },
];

const EBOOK_CHAPTERS = [
  "Aturan aman privasi & cara menyamarkan data sensitif",
  "Rumus Prompt 5 Baris untuk notulensi anti halusinasi",
  "Teknik memecah transkrip rapat panjang di akun gratis",
  "Template tabel keputusan, PIC, dan penanda [PERIKSA]",
  "Pengenalan alur AI Agent opsional untuk pengguna laptop",
  "Checklist 8 poin verifikasi sebelum PDF dikirim ke tim",
];

export function BatchScheduleSection({
  course,
  selectedPackageId,
  onSelectPackage,
}: BatchScheduleSectionProps) {
  const activePackages = course.packages.filter((p) => p.isActive);
  const selectedPkg =
    activePackages.find((p) => p.id === selectedPackageId) ?? activePackages[0];
  const confirmedCount = course.confirmedCount ?? 0;
  const pendingCount = course.pendingCount ?? 0;
  const seatTotal = course.seatTotal;
  const seatRemaining =
    course.seatRemaining ?? Math.max(0, seatTotal - confirmedCount);
  const filledPercent =
    seatTotal > 0 ? Math.round((confirmedCount / seatTotal) * 100) : 0;

  const handleChoosePackage = (pkgId: string) => {
    onSelectPackage(pkgId);
    const el = document.getElementById("daftar");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const mentorWaHref = buildWhatsAppUrl(
    `Halo ${CLASS_CONFIG.instructor.name}, boleh saya tanya dulu sebelum daftar kelas ${course.title}?`
  );

  const selectedPkgWaHref = buildWhatsAppUrl(
    `Halo ${CLASS_CONFIG.instructor.name}, saya mau tanya paket ${
      selectedPkg?.name ?? "Kelas Live Zoom + Ebook"
    } (${selectedPkg?.promoPrice ?? "IDR 49K"}) untuk kelas ${course.title}.`
  );

  return (
    <div className="space-y-0">
      {/* Blok Mentor Kelas (Kang Aris + Foto Asli) */}
      <section
        id="mentor"
        className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
      >
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary mb-3">
          Mentor Kelas
        </p>

        <div className="grid items-center gap-7 rounded-3xl border border-border bg-surface-ink p-6 text-teal-50 shadow-xl sm:p-8 md:grid-cols-[230px_1fr]">
          <div className="flex flex-col items-center text-center md:items-start md:text-left gap-3">
            <div className="aspect-[4/5] w-full max-w-[220px] overflow-hidden rounded-2xl border border-teal-300/35 bg-[#0d2624] shadow-xl shadow-black/40">
              <img
                src={assetUrl("/images/mentor-kang-aris.jpg")}
                alt={`${CLASS_CONFIG.instructor.name}, Mentor ${CLASS_CONFIG.brandName}`}
                className="h-full w-full object-cover object-[center_12%]"
                loading="lazy"
              />
            </div>
            <div>
              <h3 className="font-heading text-xl font-extrabold text-white">
                {CLASS_CONFIG.instructor.name}
              </h3>
              <p className="text-xs text-teal-200">
                {CLASS_CONFIG.instructor.role}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <span className="inline-flex rounded-full border border-teal-300/30 bg-teal-400/15 px-3 py-1 text-xs font-bold text-teal-200">
              Pendekatan Bahasa Sehari-hari
            </span>

            <h2 className="font-heading text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              &ldquo;Pakai AI itu bukan soal hafal istilah rumit, tapi punya
              pola kerja yang rapi dan aman dicek.&rdquo;
            </h2>

            <p className="max-w-[65ch] text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              {CLASS_CONFIG.instructor.bio}
            </p>

            <ul className="space-y-2.5 pt-1">
              {CLASS_CONFIG.instructor.highlights.map((hl, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-100"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-400/20 text-teal-300">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{hl}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <a
                href={mentorWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-brand-wa/50 bg-brand-wa/15 px-5 text-sm font-bold text-emerald-300 transition-colors hover:bg-brand-wa/25 active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya {CLASS_CONFIG.instructor.name} via WhatsApp (
                {CLASS_CONFIG.whatsappDisplay})
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Investasi: Value Stack + E-Ticket + Preview Bonus Ebook */}
      <section
        id="paket"
        className="scroll-mt-20 border-y border-border/80 bg-muted/35 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
              Investasi &amp; Paket
            </p>
            <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Investasi kecil untuk alur kerja notulensi yang jauh lebih rapi
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Pilih ikut kelas live interaktif bersama{" "}
              {CLASS_CONFIG.instructor.name} lewat Zoom atau belajar mandiri
              melalui panduan Ebook PDF lengkap.
            </p>
          </div>

          {activePackages.length > 0 && (
            <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left: Value Stack */}
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-7 space-y-4 lg:col-span-6">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
                    Yang Anda Dapat di Paket Utama
                  </p>
                  <h3 className="mt-1 font-heading text-2xl font-extrabold text-foreground">
                    {activePackages[0]?.name ?? "Kelas Live Zoom + Ebook"}
                  </h3>
                </div>

                <div className="divide-y divide-border">
                  {VALUE_STACK_ITEMS.map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start justify-between gap-4 py-3.5 first:pt-2 last:pb-2"
                    >
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.desc}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-bold text-primary">
                        Termasuk
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-border bg-muted/45 p-4 text-xs leading-relaxed text-muted-foreground">
                  Ingin belajar sendiri dulu? Tersedia juga paket{" "}
                  <strong className="text-foreground">
                    Download Ebook Saja (IDR 29K)
                  </strong>{" "}
                  tanpa mengurangi kuota {seatTotal} kursi ruang Zoom.
                </div>
              </div>

              {/* Right: E-Ticket Card */}
              <div className="overflow-hidden rounded-3xl border-[1.5px] border-primary/55 bg-card shadow-xl shadow-black/15 lg:col-span-6">
                <div className="flex items-center justify-between gap-3 bg-gradient-to-br from-surface-ink to-[#0e2e2b] px-6 py-5 text-teal-50">
                  <div>
                    <p className="font-mono text-[11px] font-bold tracking-wider text-teal-300 uppercase">
                      {CLASS_CONFIG.brandName} E-TICKET
                    </p>
                    <h3 className="mt-0.5 font-heading text-xl font-extrabold text-white">
                      {course.title}
                    </h3>
                  </div>
                  <Badge className="shrink-0 border border-teal-300/35 bg-teal-400/20 text-teal-100">
                    {course.name}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 border-b border-dashed border-border px-6 py-4 text-xs">
                  <div>
                    <p className="text-muted-foreground">Tanggal</p>
                    <p className="mt-0.5 font-bold text-foreground">
                      {course.startDateFull}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Durasi</p>
                    <p className="mt-0.5 font-bold text-foreground">
                      1 Sesi (120 Menit)
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tempat</p>
                    <p className="mt-0.5 font-bold text-foreground">
                      {course.platform}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Kuota Zoom</p>
                    <p className="mt-0.5 font-mono font-bold tabular-nums text-primary">
                      {seatRemaining > 0
                        ? `${seatRemaining}/${seatTotal} tersisa`
                        : `Penuh (${seatTotal})`}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 p-6">
                  {activePackages.map((pkg) => {
                    const isSelected = selectedPkg?.id === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => onSelectPackage(pkg.id)}
                        className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "border-primary bg-primary/10 ring-1 ring-primary"
                            : "border-border bg-muted/35 hover:bg-muted/60"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-foreground sm:text-[15px]">
                              {pkg.name}
                            </span>
                            {pkg.badge && (
                              <Badge
                                variant={
                                  pkg.isRecommended ? "default" : "secondary"
                                }
                                className="text-[10px]"
                              >
                                {pkg.badge}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {pkg.description}
                          </p>
                        </div>

                        <div className="shrink-0 text-right font-mono tabular-nums">
                          {pkg.originalPrice && (
                            <s className="block text-xs text-muted-foreground">
                              {pkg.originalPrice}
                            </s>
                          )}
                          <span className="block text-xl font-extrabold text-foreground sm:text-2xl">
                            {pkg.promoPrice}
                          </span>
                          {pkg.promoNote && (
                            <span className="block text-[11px] font-bold text-amber-700 dark:text-amber-400">
                              {pkg.promoNote}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}

                  <Button
                    type="button"
                    size="lg"
                    onClick={() =>
                      handleChoosePackage(
                        selectedPkg?.id ?? activePackages[0].id
                      )
                    }
                    className="mt-2 h-12 w-full rounded-xl bg-brand-cta text-sm font-bold text-white shadow-lg shadow-brand-cta/25 hover:bg-brand-cta-hover gap-2 active:scale-[0.98]"
                  >
                    <span>
                      Daftar{" "}
                      {(selectedPkg?.name ?? activePackages[0].name)
                        .replace("Kelas Live ", "")
                        .replace("Download ", "")}{" "}
                      ({selectedPkg?.promoPrice ?? activePackages[0].promoPrice}
                      )
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>

                  <a
                    href={selectedPkgWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-brand-wa/45 bg-brand-wa/10 px-4 text-sm font-bold text-emerald-700 transition-colors hover:bg-brand-wa/20 dark:text-brand-wa active:scale-[0.98]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Tanya Paket Ini via WhatsApp
                  </a>

                  <p className="pt-1 text-center text-[11.5px] text-muted-foreground">
                    Kode daftar otomatis | Konfirmasi cepat via WA | Link Zoom
                    dikirim H-1
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Bonus Ebook PDF Preview */}
          {course.showInteractiveDemo && (
            <div className="grid items-center gap-7 rounded-3xl border border-border bg-card p-6 sm:p-8 md:grid-cols-[270px_1fr]">
              <div className="flex min-h-[250px] flex-col justify-between rounded-2xl border border-teal-200/25 bg-gradient-to-br from-[#0b2220] via-[#134e4a] to-[#0f766e] p-6 text-teal-50 shadow-xl shadow-black/30">
                <div>
                  <p className="font-mono text-[10.5px] font-bold tracking-widest text-teal-200 uppercase">
                    {CLASS_CONFIG.brandName} | PANDUAN PDF
                  </p>
                  <h3 className="mt-4 font-heading text-2xl font-extrabold leading-tight text-white">
                    Playbook Notulensi &amp; Agen AI
                  </h3>
                  <p className="mt-2.5 text-xs text-teal-100">
                    Disusun oleh {CLASS_CONFIG.instructor.name}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-white/20 pt-3 text-[11px] font-semibold text-teal-100">
                  <span>11 Template Prompt</span>
                  <span>Checklist 8 Poin</span>
                </div>
              </div>

              <div className="space-y-4">
                <span className="inline-flex rounded-full border border-brand-amber/35 bg-brand-amber/10 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-400">
                  Termasuk di Kedua Paket
                </span>
                <h3 className="font-heading text-2xl font-extrabold text-foreground sm:text-3xl">
                  Intip isi Ebook panduan siap pakai
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Ringkasan langkah, contoh prompt siap salin, dan checklist
                  keamanan agar Anda bisa mempraktekkan ulang pelan-pelan kapan
                  saja.
                </p>
                <ol className="grid gap-2.5 sm:grid-cols-2">
                  {EBOOK_CHAPTERS.map((chapter, idx) => (
                    <li
                      key={chapter}
                      className="flex items-start gap-2.5 text-sm text-foreground"
                    >
                      <span className="mt-0.5 shrink-0 rounded-md bg-brand-amber/15 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-700 dark:text-amber-400">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="leading-snug">{chapter}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {/* Compact Live Quota & Criteria Panel */}
          <div id="jadwal" className="scroll-mt-20 grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5 lg:col-span-7">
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
                  <p className="mt-1 font-mono text-sm font-bold tabular-nums text-foreground">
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
                    {course.source === "database"
                      ? " (langsung dari sistem)"
                      : ""}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    {confirmedCount}/{seatTotal} terkonfirmasi ({filledPercent}
                    %)
                  </span>
                </div>
                <Progress value={filledPercent} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  {course.source === "database" && pendingCount > 0
                    ? `${pendingCount} pendaftar sedang menunggu konfirmasi. ${course.feeNote}`
                    : course.feeNote}
                </p>
              </div>
            </div>

            {course.showInteractiveDemo && (
              <div className="rounded-2xl border border-border bg-card p-6 space-y-4 lg:col-span-5">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-bold text-foreground">
                    Grup WA Komunitas &amp; Kriteria Lulus
                  </h3>
                </div>
                <div className="divide-y divide-border/70">
                  {FOLLOWUP_4_WEEKS.map((w) => (
                    <div
                      key={w.week}
                      className="py-2 first:pt-0 last:pb-0 text-xs"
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
                <ul className="space-y-1.5 border-t border-border pt-3">
                  {GRADUATION_CRITERIA.slice(0, 3).map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-muted-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
