"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  Send,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { buildWhatsAppUrl, CLASS_CONFIG } from "@/data/classConfig";
import type { CourseItem } from "@/data/courses";
import { apiUrl } from "@/lib/api";
import { copyToClipboard } from "@/lib/download";
import { normalizeIndonesianPhone } from "@/lib/phone";

interface RegistrationWizardProps {
  course: CourseItem;
  selectedPackageId: string;
  onSelectPackage: (pkgId: string) => void;
  recommendedPath: "A" | "B" | null;
  recommendedDevice: string;
}

interface SavedRegistrationResult {
  accessCode: string;
  whatsappUrl: string;
  whatsappMessage: string;
  fullName: string;
}

export function RegistrationWizard({
  course,
  selectedPackageId,
  onSelectPackage,
  recommendedPath,
  recommendedDevice,
}: RegistrationWizardProps) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [occupation, setOccupation] = useState("");
  const [manualOverride, setManualOverride] = useState<{
    recKey: string;
    path: "A" | "B";
    device: string;
  } | null>(null);
  const [experience, setExperience] = useState(
    "Pemula (baru pernah coba sedikit)"
  );
  const [goal, setGoal] = useState("");
  const [copied, setCopied] = useState(false);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedResult, setSavedResult] =
    useState<SavedRegistrationResult | null>(null);

  const activePackages = course.packages.filter((p) => p.isActive);
  const selectedPkg =
    course.status === "open"
      ? activePackages.find((p) => p.id === selectedPackageId) ??
        activePackages[0]
      : undefined;

  const isWaitlist = course.status === "coming_soon";
  const isClosed = course.status === "closed" || !course.isOpen;
  const isEbookOnly = selectedPkg?.id === "ebook-only";

  const recKey = `${recommendedPath ?? ""}|${recommendedDevice}`;
  const pathChoice: "A" | "B" =
    manualOverride?.recKey === recKey
      ? manualOverride.path
      : (recommendedPath ?? "A");
  const device =
    manualOverride?.recKey === recKey
      ? manualOverride.device
      : recommendedDevice || "HP (Android / iPhone)";

  const pathLabel =
    pathChoice === "A"
      ? "Jalur A (HP / Browser, praktis tanpa instalasi)"
      : "Jalur A + B (Laptop dan AI Agent)";

  const normalizedPhone = normalizeIndonesianPhone(whatsapp);
  const isNameValid = name.trim().length >= 2;
  const isCityValid = city.trim().length >= 2;
  const isPhoneValid = normalizedPhone !== null;
  const isValid = isNameValid && isCityValid && isPhoneValid;

  const packageLine = selectedPkg
    ? `${selectedPkg.name} (${selectedPkg.promoPrice}${
        selectedPkg.originalPrice ? `, normal ${selectedPkg.originalPrice}` : ""
      })`
    : "Daftar Tunggu (Waitlist)";

  const previewMessage = savedResult
    ? savedResult.whatsappMessage
    : isWaitlist
    ? [
        `Halo ${CLASS_CONFIG.instructor.name}, saya ingin masuk Daftar Tunggu (Waitlist) di ${CLASS_CONFIG.brandName}:`,
        "",
        `Kelas: ${course.title}`,
        `Kode Daftar: (diterbitkan otomatis saat kirim)`,
        `Nama: ${name.trim() || "[Belum diisi]"}`,
        `WhatsApp: ${whatsapp.trim() || "[Belum diisi]"}`,
        `Kota/Domisili: ${city.trim() || "[Belum diisi]"}`,
        `Aktivitas/Profesi: ${occupation.trim() || "-"}`,
        `Tujuan Ikut Kelas: ${goal.trim() || "Ingin mendapat kabar pertama saat pendaftaran dibuka"}`,
        "",
        "Mohon kabari saya saat jadwal dan harga awal kelas ini resmi dibuka. Terima kasih!",
      ].join("\n")
    : [
        `Halo ${CLASS_CONFIG.instructor.name}, saya ingin mendaftar di ${CLASS_CONFIG.brandName}:`,
        "",
        `Kelas: ${course.title} (${course.name}, mulai ${course.startDate})`,
        `Paket Dipilih: ${packageLine}`,
        `Kode Daftar: (diterbitkan otomatis saat klik Daftar)`,
        `Nama: ${name.trim() || "[Belum diisi]"}`,
        `WhatsApp: ${whatsapp.trim() || "[Belum diisi]"}`,
        `Kota/Domisili: ${city.trim() || "[Belum diisi]"}`,
        `Aktivitas/Profesi: ${occupation.trim() || "-"}`,
        ...(isEbookOnly
          ? []
          : [`Perangkat Utama: ${device}`, `Pilihan Jalur: ${pathLabel}`]),
        `Pengalaman AI: ${experience}`,
        `Tujuan Ikut Kelas: ${goal.trim() || "Ingin bisa memakai AI secara praktis dan aman untuk kerja harian"}`,
        "",
        isEbookOnly
          ? "Mohon info langkah pembayaran dan pengiriman Ebook PDF. Terima kasih!"
          : "Mohon info langkah pembayaran, detail jadwal sesi Zoom, dan konfirmasi kursinya. Terima kasih!",
      ].join("\n");

  const fallbackWaUrl = buildWhatsAppUrl(previewMessage);

  const handleCopy = async (textToCopy: string) => {
    const ok = await copyToClipboard(textToCopy);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setSubmitError(null);
    if (!isValid || isClosed) return;

    setSubmitting(true);
    try {
      const response = await fetch(apiUrl("/registrations"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batchId: course.id,
          packageId: isWaitlist ? "waitlist" : (selectedPkg?.id ?? "standard"),
          fullName: name.trim(),
          whatsapp: whatsapp.trim(),
          city: city.trim(),
          occupation: occupation.trim(),
          selectedPath: pathChoice,
          device,
          experience,
          goal: goal.trim(),
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        registration?: { accessCode: string; fullName: string };
        whatsappUrl?: string;
        whatsappMessage?: string;
      };

      if (!response.ok || !data.ok || !data.registration || !data.whatsappUrl) {
        setSubmitError(
          data.error ||
            "Gagal menyimpan ke database. Anda tetap bisa mengirim pendaftaran langsung lewat WhatsApp."
        );
        return;
      }

      const result: SavedRegistrationResult = {
        accessCode: data.registration.accessCode,
        fullName: data.registration.fullName,
        whatsappUrl: data.whatsappUrl,
        whatsappMessage: data.whatsappMessage || previewMessage,
      };
      setSavedResult(result);

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("kelas-ai-batch-updated"));
        window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setSubmitError(
        "Koneksi ke server sedang terganggu. Gunakan tombol kirim langsung lewat WhatsApp di bawah agar data Anda tetap masuk."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="daftar"
      className="scroll-mt-20 border-y border-border/80 bg-muted/40 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            {isWaitlist
              ? `Masuk Daftar Tunggu: ${course.title}`
              : isClosed
              ? `Pendaftaran ${course.name} sedang ditutup`
              : `Daftar ${course.title}`}
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            {isWaitlist
              ? `Isi kontak Anda untuk mendapat kabar pertama saat jadwal dan harga awal dibuka oleh ${CLASS_CONFIG.instructor.name}.`
              : `Isi profil singkat untuk menerbitkan kode daftar otomatis, lalu konfirmasi ke WhatsApp ${CLASS_CONFIG.instructor.name} (${CLASS_CONFIG.whatsappDisplay}).`}
          </p>
        </div>

        {isClosed ? (
          <div className="mt-8 max-w-xl rounded-2xl border border-border bg-card p-6 space-y-4">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Pendaftaran angkatan ini sedang ditutup sementara. Anda tetap dapat
              menghubungi {CLASS_CONFIG.instructor.name} lewat WhatsApp untuk
              bertanya jadwal batch berikutnya.
            </p>
            <a
              href={buildWhatsAppUrl(
                `Halo ${CLASS_CONFIG.instructor.name}, kapan batch berikutnya untuk kelas "${course.title}" dibuka di ${CLASS_CONFIG.brandName}?`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-cta px-5 text-sm font-bold text-white hover:bg-brand-cta-hover"
            >
              <MessageCircle className="h-4 w-4" />
              Tanya Jadwal Berikutnya via WhatsApp
            </a>
          </div>
        ) : (
          <div className="mt-9 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {savedResult ? (
                <div className="rounded-2xl border border-primary/40 bg-card p-6 shadow-xs space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-foreground">
                        {isWaitlist
                          ? `Waitlist tercatat, ${savedResult.fullName}`
                          : `Pendaftaran tersimpan, ${savedResult.fullName}`}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Kirim pesan konfirmasi ke WhatsApp{" "}
                        {CLASS_CONFIG.instructor.name} agar data Anda segera
                        diproses.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-primary/30 bg-secondary/60 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Kode Daftar Anda
                      </p>
                      <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
                        {savedResult.accessCode}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(savedResult.accessCode)}
                      className="gap-1.5 rounded-lg bg-background"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-primary" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Salin Kode
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={savedResult.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 flex-1 min-w-[220px] items-center justify-center gap-2 rounded-xl bg-brand-cta px-5 text-sm font-bold text-white transition-colors hover:bg-brand-cta-hover active:scale-[0.98]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Buka WhatsApp {CLASS_CONFIG.instructor.name}
                    </a>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => handleCopy(savedResult.whatsappMessage)}
                      className="h-11 rounded-xl gap-2 text-xs font-semibold"
                    >
                      <Copy className="h-4 w-4" />
                      Salin Pesan
                    </Button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSavedResult(null)}
                    className="text-xs font-medium text-primary hover:underline cursor-pointer"
                  >
                    Ubah data pendaftaran
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4"
                >
                  {/* Package Selector for Open Courses */}
                  {!isWaitlist && activePackages.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-xs font-semibold text-foreground">
                        Pilih Paket <span className="text-destructive">*</span>
                      </span>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {activePackages.map((pkg) => {
                          const isSelected = selectedPkg?.id === pkg.id;
                          return (
                            <button
                              key={pkg.id}
                              type="button"
                              onClick={() => onSelectPackage(pkg.id)}
                              className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer active:scale-[0.99] ${
                                isSelected
                                  ? "border-primary bg-secondary/75 ring-1 ring-primary"
                                  : "border-border bg-background hover:bg-muted/50"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-bold text-foreground">
                                  {pkg.name}
                                </p>
                                {pkg.promoNote && (
                                  <span className="shrink-0 text-[10px] font-bold text-primary">
                                    {pkg.promoNote}
                                  </span>
                                )}
                              </div>
                              <div className="mt-1.5 flex items-baseline gap-2 font-mono tabular-nums">
                                <span className="text-base font-extrabold text-foreground">
                                  {pkg.promoPrice}
                                </span>
                                {pkg.originalPrice && (
                                  <s className="text-xs text-muted-foreground">
                                    {pkg.originalPrice}
                                  </s>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="reg-name"
                        className="text-xs font-semibold text-foreground"
                      >
                        Nama Lengkap <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="reg-name"
                        placeholder="Contoh: Budi Santoso"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="reg-whatsapp"
                        className="text-xs font-semibold text-foreground"
                      >
                        Nomor WhatsApp{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="reg-whatsapp"
                        type="tel"
                        inputMode="tel"
                        placeholder="Contoh: 0812-3456-7890"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="reg-city"
                        className="text-xs font-semibold text-foreground"
                      >
                        Kota / Domisili{" "}
                        <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="reg-city"
                        placeholder="Contoh: Bandung atau Jakarta"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="reg-occupation"
                        className="text-xs font-semibold text-foreground"
                      >
                        Profesi / Aktivitas
                      </label>
                      <Input
                        id="reg-occupation"
                        placeholder="Karyawan, ASN, Orang Tua, UMKM..."
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                      />
                    </div>
                  </div>

                  {!isWaitlist && !isEbookOnly && (
                    <>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="reg-experience"
                          className="text-xs font-semibold text-foreground"
                        >
                          Pengalaman Memakai AI
                        </label>
                        <select
                          id="reg-experience"
                          value={experience}
                          onChange={(e) => setExperience(e.target.value)}
                          className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                        >
                          <option value="Nol (belum pernah pakai sama sekali)">
                            Nol (belum pernah pakai sama sekali)
                          </option>
                          <option value="Pemula (baru pernah coba sedikit)">
                            Pemula (baru pernah coba sedikit)
                          </option>
                          <option value="Menengah (sering pakai, ingin lebih terstruktur)">
                            Menengah (sering pakai, ingin lebih terstruktur)
                          </option>
                        </select>
                      </div>

                      {course.showInteractiveDemo && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">
                              Pilihan Jalur Belajar
                            </span>
                            {recommendedPath && (
                              <Badge variant="secondary" className="text-[11px]">
                                Terisi dari Tes Jalur
                              </Badge>
                            )}
                          </div>
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <button
                              type="button"
                              onClick={() =>
                                setManualOverride({
                                  recKey,
                                  path: "A",
                                  device: "HP / Browser",
                                })
                              }
                              className={`rounded-xl border p-3 text-left transition-all cursor-pointer active:scale-[0.99] ${
                                pathChoice === "A"
                                  ? "border-primary bg-secondary/60 ring-1 ring-primary"
                                  : "border-border bg-background hover:bg-muted/50"
                              }`}
                            >
                              <p className="text-xs font-bold text-foreground">
                                Jalur A (HP / Browser)
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                Tanpa instalasi, cukup akun chatbot gratis.
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setManualOverride({
                                  recKey,
                                  path: "B",
                                  device: "Laptop (ingin coba AI Agent)",
                                })
                              }
                              className={`rounded-xl border p-3 text-left transition-all cursor-pointer active:scale-[0.99] ${
                                pathChoice === "B"
                                  ? "border-primary bg-secondary/60 ring-1 ring-primary"
                                  : "border-border bg-background hover:bg-muted/50"
                              }`}
                            >
                              <p className="text-xs font-bold text-foreground">
                                Jalur A + B (Laptop dan AI Agent)
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                Fondasi chatbot ditambah otomatisasi file.
                              </p>
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="reg-goal"
                      className="text-xs font-semibold text-foreground"
                    >
                      Apa yang paling ingin Anda kuasai di kelas ini?
                    </label>
                    <Textarea
                      id="reg-goal"
                      rows={3}
                      placeholder={
                        isWaitlist
                          ? "Ceritakan singkat kebutuhan Anda agar materi kelas bisa menyesuaikan..."
                          : "Misalnya: merapikan notulensi rapat kantor, membuat laporan otomatis, atau belajar mandiri lewat ebook..."
                      }
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                    />
                  </div>

                  {touched && !isValid && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-destructive"
                    >
                      {!isNameValid
                        ? "Isi Nama Lengkap minimal 2 karakter."
                        : !isPhoneValid
                        ? "Isi Nomor WhatsApp yang valid (contoh: 0812-3456-7890)."
                        : "Isi Kota / Domisili minimal 2 karakter."}
                    </p>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-500/30 bg-rose-500/[0.08] p-3.5 text-xs text-foreground space-y-2"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                        <span>{submitError}</span>
                      </div>
                      <a
                        href={fallbackWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Kirim langsung lewat WhatsApp
                      </a>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <Button
                      type="submit"
                      size="lg"
                      disabled={submitting}
                      className="h-11 flex-1 min-w-[220px] rounded-xl bg-brand-cta text-sm font-bold text-white hover:bg-brand-cta-hover gap-2 active:scale-[0.98]"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Menyimpan pendaftaran...
                        </>
                      ) : (
                        <>
                          <MessageCircle className="h-4 w-4" />
                          {isWaitlist
                            ? "Daftar Waitlist via WhatsApp"
                            : selectedPkg
                            ? `Daftar (${selectedPkg.promoPrice}) via WhatsApp`
                            : "Daftar via WhatsApp"}
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => handleCopy(previewMessage)}
                      className="h-11 rounded-xl gap-2 text-xs font-semibold active:scale-[0.98]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-primary" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Salin Pesan
                        </>
                      )}
                    </Button>
                  </div>

                  <p className="pt-1 text-center text-xs text-muted-foreground">
                    Belum siap isi form?{" "}
                    <a
                      href={buildWhatsAppUrl(
                        `Halo ${CLASS_CONFIG.instructor.name}, saya belum sempat isi form dan mau tanya langsung soal kelas ${course.title}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-emerald-700 underline hover:text-emerald-600 dark:text-brand-wa"
                    >
                      Chat {CLASS_CONFIG.instructor.name} langsung via WhatsApp
                    </a>
                  </p>
                </form>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border bg-surface-ink p-5 text-slate-100 shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-500/20 text-teal-300">
                      <Send className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white">
                        Pratinjau Pesan WhatsApp
                      </p>
                      <p className="font-mono text-[11px] text-slate-300">
                        Ke: {CLASS_CONFIG.instructor.name} (
                        {CLASS_CONFIG.whatsappDisplay})
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-teal-500/20 text-teal-200 border-teal-400/30 text-[10px]">
                    Otomatis
                  </Badge>
                </div>

                <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.05] p-4 font-sans text-xs leading-relaxed text-slate-100">
                  {previewMessage}
                </pre>

                <p className="text-xs leading-relaxed text-slate-300">
                  Saat Anda mengirim formulir, data tersimpan otomatis di sistem{" "}
                  {CLASS_CONFIG.brandName} dan pesan WhatsApp langsung memuat
                  Kode Daftar unik Anda.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
