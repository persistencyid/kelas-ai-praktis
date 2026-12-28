import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { Pool } from "pg";
import { attachDatabasePool } from "@neon/functions";
import { buildWhatsAppUrl, CLASS_CONFIG } from "../../src/data/classConfig";
import {
  CourseItem,
  CoursePackage,
  CourseStatus,
  CourseSyllabusItem,
  DEFAULT_COURSES,
} from "../../src/data/courses";
import {
  formatWhatsAppDisplay,
  normalizeIndonesianPhone,
} from "../../src/lib/phone";

const ACTIVE_BATCH_ID = "batch-1-2027";
const ADMIN_SESSION_TTL_SECONDS = 12 * 60 * 60;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,60}$/;
const ALLOWED_REG_STATUSES = new Set(["pending", "confirmed", "cancelled"]);
const ALLOWED_COURSE_STATUSES = new Set<CourseStatus>([
  "open",
  "coming_soon",
  "closed",
]);
const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

let cachedPool: Pool | null = null;

function getPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  if (!cachedPool) {
    cachedPool = new Pool({ connectionString, max: 5 });
    attachDatabasePool(cachedPool);
  }
  return cachedPool;
}

function getAllowedOrigins(): Set<string> {
  const raw = process.env.ALLOWED_ORIGINS || "";
  const list = raw
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return new Set(list.length > 0 ? list : DEFAULT_ALLOWED_ORIGINS);
}

function buildCorsHeaders(request: Request): Record<string, string> {
  const origin = (request.headers.get("origin") || "")
    .trim()
    .replace(/\/+$/, "");
  const headers: Record<string, string> = {
    Vary: "Origin",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
  if (origin && getAllowedOrigins().has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function jsonResponse(
  request: Request,
  body: unknown,
  status = 200
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...buildCorsHeaders(request),
    },
  });
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function getAuthSecret(): string | null {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  return null;
}

function getAdminPinHash(): string | null {
  const configured = process.env.ADMIN_PIN_HASH?.trim().toLowerCase();
  if (configured) return configured;
  return null;
}

function verifyAdminPin(pin: string): { ok: boolean; misconfigured?: boolean } {
  const expectedHash = getAdminPinHash();
  if (!expectedHash) {
    return { ok: false, misconfigured: true };
  }
  const trimmed = pin.trim();
  if (!trimmed) return { ok: false };
  const candidateHash = createHash("sha256")
    .update(trimmed)
    .digest("hex")
    .toLowerCase();
  return { ok: safeEqual(candidateHash, expectedHash) };
}

function createAdminToken(): { token: string; expiresAt: number } | null {
  const secret = getAuthSecret();
  if (!secret) return null;
  const expiresAt = Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000;
  const payload = Buffer.from(
    JSON.stringify({ role: "admin", exp: expiresAt }),
    "utf8"
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getAuthSecret();
  if (!secret) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { role?: string; exp?: number };
    return (
      decoded.role === "admin" &&
      typeof decoded.exp === "number" &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function isAuthorizedAdmin(request: Request): boolean {
  const auth = request.headers.get("authorization");
  if (!auth || !auth.toLowerCase().startsWith("bearer ")) return false;
  const token = auth.slice(7).trim();
  return verifyAdminToken(token);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function cleanOptionalUrl(value: unknown): { ok: true; value: string } | { ok: false } {
  const cleaned = cleanText(value, 400);
  if (!cleaned) return { ok: true, value: "" };
  if (/^https?:\/\/\S+$/i.test(cleaned)) {
    return { ok: true, value: cleaned };
  }
  return { ok: false };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
}

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "") || "/";
  if (trimmed === "/api") return "/";
  if (trimmed.startsWith("/api/")) return trimmed.slice(4);
  return trimmed;
}

function sanitizePackages(raw: unknown): CoursePackage[] {
  if (!Array.isArray(raw)) return [];
  const result: CoursePackage[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i] as Record<string, unknown>;
    if (!item || typeof item !== "object") continue;
    const name = cleanText(item.name, 80);
    if (!name) continue;
    const idRaw = cleanText(item.id, 40) || slugify(name) || `pkg-${i + 1}`;
    const featuresRaw = Array.isArray(item.features) ? item.features : [];
    const features = featuresRaw
      .map((f) => cleanText(f, 160))
      .filter(Boolean)
      .slice(0, 12);
    result.push({
      id: slugify(idRaw) || `pkg-${i + 1}`,
      name,
      badge: cleanText(item.badge, 40),
      description: cleanText(item.description, 260),
      originalPrice: cleanText(item.originalPrice, 40),
      promoPrice: cleanText(item.promoPrice, 40) || "Gratis",
      promoNote: cleanText(item.promoNote, 40),
      features,
      ctaLabel: cleanText(item.ctaLabel, 60) || `Pilih ${name}`,
      isRecommended: Boolean(item.isRecommended),
      consumesSeat: item.consumesSeat !== false,
      isActive: item.isActive !== false,
    });
  }
  return result.slice(0, 6);
}

function sanitizeHighlights(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((x) => cleanText(x, 200))
    .filter(Boolean)
    .slice(0, 12);
}

function sanitizeSyllabus(raw: unknown): CourseSyllabusItem[] {
  if (!Array.isArray(raw)) return [];
  const out: CourseSyllabusItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const title = cleanText(rec.title, 120);
    if (!title) continue;
    out.push({
      title,
      summary: cleanText(rec.summary, 280),
    });
  }
  return out.slice(0, 16);
}

interface RawBatchRow {
  id: string;
  slug: string | null;
  name: string;
  title: string | null;
  subtitle: string | null;
  category: string | null;
  audience: string | null;
  status: string | null;
  is_featured: boolean | null;
  sort_order: number | null;
  start_date: string;
  start_date_full: string | null;
  format: string | null;
  platform: string | null;
  schedule_detail: string | null;
  seat_total: number;
  is_open: boolean;
  fee_note: string | null;
  packages: unknown;
  highlights: unknown;
  syllabus: unknown;
  show_interactive_demo: boolean | null;
  ebook_url: string | null;
  community_wa_url: string | null;
  confirmed_seat_count?: number | string | null;
  ebook_confirmed_count?: number | string | null;
  pending_count?: number | string | null;
  total_registrations?: number | string | null;
}

function mapBatchRowToCourse(row: RawBatchRow, includePrivate = false): CourseItem {
  const packages = sanitizePackages(row.packages);
  const highlights = sanitizeHighlights(row.highlights);
  const syllabus = sanitizeSyllabus(row.syllabus);
  const seatTotal = Math.max(0, Number(row.seat_total ?? 30));
  const confirmedCount = Math.max(0, Number(row.confirmed_seat_count ?? 0));
  const ebookConfirmedCount = Math.max(
    0,
    Number(row.ebook_confirmed_count ?? 0)
  );
  const pendingCount = Math.max(0, Number(row.pending_count ?? 0));
  const totalRegistrations = Math.max(0, Number(row.total_registrations ?? 0));
  const rawStatus = (row.status || (row.is_open ? "open" : "closed")) as CourseStatus;
  const status: CourseStatus = ALLOWED_COURSE_STATUSES.has(rawStatus)
    ? rawStatus
    : "open";

  return {
    id: row.id,
    slug: row.slug || row.id,
    name: row.name,
    title: row.title || row.name,
    subtitle: row.subtitle || "",
    category: row.category || "Umum",
    audience: row.audience || "Umum & Pemula",
    status,
    isFeatured: Boolean(row.is_featured),
    sortOrder: Number(row.sort_order ?? 100),
    startDate: row.start_date,
    startDateFull: row.start_date_full || row.start_date,
    format: row.format || "Full Online",
    platform: row.platform || "Live via Zoom / Google Meet",
    scheduleDetail:
      row.schedule_detail || "1 Sesi Intensif (120 Menit Teori & Praktek) + Grup WA Komunitas",
    seatTotal,
    feeNote: row.fee_note || "",
    isOpen: status !== "closed" && Boolean(row.is_open),
    packages,
    highlights,
    syllabus,
    showInteractiveDemo: Boolean(row.show_interactive_demo),
    confirmedCount,
    ebookConfirmedCount,
    pendingCount,
    seatRemaining: Math.max(0, seatTotal - confirmedCount),
    totalRegistrations,
    source: "database",
    ...(includePrivate
      ? {
          ebookUrl: row.ebook_url || "",
          communityWaUrl: row.community_wa_url || "",
        }
      : {}),
  };
}

function getSeatConsumingPackageExpr(alias = "r", batchAlias = "b"): string {
  return `
    ${alias}.status = 'confirmed'
    AND ${alias}.package_id <> 'ebook-only'
    AND ${alias}.package_id <> 'waitlist'
    AND NOT EXISTS (
      SELECT 1
      FROM jsonb_array_elements(COALESCE(${batchAlias}.packages, '[]'::jsonb)) AS pkg
      WHERE pkg->>'id' = ${alias}.package_id
        AND COALESCE((pkg->>'consumesSeat')::boolean, TRUE) = FALSE
    )
  `;
}

async function fetchCoursesFromDb(
  pool: Pool,
  includePrivate = false
): Promise<CourseItem[]> {
  const seatExpr = getSeatConsumingPackageExpr("r", "b");
  const result = await pool.query(`
    SELECT
      b.id, b.slug, b.name, b.title, b.subtitle, b.category, b.audience,
      b.status, b.is_featured, b.sort_order, b.start_date, b.start_date_full,
      b.format, b.platform, b.schedule_detail, b.seat_total, b.is_open,
      b.fee_note, b.packages, b.highlights, b.syllabus, b.show_interactive_demo,
      b.ebook_url, b.community_wa_url,
      COUNT(r.id) FILTER (WHERE ${seatExpr})::int AS confirmed_seat_count,
      COUNT(r.id) FILTER (WHERE r.status = 'confirmed' AND r.package_id = 'ebook-only')::int AS ebook_confirmed_count,
      COUNT(r.id) FILTER (WHERE r.status = 'pending')::int AS pending_count,
      COUNT(r.id)::int AS total_registrations
    FROM batches b
    LEFT JOIN registrations r ON r.batch_id = b.id
    GROUP BY b.id
    ORDER BY b.sort_order ASC, b.created_at ASC
  `);
  return (result.rows as RawBatchRow[]).map((r) =>
    mapBatchRowToCourse(r, includePrivate)
  );
}

async function fetchCourseBySlugOrId(
  pool: Pool,
  slugOrId: string,
  includePrivate = false
): Promise<CourseItem | null> {
  const seatExpr = getSeatConsumingPackageExpr("r", "b");
  const result = await pool.query(
    `
    SELECT
      b.id, b.slug, b.name, b.title, b.subtitle, b.category, b.audience,
      b.status, b.is_featured, b.sort_order, b.start_date, b.start_date_full,
      b.format, b.platform, b.schedule_detail, b.seat_total, b.is_open,
      b.fee_note, b.packages, b.highlights, b.syllabus, b.show_interactive_demo,
      b.ebook_url, b.community_wa_url,
      COUNT(r.id) FILTER (WHERE ${seatExpr})::int AS confirmed_seat_count,
      COUNT(r.id) FILTER (WHERE r.status = 'confirmed' AND r.package_id = 'ebook-only')::int AS ebook_confirmed_count,
      COUNT(r.id) FILTER (WHERE r.status = 'pending')::int AS pending_count,
      COUNT(r.id)::int AS total_registrations
    FROM batches b
    LEFT JOIN registrations r ON r.batch_id = b.id
    WHERE b.slug = $1 OR b.id = $1
    GROUP BY b.id
    LIMIT 1
    `,
    [slugOrId]
  );
  if (result.rows.length === 0) return null;
  return mapBatchRowToCourse(result.rows[0] as RawBatchRow, includePrivate);
}

async function handleGetCourses(
  request: Request,
  url: URL
): Promise<Response> {
  const slug = (url.searchParams.get("slug") || "").trim();
  const pool = getPool();
  if (!pool) {
    if (slug) {
      const found = DEFAULT_COURSES.find((c) => c.slug === slug || c.id === slug);
      if (!found) {
        return jsonResponse(
          request,
          { ok: false, error: "Kelas tidak ditemukan." },
          404
        );
      }
      return jsonResponse(request, {
        ok: true,
        source: "fallback",
        course: found,
      });
    }
    return jsonResponse(request, {
      ok: true,
      source: "fallback",
      courses: DEFAULT_COURSES,
    });
  }

  try {
    if (slug) {
      const course = await fetchCourseBySlugOrId(pool, slug);
      if (!course) {
        return jsonResponse(
          request,
          { ok: false, error: "Kelas tidak ditemukan." },
          404
        );
      }
      return jsonResponse(request, { ok: true, source: "database", course });
    }
    const courses = await fetchCoursesFromDb(pool);
    return jsonResponse(request, { ok: true, source: "database", courses });
  } catch (err) {
    console.error("courses GET error:", err);
    if (slug) {
      const fallback = DEFAULT_COURSES.find(
        (c) => c.slug === slug || c.id === slug
      );
      if (!fallback) {
        return jsonResponse(
          request,
          { ok: false, error: "Kelas tidak ditemukan." },
          404
        );
      }
      return jsonResponse(request, {
        ok: true,
        source: "fallback",
        course: fallback,
      });
    }
    return jsonResponse(request, {
      ok: true,
      source: "fallback",
      courses: DEFAULT_COURSES,
    });
  }
}

async function handleBatchStatus(request: Request): Promise<Response> {
  const fallbackCourse = DEFAULT_COURSES[0];
  const pool = getPool();
  if (!pool) {
    return jsonResponse(request, {
      ok: true,
      source: "fallback",
      batchId: fallbackCourse.id,
      slug: fallbackCourse.slug,
      name: fallbackCourse.name,
      title: fallbackCourse.title,
      startDate: fallbackCourse.startDate,
      startDateFull: fallbackCourse.startDateFull,
      format: fallbackCourse.format,
      seatTotal: fallbackCourse.seatTotal,
      confirmedCount: 0,
      ebookConfirmedCount: 0,
      pendingCount: 0,
      seatRemaining: fallbackCourse.seatTotal,
      isOpen: true,
      packages: fallbackCourse.packages,
    });
  }

  try {
    const courses = await fetchCoursesFromDb(pool);
    const featured =
      courses.find((c) => c.isFeatured) ??
      courses.find((c) => c.id === ACTIVE_BATCH_ID) ??
      courses[0];

    if (!featured) {
      return jsonResponse(request, {
        ok: true,
        source: "fallback",
        batchId: fallbackCourse.id,
        slug: fallbackCourse.slug,
        name: fallbackCourse.name,
        title: fallbackCourse.title,
        startDate: fallbackCourse.startDate,
        startDateFull: fallbackCourse.startDateFull,
        format: fallbackCourse.format,
        seatTotal: fallbackCourse.seatTotal,
        confirmedCount: 0,
        ebookConfirmedCount: 0,
        pendingCount: 0,
        seatRemaining: fallbackCourse.seatTotal,
        isOpen: true,
        packages: fallbackCourse.packages,
      });
    }

    return jsonResponse(request, {
      ok: true,
      source: "database",
      batchId: featured.id,
      slug: featured.slug,
      name: featured.name,
      title: featured.title,
      startDate: featured.startDate,
      startDateFull: featured.startDateFull,
      format: featured.format,
      seatTotal: featured.seatTotal,
      confirmedCount: featured.confirmedCount ?? 0,
      ebookConfirmedCount: featured.ebookConfirmedCount ?? 0,
      pendingCount: featured.pendingCount ?? 0,
      seatRemaining: featured.seatRemaining ?? featured.seatTotal,
      isOpen: featured.isOpen,
      packages: featured.packages,
    });
  } catch (err) {
    console.error("batch-status error:", err);
    return jsonResponse(request, {
      ok: true,
      source: "fallback",
      batchId: fallbackCourse.id,
      slug: fallbackCourse.slug,
      name: fallbackCourse.name,
      title: fallbackCourse.title,
      startDate: fallbackCourse.startDate,
      startDateFull: fallbackCourse.startDateFull,
      format: fallbackCourse.format,
      seatTotal: fallbackCourse.seatTotal,
      confirmedCount: 0,
      ebookConfirmedCount: 0,
      pendingCount: 0,
      seatRemaining: fallbackCourse.seatTotal,
      isOpen: true,
      packages: fallbackCourse.packages,
    });
  }
}

interface RegistrationBody {
  batchId?: unknown;
  courseSlug?: unknown;
  packageId?: unknown;
  fullName?: unknown;
  whatsapp?: unknown;
  city?: unknown;
  occupation?: unknown;
  selectedPath?: unknown;
  device?: unknown;
  experience?: unknown;
  goal?: unknown;
}

async function handleCreateRegistration(request: Request): Promise<Response> {
  let body: RegistrationBody;
  try {
    body = (await request.json()) as RegistrationBody;
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "Format data pendaftaran tidak valid." },
      400
    );
  }

  const targetKey =
    cleanText(body.batchId, 80) ||
    cleanText(body.courseSlug, 80) ||
    ACTIVE_BATCH_ID;
  const requestedPkgId = cleanText(body.packageId, 50);
  const fullName = cleanText(body.fullName, 100);
  const rawWhatsapp = cleanText(body.whatsapp, 30);
  const normalizedWa = normalizeIndonesianPhone(rawWhatsapp);
  const city = cleanText(body.city, 80);
  const occupation = cleanText(body.occupation, 100);
  const selectedPath = body.selectedPath === "B" ? "B" : "A";
  const device =
    cleanText(body.device, 100) ||
    (selectedPath === "B" ? "Laptop (ingin coba AI Agent)" : "HP / Browser");
  const experience = cleanText(body.experience, 120) || "Pemula";
  const goal = cleanText(body.goal, 600);

  if (fullName.length < 2) {
    return jsonResponse(
      request,
      { ok: false, error: "Nama lengkap minimal 2 karakter." },
      400
    );
  }

  if (!normalizedWa) {
    return jsonResponse(
      request,
      {
        ok: false,
        error:
          "Nomor WhatsApp tidak valid. Gunakan format seperti 0812-3456-7890.",
      },
      400
    );
  }

  if (city.length < 2) {
    return jsonResponse(
      request,
      { ok: false, error: "Kota atau domisili minimal 2 karakter." },
      400
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      {
        ok: false,
        error: "Database pendaftaran belum dikonfigurasi di server ini.",
      },
      503
    );
  }

  try {
    const course = await fetchCourseBySlugOrId(pool, targetKey);
    if (!course) {
      return jsonResponse(
        request,
        { ok: false, error: "Kelas yang dipilih tidak ditemukan." },
        404
      );
    }

    if (course.status === "closed" || !course.isOpen) {
      return jsonResponse(
        request,
        {
          ok: false,
          error:
            "Pendaftaran kelas ini sedang ditutup sementara. Hubungi WhatsApp Kang Aris untuk info batch berikutnya.",
        },
        403
      );
    }

    let resolvedPkgId = "waitlist";
    let resolvedPkgName = "Daftar Tunggu (Waitlist)";
    let resolvedPkgPrice = "Info saat dibuka";
    let originalPriceLabel = "";

    if (course.status === "open") {
      const activePackages = course.packages.filter((p) => p.isActive);
      const matched =
        activePackages.find((p) => p.id === requestedPkgId) ??
        activePackages.find((p) => p.isRecommended) ??
        activePackages[0];
      if (matched) {
        resolvedPkgId = matched.id;
        resolvedPkgName = matched.name;
        resolvedPkgPrice = matched.promoPrice;
        originalPriceLabel = matched.originalPrice;
      } else {
        resolvedPkgId = "standard";
        resolvedPkgName = course.name;
        resolvedPkgPrice = "Hubungi via WA";
      }
    }

    const result = await pool.query(
      `
      INSERT INTO registrations (
        batch_id,
        access_code,
        full_name,
        whatsapp,
        city,
        occupation,
        selected_path,
        device,
        experience,
        goal,
        status,
        package_id,
        package_name,
        package_price
      ) VALUES (
        $1,
        'PID-' || LPAD(nextval('reg_code_b1_seq')::text, 3, '0'),
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8,
        $9,
        'pending',
        $10,
        $11,
        $12
      )
      ON CONFLICT (batch_id, whatsapp) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        city = EXCLUDED.city,
        occupation = EXCLUDED.occupation,
        selected_path = EXCLUDED.selected_path,
        device = EXCLUDED.device,
        experience = EXCLUDED.experience,
        goal = EXCLUDED.goal,
        package_id = EXCLUDED.package_id,
        package_name = EXCLUDED.package_name,
        package_price = EXCLUDED.package_price,
        updated_at = NOW()
      RETURNING id, access_code, status, full_name, whatsapp, city, selected_path, package_id, package_name, package_price
      `,
      [
        course.id,
        fullName,
        normalizedWa,
        city,
        occupation,
        selectedPath,
        device,
        experience,
        goal,
        resolvedPkgId,
        resolvedPkgName,
        resolvedPkgPrice,
      ]
    );

    const saved = result.rows[0] as {
      id: string;
      access_code: string;
      status: string;
      full_name: string;
      whatsapp: string;
      city: string;
      selected_path: "A" | "B";
      package_id: string;
      package_name: string;
      package_price: string;
    };

    const priceLine = originalPriceLabel
      ? `${saved.package_price} (normal ${originalPriceLabel})`
      : saved.package_price;

    const pathLabel =
      saved.selected_path === "A"
        ? "Jalur A (HP / Browser, praktis tanpa instalasi)"
        : "Jalur A + B (Laptop dan AI Agent)";

    const whatsappMessage =
      course.status === "coming_soon"
        ? [
            `Halo ${CLASS_CONFIG.instructor.name}, saya ingin masuk Daftar Tunggu (Waitlist) di ${CLASS_CONFIG.brandName}:`,
            "",
            `Kelas: ${course.title}`,
            `Kode Daftar: ${saved.access_code}`,
            `Nama: ${saved.full_name}`,
            `WhatsApp: ${formatWhatsAppDisplay(saved.whatsapp)}`,
            `Kota/Domisili: ${saved.city}`,
            `Aktivitas/Profesi: ${occupation || "-"}`,
            `Tujuan Ikut Kelas: ${goal || "Ingin mendapat kabar pertama saat pendaftaran dibuka"}`,
            "",
            "Mohon kabari saya saat jadwal dan harga awal kelas ini resmi dibuka. Terima kasih!",
          ].join("\n")
        : [
            `Halo ${CLASS_CONFIG.instructor.name}, saya sudah mengisi pendaftaran di ${CLASS_CONFIG.brandName}:`,
            "",
            `Kelas: ${course.title} (${course.name}, mulai ${course.startDate})`,
            `Paket Dipilih: ${saved.package_name}`,
            `Harga Promo: ${priceLine}`,
            `Kode Daftar: ${saved.access_code}`,
            `Nama: ${saved.full_name}`,
            `WhatsApp: ${formatWhatsAppDisplay(saved.whatsapp)}`,
            `Kota/Domisili: ${saved.city}`,
            `Aktivitas/Profesi: ${occupation || "-"}`,
            ...(saved.package_id === "ebook-only"
              ? []
              : [
                  `Perangkat Utama: ${device}`,
                  `Pilihan Jalur: ${pathLabel}`,
                ]),
            `Pengalaman AI: ${experience}`,
            `Tujuan Ikut Kelas: ${goal || "Ingin bisa memakai AI secara praktis dan aman untuk kerja harian"}`,
            "",
            saved.package_id === "ebook-only"
              ? "Mohon info langkah pembayaran dan pengiriman file Ebook PDF. Terima kasih!"
              : "Mohon info langkah pembayaran, detail jadwal sesi Zoom, dan konfirmasi kursinya. Terima kasih!",
          ].join("\n");

    const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

    return jsonResponse(
      request,
      {
        ok: true,
        registration: {
          id: saved.id,
          accessCode: saved.access_code,
          status: saved.status,
          fullName: saved.full_name,
          whatsapp: saved.whatsapp,
          selectedPath: saved.selected_path,
          batchId: course.id,
          courseTitle: course.title,
          packageId: saved.package_id,
          packageName: saved.package_name,
          packagePrice: saved.package_price,
        },
        whatsappMessage,
        whatsappUrl,
      },
      201
    );
  } catch (err) {
    console.error("registration POST error:", err);
    return jsonResponse(
      request,
      {
        ok: false,
        error:
          "Gagal menyimpan pendaftaran ke database. Anda tetap bisa kirim langsung lewat WhatsApp.",
      },
      500
    );
  }
}

async function handleAdminLoginPost(request: Request): Promise<Response> {
  let body: { pin?: unknown };
  try {
    body = (await request.json()) as { pin?: unknown };
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "Format permintaan tidak valid." },
      400
    );
  }

  const pin = typeof body.pin === "string" ? body.pin : "";
  const check = verifyAdminPin(pin);
  if (check.misconfigured) {
    return jsonResponse(
      request,
      { ok: false, error: "Konfigurasi PIN admin belum siap di server." },
      503
    );
  }

  if (!check.ok) {
    await sleep(400);
    return jsonResponse(
      request,
      { ok: false, error: "PIN tidak cocok. Periksa kembali PIN mentor Anda." },
      401
    );
  }

  const session = createAdminToken();
  if (!session) {
    return jsonResponse(
      request,
      { ok: false, error: "Konfigurasi AUTH_SECRET belum siap di server." },
      503
    );
  }

  return jsonResponse(
    request,
    { ok: true, token: session.token, expiresAt: session.expiresAt },
    200
  );
}

async function handleAdminListRegistrations(
  request: Request,
  url: URL
): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  const statusParam = url.searchParams.get("status") || "all";
  const batchFilter = (url.searchParams.get("batchId") || "all").trim();
  const queryParam = (url.searchParams.get("q") || "").trim();

  try {
    const courses = await fetchCoursesFromDb(pool);
    const activeBatch =
      batchFilter !== "all"
        ? courses.find((c) => c.id === batchFilter)
        : courses.find((c) => c.isFeatured) ?? courses[0];

    const statsParams: string[] = [];
    const statsWhere =
      batchFilter !== "all"
        ? (() => {
            statsParams.push(batchFilter);
            return "WHERE r.batch_id = $1";
          })()
        : "";

    const statsResult = await pool.query(
      `
      SELECT
        COUNT(r.id)::int AS total,
        COUNT(r.id) FILTER (WHERE r.status = 'pending')::int AS pending,
        COUNT(r.id) FILTER (WHERE r.status = 'confirmed')::int AS confirmed,
        COUNT(r.id) FILTER (WHERE r.status = 'cancelled')::int AS cancelled,
        COUNT(r.id) FILTER (WHERE r.status = 'confirmed' AND r.package_id <> 'ebook-only' AND r.package_id <> 'waitlist')::int AS zoom_confirmed,
        COUNT(r.id) FILTER (WHERE r.status = 'confirmed' AND r.package_id = 'ebook-only')::int AS ebook_confirmed,
        COUNT(r.id) FILTER (WHERE r.package_id = 'waitlist')::int AS waitlist_count,
        COUNT(r.id) FILTER (WHERE r.selected_path = 'A')::int AS path_a,
        COUNT(r.id) FILTER (WHERE r.selected_path = 'B')::int AS path_b
      FROM registrations r
      ${statsWhere}
      `,
      statsParams
    );

    const rawStats = statsResult.rows[0] as {
      total: number;
      pending: number;
      confirmed: number;
      cancelled: number;
      zoom_confirmed: number;
      ebook_confirmed: number;
      waitlist_count: number;
      path_a: number;
      path_b: number;
    };

    const seatTotal = activeBatch?.seatTotal ?? CLASS_CONFIG.seatTotal;
    const seatRemaining = activeBatch?.seatRemaining ?? seatTotal;

    const stats = {
      total: Number(rawStats?.total ?? 0),
      pending: Number(rawStats?.pending ?? 0),
      confirmed: Number(rawStats?.confirmed ?? 0),
      cancelled: Number(rawStats?.cancelled ?? 0),
      zoomConfirmed: Number(rawStats?.zoom_confirmed ?? 0),
      ebookConfirmed: Number(rawStats?.ebook_confirmed ?? 0),
      waitlistCount: Number(rawStats?.waitlist_count ?? 0),
      pathA: Number(rawStats?.path_a ?? 0),
      pathB: Number(rawStats?.path_b ?? 0),
      seatTotal,
      seatRemaining,
    };

    const conditions: string[] = ["1=1"];
    const params: string[] = [];

    if (batchFilter !== "all") {
      params.push(batchFilter);
      conditions.push(`r.batch_id = $${params.length}`);
    }

    if (ALLOWED_REG_STATUSES.has(statusParam)) {
      params.push(statusParam);
      conditions.push(`r.status = $${params.length}`);
    }

    if (queryParam) {
      params.push(`%${queryParam}%`);
      const idx = params.length;
      conditions.push(
        `(r.full_name ILIKE $${idx} OR r.whatsapp ILIKE $${idx} OR r.access_code ILIKE $${idx} OR r.city ILIKE $${idx} OR r.package_name ILIKE $${idx})`
      );
    }

    const listResult = await pool.query(
      `
      SELECT
        r.id, r.batch_id, r.access_code, r.full_name, r.whatsapp, r.city,
        r.occupation, r.selected_path, r.device, r.experience, r.goal,
        r.status, r.admin_note, r.package_id, r.package_name, r.package_price,
        r.confirmed_at, r.created_at, r.updated_at,
        b.title AS course_title, b.slug AS course_slug, b.status AS course_status,
        b.ebook_url AS course_ebook_url, b.community_wa_url AS course_community_wa_url
      FROM registrations r
      LEFT JOIN batches b ON b.id = r.batch_id
      WHERE ${conditions.join(" AND ")}
      ORDER BY r.created_at DESC
      `,
      params
    );

    return jsonResponse(
      request,
      { ok: true, stats, registrations: listResult.rows },
      200
    );
  } catch (err) {
    console.error("admin registrations GET error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal memuat daftar pendaftar." },
      500
    );
  }
}

async function handleAdminPatchRegistration(
  request: Request,
  id: string
): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  if (!UUID_REGEX.test(id)) {
    return jsonResponse(
      request,
      { ok: false, error: "ID pendaftar tidak valid." },
      400
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  let body: { status?: unknown; adminNote?: unknown };
  try {
    body = (await request.json()) as { status?: unknown; adminNote?: unknown };
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "Format data tidak valid." },
      400
    );
  }

  const hasStatus = typeof body.status === "string";
  const hasNote = typeof body.adminNote === "string";

  if (!hasStatus && !hasNote) {
    return jsonResponse(
      request,
      { ok: false, error: "Tidak ada perubahan yang dikirim." },
      400
    );
  }

  if (hasStatus && !ALLOWED_REG_STATUSES.has(body.status as string)) {
    return jsonResponse(
      request,
      { ok: false, error: "Status pendaftar tidak valid." },
      400
    );
  }

  const setClauses: string[] = ["updated_at = NOW()"];
  const params: string[] = [];

  if (hasStatus) {
    const nextStatus = body.status as string;
    params.push(nextStatus);
    const idx = params.length;
    setClauses.push(`status = $${idx}`);
    setClauses.push(
      `confirmed_at = CASE WHEN $${idx} = 'confirmed' THEN NOW() ELSE NULL END`
    );
  }

  if (hasNote) {
    const nextNote = (body.adminNote as string).trim().slice(0, 500);
    params.push(nextNote);
    setClauses.push(`admin_note = $${params.length}`);
  }

  params.push(id);
  const idIdx = params.length;

  try {
    const result = await pool.query(
      `
      UPDATE registrations
      SET ${setClauses.join(", ")}
      WHERE id = $${idIdx}
      RETURNING
        id, batch_id, access_code, full_name, whatsapp, city, occupation,
        selected_path, device, experience, goal, status, admin_note,
        package_id, package_name, package_price, confirmed_at, created_at, updated_at
      `,
      params
    );

    if (result.rows.length === 0) {
      return jsonResponse(
        request,
        { ok: false, error: "Data pendaftar tidak ditemukan." },
        404
      );
    }

    return jsonResponse(
      request,
      { ok: true, registration: result.rows[0] },
      200
    );
  } catch (err) {
    console.error("admin registration PATCH error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal memperbarui data pendaftar." },
      500
    );
  }
}

async function handleAdminDeleteRegistration(
  request: Request,
  id: string
): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  if (!UUID_REGEX.test(id)) {
    return jsonResponse(
      request,
      { ok: false, error: "ID pendaftar tidak valid." },
      400
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  try {
    const result = await pool.query(
      "DELETE FROM registrations WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return jsonResponse(
        request,
        { ok: false, error: "Data pendaftar tidak ditemukan." },
        404
      );
    }

    return jsonResponse(request, { ok: true, deletedId: id }, 200);
  } catch (err) {
    console.error("admin registration DELETE error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal menghapus data pendaftar." },
      500
    );
  }
}

async function handleAdminListCourses(request: Request): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  try {
    const courses = await fetchCoursesFromDb(pool, true);
    return jsonResponse(request, { ok: true, courses }, 200);
  } catch (err) {
    console.error("admin courses GET error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal memuat daftar kelas." },
      500
    );
  }
}

interface CoursePayload {
  slug?: unknown;
  name?: unknown;
  title?: unknown;
  subtitle?: unknown;
  category?: unknown;
  audience?: unknown;
  status?: unknown;
  isFeatured?: unknown;
  sortOrder?: unknown;
  startDate?: unknown;
  startDateFull?: unknown;
  format?: unknown;
  platform?: unknown;
  scheduleDetail?: unknown;
  seatTotal?: unknown;
  feeNote?: unknown;
  packages?: unknown;
  highlights?: unknown;
  syllabus?: unknown;
  showInteractiveDemo?: unknown;
  ebookUrl?: unknown;
  communityWaUrl?: unknown;
}

async function handleAdminCreateCourse(request: Request): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  let body: CoursePayload;
  try {
    body = (await request.json()) as CoursePayload;
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "Format data kelas tidak valid." },
      400
    );
  }

  const title = cleanText(body.title, 120);
  if (title.length < 3) {
    return jsonResponse(
      request,
      { ok: false, error: "Judul kelas minimal 3 karakter." },
      400
    );
  }

  const rawSlug = cleanText(body.slug, 64) || title;
  const slug = slugify(rawSlug);
  if (!SLUG_REGEX.test(slug)) {
    return jsonResponse(
      request,
      { ok: false, error: "Slug kelas tidak valid. Gunakan huruf kecil dan tanda hubung." },
      400
    );
  }

  const name = cleanText(body.name, 50) || "Batch 1";
  const subtitle = cleanText(body.subtitle, 320);
  const category = cleanText(body.category, 60) || "Umum";
  const audience = cleanText(body.audience, 140) || "Umum & Pemula";
  const statusInput = cleanText(body.status, 20) as CourseStatus;
  const status: CourseStatus = ALLOWED_COURSE_STATUSES.has(statusInput)
    ? statusInput
    : "coming_soon";
  const isFeatured = Boolean(body.isFeatured);
  const sortOrder = Number.isFinite(Number(body.sortOrder))
    ? Math.max(0, Math.min(999, Math.round(Number(body.sortOrder))))
    : 50;
  const startDate = cleanText(body.startDate, 60) || "Segera diumumkan";
  const startDateFull = cleanText(body.startDateFull, 100) || startDate;
  const format = cleanText(body.format, 60) || "Full Online";
  const platform = cleanText(body.platform, 80) || "Live via Zoom / Google Meet";
  const scheduleDetail =
    cleanText(body.scheduleDetail, 120) || "Jadwal diumumkan saat dibuka";
  const seatTotal = Number.isFinite(Number(body.seatTotal))
    ? Math.max(1, Math.min(5000, Math.round(Number(body.seatTotal))))
    : 30;
  const feeNote = cleanText(body.feeNote, 300);
  const packages = sanitizePackages(body.packages);
  const highlights = sanitizeHighlights(body.highlights);
  const syllabus = sanitizeSyllabus(body.syllabus);
  const showInteractiveDemo = Boolean(body.showInteractiveDemo);
  const ebookUrlCheck = cleanOptionalUrl(body.ebookUrl);
  const communityWaCheck = cleanOptionalUrl(body.communityWaUrl);
  if (!ebookUrlCheck.ok) {
    return jsonResponse(
      request,
      { ok: false, error: "Link Ebook harus diawali https:// atau http://." },
      400
    );
  }
  if (!communityWaCheck.ok) {
    return jsonResponse(
      request,
      { ok: false, error: "Link Grup WA harus diawali https:// atau http://." },
      400
    );
  }
  const isOpen = status !== "closed";

  try {
    if (isFeatured) {
      await pool.query("UPDATE batches SET is_featured = FALSE WHERE is_featured = TRUE");
    }

    await pool.query(
      `
      INSERT INTO batches (
        id, slug, name, title, subtitle, category, audience, status,
        is_featured, sort_order, start_date, start_date_full, format, platform,
        schedule_detail, seat_total, is_open, fee_note, packages, highlights,
        syllabus, show_interactive_demo, ebook_url, community_wa_url, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14,
        $15, $16, $17, $18, $19::jsonb, $20::jsonb,
        $21::jsonb, $22, $23, $24, NOW()
      )
      `,
      [
        slug,
        slug,
        name,
        title,
        subtitle,
        category,
        audience,
        status,
        isFeatured,
        sortOrder,
        startDate,
        startDateFull,
        format,
        platform,
        scheduleDetail,
        seatTotal,
        isOpen,
        feeNote,
        JSON.stringify(packages),
        JSON.stringify(highlights),
        JSON.stringify(syllabus),
        showInteractiveDemo,
        ebookUrlCheck.value,
        communityWaCheck.value,
      ]
    );

    const created = await fetchCourseBySlugOrId(pool, slug, true);
    return jsonResponse(request, { ok: true, course: created }, 201);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "23505") {
      return jsonResponse(
        request,
        { ok: false, error: "Slug kelas sudah dipakai. Gunakan slug lain." },
        409
      );
    }
    console.error("admin courses POST error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal menambahkan kelas baru." },
      500
    );
  }
}

async function handleAdminPatchCourse(
  request: Request,
  id: string
): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  let body: CoursePayload;
  try {
    body = (await request.json()) as CoursePayload;
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "Format data kelas tidak valid." },
      400
    );
  }

  const existing = await fetchCourseBySlugOrId(pool, id, true);
  if (!existing) {
    return jsonResponse(
      request,
      { ok: false, error: "Kelas tidak ditemukan." },
      404
    );
  }

  const nextTitle =
    body.title !== undefined ? cleanText(body.title, 120) : existing.title;
  if (nextTitle.length < 3) {
    return jsonResponse(
      request,
      { ok: false, error: "Judul kelas minimal 3 karakter." },
      400
    );
  }

  const nextSlug =
    body.slug !== undefined
      ? slugify(cleanText(body.slug, 64))
      : existing.slug;
  if (!SLUG_REGEX.test(nextSlug)) {
    return jsonResponse(
      request,
      { ok: false, error: "Slug kelas tidak valid." },
      400
    );
  }

  const nextName =
    body.name !== undefined ? cleanText(body.name, 50) || existing.name : existing.name;
  const nextSubtitle =
    body.subtitle !== undefined ? cleanText(body.subtitle, 320) : existing.subtitle;
  const nextCategory =
    body.category !== undefined ? cleanText(body.category, 60) || "Umum" : existing.category;
  const nextAudience =
    body.audience !== undefined ? cleanText(body.audience, 140) : existing.audience;
  const rawStatus =
    body.status !== undefined
      ? (cleanText(body.status, 20) as CourseStatus)
      : existing.status;
  const nextStatus: CourseStatus = ALLOWED_COURSE_STATUSES.has(rawStatus)
    ? rawStatus
    : existing.status;
  const nextFeatured =
    body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured;
  const nextSortOrder =
    body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))
      ? Math.max(0, Math.min(999, Math.round(Number(body.sortOrder))))
      : existing.sortOrder;
  const nextStartDate =
    body.startDate !== undefined
      ? cleanText(body.startDate, 60) || existing.startDate
      : existing.startDate;
  const nextStartDateFull =
    body.startDateFull !== undefined
      ? cleanText(body.startDateFull, 100) || nextStartDate
      : existing.startDateFull;
  const nextFormat =
    body.format !== undefined ? cleanText(body.format, 60) : existing.format;
  const nextPlatform =
    body.platform !== undefined ? cleanText(body.platform, 80) : existing.platform;
  const nextScheduleDetail =
    body.scheduleDetail !== undefined
      ? cleanText(body.scheduleDetail, 120)
      : existing.scheduleDetail;
  const nextSeatTotal =
    body.seatTotal !== undefined && Number.isFinite(Number(body.seatTotal))
      ? Math.max(1, Math.min(5000, Math.round(Number(body.seatTotal))))
      : existing.seatTotal;
  const nextFeeNote =
    body.feeNote !== undefined ? cleanText(body.feeNote, 300) : existing.feeNote;
  const nextPackages =
    body.packages !== undefined
      ? sanitizePackages(body.packages)
      : existing.packages;
  const nextHighlights =
    body.highlights !== undefined
      ? sanitizeHighlights(body.highlights)
      : existing.highlights;
  const nextSyllabus =
    body.syllabus !== undefined
      ? sanitizeSyllabus(body.syllabus)
      : existing.syllabus;
  const nextShowDemo =
    body.showInteractiveDemo !== undefined
      ? Boolean(body.showInteractiveDemo)
      : existing.showInteractiveDemo;
  let nextEbookUrl = existing.ebookUrl || "";
  if (body.ebookUrl !== undefined) {
    const check = cleanOptionalUrl(body.ebookUrl);
    if (!check.ok) {
      return jsonResponse(
        request,
        { ok: false, error: "Link Ebook harus diawali https:// atau http://." },
        400
      );
    }
    nextEbookUrl = check.value;
  }
  let nextCommunityUrl = existing.communityWaUrl || "";
  if (body.communityWaUrl !== undefined) {
    const check = cleanOptionalUrl(body.communityWaUrl);
    if (!check.ok) {
      return jsonResponse(
        request,
        { ok: false, error: "Link Grup WA harus diawali https:// atau http://." },
        400
      );
    }
    nextCommunityUrl = check.value;
  }
  const nextIsOpen = nextStatus !== "closed";

  try {
    if (nextFeatured) {
      await pool.query(
        "UPDATE batches SET is_featured = FALSE WHERE id <> $1 AND is_featured = TRUE",
        [existing.id]
      );
    }

    await pool.query(
      `
      UPDATE batches
      SET
        slug = $1,
        name = $2,
        title = $3,
        subtitle = $4,
        category = $5,
        audience = $6,
        status = $7,
        is_featured = $8,
        sort_order = $9,
        start_date = $10,
        start_date_full = $11,
        format = $12,
        platform = $13,
        schedule_detail = $14,
        seat_total = $15,
        is_open = $16,
        fee_note = $17,
        packages = $18::jsonb,
        highlights = $19::jsonb,
        syllabus = $20::jsonb,
        show_interactive_demo = $21,
        ebook_url = $22,
        community_wa_url = $23,
        updated_at = NOW()
      WHERE id = $24
      `,
      [
        nextSlug,
        nextName,
        nextTitle,
        nextSubtitle,
        nextCategory,
        nextAudience,
        nextStatus,
        nextFeatured,
        nextSortOrder,
        nextStartDate,
        nextStartDateFull,
        nextFormat,
        nextPlatform,
        nextScheduleDetail,
        nextSeatTotal,
        nextIsOpen,
        nextFeeNote,
        JSON.stringify(nextPackages),
        JSON.stringify(nextHighlights),
        JSON.stringify(nextSyllabus),
        nextShowDemo,
        nextEbookUrl,
        nextCommunityUrl,
        existing.id,
      ]
    );

    const updated = await fetchCourseBySlugOrId(pool, existing.id, true);
    return jsonResponse(request, { ok: true, course: updated }, 200);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "23505") {
      return jsonResponse(
        request,
        { ok: false, error: "Slug kelas sudah dipakai kelas lain." },
        409
      );
    }
    console.error("admin course PATCH error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal menyimpan pengaturan kelas." },
      500
    );
  }
}

async function handleAdminDeleteCourse(
  request: Request,
  id: string
): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  if (id === ACTIVE_BATCH_ID) {
    return jsonResponse(
      request,
      {
        ok: false,
        error: "Kelas utama tidak dapat dihapus. Anda dapat mengubah statusnya menjadi Ditutup.",
      },
      400
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  try {
    const result = await pool.query(
      "DELETE FROM batches WHERE id = $1 RETURNING id",
      [id]
    );
    if (result.rows.length === 0) {
      return jsonResponse(
        request,
        { ok: false, error: "Kelas tidak ditemukan." },
        404
      );
    }
    return jsonResponse(request, { ok: true, deletedId: id }, 200);
  } catch (err) {
    console.error("admin course DELETE error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal menghapus kelas." },
      500
    );
  }
}

const apiHandler = {
  async fetch(request: Request): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: buildCorsHeaders(request),
      });
    }

    const url = new URL(request.url);
    const path = normalizePath(url.pathname);
    const method = request.method.toUpperCase();

    if (path === "/health" && method === "GET") {
      return jsonResponse(
        request,
        { ok: true, service: "persistencyid-api" },
        200
      );
    }

    if (path === "/courses" && method === "GET") {
      return handleGetCourses(request, url);
    }

    if (path === "/batch-status" && method === "GET") {
      return handleBatchStatus(request);
    }

    if (path === "/registrations" && method === "POST") {
      return handleCreateRegistration(request);
    }

    if (path === "/admin/login") {
      if (method === "GET") {
        return jsonResponse(
          request,
          { authenticated: isAuthorizedAdmin(request) },
          200
        );
      }
      if (method === "POST") {
        return handleAdminLoginPost(request);
      }
      if (method === "DELETE") {
        return jsonResponse(request, { ok: true }, 200);
      }
    }

    if (path === "/admin/registrations" && method === "GET") {
      return handleAdminListRegistrations(request, url);
    }

    const adminRegMatch = path.match(/^\/admin\/registrations\/([^/]+)$/);
    if (adminRegMatch) {
      const id = decodeURIComponent(adminRegMatch[1]);
      if (method === "PATCH") {
        return handleAdminPatchRegistration(request, id);
      }
      if (method === "DELETE") {
        return handleAdminDeleteRegistration(request, id);
      }
    }

    if (path === "/admin/courses") {
      if (method === "GET") {
        return handleAdminListCourses(request);
      }
      if (method === "POST") {
        return handleAdminCreateCourse(request);
      }
    }

    const adminCourseMatch = path.match(/^\/admin\/courses\/([^/]+)$/);
    if (adminCourseMatch) {
      const id = decodeURIComponent(adminCourseMatch[1]);
      if (method === "PATCH") {
        return handleAdminPatchCourse(request, id);
      }
      if (method === "DELETE") {
        return handleAdminDeleteCourse(request, id);
      }
    }

    return jsonResponse(
      request,
      { ok: false, error: "Endpoint tidak ditemukan." },
      404
    );
  },
};

export default apiHandler;
