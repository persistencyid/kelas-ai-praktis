"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Laptop,
  Play,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CLASS_CONFIG } from "@/data/classConfig";
import type { CourseItem } from "@/data/courses";

interface ClassHeroProps {
  course?: CourseItem;
}

export function ClassHero({ course }: ClassHeroProps) {
  const [previewMode, setPreviewMode] = useState<"before" | "after">("after");
  const startDate = course?.startDate ?? CLASS_CONFIG.startDate;
  const format = course?.format ?? CLASS_CONFIG.format;
  const batchName = course?.name ?? "Batch 1";
  const courseTitle = course?.title ?? "Implementasi Notulensi dengan Agen AI";

  return (
    <>
      <section className="border-b border-border/80 bg-background">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:pt-16 lg:pb-20">
          {/* Left Column: Strict Hero Stack (4 elements max) */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              <span>
                {batchName} mulai <strong>{startDate}</strong> ({format})
              </span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.2rem] lg:leading-[1.08]">
              {courseTitle}
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Satu sesi intensif 120 menit teori dan praktek bersama{" "}
              <strong className="font-semibold text-foreground">
                {CLASS_CONFIG.instructor.name}
              </strong>
              . Mulai dari IDR 29K (Ebook) atau IDR 49K (Live Zoom + Ebook).
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#paket"
                className={buttonVariants({
                  size: "lg",
                  className:
                    "h-11 rounded-xl bg-brand-cta px-6 text-sm font-semibold text-white hover:bg-brand-cta-hover gap-2 active:scale-[0.98]",
                })}
              >
                Lihat Paket &amp; Daftar
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#simulasi"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "h-11 rounded-xl bg-card px-5 text-sm font-semibold gap-2 active:scale-[0.98]",
                })}
              >
                <Play className="h-3.5 w-3.5 text-primary" />
                Coba Simulasi
              </a>
            </div>
          </div>

          {/* Right Column: Live Before/After Comparison Card (Real Product UI) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-md sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <span className="text-xs font-semibold text-foreground">
                  Uji perbandingan hasil
                </span>

                <div
                  role="tablist"
                  aria-label="Bandingkan hasil prompt"
                  className="inline-flex rounded-xl bg-muted p-1 text-xs font-semibold"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewMode === "before"}
                    onClick={() => setPreviewMode("before")}
                    className={`rounded-lg px-3 py-1 transition-colors cursor-pointer ${
                      previewMode === "before"
                        ? "bg-rose-600 text-white shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Prompt Biasa
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewMode === "after"}
                    onClick={() => setPreviewMode("after")}
                    className={`rounded-lg px-3 py-1 transition-colors cursor-pointer ${
                      previewMode === "after"
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Rumus 5 Baris
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3.5">
                <div className="rounded-xl border border-border bg-muted/45 p-3.5">
                  <p className="font-mono text-[11px] font-semibold text-muted-foreground">
                    Perintah yang dikirim
                  </p>
                  <p className="mt-1 font-mono text-xs leading-relaxed text-foreground">
                    {previewMode === "before"
                      ? '"Tolong ringkas rekaman rapat tim kemarin supaya rapi."'
                      : "KONTEKS: Notulensi tim | TUJUAN: 1 halaman | BATASAN: Jangan mengarang angka, tandai [PERIKSA] | HASIL: Keputusan & Tabel PIC"}
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-3.5 transition-colors ${
                    previewMode === "before"
                      ? "border-rose-500/35 bg-rose-500/[0.06]"
                      : "border-emerald-500/35 bg-emerald-500/[0.06]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        previewMode === "before"
                          ? "text-rose-700 dark:text-rose-300"
                          : "text-emerald-700 dark:text-emerald-300"
                      }`}
                    >
                      {previewMode === "before" ? (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Rawan halusinasi dan acak
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Terstruktur dan aman dicek
                        </>
                      )}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {previewMode === "before" ? "Tanpa cek" : "Siap PDF"}
                    </span>
                  </div>

                  {previewMode === "before" ? (
                    <p className="mt-2 text-xs leading-relaxed text-foreground">
                      &ldquo;Tim sepakat menambah anggaran iklan{" "}
                      <mark className="rounded bg-rose-500/20 px-1 font-semibold text-rose-800 dark:text-rose-200">
                        Rp 50 juta
                      </mark>{" "}
                      dan meluncurkan produk baru{" "}
                      <mark className="rounded bg-rose-500/20 px-1 font-semibold text-rose-800 dark:text-rose-200">
                        15 Februari
                      </mark>
                      .&rdquo;{" "}
                      <span className="text-rose-700 dark:text-rose-300">
                        (angka ini dikarang AI!)
                      </span>
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5 text-xs text-foreground">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>
                          <strong>Keputusan:</strong> Perbaiki formulir HP dulu sebelum iklan.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>
                          <strong>Tindak Lanjut:</strong> Rina rapikan alur, tenggat{" "}
                          <code className="rounded bg-amber-500/20 px-1 font-mono text-amber-900 dark:text-amber-200">
                            [PERIKSA]
                          </code>
                        </span>
                      </li>
                    </ul>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/35 px-3 py-2">
                    <Smartphone className="h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">Jalur A</p>
                      <p className="text-[11px] text-muted-foreground">Cukup HP / Browser</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/35 px-3 py-2">
                    <Laptop className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <div>
                      <p className="font-semibold text-foreground">Jalur B</p>
                      <p className="text-[11px] text-muted-foreground">Laptop + AI Agent</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Proof & Format Strip below Hero */}
      <section
        aria-label="Ringkasan program kelas"
        className="border-b border-border/80 bg-muted/40"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-y divide-border/70 px-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0 sm:px-6">
          <div className="py-5 sm:pr-6">
            <p className="font-mono text-xl font-bold tabular-nums text-foreground">
              1 Sesi
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              120 menit teori dan praktek langsung
            </p>
          </div>
          <div className="py-5 sm:px-6">
            <p className="font-mono text-xl font-bold tabular-nums text-foreground">
              11 Prompt
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Kerangka kerja siap salin ke chatbot gratis
            </p>
          </div>
          <div className="py-5 sm:px-6">
            <p className="font-mono text-xl font-bold tabular-nums text-foreground">
              30 Soal
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Kuis mandiri di portal plus sertifikat
            </p>
          </div>
          <div className="py-5 sm:pl-6">
            <p className="font-mono text-xl font-bold tabular-nums text-foreground">
              Grup WA
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Komunitas diskusi bersama Kang Aris
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
