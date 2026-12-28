"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Award, CheckCircle2, Download, Eye, Printer, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CLASS_CONFIG } from "@/data/classConfig";

const noopSubscribe = () => () => {};
let cachedTodayLabel: string | null = null;

function getClientTodayLabel(): string {
  if (!cachedTodayLabel) {
    cachedTodayLabel = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return cachedTodayLabel;
}

function getServerTodayLabel(): string {
  return CLASS_CONFIG.startDate;
}

interface GraduationCertificateProps {
  participantName: string;
  selectedPath: "A" | "B" | "";
  completedSessionsCount: number;
  passedQuizzesCount: number;
  criteriaCompletedCount: number;
  totalCriteriaCount: number;
}

export function GraduationCertificate({
  participantName,
  selectedPath,
  completedSessionsCount,
  passedQuizzesCount,
  criteriaCompletedCount,
  totalCriteriaCount,
}: GraduationCertificateProps) {
  const [customName, setCustomName] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (previewOpen && !dialog.open) {
      dialog.showModal();
    } else if (!previewOpen && dialog.open) {
      dialog.close();
    }
  }, [previewOpen]);

  const inputName = customName ?? participantName;
  const displayName = inputName.trim() || "Nama Peserta";
  const pathTitle =
    selectedPath === "B"
      ? "Jalur A + B (Chatbot & AI Agent)"
      : "Jalur A (Chatbot HP / Browser)";
  const todayLabel = useSyncExternalStore(
    noopSubscribe,
    getClientTodayLabel,
    getServerTodayLabel
  );

  const isFullyEligible =
    completedSessionsCount >= 6 && criteriaCompletedCount >= totalCriteriaCount;

  const handleDownloadPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1130;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background paper
    ctx.fillStyle = "#fafbfc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer deep obsidian frame
    ctx.fillStyle = "#0c111d";
    ctx.fillRect(0, 0, canvas.width, 32);
    ctx.fillRect(0, canvas.height - 24, canvas.width, 24);

    // Cobalt & Emerald accent stripe
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, 32, canvas.width * 0.72, 10);
    ctx.fillStyle = "#059669";
    ctx.fillRect(canvas.width * 0.72, 32, canvas.width * 0.28, 10);

    // Inner subtle border
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 86, canvas.width - 112, canvas.height - 166);

    // Monogram KA badge
    ctx.fillStyle = "#0c111d";
    ctx.fillRect(108, 134, 72, 72);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("KA", 144, 180);

    // Brand Title
    ctx.textAlign = "left";
    ctx.fillStyle = "#0c111d";
    ctx.font = "bold 28px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(CLASS_CONFIG.brandName.toUpperCase(), 202, 166);
    ctx.fillStyle = "#475569";
    ctx.font = "500 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(
      `Batch 1 (${CLASS_CONFIG.startDate}), ${CLASS_CONFIG.format}`,
      202,
      198
    );

    // Certificate label
    ctx.textAlign = "center";
    ctx.fillStyle = "#1d4ed8";
    ctx.font = "bold 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("SERTIFIKAT PENYELESAIAN PELATIHAN", canvas.width / 2, 315);

    ctx.fillStyle = "#475569";
    ctx.font = "400 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Diberikan dengan bangga kepada:", canvas.width / 2, 385);

    // Participant Name
    ctx.fillStyle = "#0c111d";
    ctx.font = "bold 66px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(displayName, canvas.width / 2, 478);

    // Name underline
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 280, 506);
    ctx.lineTo(canvas.width / 2 + 280, 506);
    ctx.stroke();

    // Description
    ctx.fillStyle = "#334155";
    ctx.font = "400 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(
      `Telah menyelesaikan sesi intensif ${CLASS_CONFIG.brandName} (120 menit teori & praktek)`,
      canvas.width / 2,
      575
    );
    ctx.fillText(
      `meliputi Rumus Prompt 5 Baris, verifikasi fakta dokumen, AI Agent, dan validasi ide (${pathTitle}).`,
      canvas.width / 2,
      614
    );

    // Summary stat pill
    ctx.fillStyle = "#eff4ff";
    ctx.fillRect(canvas.width / 2 - 360, 670, 720, 68);
    ctx.strokeStyle = "#bfdbfe";
    ctx.lineWidth = 2;
    ctx.strokeRect(canvas.width / 2 - 360, 670, 720, 68);
    ctx.fillStyle = "#1e3a8a";
    ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(
      `Progres: ${completedSessionsCount}/6 Tahap, ${passedQuizzesCount}/6 Kuis Lulus, ${criteriaCompletedCount}/${totalCriteriaCount} Kriteria`,
      canvas.width / 2,
      712
    );

    // Footer Left: Date
    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b";
    ctx.font = "500 20px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Tanggal Diterbitkan", 140, 885);
    ctx.fillStyle = "#0c111d";
    ctx.font = "bold 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(todayLabel, 140, 922);

    // Footer Right: Mentor Signature
    ctx.textAlign = "right";
    ctx.fillStyle = "#1d4ed8";
    ctx.font = "italic bold 36px Georgia, serif";
    ctx.fillText(CLASS_CONFIG.instructor.name, canvas.width - 140, 882);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width - 390, 900);
    ctx.lineTo(canvas.width - 140, 900);
    ctx.stroke();
    ctx.fillStyle = "#0c111d";
    ctx.font = "bold 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(CLASS_CONFIG.instructor.name, canvas.width - 140, 934);
    ctx.fillStyle = "#64748b";
    ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(CLASS_CONFIG.instructor.role, canvas.width - 140, 962);

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `sertifikat-kelas-ai-${displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section id="sertifikat" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Kartu dan Sertifikat Kelulusan
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Otomatis membaca progres sesi, kuis, dan kriteria lulus Anda. Bisa
            diunduh sebagai gambar PNG atau dicetak ke PDF.
          </p>
        </div>

        <Badge
          className={
            isFullyEligible
              ? "w-fit bg-emerald-600 text-white"
              : "w-fit bg-secondary text-secondary-foreground"
          }
        >
          {isFullyEligible
            ? "Siap Terbit (Seluruh Syarat Terpenuhi)"
            : `Progres: ${completedSessionsCount}/6 Tahap, ${criteriaCompletedCount}/${totalCriteriaCount} Kriteria`}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4 lg:col-span-5">
          <div className="space-y-1.5">
            <label
              htmlFor="cert-name"
              className="text-xs font-semibold text-foreground"
            >
              Nama yang Tercetak di Sertifikat
            </label>
            <Input
              id="cert-name"
              placeholder="Ketik nama lengkap Anda..."
              value={inputName}
              onChange={(e) => setCustomName(e.target.value)}
            />
          </div>

          <div className="space-y-2 rounded-xl border border-border/80 bg-muted/40 p-3.5 text-xs">
            <p className="font-semibold text-foreground">Status Kelulusan Anda:</p>
            <ul className="space-y-1.5 text-muted-foreground">
              <li className="flex items-center justify-between">
                <span>Sesi selesai</span>
                <strong className="font-mono text-foreground">
                  {completedSessionsCount} / 6
                </strong>
              </li>
              <li className="flex items-center justify-between">
                <span>Kuis lulus (≥4/5)</span>
                <strong className="font-mono text-foreground">
                  {passedQuizzesCount} / 6
                </strong>
              </li>
              <li className="flex items-center justify-between">
                <span>Kriteria lulus dicentang</span>
                <strong className="font-mono text-foreground">
                  {criteriaCompletedCount} / {totalCriteriaCount}
                </strong>
              </li>
              <li className="flex items-center justify-between">
                <span>Jalur belajar</span>
                <strong className="text-foreground">
                  {selectedPath ? `Jalur ${selectedPath}` : "Jalur A"}
                </strong>
              </li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-2 pt-1 print:hidden">
            <Button
              type="button"
              onClick={handleDownloadPng}
              className="flex-1 gap-2 font-semibold"
            >
              <Download className="h-4 w-4" />
              Unduh Sertifikat (PNG)
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreviewOpen(true)}
              className="gap-1.5"
            >
              <Eye className="h-4 w-4" />
              Pratinjau &amp; PDF
            </Button>
          </div>
        </div>

        {/* Live Certificate Card Preview */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-md">
            <div className="h-2 w-full bg-gradient-to-r from-[#0c111d] via-[#1d4ed8] to-[#059669]" />
            <div className="p-6 sm:p-8 space-y-5 text-center">
              <div className="flex items-center justify-between text-left">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0c111d] text-xs font-bold text-white">
                    KA
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                      {CLASS_CONFIG.brandName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {CLASS_CONFIG.startDate} ({CLASS_CONFIG.format})
                    </p>
                  </div>
                </div>
                <Award className="h-7 w-7 text-primary" />
              </div>

              <div className="py-3 space-y-2 border-y border-border/70">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                  Sertifikat Penyelesaian
                </p>
                <p className="text-xs text-muted-foreground">Diberikan kepada:</p>
                <p className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {displayName}
                </p>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-muted-foreground">
                  Telah mengikuti sesi intensif 120 menit {CLASS_CONFIG.brandName}{" "}
                  ({pathTitle}) meliputi Rumus Prompt 5 Baris, verifikasi fakta,
                  AI Agent, dan validasi ide usaha.
                </p>
              </div>

              <div className="flex items-end justify-between text-xs pt-1">
                <div className="text-left">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Tanggal
                  </p>
                  <p className="font-semibold text-foreground">{todayLabel}</p>
                </div>

                {isFullyEligible && (
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Terverifikasi
                  </span>
                )}

                <div className="text-right">
                  <p className="font-bold text-foreground">
                    {CLASS_CONFIG.instructor.name}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {CLASS_CONFIG.instructor.role}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Native <dialog> Certificate Modal for Print / Full Preview */}
      <dialog
        ref={dialogRef}
        aria-labelledby="cert-dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          setPreviewOpen(false);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setPreviewOpen(false);
        }}
        className="m-auto w-[min(94vw,760px)] rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl"
      >
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between print:hidden">
            <h1 id="cert-dialog-title" className="text-base font-bold">
              Pratinjau Sertifikat ({displayName})
            </h1>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              aria-label="Tutup pratinjau"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border-2 border-slate-300 bg-white text-slate-900">
            <div className="h-3 bg-gradient-to-r from-[#0c111d] via-[#1d4ed8] to-[#059669]" />
            <div className="p-8 text-center space-y-5">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Sertifikat Penyelesaian {CLASS_CONFIG.brandName}
              </p>
              <p className="text-sm text-slate-500">Diberikan kepada:</p>
              <p className="text-4xl font-bold tracking-tight text-slate-950">
                {displayName}
              </p>
              <p className="mx-auto max-w-lg text-sm leading-relaxed text-slate-600">
                Telah menyelesaikan sesi intensif 120 menit {CLASS_CONFIG.brandName}{" "}
                ({CLASS_CONFIG.startDate}, {CLASS_CONFIG.format}) pada {pathTitle}.
              </p>
              <div className="flex items-end justify-between border-t border-slate-200 pt-6 text-xs">
                <div className="text-left">
                  <p className="text-slate-400">Diterbitkan</p>
                  <p className="font-semibold text-slate-900">{todayLabel}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">
                    {CLASS_CONFIG.instructor.name}
                  </p>
                  <p className="text-slate-500">{CLASS_CONFIG.instructor.role}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 print:hidden">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="gap-1.5"
            >
              <Printer className="h-4 w-4" />
              Cetak / Simpan PDF
            </Button>
            <Button
              type="button"
              onClick={handleDownloadPng}
              className="gap-1.5"
            >
              <Download className="h-4 w-4" />
              Unduh PNG
            </Button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
