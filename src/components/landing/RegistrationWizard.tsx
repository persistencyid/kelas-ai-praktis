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
import { copyToClipboard } from "@/lib/download";
import { apiUrl } from "@/lib/api";
import { normalizeIndonesianPhone } from "@/lib/phone";

interface RegistrationWizardProps {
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
  const [experience, setExperience] = useState("Pemula (baru pernah coba sedikit)");
  const [goal, setGoal] = useState("");
  const [copied, setCopied] = useState(false);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedResult, setSavedResult] = useState<SavedRegistrationResult | null>(
    null
  );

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

  const previewMessage = savedResult
    ? savedResult.whatsappMessage
    : [
        `Halo ${CLASS_CONFIG.instructor.name}, saya ingin mendaftar ${CLASS_CONFIG.brandName} (Batch 1, mulai ${CLASS_CONFIG.startDate}, ${CLASS_CONFIG.format}).`,
        "",
        `Kode Daftar: (diterbitkan otomatis saat klik Daftar)`,
        `Nama: ${name.trim() || "[Belum diisi]"}`,
        `WhatsApp: ${whatsapp.trim() || "[Belum diisi]"}`,
        `Kota/Domisili: ${city.trim() || "[Belum diisi]"}`,
        `Aktivitas/Profesi: ${occupation.trim() || "-"}`,
        `Perangkat Utama: ${device}`,
        `Pilihan Jalur: ${pathLabel}`,
        `Pengalaman AI: ${experience}`,
        `Tujuan Ikut Kelas: ${goal.trim() || "Ingin bisa memakai AI secara praktis dan aman untuk kerja harian"}`,
        "",
        "Mohon info detail jadwal sesi, biaya, dan langkah konfirmasi kursinya. Terima kasih!",
      ].join("\n");

  const fallbackWaUrl = buildWhatsAppUrl(
    [
      `Halo ${CLASS_CONFIG.instructor.name}, saya ingin mendaftar ${CLASS_CONFIG.brandName} (Batch 1, mulai ${CLASS_CONFIG.startDate}, ${CLASS_CONFIG.format}).`,
      "",
      `Nama: ${name.trim() || "[Belum diisi]"}`,
      `WhatsApp: ${whatsapp.trim() || "[Belum diisi]"}`,
      `Kota/Domisili: ${city.trim() || "[Belum diisi]"}`,
      `Aktivitas/Profesi: ${occupation.trim() || "-"}`,
      `Perangkat Utama: ${device}`,
      `Pilihan Jalur: ${pathLabel}`,
      `Pengalaman AI: ${experience}`,
      `Tujuan Ikut Kelas: ${goal.trim() || "Ingin bisa memakai AI secara praktis dan aman untuk kerja harian"}`,
      "",
      "Mohon info detail jadwal sesi, biaya, dan langkah konfirmasi kursinya. Terima kasih!",
    ].join("\n")
  );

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
    if (!isValid) return;

    setSubmitting(true);
    try {
      const response = await fetch(apiUrl("/registrations"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
      className="border-y border-border/80 bg-muted/40 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            Amankan kursi Batch 1 ({CLASS_CONFIG.startDate})
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Isi profil singkat di bawah untuk mendapatkan kode daftar otomatis,
            lalu lanjut konfirmasi ke WhatsApp {CLASS_CONFIG.instructor.name} (
            <strong className="text-foreground">
              {CLASS_CONFIG.whatsappDisplay}
            </strong>
            ).
          </p>
        </div>

        <div className="mt-9 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {savedResult ? (
              <div className="rounded-2xl border border-emerald-500/40 bg-card p-6 shadow-xs space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-foreground">
                      Pendaftaran tersimpan, {savedResult.fullName}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Data Anda sudah tercatat di sistem. Kirim pesan konfirmasi
                      ke WhatsApp {CLASS_CONFIG.instructor.name} agar kursi
                      Batch 1 segera diproses.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] p-4 flex flex-wrap items-center justify-between gap-3">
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
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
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
                    className="inline-flex h-11 flex-1 min-w-[220px] items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.98]"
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
                      Nomor WhatsApp <span className="text-destructive">*</span>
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
                      Kota / Domisili <span className="text-destructive">*</span>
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
                      placeholder="Karyawan, UMKM, Mahasiswa, Freelancer..."
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                    />
                  </div>
                </div>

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
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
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
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border bg-background hover:bg-muted/50"
                      }`}
                    >
                      <p className="text-xs font-bold text-foreground">
                        Jalur A + B (Laptop dan AI Agent)
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Fondasi chatbot ditambah otomatisasi file di laptop.
                      </p>
                    </button>
                  </div>
                </div>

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
                    placeholder="Misalnya: merapikan notulensi rapat kantor, menulis email klien lebih cepat, atau menguji ide usaha sampingan..."
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                  />
                </div>

                {touched && !isValid && (
                  <p role="alert" className="text-xs font-medium text-destructive">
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
                    className="h-11 flex-1 min-w-[220px] rounded-xl gap-2 text-sm font-semibold active:scale-[0.98]"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Menyimpan pendaftaran...
                      </>
                    ) : (
                      <>
                        <MessageCircle className="h-4 w-4" />
                        Daftar Batch 1 via WhatsApp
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
                        <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        Pesan Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Salin Pesan
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-[#0c111d] p-5 text-slate-100 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    <Send className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      Pratinjau Pesan WhatsApp
                    </p>
                    <p className="font-mono text-[11px] text-slate-400">
                      Ke: {CLASS_CONFIG.instructor.name} (
                      {CLASS_CONFIG.whatsappDisplay})
                    </p>
                  </div>
                </div>
                <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px]">
                  Otomatis
                </Badge>
              </div>

              <pre className="whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.05] p-4 font-sans text-xs leading-relaxed text-slate-200">
                {previewMessage}
              </pre>

              <p className="text-xs leading-relaxed text-slate-400">
                Saat Anda menekan Daftar, data tersimpan otomatis di sistem dan
                pesan WhatsApp siap kirim ini langsung menyertakan Kode Daftar
                unik Anda.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
