"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Laptop,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { buildWhatsAppUrl, CLASS_CONFIG } from "@/data/classConfig";
import type { CourseItem } from "@/data/courses";

interface ClassHeroProps {
  course?: CourseItem;
}

export function ClassHero({ course }: ClassHeroProps) {
  const [previewMode, setPreviewMode] = useState<"before" | "after">("after");
  const startDateFull = course?.startDateFull ?? CLASS_CONFIG.startDateFull;
  const format = course?.format ?? CLASS_CONFIG.format;
  const seatTotal = course?.seatTotal ?? CLASS_CONFIG.seatTotal;
  const seatRemaining = course?.seatRemaining ?? seatTotal;
  const isNotulensi = !course || course.slug === "notulensi-agen-ai";

  const waHref = buildWhatsAppUrl(
    `Halo ${CLASS_CONFIG.instructor.name}, saya tertarik kelas ${
      course?.title ?? "Implementasi Notulensi dengan Agen AI"
    } (${course?.startDate ?? CLASS_CONFIG.startDate}). Boleh info detailnya?`
  );

  return (
    <>
      <section className="relative border-b border-border/80 bg-background [background-image:radial-gradient(900px_420px_at_85%_0%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_65%),radial-gradient(680px_340px_at_8%_10%,color-mix(in_srgb,var(--brand-amber)_8%,transparent),transparent_60%)]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:pt-14 lg:pb-16">
          {/* Left Column: Masterclass Hero Copy */}
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary">
                <span className="h-2 w-2 rounded-full bg-primary booking-live-dot" />
                Live via Zoom | {format}
              </span>
              <span className="inline-flex items-center rounded-full border border-brand-amber/35 bg-brand-amber/10 px-3.5 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                AI Praktis untuk Kerja Harian
              </span>
            </div>

            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.3rem] lg:leading-[1.06]">
              {isNotulensi ? (
                <>
                  Ubah Rekaman Rapat Jadi{" "}
                  <span className="text-primary">
                    Notulensi &amp; Tabel PIC Rapi
                  </span>{" "}
                  dengan Agen AI
                </>
              ) : (
                course.title
              )}
            </h1>

            <p className="text-sm font-bold text-foreground">
              {CLASS_CONFIG.instructor.name}{" "}
              <span className="text-primary">|</span> Mentor{" "}
              {CLASS_CONFIG.brandName}
            </p>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-[17px]">
              Lewat 1 sesi intensif 120 menit teori dan praktek live via Zoom,
              tanpa harus bisa coding. Tetap aman dengan standar cek fakta dan
              privasi data.
            </p>

            <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground sm:text-[13px]">
              <span>{startDateFull}</span>
              <span className="hidden text-muted-foreground sm:inline">|</span>
              <span>{format}</span>
              <span className="hidden text-muted-foreground sm:inline">|</span>
              <span className="font-mono font-bold tabular-nums text-primary">
                {seatRemaining}/{seatTotal} Kursi Zoom Tersisa
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#paket"
                className={buttonVariants({
                  size: "lg",
                  className:
                    "h-12 rounded-xl bg-brand-cta px-6 text-sm font-bold text-white shadow-lg shadow-brand-cta/25 hover:bg-brand-cta-hover gap-2 active:scale-[0.98]",
                })}
              >
                Pilih Paket &amp; Daftar
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "h-12 rounded-xl border-brand-wa/45 bg-brand-wa/10 px-5 text-sm font-bold text-emerald-700 hover:bg-brand-wa/20 dark:text-brand-wa gap-2 active:scale-[0.98]",
                })}
              >
                <MessageCircle className="h-4 w-4" />
                Tanya {CLASS_CONFIG.instructor.name} via WA
              </a>
            </div>
          </div>

          {/* Right Column: Live Before/After Comparison Card */}
          <div id="simulasi-cepat" className="lg:col-span-5">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xl shadow-black/15 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <p className="text-xs font-bold text-foreground">
                    Uji Perbandingan Hasil
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Klik tombol untuk membandingkan
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Bandingkan hasil prompt"
                  className="inline-flex rounded-xl border border-border bg-muted/60 p-1 text-xs font-bold"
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
                    PERINTAH YANG DIKIRIM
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
                      ? "border-rose-500/40 bg-rose-500/[0.08]"
                      : "border-primary/40 bg-primary/[0.08]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        previewMode === "before"
                          ? "text-rose-700 dark:text-rose-400"
                          : "text-primary"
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
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>
                          <strong>Keputusan:</strong> Perbaiki formulir
                          pendaftaran HP dulu sebelum mulai promosi.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>
                          <strong>Tindak Lanjut:</strong> Rina rapikan alur,
                          tenggat{" "}
                          <code className="rounded bg-brand-amber/20 px-1 font-mono font-bold text-amber-800 dark:text-amber-300">
                            [PERIKSA]
                          </code>
                        </span>
                      </li>
                    </ul>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
                    <Smartphone className="h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="font-bold text-foreground">Jalur A</p>
                      <p className="text-[11px] text-muted-foreground">
                        Cukup HP / browser
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2">
                    <Laptop className="h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="font-bold text-foreground">Jalur B</p>
                      <p className="text-[11px] text-muted-foreground">
                        Laptop + AI Agent
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Tile Masterclass Snapshot Strip */}
      <section
        aria-label="Ringkasan masterclass"
        className="border-b border-border/80 bg-muted/35"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-y divide-border/70 px-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0 sm:px-6">
          <div className="py-5 pr-4 sm:pr-6">
            <p className="font-heading text-xl font-extrabold text-foreground">
              1 Sesi
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              120 menit teori &amp; praktek langsung
            </p>
          </div>
          <div className="py-5 pl-4 sm:px-6">
            <p className="font-heading text-xl font-extrabold text-foreground">
              6 Tahap + 11 Prompt
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Kerangka kerja siap salin &amp; cek fakta
            </p>
          </div>
          <div className="py-5 pr-4 sm:px-6">
            <p className="font-heading text-xl font-extrabold text-foreground">
              HP &amp; Laptop
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Jalur A gratis atau Jalur B AI Agent
            </p>
          </div>
          <div className="py-5 pl-4 sm:pl-6">
            <p className="font-heading text-xl font-extrabold text-amber-700 dark:text-amber-400">
              Mulai IDR 29K
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Promo Live Zoom + Ebook IDR 49K
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
