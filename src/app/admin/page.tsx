"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BrandMark } from "@/components/shared/BrandMark";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { CLASS_CONFIG } from "@/data/classConfig";
import type { CourseItem, CoursePackage, CourseStatus } from "@/data/courses";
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
    // ignore storage errors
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
  batch_id: string;
  course_title?: string;
  course_slug?: string;
  course_ebook_url?: string;
  course_community_wa_url?: string;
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
  package_id: string;
  package_name: string;
  package_price: string;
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
  zoomConfirmed: number;
  ebookConfirmed: number;
  waitlistCount: number;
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
  zoomConfirmed: 0,
  ebookConfirmed: 0,
  waitlistCount: 0,
  pathA: 0,
  pathB: 0,
  seatTotal: CLASS_CONFIG.seatTotal,
  seatRemaining: CLASS_CONFIG.seatTotal,
};

interface CourseFormDraft {
  id: string | null;
  slug: string;
  name: string;
  title: string;
  subtitle: string;
  category: string;
  audience: string;
  status: CourseStatus;
  isFeatured: boolean;
  sortOrder: number;
  startDate: string;
  startDateFull: string;
  format: string;
  platform: string;
  scheduleDetail: string;
  seatTotal: number;
  feeNote: string;
  showInteractiveDemo: boolean;
  highlightsText: string;
  syllabusText: string;
  ebookUrl: string;
  communityWaUrl: string;
  packages: CoursePackageDraft[];
}

interface CoursePackageDraft extends Omit<CoursePackage, "features"> {
  featuresText: string;
}

function courseToDraft(course: CourseItem): CourseFormDraft {
  return {
    id: course.id,
    slug: course.slug,
    name: course.name,
    title: course.title,
    subtitle: course.subtitle,
    category: course.category,
    audience: course.audience,
    status: course.status,
    isFeatured: course.isFeatured,
    sortOrder: course.sortOrder,
    startDate: course.startDate,
    startDateFull: course.startDateFull,
    format: course.format,
    platform: course.platform,
    scheduleDetail: course.scheduleDetail,
    seatTotal: course.seatTotal,
    feeNote: course.feeNote,
    showInteractiveDemo: course.showInteractiveDemo,
    highlightsText: course.highlights.join("\n"),
    syllabusText: course.syllabus
      .map((s) => `${s.title} | ${s.summary}`)
      .join("\n"),
    ebookUrl: course.ebookUrl || "",
    communityWaUrl: course.communityWaUrl || "",
    packages: course.packages.map((p) => ({
      ...p,
      featuresText: p.features.join("\n"),
    })),
  };
}

function emptyCourseDraft(): CourseFormDraft {
  return {
    id: null,
    slug: "",
    name: "Batch 1",
    title: "",
    subtitle: "",
    category: "Umum",
    audience: "Pemula & Umum",
    status: "coming_soon",
    isFeatured: false,
    sortOrder: 10,
    startDate: "Segera diumumkan",
    startDateFull: "Jadwal Batch 1 segera diumumkan",
    format: "Full Online",
    platform: "Live via Zoom / Google Meet",
    scheduleDetail: "Jadwal dan durasi diumumkan saat dibuka",
    seatTotal: 30,
    feeNote: "Hubungi WhatsApp Kang Aris untuk info biaya dan jadwal terbaru.",
    showInteractiveDemo: false,
    highlightsText: "",
    syllabusText: "",
    ebookUrl: "",
    communityWaUrl: "",
    packages: [],
  };
}

function draftToPayload(draft: CourseFormDraft) {
  return {
    slug: draft.slug.trim(),
    name: draft.name.trim(),
    title: draft.title.trim(),
    subtitle: draft.subtitle.trim(),
    category: draft.category.trim(),
    audience: draft.audience.trim(),
    status: draft.status,
    isFeatured: draft.isFeatured,
    sortOrder: Number(draft.sortOrder) || 10,
    startDate: draft.startDate.trim(),
    startDateFull: draft.startDateFull.trim(),
    format: draft.format.trim(),
    platform: draft.platform.trim(),
    scheduleDetail: draft.scheduleDetail.trim(),
    seatTotal: Number(draft.seatTotal) || 30,
    feeNote: draft.feeNote.trim(),
    showInteractiveDemo: draft.showInteractiveDemo,
    ebookUrl: draft.ebookUrl.trim(),
    communityWaUrl: draft.communityWaUrl.trim(),
    highlights: draft.highlightsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
    syllabus: draft.syllabusText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [title, ...rest] = line.split("|");
        return {
          title: (title || "").trim(),
          summary: rest.join("|").trim(),
        };
      })
      .filter((item) => item.title.length > 0),
    packages: draft.packages.map((p) => ({
      id: p.id.trim(),
      name: p.name.trim(),
      badge: p.badge.trim(),
      description: p.description.trim(),
      originalPrice: p.originalPrice.trim(),
      promoPrice: p.promoPrice.trim(),
      promoNote: p.promoNote.trim(),
      ctaLabel: p.ctaLabel.trim(),
      isRecommended: p.isRecommended,
      consumesSeat: p.consumesSeat,
      isActive: p.isActive,
      features: p.featuresText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    })),
  };
}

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
  const courseLabel = reg.course_title || CLASS_CONFIG.brandName;

  let msg: string;
  if (reg.package_id === "waitlist") {
    msg = [
      `Halo ${reg.full_name}, terima kasih sudah masuk daftar tunggu kelas "${courseLabel}" di ${CLASS_CONFIG.brandName}.`,
      "",
      `Kode Daftar: ${reg.access_code}`,
      "Saya akan kabari lebih dulu saat jadwal dan harga promo Batch 1 resmi dibuka.",
      "",
      `Salam, ${CLASS_CONFIG.instructor.name}`,
    ].join("\n");
  } else if (reg.status === "confirmed" && reg.package_id === "ebook-only") {
    msg = [
      `Halo ${reg.full_name}, pembayaran paket ${reg.package_name} (${reg.package_price}) untuk kelas "${courseLabel}" sudah terkonfirmasi.`,
      "",
      `Kode Daftar: ${reg.access_code}`,
      ...(reg.course_ebook_url ? [`Link Ebook PDF: ${reg.course_ebook_url}`] : []),
      ...(reg.course_community_wa_url
        ? [`Link Grup WA Komunitas: ${reg.course_community_wa_url}`]
        : []),
      `Akses Portal Belajar: ${portalUrl}`,
      "",
      reg.course_ebook_url
        ? "Silakan simpan tautan Ebook PDF di atas. Selamat belajar!"
        : "File Ebook PDF siap dikirim di chat ini. Selamat belajar!",
      CLASS_CONFIG.instructor.name,
    ].join("\n");
  } else if (reg.status === "confirmed") {
    msg = [
      `Halo ${reg.full_name}, pendaftaran Anda untuk "${courseLabel}" (${reg.package_name}, ${reg.package_price}) sudah terkonfirmasi.`,
      "",
      `Kode Daftar: ${reg.access_code}`,
      ...(reg.course_ebook_url ? [`Link Ebook PDF: ${reg.course_ebook_url}`] : []),
      ...(reg.course_community_wa_url
        ? [`Link Grup WA Komunitas: ${reg.course_community_wa_url}`]
        : []),
      `Portal Belajar: ${portalUrl}`,
      "",
      "Simpan kode daftar ini. Sampai jumpa di sesi live!",
      CLASS_CONFIG.instructor.name,
    ].join("\n");
  } else {
    msg = [
      `Halo ${reg.full_name}, terima kasih sudah mendaftar "${courseLabel}" (${reg.package_name}, ${reg.package_price}) di ${CLASS_CONFIG.brandName}.`,
      "",
      `Kode Daftar Anda: ${reg.access_code}`,
      "Ada yang ingin ditanyakan soal pembayaran, jadwal, atau materi kelas?",
      "",
      `Salam, ${CLASS_CONFIG.instructor.name}`,
    ].join("\n");
  }

  return `https://wa.me/${reg.whatsapp}?text=${encodeURIComponent(msg)}`;
}

function StatusBadge({ status }: { status: RegistrationStatus }) {
  if (status === "confirmed") {
    return (
      <Badge className="gap-1 bg-primary text-primary-foreground">
        <CheckCircle2 className="h-3 w-3" />
        Terkonfirmasi
      </Badge>
    );
  }
  if (status === "cancelled") {
    return (
      <Badge
        variant="outline"
        className="gap-1 text-rose-700 dark:text-rose-400 border-rose-500/30"
      >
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

function CourseStatusChip({ status }: { status: CourseStatus }) {
  if (status === "open") {
    return <Badge className="bg-primary text-primary-foreground">Dibuka</Badge>;
  }
  if (status === "closed") {
    return (
      <Badge variant="outline" className="text-rose-700 dark:text-rose-400 border-rose-500/30">
        Ditutup
      </Badge>
    );
  }
  return <Badge variant="secondary">Segera Hadir</Badge>;
}

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<"registrations" | "settings">(
    "registrations"
  );

  // Registrations state
  const [stats, setStats] = useState<AdminStats>(EMPTY_STATS);
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [batchFilter, setBatchFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);

  // Course settings state
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [selectedCourseKey, setSelectedCourseKey] = useState<string>("batch-1-2027");
  const [courseDraft, setCourseDraft] = useState<CourseFormDraft>(emptyCourseDraft());
  const [savingCourse, setSavingCourse] = useState(false);
  const [courseMessage, setCourseMessage] = useState<string | null>(null);
  const [courseError, setCourseError] = useState<string | null>(null);
  const [confirmDeleteCourseId, setConfirmDeleteCourseId] = useState<string | null>(null);

  const loadCourses = useCallback(async (selectId?: string) => {
    setLoadingCourses(true);
    try {
      const res = await fetch(apiUrl("/admin/courses"), {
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
        courses?: CourseItem[];
      };
      if (!res.ok || !data.ok || !data.courses) return;
      setCourses(data.courses);
      const targetId = selectId ?? selectedCourseKey;
      if (targetId !== "__new__") {
        const matched =
          data.courses.find((c) => c.id === targetId) ?? data.courses[0];
        if (matched) {
          setSelectedCourseKey(matched.id);
          setCourseDraft(courseToDraft(matched));
        }
      }
    } finally {
      setLoadingCourses(false);
    }
  }, [selectedCourseKey]);

  const loadRegistrations = useCallback(
    async (statusVal: string, batchVal: string, queryVal: string) => {
      setLoadingList(true);
      setListError(null);
      try {
        const params = new URLSearchParams();
        if (statusVal && statusVal !== "all") params.set("status", statusVal);
        if (batchVal && batchVal !== "all") params.set("batchId", batchVal);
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
          loadRegistrations("all", "all", "");
          loadCourses("batch-1-2027");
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
  }, [loadRegistrations, loadCourses]);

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
      await Promise.all([
        loadRegistrations(statusFilter, batchFilter, searchQuery),
        loadCourses("batch-1-2027"),
      ]);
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
      // ignore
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
      await Promise.all([
        loadRegistrations(statusFilter, batchFilter, searchQuery),
        loadCourses(),
      ]);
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
      setTimeout(
        () => setSavedNoteId((curr) => (curr === id ? null : curr)),
        1600
      );
      await loadRegistrations(statusFilter, batchFilter, searchQuery);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReg = async (id: string) => {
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
      await Promise.all([
        loadRegistrations(statusFilter, batchFilter, searchQuery),
        loadCourses(),
      ]);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setCourseError(null);
    setCourseMessage(null);
    if (courseDraft.title.trim().length < 3) {
      setCourseError("Judul kelas minimal 3 karakter.");
      return;
    }

    setSavingCourse(true);
    try {
      const isCreate = !courseDraft.id;
      const endpoint = isCreate
        ? apiUrl("/admin/courses")
        : apiUrl(`/admin/courses/${courseDraft.id}`);
      const res = await fetch(endpoint, {
        method: isCreate ? "POST" : "PATCH",
        headers: adminHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(draftToPayload(courseDraft)),
      });
      if (res.status === 401) {
        clearAdminToken();
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        course?: CourseItem;
      };
      if (!res.ok || !data.ok || !data.course) {
        setCourseError(data.error || "Gagal menyimpan pengaturan kelas.");
        return;
      }
      setCourseMessage(
        isCreate
          ? `Kelas "${data.course.title}" berhasil ditambahkan dan langsung aktif.`
          : `Pengaturan "${data.course.title}" tersimpan dan langsung live.`
      );
      await loadCourses(data.course.id);
      await loadRegistrations(statusFilter, batchFilter, searchQuery);
    } catch {
      setCourseError("Koneksi terganggu saat menyimpan pengaturan kelas.");
    } finally {
      setSavingCourse(false);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    setCourseError(null);
    setCourseMessage(null);
    setSavingCourse(true);
    try {
      const res = await fetch(apiUrl(`/admin/courses/${id}`), {
        method: "DELETE",
        headers: adminHeaders(),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setCourseError(data.error || "Gagal menghapus kelas.");
        return;
      }
      setConfirmDeleteCourseId(null);
      setCourseMessage("Kelas berhasil dihapus.");
      await loadCourses("batch-1-2027");
    } finally {
      setSavingCourse(false);
    }
  };

  const handleAddPackage = () => {
    const idx = courseDraft.packages.length + 1;
    setCourseDraft((prev) => ({
      ...prev,
      packages: [
        ...prev.packages,
        {
          id: `paket-${idx}`,
          name: `Paket ${idx}`,
          badge: "",
          description: "",
          originalPrice: "IDR 99K",
          promoPrice: "IDR 49K",
          promoNote: "Hemat 50%",
          ctaLabel: `Pilih Paket ${idx}`,
          isRecommended: prev.packages.length === 0,
          consumesSeat: true,
          isActive: true,
          featuresText: "",
        },
      ],
    }));
  };

  const updatePackage = (
    index: number,
    patch: Partial<CoursePackageDraft>
  ) => {
    setCourseDraft((prev) => ({
      ...prev,
      packages: prev.packages.map((pkg, idx) =>
        idx === index ? { ...pkg, ...patch } : pkg
      ),
    }));
  };

  const removePackage = (index: number) => {
    setCourseDraft((prev) => ({
      ...prev,
      packages: prev.packages.filter((_, idx) => idx !== index),
    }));
  };

  const handleExportCsv = () => {
    const header = [
      "Kode Daftar",
      "Kelas",
      "Paket",
      "Harga",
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
          r.course_title || r.batch_id,
          r.package_name || r.package_id,
          r.package_price || "",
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
    link.download = `pendaftar-persistencyid.csv`;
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
                Katalog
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
                  Masuk dengan PIN mentor untuk mengelola pendaftar &amp; kelas.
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
              className="gap-1.5 rounded-xl text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* Top Mode Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="inline-flex rounded-xl border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setActiveTab("registrations")}
              className={`inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "registrations"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Pendaftar ({stats.total})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "settings"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Pengaturan Kelas ({courses.length})
            </button>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            Lihat Katalog Publik
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        {activeTab === "registrations" ? (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                  Pendaftar {CLASS_CONFIG.brandName}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Kelola konfirmasi kursi Zoom, paket Ebook, dan daftar tunggu
                  lintas semua kelas.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    loadRegistrations(statusFilter, batchFilter, searchQuery)
                  }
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
                  {stats.waitlistCount} waitlist, {stats.cancelled} batal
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
                  Kursi Zoom / Sisa
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-primary">
                  {stats.zoomConfirmed}{" "}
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
                  Ebook Terkonfirmasi
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-foreground">
                  {stats.ebookConfirmed}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Tidak memotong kursi Zoom
                </p>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter kelas"
                  value={batchFilter}
                  onChange={(e) => {
                    const next = e.target.value;
                    setBatchFilter(next);
                    loadRegistrations(statusFilter, next, searchQuery);
                  }}
                  className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground"
                >
                  <option value="all">Semua Kelas</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>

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
                      loadRegistrations(tab.id, batchFilter, searchQuery);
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
                  loadRegistrations(statusFilter, batchFilter, searchQuery);
                }}
                className="flex w-full gap-2 lg:w-72"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Cari nama, WA, kode, paket..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-8 pl-8 text-xs"
                  />
                </div>
                <Button
                  type="submit"
                  size="sm"
                  variant="secondary"
                  className="h-8 text-xs"
                >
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
                  Pendaftar baru dari formulir katalog atau halaman detail kelas
                  akan otomatis muncul di sini.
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
                            <Badge variant="secondary" className="text-xs">
                              {reg.package_name || reg.package_id}
                              {reg.package_price ? ` (${reg.package_price})` : ""}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatDateId(reg.created_at)}
                            </span>
                          </div>

                          <h2 className="text-base font-bold text-foreground">
                            {reg.full_name}
                          </h2>
                          <p className="text-xs font-medium text-primary">
                            {reg.course_title || reg.batch_id}
                          </p>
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

                        <div className="flex flex-wrap items-center gap-2">
                          {reg.status !== "confirmed" && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={isBusy}
                              onClick={() =>
                                handleUpdateStatus(reg.id, "confirmed")
                              }
                              className="h-8 gap-1.5 rounded-lg bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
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
                              onClick={() =>
                                handleUpdateStatus(reg.id, "pending")
                              }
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
                              onClick={() =>
                                handleUpdateStatus(reg.id, "cancelled")
                              }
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
                              className:
                                "h-8 gap-1.5 rounded-lg text-xs font-semibold",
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
                                onClick={() => handleDeleteReg(reg.id)}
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

                      <div className="flex flex-col gap-2 border-t border-border/70 pt-3 sm:flex-row sm:items-center">
                        <label
                          htmlFor={`note-${reg.id}`}
                          className="text-xs font-medium whitespace-nowrap text-muted-foreground"
                        >
                          Catatan Admin:
                        </label>
                        <Input
                          id={`note-${reg.id}`}
                          placeholder="Misal: sudah transfer, ebook sudah dikirim..."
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
                          variant={
                            savedNoteId === reg.id ? "secondary" : "outline"
                          }
                          disabled={
                            isBusy || (!noteChanged && savedNoteId !== reg.id)
                          }
                          onClick={() => handleSaveNote(reg.id)}
                          className="h-8 gap-1.5 rounded-lg text-xs shrink-0"
                        >
                          {savedNoteId === reg.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-primary" />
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
          </>
        ) : (
          /* ===================== TAB: PENGATURAN KELAS ===================== */
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Course List Sidebar */}
            <aside className="space-y-3 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h1 className="font-heading text-lg font-bold text-foreground">
                  Pengaturan Kelas
                </h1>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setCourseMessage(null);
                    setCourseError(null);
                    setSelectedCourseKey("__new__");
                    setCourseDraft(emptyCourseDraft());
                  }}
                  className="h-8 gap-1.5 rounded-lg bg-brand-cta text-xs font-bold text-white hover:bg-brand-cta-hover"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Kelas
                </Button>
              </div>

              <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                {loadingCourses && courses.length === 0 ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                ) : (
                  courses.map((c) => {
                    const active = selectedCourseKey === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setCourseMessage(null);
                          setCourseError(null);
                          setConfirmDeleteCourseId(null);
                          setSelectedCourseKey(c.id);
                          setCourseDraft(courseToDraft(c));
                        }}
                        className={`w-full px-4 py-3.5 text-left transition-colors cursor-pointer ${
                          active
                            ? "bg-secondary/75"
                            : "bg-card hover:bg-muted/40"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-muted-foreground">
                            {c.category}
                            {c.isFeatured ? " | Unggulan" : ""}
                          </span>
                          <CourseStatusChip status={c.status} />
                        </div>
                        <p className="mt-1 text-sm font-bold text-foreground">
                          {c.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                          {c.packages.length} paket | {c.totalRegistrations ?? 0}{" "}
                          pendaftar
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Course Editor Form */}
            <form
              onSubmit={handleSaveCourse}
              className="rounded-2xl border border-border bg-card p-6 space-y-6 lg:col-span-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h2 className="font-heading text-xl font-bold text-foreground">
                    {courseDraft.id
                      ? `Edit: ${courseDraft.title}`
                      : "Tambah Kelas Baru"}
                  </h2>
                  {courseDraft.slug && (
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                      URL: /program/?slug={courseDraft.slug}
                    </p>
                  )}
                </div>

                {courseDraft.id && (
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/program/?slug=${encodeURIComponent(courseDraft.slug)}`}
                      target="_blank"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                        className: "h-8 gap-1.5 rounded-lg text-xs",
                      })}
                    >
                      Buka Halaman
                      <ExternalLink className="h-3 w-3" />
                    </Link>

                    {courseDraft.id !== "batch-1-2027" &&
                      (confirmDeleteCourseId === courseDraft.id ? (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={savingCourse}
                            onClick={() => handleDeleteCourse(courseDraft.id!)}
                            className="h-8 rounded-lg text-xs"
                          >
                            Ya, Hapus
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteCourseId(null)}
                            className="h-8 rounded-lg text-xs"
                          >
                            Batal
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label="Hapus kelas"
                          onClick={() =>
                            setConfirmDeleteCourseId(courseDraft.id)
                          }
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      ))}
                  </div>
                )}
              </div>

              {courseError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-foreground"
                >
                  {courseError}
                </div>
              )}

              {courseMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-primary/30 bg-secondary px-4 py-3 text-xs font-medium text-foreground"
                >
                  {courseMessage}
                </div>
              )}

              {/* Identitas Kelas */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-foreground">
                  Identitas &amp; Status Kelas
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="c-title"
                      className="text-xs font-semibold text-foreground"
                    >
                      Judul Kelas
                    </label>
                    <Input
                      id="c-title"
                      value={courseDraft.title}
                      onChange={(e) =>
                        setCourseDraft((d) => ({ ...d, title: e.target.value }))
                      }
                      placeholder="Contoh: Kelas AI untuk UMKM"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-slug"
                      className="text-xs font-semibold text-foreground"
                    >
                      Slug URL
                    </label>
                    <Input
                      id="c-slug"
                      value={courseDraft.slug}
                      onChange={(e) =>
                        setCourseDraft((d) => ({ ...d, slug: e.target.value }))
                      }
                      placeholder="contoh-kelas-ai"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-status"
                      className="text-xs font-semibold text-foreground"
                    >
                      Status Pendaftaran
                    </label>
                    <select
                      id="c-status"
                      value={courseDraft.status}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          status: e.target.value as CourseStatus,
                        }))
                      }
                      className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                    >
                      <option value="open">Dibuka</option>
                      <option value="coming_soon">Segera Hadir (Waitlist)</option>
                      <option value="closed">Ditutup</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-cat"
                      className="text-xs font-semibold text-foreground"
                    >
                      Kategori
                    </label>
                    <Input
                      id="c-cat"
                      value={courseDraft.category}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          category: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-aud"
                      className="text-xs font-semibold text-foreground"
                    >
                      Target Peserta
                    </label>
                    <Input
                      id="c-aud"
                      value={courseDraft.audience}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          audience: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="c-sub"
                      className="text-xs font-semibold text-foreground"
                    >
                      Ringkasan Singkat
                    </label>
                    <Textarea
                      id="c-sub"
                      rows={2}
                      value={courseDraft.subtitle}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          subtitle: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 text-xs font-medium text-foreground">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={courseDraft.isFeatured}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          isFeatured: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-primary"
                    />
                    Tampilkan sebagai kelas unggulan di Hero
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={courseDraft.showInteractiveDemo}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          showInteractiveDemo: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-primary"
                    />
                    Aktifkan halaman simulasi interaktif penuh
                  </label>
                </div>
              </div>

              {/* Jadwal & Kuota */}
              <div className="space-y-4 border-t border-border pt-5">
                <h3 className="text-sm font-bold text-foreground">
                  Jadwal &amp; Kuota Kursi
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-batch-name"
                      className="text-xs font-semibold text-foreground"
                    >
                      Nama Batch
                    </label>
                    <Input
                      id="c-batch-name"
                      value={courseDraft.name}
                      onChange={(e) =>
                        setCourseDraft((d) => ({ ...d, name: e.target.value }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-seats"
                      className="text-xs font-semibold text-foreground"
                    >
                      Total Kuota Kursi Zoom
                    </label>
                    <Input
                      id="c-seats"
                      type="number"
                      min={1}
                      value={courseDraft.seatTotal}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          seatTotal: Number(e.target.value) || 30,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-start"
                      className="text-xs font-semibold text-foreground"
                    >
                      Tanggal Mulai (Singkat)
                    </label>
                    <Input
                      id="c-start"
                      value={courseDraft.startDate}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          startDate: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-start-full"
                      className="text-xs font-semibold text-foreground"
                    >
                      Tanggal Mulai (Lengkap)
                    </label>
                    <Input
                      id="c-start-full"
                      value={courseDraft.startDateFull}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          startDateFull: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-format"
                      className="text-xs font-semibold text-foreground"
                    >
                      Format
                    </label>
                    <Input
                      id="c-format"
                      value={courseDraft.format}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          format: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-order"
                      className="text-xs font-semibold text-foreground"
                    >
                      Urutan Tampil
                    </label>
                    <Input
                      id="c-order"
                      type="number"
                      min={0}
                      value={courseDraft.sortOrder}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          sortOrder: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="c-detail"
                      className="text-xs font-semibold text-foreground"
                    >
                      Detail Durasi / Jadwal
                    </label>
                    <Input
                      id="c-detail"
                      value={courseDraft.scheduleDetail}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          scheduleDetail: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="c-fee-note"
                      className="text-xs font-semibold text-foreground"
                    >
                      Catatan Biaya / Kuota
                    </label>
                    <Input
                      id="c-fee-note"
                      value={courseDraft.feeNote}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          feeNote: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Editor Paket & Harga Coret */}
              <div className="space-y-4 border-t border-border pt-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      Paket &amp; Harga Coret
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Isi harga normal (dicoret) dan harga promo. Perubahan
                      langsung tampil di halaman utama dan form daftar.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAddPackage}
                    className="h-8 gap-1.5 rounded-lg text-xs shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Paket
                  </Button>
                </div>

                {courseDraft.packages.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-4 py-5 text-xs text-muted-foreground">
                    Belum ada paket harga (cocok untuk kelas berstatus Segera
                    Hadir / Waitlist). Klik <strong>Tambah Paket</strong> jika
                    kelas ini sudah siap dibuka.
                  </p>
                ) : (
                  <div className="divide-y divide-border border-y border-border">
                    {courseDraft.packages.map((pkg, idx) => (
                      <div key={`${pkg.id}-${idx}`} className="py-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-foreground">
                              {pkg.name || `Paket ${idx + 1}`}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-muted-foreground">
                              {pkg.originalPrice && (
                                <s className="mr-1.5">{pkg.originalPrice}</s>
                              )}
                              <strong className="text-foreground">
                                {pkg.promoPrice}
                              </strong>
                            </span>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => removePackage(idx)}
                            className="h-7 text-xs text-rose-700 dark:text-rose-400"
                          >
                            Hapus
                          </Button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-muted-foreground">
                              Nama Paket
                            </label>
                            <Input
                              value={pkg.name}
                              onChange={(e) =>
                                updatePackage(idx, { name: e.target.value })
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-muted-foreground">
                              Harga Coret (Normal)
                            </label>
                            <Input
                              value={pkg.originalPrice}
                              onChange={(e) =>
                                updatePackage(idx, {
                                  originalPrice: e.target.value,
                                })
                              }
                              placeholder="IDR 99K"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-muted-foreground">
                              Harga Promo (Aktif)
                            </label>
                            <Input
                              value={pkg.promoPrice}
                              onChange={(e) =>
                                updatePackage(idx, {
                                  promoPrice: e.target.value,
                                })
                              }
                              placeholder="IDR 49K"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-muted-foreground">
                              Label Hemat
                            </label>
                            <Input
                              value={pkg.promoNote}
                              onChange={(e) =>
                                updatePackage(idx, {
                                  promoNote: e.target.value,
                                })
                              }
                              placeholder="Hemat 50%"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-muted-foreground">
                              Badge
                            </label>
                            <Input
                              value={pkg.badge}
                              onChange={(e) =>
                                updatePackage(idx, { badge: e.target.value })
                              }
                              placeholder="Paling Populer"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-muted-foreground">
                              Teks Tombol CTA
                            </label>
                            <Input
                              value={pkg.ctaLabel}
                              onChange={(e) =>
                                updatePackage(idx, { ctaLabel: e.target.value })
                              }
                            />
                          </div>
                          <div className="space-y-1 sm:col-span-3">
                            <label className="text-[11px] font-semibold text-muted-foreground">
                              Deskripsi Paket
                            </label>
                            <Input
                              value={pkg.description}
                              onChange={(e) =>
                                updatePackage(idx, {
                                  description: e.target.value,
                                })
                              }
                            />
                          </div>
                          <div className="space-y-1 sm:col-span-3">
                            <label className="text-[11px] font-semibold text-muted-foreground">
                              Poin Manfaat (1 baris = 1 poin)
                            </label>
                            <Textarea
                              rows={3}
                              value={pkg.featuresText}
                              onChange={(e) =>
                                updatePackage(idx, {
                                  featuresText: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-5 text-xs text-foreground">
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pkg.isActive}
                              onChange={(e) =>
                                updatePackage(idx, {
                                  isActive: e.target.checked,
                                })
                              }
                              className="h-4 w-4 accent-primary"
                            />
                            Aktif
                          </label>
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pkg.isRecommended}
                              onChange={(e) =>
                                updatePackage(idx, {
                                  isRecommended: e.target.checked,
                                })
                              }
                              className="h-4 w-4 accent-primary"
                            />
                            Direkomendasikan
                          </label>
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pkg.consumesSeat}
                              onChange={(e) =>
                                updatePackage(idx, {
                                  consumesSeat: e.target.checked,
                                })
                              }
                              className="h-4 w-4 accent-primary"
                            />
                            Kurangi kuota kursi Zoom
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Akses Privat Peserta (Google Drive & Grup WA) */}
              <div className="space-y-4 border-t border-border pt-5">
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Akses Privat Peserta (Ebook &amp; Grup WA Komunitas)
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Tautan di bawah disimpan privat (tidak pernah ditampilkan di
                    halaman publik) dan otomatis dimasukkan ke pesan tombol{" "}
                    <strong>Kirim WA</strong> untuk pendaftar yang sudah
                    dikonfirmasi.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-ebook-url"
                      className="text-xs font-semibold text-foreground"
                    >
                      Link Materi Ebook (Google Drive / PDF)
                    </label>
                    <Input
                      id="c-ebook-url"
                      type="url"
                      placeholder="https://drive.google.com/file/d/..."
                      value={courseDraft.ebookUrl}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          ebookUrl: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="c-community-url"
                      className="text-xs font-semibold text-foreground"
                    >
                      Link Grup WA Komunitas
                    </label>
                    <Input
                      id="c-community-url"
                      type="url"
                      placeholder="https://chat.whatsapp.com/..."
                      value={courseDraft.communityWaUrl}
                      onChange={(e) =>
                        setCourseDraft((d) => ({
                          ...d,
                          communityWaUrl: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Materi & Highlight */}
              <div className="space-y-4 border-t border-border pt-5">
                <h3 className="text-sm font-bold text-foreground">
                  Poin Materi &amp; Silabus
                </h3>
                <div className="space-y-1.5">
                  <label
                    htmlFor="c-highlights"
                    className="text-xs font-semibold text-foreground"
                  >
                    Yang Akan Dipelajari (1 baris = 1 poin)
                  </label>
                  <Textarea
                    id="c-highlights"
                    rows={3}
                    value={courseDraft.highlightsText}
                    onChange={(e) =>
                      setCourseDraft((d) => ({
                        ...d,
                        highlightsText: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="c-syllabus"
                    className="text-xs font-semibold text-foreground"
                  >
                    Daftar Modul / Sesi (format: Judul | Ringkasan)
                  </label>
                  <Textarea
                    id="c-syllabus"
                    rows={4}
                    value={courseDraft.syllabusText}
                    onChange={(e) =>
                      setCourseDraft((d) => ({
                        ...d,
                        syllabusText: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
                <Button
                  type="submit"
                  size="lg"
                  disabled={savingCourse}
                  className="h-11 rounded-xl bg-brand-cta px-6 text-sm font-bold text-white hover:bg-brand-cta-hover gap-2"
                >
                  {savingCourse ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : courseDraft.id ? (
                    "Simpan Pengaturan Kelas"
                  ) : (
                    "Tambahkan Kelas Baru"
                  )}
                </Button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
