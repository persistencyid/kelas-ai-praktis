"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BrandMark } from "@/components/shared/BrandMark";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { CLASS_CONFIG } from "@/data/classConfig";
import { apiUrl, BASE_PATH } from "@/lib/api";
import { formatWhatsAppDisplay } from "@/lib/phone";

const ADMIN_TOKEN_STORAGE_KEY = "kelas-ai-admin-token-v1";

function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setAdminToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage quota or privacy mode errors
  }
}

function clearAdminToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function adminHeaders(extra?: Record<string, string>): Record<string, string> {
  const token = getAdminToken();
  return {
    ...(extra ?? {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

type RegistrationStatus = "pending" | "confirmed" | "cancelled";

interface AdminRegistration {
  id: string;
  access_code: string;
  full_name: string;
  whatsapp: string;
  city: string;
  occupation: string;
  selected_path: "A" | "B";
  device: string;
  experience: string;
  goal: string;
  status: RegistrationStatus;
  admin_note: string;
  confirmed_at: string | null;
  created_at: string;
  updated_at: string;
}

interface AdminStats {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  pathA: number;
  pathB: number;
  seatTotal: number;
  seatRemaining: number;
}

const EMPTY_STATS: AdminStats = {
  total: 0,
  pending: 0,
  confirmed: 0,
  cancelled: 0,
  pathA: 0,
  pathB: 0,
  seatTotal: CLASS_CONFIG.seatTotal,
  seatRemaining: CLASS_CONFIG.seatTotal,
};

function sanitizeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatDateId(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function buildFollowUpWhatsAppUrl(reg: AdminRegistration): string {
  const portalUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${BASE_PATH}/kelas/`
      : `${BASE_PATH}/kelas/`;
  const msg =
    reg.status === "confirmed"
      ? [
          `Halo ${reg.full_name}, pendaftaran Anda di ${CLASS_CONFIG.brandName} (Batch 1, mulai ${CLASS_CONFIG.startDate}) sudah terkonfirmasi.`,
          "",
          `Kode Daftar: ${reg.access_code}`,
          `Jalur Belajar: ${reg.selected_path === "B" ? "Jalur A + B (Laptop dan AI Agent)" : "Jalur A (HP / Browser)"}`,
          `Portal Belajar: ${portalUrl}`,
          "",
          "Simpan kode daftar ini. Sampai jumpa di sesi pertama!",
          CLASS_CONFIG.instructor.name,
        ].join("\n")
      : [
          `Halo ${reg.full_name}, terima kasih sudah mendaftar ${CLASS_CONFIG.brandName} (Batch 1, mulai ${CLASS_CONFIG.startDate}).`,
          "",
          `Kode Daftar Anda: ${reg.access_code}`,
          "Apakah ada pertanyaan soal jadwal, format Full Online, atau langkah konfirmasi kursinya?",
          "",
          `Salam, ${CLASS_CONFIG.instructor.name}`,
        ].join("\n");

  return `https://wa.me/${reg.whatsapp}?text=${encodeURIComponent(msg)}`;
}

function StatusBadge({ status }: { status: RegistrationStatus }) {
  if (status === "confirmed") {
    return (
      <Badge className="gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
        <CheckCircle2 className="h-3 w-3" />
        Terkonfirmasi
      </Badge>
    );
  }
  if (status === "cancelled") {
    return (
      <Badge variant="outline" className="gap-1 text-rose-700 dark:text-rose-400 border-rose-500/30">
        <XCircle className="h-3 w-3" />
        Dibatalkan
      </Badge>
    );
  }
  return (
    <Badge className="gap-1 bg-amber-500/15 text-amber-900 dark:text-amber-200 border border-amber-500/30 hover:bg-amber-500/20">
      <Clock className="h-3 w-3" />
      Pending
    </Badge>
  );
}

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState<AdminStats>(EMPTY_STATS);
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);

  const loadRegistrations = useCallback(
    async (statusVal: string, queryVal: string) => {
      setLoadingList(true);
      setListError(null);
      try {
        const params = new URLSearchParams();
        if (statusVal && statusVal !== "all") params.set("status", statusVal);
        if (queryVal.trim()) params.set("q", queryVal.trim());
        const url = apiUrl(
          `/admin/registrations${params.toString() ? `?${params.toString()}` : ""}`
        );
        const res = await fetch(url, {
          headers: adminHeaders(),
          cache: "no-store",
        });
        if (res.status === 401) {
          clearAdminToken();
          setAuthenticated(false);
          return;
        }
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          stats?: AdminStats;
          registrations?: AdminRegistration[];
        };
        if (!res.ok || !data.ok) {
          setListError(data.error || "Gagal memuat data pendaftar.");
          return;
        }
        setStats(data.stats ?? EMPTY_STATS);
        const list = data.registrations ?? [];
        setRegistrations(list);
        const drafts: Record<string, string> = {};
        for (const r of list) {
          drafts[r.id] = r.admin_note ?? "";
        }
        setNoteDrafts(drafts);
      } catch {
        setListError("Koneksi terganggu saat memuat data pendaftar.");
      } finally {
        setLoadingList(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;
    async function checkSession() {
      const token = getAdminToken();
      if (!token) {
        if (active) {
          setAuthenticated(false);
          setAuthChecked(true);
        }
        return;
      }
      try {
        const res = await fetch(apiUrl("/admin/login"), {
          headers: adminHeaders(),
          cache: "no-store",
        });
        const data = (await res.json()) as { authenticated?: boolean };
        if (!active) return;
        const ok = Boolean(data.authenticated);
        if (!ok) {
          clearAdminToken();
        }
        setAuthenticated(ok);
        if (ok) {
          loadRegistrations("all", "");
        }
      } catch {
        // stay unauthenticated
      } finally {
        if (active) setAuthChecked(true);
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, [loadRegistrations]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError("");
    setLoggingIn(true);
    try {
      const res = await fetch(apiUrl("/admin/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        setPinError(data.error || "PIN tidak cocok.");
        return;
      }
      setAdminToken(data.token);
      setPin("");
      setAuthenticated(true);
      await loadRegistrations(statusFilter, searchQuery);
    } catch {
      setPinError("Gagal menghubungi server. Coba ulangi.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    const headers = adminHeaders();
    clearAdminToken();
    try {
      await fetch(apiUrl("/admin/login"), { method: "DELETE", headers });
    } catch {
      // ignore network errors during logout
    }
    setAuthenticated(false);
    setRegistrations([]);
    setStats(EMPTY_STATS);
  };

  const handleUpdateStatus = async (id: string, status: RegistrationStatus) => {
    setBusyId(id);
    setListError(null);
    try {
      const res = await fetch(apiUrl(`/admin/registrations/${id}`), {
        method: "PATCH",
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        clearAdminToken();
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setListError(err.error || "Gagal memperbarui status.");
        return;
      }
      await loadRegistrations(statusFilter, searchQuery);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNote = async (id: string) => {
    setBusyId(id);
    setListError(null);
    try {
      const res = await fetch(apiUrl(`/admin/registrations/${id}`), {
        method: "PATCH",
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ adminNote: noteDrafts[id] ?? "" }),
      });
      if (res.status === 401) {
        clearAdminToken();
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setListError(err.error || "Gagal menyimpan catatan.");
        return;
      }
      setSavedNoteId(id);
      setTimeout(() => setSavedNoteId((curr) => (curr === id ? null : curr)), 1600);
      await loadRegistrations(statusFilter, searchQuery);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setListError(null);
    try {
      const res = await fetch(apiUrl(`/admin/registrations/${id}`), {
        method: "DELETE",
        headers: adminHeaders(),
      });
      if (res.status === 401) {
        clearAdminToken();
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setListError(err.error || "Gagal menghapus pendaftar.");
        return;
      }
      setConfirmDeleteId(null);
      await loadRegistrations(statusFilter, searchQuery);
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    const header = [
      "Kode Daftar",
      "Nama Lengkap",
      "WhatsApp",
      "Kota",
      "Profesi",
      "Jalur",
      "Perangkat",
      "Pengalaman",
      "Tujuan",
      "Status",
      "Catatan Admin",
      "Tanggal Daftar",
    ];
    const lines = [
      header.map(sanitizeCsvCell).join(","),
      ...registrations.map((r) =>
        [
          r.access_code,
          r.full_name,
          formatWhatsAppDisplay(r.whatsapp),
          r.city,
          r.occupation,
          `Jalur ${r.selected_path}`,
          r.device,
          r.experience,
          r.goal,
          r.status,
          r.admin_note,
          formatDateId(r.created_at),
        ]
          .map((v) => sanitizeCsvCell(String(v ?? "")))
          .join(",")
      ),
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pendaftar-kelas-ai-batch-1.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <header className="h-16 border-b border-border/80 bg-background/90">
          <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link href="/" className="rounded-lg focus-visible:outline-ring">
              <BrandMark />
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/"
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "gap-1.5 text-xs",
                })}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Beranda
              </Link>
            </div>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Lock className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-lg font-bold text-foreground">
                  Admin {CLASS_CONFIG.brandName}
                </h1>
                <p className="text-xs text-muted-foreground">
                  Masuk dengan PIN mentor untuk mengelola pendaftar Batch 1.
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-pin-input"
                  className="text-xs font-semibold text-foreground"
                >
                  PIN Mentor
                </label>
                <Input
                  id="admin-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="current-password"
                  placeholder="Masukkan PIN..."
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    if (pinError) setPinError("");
                  }}
                  required
                />
                {pinError && (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {pinError}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={loggingIn || !pin.trim()}
                className="w-full h-10 rounded-xl font-semibold gap-2"
              >
                {loggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memeriksa...
                  </>
                ) : (
                  "Masuk ke Dashboard"
                )}
              </Button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 h-16 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="rounded-lg focus-visible:outline-ring">
              <BrandMark />
            </Link>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Dashboard Admin
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="hidden sm:inline-flex">
              <Link
                href="/kelas"
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "text-xs",
                })}
              >
                Portal Belajar
              </Link>
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-1.5 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Pendaftar Batch 1 ({CLASS_CONFIG.startDate})
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Kelola konfirmasi kursi, catatan peserta, dan tindak lanjut lewat
              WhatsApp secara langsung dari database.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => loadRegistrations(statusFilter, searchQuery)}
              disabled={loadingList}
              className="gap-1.5 rounded-xl text-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingList ? "animate-spin" : ""}`}
              />
              Muat Ulang
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleExportCsv}
              disabled={registrations.length === 0}
              className="gap-1.5 rounded-xl text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              Ekspor CSV
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Total Pendaftar
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-foreground">
              {stats.total}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {stats.cancelled} dibatalkan
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Menunggu Konfirmasi
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
              {stats.pending}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Perlu follow-up WA
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Terkonfirmasi / Sisa Kursi
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {stats.confirmed}{" "}
              <span className="text-base font-medium text-muted-foreground">
                / sisa {stats.seatRemaining}
              </span>
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Dari total {stats.seatTotal} kursi
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Sebaran Jalur Belajar
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-primary">
              {stats.pathA} A / {stats.pathB} B
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              HP (A) vs Laptop + Agent (B)
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: "Semua" },
              { id: "pending", label: "Pending" },
              { id: "confirmed", label: "Terkonfirmasi" },
              { id: "cancelled", label: "Dibatalkan" },
            ].map((tab) => (
              <Button
                key={tab.id}
                type="button"
                size="sm"
                variant={statusFilter === tab.id ? "default" : "outline"}
                onClick={() => {
                  setStatusFilter(tab.id);
                  loadRegistrations(tab.id, searchQuery);
                }}
                className="h-8 rounded-lg text-xs"
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadRegistrations(statusFilter, searchQuery);
            }}
            className="flex w-full gap-2 sm:w-80"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Cari nama, WA, kota, kode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pl-8 text-xs"
              />
            </div>
            <Button type="submit" size="sm" variant="secondary" className="h-8 text-xs">
              Cari
            </Button>
          </form>
        </div>

        {listError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-foreground"
          >
            {listError}
          </div>
        )}

        {/* Registrant List */}
        {loadingList && registrations.length === 0 ? (
          <div className="flex items-center justify-center rounded-2xl border border-border bg-card py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : registrations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center space-y-2">
            <p className="text-sm font-bold text-foreground">
              Belum ada data pendaftar yang cocok
            </p>
            <p className="text-xs text-muted-foreground">
              Pendaftar baru dari formulir di halaman utama akan otomatis muncul
              di sini.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {registrations.map((reg) => {
              const isBusy = busyId === reg.id;
              const noteVal = noteDrafts[reg.id] ?? "";
              const noteChanged = noteVal !== (reg.admin_note ?? "");

              return (
                <div
                  key={reg.id}
                  className="rounded-2xl border border-border bg-card p-5 space-y-4"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-muted px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-foreground">
                          {reg.access_code}
                        </span>
                        <StatusBadge status={reg.status} />
                        <Badge variant="outline" className="text-xs">
                          Jalur {reg.selected_path}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDateId(reg.created_at)}
                        </span>
                      </div>

                      <h2 className="text-base font-bold text-foreground">
                        {reg.full_name}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {reg.city}
                        {reg.occupation ? `, ${reg.occupation}` : ""} | WA:{" "}
                        <span className="font-mono text-foreground">
                          {formatWhatsAppDisplay(reg.whatsapp)}
                        </span>{" "}
                        | {reg.experience}
                      </p>
                      {reg.goal && (
                        <p className="max-w-2xl text-xs leading-relaxed text-foreground/85">
                          <strong>Tujuan:</strong> {reg.goal}
                        </p>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      {reg.status !== "confirmed" && (
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleUpdateStatus(reg.id, "confirmed")}
                          className="h-8 gap-1.5 rounded-lg bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Konfirmasi
                        </Button>
                      )}
                      {reg.status !== "pending" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => handleUpdateStatus(reg.id, "pending")}
                          className="h-8 rounded-lg text-xs"
                        >
                          Pending
                        </Button>
                      )}
                      {reg.status !== "cancelled" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => handleUpdateStatus(reg.id, "cancelled")}
                          className="h-8 rounded-lg text-xs text-rose-700 dark:text-rose-400"
                        >
                          Batalkan
                        </Button>
                      )}

                      <a
                        href={buildFollowUpWhatsAppUrl(reg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({
                          variant: "secondary",
                          size: "sm",
                          className: "h-8 gap-1.5 rounded-lg text-xs font-semibold",
                        })}
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Kirim WA
                      </a>

                      {confirmDeleteId === reg.id ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={isBusy}
                            onClick={() => handleDelete(reg.id)}
                            className="h-8 rounded-lg text-xs"
                          >
                            Ya, Hapus
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-8 rounded-lg text-xs"
                          >
                            Batal
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={`Hapus ${reg.full_name}`}
                          onClick={() => setConfirmDeleteId(reg.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Inline Admin Note */}
                  <div className="flex flex-col gap-2 border-t border-border/70 pt-3 sm:flex-row sm:items-center">
                    <label
                      htmlFor={`note-${reg.id}`}
                      className="text-xs font-medium whitespace-nowrap text-muted-foreground"
                    >
                      Catatan Admin:
                    </label>
                    <Input
                      id={`note-${reg.id}`}
                      placeholder="Misal: sudah transfer, sudah masuk grup Zoom..."
                      value={noteVal}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [reg.id]: e.target.value,
                        }))
                      }
                      className="h-8 flex-1 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant={savedNoteId === reg.id ? "secondary" : "outline"}
                      disabled={isBusy || (!noteChanged && savedNoteId !== reg.id)}
                      onClick={() => handleSaveNote(reg.id)}
                      className="h-8 gap-1.5 rounded-lg text-xs shrink-0"
                    >
                      {savedNoteId === reg.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          Tersimpan
                        </>
                      ) : (
                        "Simpan Catatan"
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
